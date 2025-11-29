// controllers/transferController.js
const { sequelize, Book, Branch, User, Transaction, Reservation, Transfer } = require('../models');
const NotificationService = require('../services/notificationService');

/**
 * scanOutgoingTransfer: staff scans at source branch to process outgoing transfer
 * - Creates transaction and marks transfer as in_transit
 */
const scanOutgoingTransfer = async (req, res) => {
  const { reservation_id, book_copy_id, to_branch_id } = req.body;
  const staffId = req.user.id;

  try {
    const reservation = await Reservation.findByPk(reservation_id, {
      include: [
        { model: Book, as: 'reservation_book' },
        { model: User, as: 'reservation_user' },
        { model: Branch, as: 'reservation_branch' }
      ]
    });

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    const book = reservation.reservation_book;
    if (!book || book.stock <= 0) {
      return res.status(400).json({ success: false, message: 'Book not available for transfer' });
    }

    const fromBranchId = reservation.pickup_branch_id;
    const userId = reservation.user_id;

    const result = await sequelize.transaction(async (tx) => {
      // Decrement stock at source branch
      await Book.decrement('stock', { by: 1, where: { id: book.id }, transaction: tx });

      // Create transaction record for transfer
      const transaction = await Transaction.create({
        user_id: userId,
        book_id: book.id,
        branch_id: fromBranchId,
        type: 'transfer',
        status: 'pending',
        created_by: staffId
      }, { transaction: tx });

      // Create transfer record
      const transfer = await Transfer.create({
        transaction_id: transaction.id,
        from_branch_id: fromBranchId,
        to_branch_id,
        transfer_status: 'in_transit',
        outgoing_scanned: true,
        outgoing_scanned_at: new Date()
      }, { transaction: tx });

      // Update reservation
      await reservation.update({ status: 'processed' }, { transaction: tx });

      // Reload transfer with transaction
      const refreshed = await Transfer.findByPk(transfer.id, {
        include: [
          { model: Transaction, as: 'transfer_transaction', include: [
              { model: Book, as: 'transaction_book' },
              { model: User, as: 'transaction_user' },
              { model: Reservation, as: 'transaction_reservation' },
              { model: Branch, as: 'transaction_branch' }
            ] 
          },
          { model: Branch, as: 'transfer_from_branch' },
          { model: Branch, as: 'transfer_to_branch' }
        ],
        transaction: tx
      });

      return refreshed;
    });

    // Notify user
    try {
      await NotificationService.sendNotification('transfer_outgoing_confirmation', reservation.user_id, {
        book,
        transfer: result
      });
    } catch (err) {
      console.error('Transfer outgoing notification error:', err);
    }

    return res.json({ success: true, message: 'Transfer processed successfully', data: result });

  } catch (error) {
    console.error('Scan outgoing transfer error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error processing outgoing transfer scan',
      error: error.message
    });
  }
};

/**
 * scanIncomingTransfer: user returns book to source branch
 */
const scanIncomingTransfer = async (req, res) => {
  const { transfer_id } = req.body;
  const staffId = req.user.id;

  try {
    const transfer = await Transfer.findByPk(transfer_id, {
      include: [
        { model: Transaction, as: 'transfer_transaction', include: [
            { model: Book, as: 'transaction_book' },
            { model: User, as: 'transaction_user' },
            { model: Reservation, as: 'transaction_reservation' },
            { model: Branch, as: 'transaction_branch' }
          ] 
        },
        { model: Branch, as: 'transfer_from_branch' },
        { model: Branch, as: 'transfer_to_branch' }
      ]
    });

    if (!transfer) {
      return res.status(404).json({ success: false, message: 'Transfer not found' });
    }

    if (!transfer.outgoing_scanned || transfer.transfer_status !== 'in_transit') {
      return res.status(400).json({ success: false, message: 'Transfer is not ready for incoming scan' });
    }

    const transaction = transfer.transfer_transaction;
    const book = transaction.transaction_book;

    const result = await sequelize.transaction(async (tx) => {
      // Increment stock at source branch
      await Book.increment('stock', { by: 1, where: { id: book.id }, transaction: tx });

      // Update transfer
      await transfer.update({
        incoming_scanned: true,
        incoming_scanned_at: new Date(),
        transfer_status: 'completed'
      }, { transaction: tx });

      // Update transaction
      await transaction.update({
        status: 'completed',
        completed_by: staffId,
        completed_at: new Date()
      }, { transaction: tx });

      // Reload transfer
      const refreshed = await Transfer.findByPk(transfer.id, {
        include: [
          { model: Transaction, as: 'transfer_transaction', include: [
              { model: Book, as: 'transaction_book' },
              { model: User, as: 'transaction_user' },
              { model: Reservation, as: 'transaction_reservation' },
              { model: Branch, as: 'transaction_branch' }
            ] 
          },
          { model: Branch, as: 'transfer_from_branch' },
          { model: Branch, as: 'transfer_to_branch' }
        ],
        transaction: tx
      });

      return refreshed;
    });

    // Notify user
    try {
      await NotificationService.sendNotification('transfer_return_confirmation', transaction.user_id, {
        book,
        transfer: result
      });
    } catch (err) {
      console.error('Transfer incoming notification error:', err);
    }

    return res.json({ success: true, message: 'Transfer book returned successfully', data: result });

  } catch (error) {
    console.error('Scan incoming transfer error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error processing incoming transfer scan',
      error: error.message
    });
  }
};

/**
 * Get all transfers for a user
 */
const getUserTransfers = async (req, res) => {
  try {
    const userId = req.user.id;

    const transfers = await Transfer.findAll({
      include: [
        { model: Transaction, as: 'transfer_transaction', where: { user_id: userId }, include: [
            { model: Book, as: 'transaction_book' },
            { model: Branch, as: 'transaction_branch' },
            { model: Reservation, as: 'transaction_reservation' }
          ] 
        },
        { model: Branch, as: 'transfer_from_branch' },
        { model: Branch, as: 'transfer_to_branch' }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.json({ success: true, data: transfers });
  } catch (error) {
    console.error('Get user transfers error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching user transfers',
      error: error.message
    });
  }
};

/**
 * Get branch transfers (staff/admin)
 */
const getBranchTransfers = async (req, res) => {
  try {
    if (req.user.role === 'user') {
      return res.status(403).json({ success: false, message: 'Access denied. Staff or admin required.' });
    }

    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let whereCondition = {};
    if (!req.user.is_admin) {
      whereCondition.from_branch_id = req.user.branch_id;
    }
    if (status) whereCondition.transfer_status = status;

    const { count, rows: transfers } = await Transfer.findAndCountAll({
      where: whereCondition,
      include: [
        { model: Transaction, as: 'transfer_transaction', include: [
            { model: Book, as: 'transaction_book' },
            { model: User, as: 'transaction_user' },
            { model: Reservation, as: 'transaction_reservation' },
            { model: Branch, as: 'transaction_branch' }
          ] 
        },
        { model: Branch, as: 'transfer_from_branch' },
        { model: Branch, as: 'transfer_to_branch' }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return res.json({
      success: true,
      data: transfers,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(count / limit),
        totalTransfers: count
      }
    });
  } catch (error) {
    console.error('Get branch transfers error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching branch transfers',
      error: error.message
    });
  }
};

module.exports = {
  scanOutgoingTransfer,
  scanIncomingTransfer,
  getUserTransfers,
  getBranchTransfers
};
