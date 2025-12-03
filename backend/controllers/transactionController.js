// controllers/transactionController.js
const {
  sequelize,
  Book,
  Branch,
  User,
  Transaction,
  Reservation,
  Borrowing,
  Transfer
} = require('../models');

const NotificationService = require('../services/notificationService');
const { sendDueRemindersManual } = require('../jobs/dueReminderJob');


/**
 * Manual endpoint to trigger due reminders (for testing)
 * Only accessible by staff/admin
 */
const triggerDueReminders = async (req, res) => {
  try {
    // Optional: Add permission check
    if (req.user.role !== 'staff' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only staff can manually trigger due reminders'
      });
    }

    console.log('Manual trigger requested by user:', req.user.id);
    
    const result = await sendDueRemindersManual();
    
    return res.json({
      success: true,
      message: 'Due reminder job executed manually',
      data: result
    });
    
  } catch (error) {
    console.error('Manual due reminder trigger error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error triggering due reminders',
      error: error.message
    });
  }
};

/**
 * Create a Reservation only (no Transaction yet)
 * Reservation represents user intent for either borrow or transfer
 */
const reserveBook = async (req, res) => {
  try {
    const { book_id, pickup_branch_id } = req.body;
    const user_id = req.user.id;

    // Validate book
    const book = await Book.findByPk(book_id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    // Validate branch
    const branch = await Branch.findByPk(pickup_branch_id);
    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found' });
    }

    // Check if user already has an active reservation for this book
    const existingReservation = await Reservation.findOne({
      where: {
        user_id,
        book_id,
        status: ['pending', 'active', 'ready']
      }
    });

    if (existingReservation) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active reservation for this book'
      });
    }

    // Create reservation (2-day pickup window)
    const reservationExpires = new Date();
    reservationExpires.setDate(reservationExpires.getDate() + 2);

    const reservation = await Reservation.create({
      user_id,
      book_id,
      pickup_branch_id,
      reservation_expires: reservationExpires,
      status: 'pending'
    });

    // Notify user - CORRECTED: Use object parameter format
    await NotificationService.sendNotification({
      type: 'reservation_confirmation',
      userId: user_id,
      data: {
        reservation_id: reservation.id,
        reservation: reservation.toJSON(),
        book: book.toJSON(),
        branch: branch.toJSON(),
        reservation_expires: reservationExpires
      }
    });

    // Optionally trigger branch check if book is available
    // This would check if the book is physically available at the branch
    if (book.stock > 0) {
      try {
        await NotificationService.checkReservationReady(book_id, pickup_branch_id);
      } catch (readyError) {
        console.error('Reservation ready check failed:', readyError);
        // Don't fail the reservation if this check fails
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Book reserved successfully',
      data: { 
        reservation: {
          ...reservation.toJSON(),
          book: book.toJSON(),
          branch: branch.toJSON()
        }
      }
    });
  } catch (error) {
    console.error('Reserve book error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error reserving book',
      error: error.message
    });
  }
};

/**
 * Get reservation for display
 */
const getReservations = async (req, res) => {
  try {
    const { user } = req;

    let where = {};

    // Access rules
    if (user.is_admin) {
      // Full dataset – no restrictions
      where = {};
    } else if (user.role === "staff") {
      // Staff get branch-specific reservations
      where = { branch_id: user.branch_id };
    } else {
      // Normal users only see their own reservations
      where = { user_id: user.id };
    }

    const reservations = await Reservation.findAll({
      where,
      include: [
        { model: User, as: "reservation_user", attributes: ["id", "full_name", "email"] },
        { model: Book, as: "reservation_book", attributes: ["id", "title", "author"] },
        { model: Branch, as: "reservation_pickup_branch", attributes: ["id", "name"] },
      ],
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      message: "Reservations retrieved successfully",
      data: reservations,
    });
  } catch (error) {
    console.error("Error fetching reservations:", error);
    return res.status(500).json({
      message: "Failed to retrieve reservations",
      error: error.message,
    });
  }
};


