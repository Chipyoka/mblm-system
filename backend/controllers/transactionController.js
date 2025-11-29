
const { Book, Branch, User, Transaction,Reservation, Borrowing, Transfer } = require('../models');
const NotificationService = require('../services/notificationService');

// Reserve a book
const reserveBook = async (req, res) => {
  try {
    const { book_id, pickup_branch_id } = req.body;
    const user_id = req.user.id;

    // Check if book exists and has stock
    const book = await Book.findByPk(book_id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      user_id,
      book_id,
      branch_id: pickup_branch_id,
      type: 'reservation',
      status: 'pending',
      created_by: req.user.id
    });

    // Create reservation (2-day pickup window)
    const reservationExpires = new Date();
    reservationExpires.setDate(reservationExpires.getDate() + 2);

    const reservation = await Reservation.create({
      transaction_id: transaction.id,
      reservation_expires: reservationExpires,
      pickup_branch_id
    });

    // Send reservation confirmation
    const user = await User.findByPk(user_id);
    const branch = await Branch.findByPk(pickup_branch_id);

    await NotificationService.sendNotification('reservation_confirmation', user_id, {
      book,
      transaction: { ...reservation.toJSON(), branch }
    });

    // Check if reservation can be marked ready immediately
    if (book.stock > 0) {
      await NotificationService.checkReservationReady(book_id, pickup_branch_id);
    }

    res.status(201).json({
      success: true,
      message: 'Book reserved successfully',
      data: {
        transaction,
        reservation
      }
    });
  } catch (error) {
    console.error('Reserve book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error reserving book',
      error: error.message
    });
  }
};

// Create borrow transaction (pending QR scan)
const borrowBook = async (req, res) => {
  try {
    const { book_id } = req.body;
    const user_id = req.user.id;
    const branch_id = req.user.branch_id;

    const book = await Book.findByPk(book_id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    if (book.stock <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Book is out of stock'
      });
    }

    // Create borrow transaction (pending QR scan)
    const transaction = await Transaction.create({
      user_id,
      book_id,
      branch_id,
      type: 'borrow',
      status: 'pending', // Will become active after QR scan
      created_by: req.user.id
    });

    // Calculate due date (14 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const borrowing = await Borrowing.create({
      transaction_id: transaction.id,
      due_date: dueDate
    });

    res.status(201).json({
      success: true,
      message: 'Borrow transaction created. Please scan QR code to complete.',
      data: {
        transaction,
        borrowing
      }
    });
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating borrow transaction',
      error: error.message
    });
  }
};

// Scan QR code for outgoing (borrowing)
const scanOutgoing = async (req, res) => {
  try {
    const { transaction_id } = req.body;
    
    const transaction = await Transaction.findByPk(transaction_id, {
      include: [
        { 
          model: Borrowing, 
          as: 'transaction_borrowing'  // ADDED: Alias for Borrowing
        },
        { 
          model: Book, 
          as: 'transaction_book'  // ADDED: Alias for Book (good practice)
        }
      ]
    });

    if (!transaction || transaction.type !== 'borrow') {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    if (transaction.qr_scanned) {
      return res.status(400).json({
        success: false,
        message: 'Book already scanned out'
      });
    }

    // Update transaction as scanned
    await transaction.update({
      qr_scanned: true,
      type: 'borrow',
      scanned_by: req.user.id,
      scanned_at: new Date(),
      status: 'active'
    });

    // Update book stock
    await Book.decrement('stock', { where: { id: transaction.book_id } });

    // Send borrowing confirmation
    // Send borrowing confirmation - FIXED: Use correct alias
    const user = await User.findByPk(transaction.user_id);
    await NotificationService.sendNotification('borrow_confirmation', transaction.user_id, {
      book: transaction.transaction_book,  // FIXED: Use transaction_book
      borrowing: transaction.transaction_borrowing  // FIXED: Use transaction_borrowing
    });

    res.json({
      success: true,
      message: 'Book scanned out successfully',
      data: transaction
    });
  } catch (error) {
    console.error('Scan outgoing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error scanning book out',
      error: error.message
    });
  }
};

// Scan QR code for incoming (return)
const scanIncoming = async (req, res) => {
  try {
    const { transaction_id } = req.body;
    
       const transaction = await Transaction.findByPk(transaction_id, {
      include: [
        { 
          model: Borrowing, 
          as: 'transaction_borrowing'  // ADDED: Alias
        },
        { 
          model: Book, 
          as: 'transaction_book'  // ADDED: Alias
        }
      ]
    });

    if (!transaction || transaction.type !== 'borrow' || !transaction.qr_scanned) {
      return res.status(404).json({
        success: false,
        message: 'Active borrow transaction not found'
      });
    }

    // Update as returned
    const returnedDate = new Date();
    await transaction.update({
      status: 'completed'
    });

    await transaction.Borrowing.update({
      returned_date: returnedDate
    });

    // Update book stock
    await Book.increment('stock', { where: { id: transaction.book_id } });

    // Send return confirmation
      await NotificationService.sendNotification('return_confirmation', transaction.user_id, {
      book: transaction.transaction_book  // FIXED: Use transaction_book
    });

    res.json({
      success: true,
      message: 'Book returned successfully',
      data: transaction
    });
  } catch (error) {
    console.error('Scan incoming error:', error);
    res.status(500).json({
      success: false,
      message: 'Error scanning book in',
      error: error.message
    });
  }
};

// Get user transactions
const getUserTransactions = async (req, res) => {
  try {
    const user_id = req.user.id;

    const transactions = await Transaction.findAll({
      where: { user_id },
      include: [
        { 
          model: Book, 
          as: 'transaction_book', 
          attributes: ['id', 'title', 'author'] 
        },
        { 
          model: Branch, 
          as: 'transaction_branch', 
          attributes: ['id', 'name'] 
        },
        { 
          model: Reservation, 
          as: 'transaction_reservation' 
        },
        { 
          model: Borrowing, 
          as: 'transaction_borrowing' 
        },
        { 
          model: Transfer, 
          as: 'transaction_transfer' 
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching transactions',
      error: error.message
    });
  }
};


// Get staff details
const getBranchTransactions = async (req, res) => {
  try {
    // Only staff and admin can access
    if (req.user.role === 'user') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Staff or admin required.'
      });
    }

    const { page = 1, limit = 10, status, type } = req.query;
    const offset = (page - 1) * limit;

    let whereCondition = {};
    
    // Staff users only see transactions from their branch
    if (!req.user.is_admin) {
      whereCondition.branch_id = req.user.branch_id;
    }

    // Optional filters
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
        { 
          model: Book, 
          as: 'transaction_book', 
          attributes: ['id', 'title', 'author'] 
        },
        { 
          model: Branch, 
          as: 'transaction_branch', 
          attributes: ['id', 'name'] 
        },
        { 
          model: Reservation, 
          as: 'transaction_reservation' 
        },
        { 
          model: Borrowing, 
          as: 'transaction_borrowing' 
        },
        { 
          model: Transfer, 
          as: 'transaction_transfer' 
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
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
    res.status(500).json({
      success: false,
      message: 'Error fetching branch transactions',
      error: error.message
    });
  }
};

module.exports = {
  reserveBook,
  borrowBook,
  scanOutgoing,
  scanIncoming,
  getUserTransactions,
  getBranchTransactions
};