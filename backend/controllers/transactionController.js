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

    // Create reservation (2-day pickup window)
    const reservationExpires = new Date();
    reservationExpires.setDate(reservationExpires.getDate() + 2);

    const reservation = await Reservation.create({
      user_id,
      book_id,
      pickup_branch_id,
      reservation_expires: reservationExpires,
      status: 'pending' // explicit lifecycle
    });

    // Notify user
    await NotificationService.sendNotification(
      'reservation_confirmation',
      user_id,
      { book, reservation }
    );

    // Optionally trigger branch check
    if (book.stock > 0) {
      await NotificationService.checkReservationReady(book_id, pickup_branch_id);
    }

    return res.status(201).json({
      success: true,
      message: 'Book reserved successfully',
      data: { reservation }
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

      // Update Reservation status to 'completed'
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

    // Send notification (non-blocking for DB state)
    try {
      await NotificationService.sendNotification('borrow_confirmation', reservation.user_id, {
        book: result.transaction.transaction_book,
        borrowing: result.borrowing,
        reservation: result.reservation,
        due_date: result.borrowing.due_date
      });
    } catch (notifyErr) {
      console.error('Borrow notification error:', notifyErr);
      // Notification failures should not revert DB operations
    }

    return res.json({
      success: true,
      message: 'Book scanned out successfully from reservation',
      data: {
        transaction: result.transaction,
        borrowing: result.borrowing,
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
  const { transaction_id } = req.body;
  const staffId = req.user.id;

  try {
    const transaction = await Transaction.findByPk(transaction_id, {
      include: [
        { model: Borrowing, as: 'transaction_borrowing' },
        { model: Book, as: 'transaction_book' },
        { model: Branch, as: 'transaction_branch' },
        { model: User, as: 'transaction_user' }
      ]
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (transaction.type !== 'borrow') {
      return res.status(400).json({ success: false, message: 'Transaction type not valid for incoming scan' });
    }

    if (transaction.status !== 'active' || !transaction.qr_scanned) {
      return res.status(400).json({ success: false, message: 'Transaction is not an active borrow' });
    }

    const borrowing = transaction.transaction_borrowing;
    if (!borrowing) {
      return res.status(404).json({ success: false, message: 'Borrowing record not found for this transaction' });
    }

    // Atomic return: update borrowing, transaction, and increment stock
    const returnedDate = new Date();

    await sequelize.transaction(async (tx) => {
      // Update Borrowing
      await Borrowing.update({
        returned_date: returnedDate,
        branch_in: transaction.branch_id
      }, {
        where: { id: borrowing.id },
        transaction: tx
      });

      // Update Transaction status
      await transaction.update({
        status: 'completed',
        completed_by: staffId,
        completed_at: returnedDate
      }, { transaction: tx });

      // Increment stock
      await Book.increment('stock', {
        by: 1,
        where: { id: transaction.book_id },
        transaction: tx
      });
    });

    // Send return notification (best-effort)
    try {
      await NotificationService.sendNotification('return_confirmation', transaction.user_id, {
        book: transaction.transaction_book
      });
    } catch (notifyErr) {
      console.error('Return notification error:', notifyErr);
    }

    // Return refreshed transaction context
    const refreshed = await Transaction.findByPk(transaction.id, {
      include: [
        { model: Borrowing, as: 'transaction_borrowing' },
        { model: Book, as: 'transaction_book' },
        { model: Branch, as: 'transaction_branch' },
        { model: User, as: 'transaction_user' }
      ]
    });

    return res.json({
      success: true,
      message: 'Book returned successfully',
      data: refreshed
    });
  } catch (error) {
    console.error('Scan incoming error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error scanning book in',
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
        { model: Book, as: 'transaction_book', attributes: ['id', 'title', 'author'] },
        { model: Branch, as: 'transaction_branch', attributes: ['id', 'name'] },
        { model: Reservation, as: 'transaction_reservation' },
        { model: Borrowing, as: 'transaction_borrowing' },
        { model: Transfer, as: 'transaction_transfer' }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.json({ success: true, data: transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching transactions',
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
  getBranchTransactions
};