/**
 * Create a borrow Transaction in pending state
 * Optionally link to a Reservation if one exists
 */
const borrowBook = async (req, res) => {
  try {
    const { book_id, reservation_id } = req.body;
    const user_id = req.user.id;
    const branch_id = req.user.branch_id;

    const book = await Book.findByPk(book_id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    if (book.stock <= 0) {
      return res.status(400).json({ success: false, message: 'Book is out of stock' });
    }

    // Optional: validate reservation
    if (reservation_id) {
      const reservation = await Reservation.findByPk(reservation_id);
      if (!reservation || reservation.user_id !== user_id || reservation.book_id !== book_id) {
        return res.status(400).json({ success: false, message: 'Invalid reservation provided' });
      }
    }

    // Create a transaction record (pending)
    const transaction = await Transaction.create({
      user_id,
      book_id,
      branch_id,
      type: 'borrow',
      status: 'pending',
      created_by: req.user.id,
      reservation_id: reservation_id || null
    });

    return res.status(201).json({
      success: true,
      message: 'Borrow transaction created. Please scan QR code to complete.',
      data: { transaction }
    });
  } catch (error) {
    console.error('Borrow book error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating borrow transaction',
      error: error.message
    });
  }
};

/**
 * Get borrow records so frontend can display them
 * since state machine got updated
 */

const getBorrows = async (req, res) => {
  try {
    const { id: requesterId, branch_id: requesterBranch, is_admin, role } = req.user;

    let whereClause = { type: 'borrow' };

    // Access control logic
    if (!is_admin) {
      if (role === 'staff') {
        whereClause.branch_id = requesterBranch;
      } else {
        whereClause.user_id = requesterId;
      }
    }

    const records = await Transaction.findAll({
      where: whereClause,
      include: [
        {
          model: Borrowing,
          as: 'transaction_borrowing',
        },
        {
          model: Book,
          as: 'transaction_book',
          include: [
            {
              model: Branch,
              as: 'book_branch'
            }
          ]
        },
        {
          model: Branch,
          as: 'transaction_branch'
        },
        {
          model: User,
          as: 'transaction_user'
        },
        {
          model: User,
          as: 'transaction_scanner'
        },
        {
          model: User,
          as: 'transaction_creator'
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.json({
      status: 'success',
      count: records.length,
      data: records
    });

  } catch (error) {
    console.error('getBorrows error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve borrow records'
    });
  }
};

/**
 * scanOutgoing: staff scans the physical book QR to confirm outgoing (borrow).
 * - Validates transaction and state (must be pending)
 * - Atomically: create Borrowing, decrement stock, update transaction -> active
 */
const scanOutgoing = async (req, res) => {
  const { reservation_id, book_copy_id } = req.body; // reservation_id instead of transaction_id
  const staffId = req.user.id;

  try {
    // Fetch reservation with related context
    const reservation = await Reservation.findByPk(reservation_id, {
      include: [
        { 
          model: Book, 
          as: 'reservation_book',
          attributes: ['id', 'title', 'author', 'stock']
        },
        { 
          model: Branch, 
          as: 'reservation_pickup_branch',
          attributes: ['id', 'name']
        },
        { 
          model: User, 
          as: 'reservation_user',
          attributes: ['id', 'full_name', 'email']
        }
      ]
    });

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    // Validate reservation status
    if (!reservation.is_ready) {
      if (reservation.status === 'picked' || reservation.status === 'cancelled') {
        return res.status(400).json({ 
          success: false, 
          message: `Reservation is already ${reservation.status}` 
        });
      }
      return res.status(400).json({ 
        success: false, 
        message: 'Reservation is not ready for pickup' 
      });
    }

    // Check if reservation has expired
    if (new Date() > new Date(reservation.reservation_expires)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Reservation has expired' 
      });
    }

    const book = reservation.reservation_book;
    if (!book) {
      return res.status(404).json({ success: false, message: 'Associated book record not found' });
    }

    // Validate stock availability
    if (book.stock <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Book is out of stock' 
      });
    }

    // Calculate due date (14 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    // Execute atomic operations inside DB transaction
    const result = await sequelize.transaction(async (tx) => {
      // Decrement book stock
      await Book.decrement('stock', {
        by: 1,
        where: { id: book.id },
        transaction: tx
      });

      // Create Transaction with type 'borrow'
      const transaction = await Transaction.create({
        user_id: reservation.user_id,
        book_id: reservation.book_id,
        branch_id: reservation.pickup_branch_id,
        type: 'borrow',
        status: 'active',
        qr_scanned: true,
        scanned_by: staffId,
        completed_by: staffId,
        completed_at: new Date(),
        scanned_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      }, { transaction: tx });

      // Create Borrowing record
      const borrowing = await Borrowing.create({
        transaction_id: transaction.id,
        user_id: reservation.user_id,
        book_id: reservation.book_id,
        book_copy_id: book_copy_id || null,
        due_date: dueDate,
        branch_out: reservation.pickup_branch_id,
        borrowed_date: new Date()
      }, { transaction: tx });

      // Update Reservation status to 'picked'
      await reservation.update({
        status: 'picked',
        transaction_id: transaction.id, // Link to the new transaction
        completed_at: new Date()
      }, { transaction: tx });

      // Load the complete transaction with relationships
      const completeTransaction = await Transaction.findByPk(transaction.id, {
        include: [
          { 
            model: Borrowing, 
            as: 'transaction_borrowing',
            attributes: ['id', 'due_date', 'borrowed_date', 'book_copy_id']
          },
          { 
            model: Book, 
            as: 'transaction_book',
            attributes: ['id', 'title', 'author']
          },
          { 
            model: Branch, 
            as: 'transaction_branch',
            attributes: ['id', 'name', 'town_city']
          },
          { 
            model: User, 
            as: 'transaction_user',
            attributes: ['id', 'full_name', 'email']
          }
        ],
        transaction: tx
      });

      return { 
        transaction: completeTransaction, 
        borrowing, 
        reservation 
      };
    });

    // Send notification (non-blocking for DB state) - CORRECTED
    try {
      // Use the object parameter format for NotificationService
      await NotificationService.sendNotification({
        type: 'borrow_confirmation',
        userId: reservation.user_id,
        data: {
          reservation_id: reservation.id,
          transaction_id: result.transaction.id,
          borrowing_id: result.borrowing.id,
          book: {
            ...result.transaction.transaction_book.toJSON(),
            id: book.id,
            title: book.title,
            author: book.author
          },
          borrowing: {
            ...result.borrowing.toJSON(),
            due_date: result.borrowing.due_date,
            borrowed_date: result.borrowing.borrowed_date
          },
          transaction: result.transaction.toJSON(),
          branch: result.transaction.transaction_branch ? 
                  result.transaction.transaction_branch.toJSON() : 
                  reservation.reservation_pickup_branch.toJSON(),
          due_date: result.borrowing.due_date
        }
      });
    } catch (notifyErr) {
      console.error('Borrow notification error:', notifyErr);
      // Notification failures should not revert DB operations
    }

    return res.json({
      success: true,
      message: 'Book scanned out successfully from reservation',
      data: {
        transaction: {
          id: result.transaction.id,
          status: result.transaction.status,
          type: result.transaction.type,
          completed_at: result.transaction.completed_at,
          book: result.transaction.transaction_book,
          branch: result.transaction.transaction_branch,
          borrowing: result.transaction.transaction_borrowing
        },
        borrowing: {
          id: result.borrowing.id,
          due_date: result.borrowing.due_date,
          borrowed_date: result.borrowing.borrowed_date
        },
        reservation: {
          id: result.reservation.id,
          status: result.reservation.status,
          completed_at: result.reservation.completed_at
        }
      }
    });
  } catch (error) {
    console.error('Scan outgoing from reservation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error scanning book out from reservation',
      error: error.message
    });
  }
};

/**
 * scanIncoming: staff scans the physical book to return it
 * - Validates transaction and state (must be active and scanned)
 * - Atomically: update Borrowing returned_date, update transaction status -> completed, increment stock
 */
const scanIncoming = async (req, res) => {
  const { reservation_id } = req.body;
  const staffId = req.user.id;

  try {
    // Fetch reservation with related context to get the linked transaction
    const reservation = await Reservation.findByPk(reservation_id, {
      include: [
        { 
          model: Transaction,
          as: 'reservation_transaction',
          include: [
            { 
              model: Borrowing, 
              as: 'transaction_borrowing',
              attributes: ['id', 'due_date', 'borrowed_date', 'book_copy_id', 'returned_date']
            },
            { 
              model: Book, 
              as: 'transaction_book',
              attributes: ['id', 'title', 'author', 'stock']
            },
            { 
              model: Branch, 
              as: 'transaction_branch',
              attributes: ['id', 'name', 'town_city']
            },
            { 
              model: User, 
              as: 'transaction_user',
              attributes: ['id', 'full_name', 'email']
            }
          ]
        },
        { 
          model: Book, 
          as: 'reservation_book',
          attributes: ['id', 'title', 'author', 'stock']
        },
        { 
          model: User, 
          as: 'reservation_user',
          attributes: ['id', 'full_name', 'email']
        }
      ]
    });

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    // Validate reservation status - should be 'picked' (meaning book was borrowed)
    if (reservation.status !== 'picked') {
      return res.status(400).json({ 
        success: false, 
        message: `Reservation is not in borrowed state. Current status: ${reservation.status}` 
      });
    }

    // Get the transaction that was created during scanOutgoing
    const transaction = reservation.reservation_transaction;
    if (!transaction) {
      return res.status(404).json({ 
        success: false, 
        message: 'No borrow transaction found for this reservation' 
      });
    }

    // Validate transaction type and status
    if (transaction.type !== 'borrow') {
      return res.status(400).json({ 
        success: false, 
        message: 'Transaction type not valid for return scan' 
      });
    }

    if (transaction.status !== 'active') {
      return res.status(400).json({ 
        success: false, 
        message: `Transaction is not active. Current status: ${transaction.status}` 
      });
    }

    const borrowing = transaction.transaction_borrowing;
    if (!borrowing) {
      return res.status(404).json({ 
        success: false, 
        message: 'Borrowing record not found for this transaction' 
      });
    }

    // Check if book is already returned
    if (borrowing.returned_date) {
      return res.status(400).json({ 
        success: false, 
        message: 'Book has already been returned' 
      });
    }

    const book = transaction.transaction_book || reservation.reservation_book;
    if (!book) {
      return res.status(404).json({ 
        success: false, 
        message: 'Associated book record not found' 
      });
    }

    // Execute atomic operations inside DB transaction - ONLY UPDATES, NO CREATION
    const result = await sequelize.transaction(async (tx) => {
      const returnedDate = new Date();

      // UPDATE Borrowing record - mark as returned (NO CREATION)
      await Borrowing.update({
        returned_date: returnedDate,
        branch_in: transaction.branch_id
      }, {
        where: { id: borrowing.id },
        transaction: tx
      });

      // UPDATE Transaction status to 'completed' (NO CREATION)
      await transaction.update({
        status: 'completed',
        completed_by: staffId,
        completed_at: returnedDate
      }, { transaction: tx });

      // UPDATE Reservation status (NO CREATION)
      await reservation.update({
        status: 'returned',
        is_ready: false,
        returned_at: returnedDate
      }, { transaction: tx });

      // Increment book stock (reverse of scanOutgoing)
      await Book.increment('stock', {
        by: 1,
        where: { id: book.id },
        transaction: tx
      });

      // Reload all records with updated data
      const updatedBorrowing = await Borrowing.findByPk(borrowing.id, { transaction: tx });
      const updatedTransaction = await Transaction.findByPk(transaction.id, {
        include: [
          { 
            model: Borrowing, 
            as: 'transaction_borrowing',
            attributes: ['id', 'due_date', 'borrowed_date', 'returned_date', 'book_copy_id']
          },
          { 
            model: Book, 
            as: 'transaction_book',
            attributes: ['id', 'title', 'author']
          },
          { 
            model: Branch, 
            as: 'transaction_branch',
            attributes: ['id', 'name', 'town_city']
          },
          { 
            model: User, 
            as: 'transaction_user',
            attributes: ['id', 'full_name', 'email']
          }
        ],
        transaction: tx
      });
      const updatedReservation = await Reservation.findByPk(reservation.id, { transaction: tx });

      return { 
        transaction: updatedTransaction, 
        borrowing: updatedBorrowing, 
        reservation: updatedReservation 
      };
    });

    // Send return confirmation notification - CORRECTED
    try {
      // Use the object parameter format for NotificationService
      await NotificationService.sendNotification({
        type: 'return_confirmation',
        userId: reservation.user_id,
        data: {
          reservation_id: reservation.id,
          transaction_id: result.transaction.id,
          borrowing_id: result.borrowing.id,
          book: {
            ...result.transaction.transaction_book.toJSON(),
            id: book.id,
            title: book.title,
            author: book.author
          },
          borrowing: {
            ...result.borrowing.toJSON(),
            borrowed_date: result.borrowing.borrowed_date,
            returned_date: result.borrowing.returned_date,
            due_date: result.borrowing.due_date
          },
          transaction: result.transaction.toJSON(),
          branch: result.transaction.transaction_branch ? 
                  result.transaction.transaction_branch.toJSON() : null,
          returned_date: result.borrowing.returned_date
        }
      });
    } catch (notifyErr) {
      console.error('Return notification error:', notifyErr);
      // Notification failures should not revert DB operations
    }

    return res.json({
      success: true,
      message: 'Book returned successfully',
      data: {
        transaction: {
          id: result.transaction.id,
          status: result.transaction.status,
          type: result.transaction.type,
          completed_at: result.transaction.completed_at,
          book: result.transaction.transaction_book,
          branch: result.transaction.transaction_branch,
          borrowing: result.transaction.transaction_borrowing
        },
        borrowing: {
          id: result.borrowing.id,
          due_date: result.borrowing.due_date,
          borrowed_date: result.borrowing.borrowed_date,
          returned_date: result.borrowing.returned_date
        },
        reservation: {
          id: result.reservation.id,
          status: result.reservation.status,
          returned_at: result.reservation.returned_at
        }
      }
    });
  } catch (error) {
    console.error('Scan incoming from reservation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error scanning book in from reservation',
      error: error.message
    });
  }
};

/**
 * Get user transactions
 * Uses exact aliases defined in models/index.js
 */
const getUserTransactions = async (req, res) => {
  try {
    const user_id = req.user.id;

    const transactions = await Transaction.findAll({
      where: { user_id },
      include: [
        { model: Book, as: 'transaction_book', attributes: ['id', 'title', 'author', 'publication_year'] },
        { model: Branch, as: 'transaction_branch', attributes: ['id', 'name'] },
        { model: Reservation, as: 'transaction_reservation' },
        { model: Borrowing, as: 'transaction_borrowing' },
        { model: Transfer, as: 'transaction_transfer' },
        // Optional: include user associations if needed
        { model: User, as: 'transaction_user', attributes: ['id', 'full_name', 'email'] },
        { model: User, as: 'transaction_creator', attributes: ['id', 'full_name'] },
        { model: User, as: 'transaction_scanner', attributes: ['id', 'full_name'] }
      ],
      order: [['created_at', 'DESC']]
    });

    // Get standalone reservations with correct aliases
    const standaloneReservations = await Reservation.findAll({
      where: { user_id },
      include: [
        { model: Book, as: 'reservation_book', attributes: ['id', 'title', 'author', 'publication_year'] },
        { model: Branch, as: 'reservation_pickup_branch', attributes: ['id', 'name'] },
        { model: User, as: 'reservation_user', attributes: ['id', 'full_name', 'email'] },
        { 
          model: Transaction, 
          as: 'reservation_transaction',
          include: [
            { model: Branch, as: 'transaction_branch', attributes: ['id', 'name'] }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Get standalone borrowings with correct aliases
    const standaloneBorrowings = await Borrowing.findAll({
      where: { user_id },
      include: [
        // Note: Borrowing model doesn't have direct associations with Book or Branch
        // You might need to add these associations or get them through Transaction
        { 
          model: Transaction, 
          as: 'borrowing_transaction',
          include: [
            { model: Book, as: 'transaction_book', attributes: ['id', 'title', 'author', 'publication_year'] },
            { model: Branch, as: 'transaction_branch', attributes: ['id', 'name'] }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Transform the data
    const result = {
      transactions: transactions.map(t => ({
        ...t.toJSON(),
        // Add helper flags for frontend
        is_reservation: !!t.transaction_reservation,
        is_borrowing: !!t.transaction_borrowing,
        is_transfer: !!t.transaction_transfer,
        // Derive record_type for easier filtering
        record_type: t.transaction_reservation ? 'reservation' : 
                    t.transaction_borrowing ? 'borrowing' : 
                    t.transaction_transfer ? 'transfer' : 'transaction'
      })),
      
      reservations: standaloneReservations.map(r => ({
        ...r.toJSON(),
        record_type: 'reservation',
        // Add book and branch info for consistency
        book: r.reservation_book,
        branch: r.reservation_pickup_branch,
        transaction: r.reservation_transaction
      })),
      
      borrowings: standaloneBorrowings.map(b => ({
        ...b.toJSON(),
        record_type: 'borrowing',
        // Extract book and branch info from transaction
        book: b.borrowing_transaction?.transaction_book,
        branch: b.borrowing_transaction?.transaction_branch,
        transaction: b.borrowing_transaction
      }))
    };

    return res.json({ 
      success: true, 
      data: result,
      summary: {
        transactions: result.transactions.length,
        reservations: result.reservations.length,
        borrowings: result.borrowings.length
      }
    });
  } catch (error) {
    console.error('Get user transactions error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching user transactions',
      error: error.message
    });
  }
};
/**
 * Get branch transactions (staff)
 */
const getBranchTransactions = async (req, res) => {
  try {
    if (req.user.role === 'user') {
      return res.status(403).json({ success: false, message: 'Access denied. Staff or admin required.' });
    }

    const { page = 1, limit = 10, status, type } = req.query;
    const offset = (page - 1) * limit;

    let whereCondition = {};

    if (!req.user.is_admin) {
      whereCondition.branch_id = req.user.branch_id;
    }

    if (status) whereCondition.status = status;
    if (type) whereCondition.type = type;

    const { count, rows: transactions } = await Transaction.findAndCountAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: 'transaction_user',
          attributes: ['id', 'full_name', 'email', 'role']
        },
        { model: Book, as: 'transaction_book', attributes: ['id', 'title', 'author'] },
        { model: Branch, as: 'transaction_branch', attributes: ['id', 'name'] },
        { model: Reservation, as: 'transaction_reservation' },
        { model: Borrowing, as: 'transaction_borrowing' },
        { model: Transfer, as: 'transaction_transfer' }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return res.json({
      success: true,
      data: transactions,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(count / limit),
        totalTransactions: count
      }
    });
  } catch (error) {
    console.error('Get branch transactions error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching branch transactions',
      error: error.message
    });
  }
};

module.exports = {
  reserveBook,
  getReservations,
  borrowBook,
  getBorrows,
  scanOutgoing,
  scanIncoming,
  getUserTransactions,
  getBranchTransactions,
  triggerDueReminders 
};
