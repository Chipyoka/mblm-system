const { sendNotificationEmail } = require('../utils/mailer');
const User = require('../models/User');
const Book = require('../models/Book');
const Branch = require('../models/Branch');
const Transaction = require('../models/Transaction');
const Reservation = require('../models/Reservation');
const Borrowing = require('../models/Borrowing');

class NotificationService {
  // Send immediate notification - accepts object parameter
  static async sendNotification(options) {
    try {
      const { type, userId, data } = options;
      
      console.log('[NOTIFICATION] Sending:', type, 'for user:', userId);
      
      const user = await User.findByPk(userId);
      if (!user) {
        console.error('[NOTIFICATION] User not found:', userId);
        return;
      }

      // Add user info to data for email templates
      const notificationData = {
        ...data,
        user_id: userId,
        reservation_id: data?.reservation_id || data?.reservation?.id,
        transaction_id: data?.transaction_id || data?.transaction?.id
      };

      // Send email (fire and forget)
      sendNotificationEmail(type, user, notificationData)
        .then(result => {
          if (result.success) {
            console.log(`[NOTIFICATION] Sent: ${type} to ${user.email}`);
          } else {
            console.error(`[NOTIFICATION] Failed: ${type}`, result.error);
          }
        })
        .catch(error => {
          console.error(`[NOTIFICATION] Error: ${type}`, error);
        });

    } catch (error) {
      console.error('[NOTIFICATION] Service error:', error);
    }
  }

  // Check and send reservation ready notifications
  static async checkReservationReady(bookId, branchId) {
    try {
      console.log('[NOTIFICATION] Checking reservation ready for book:', bookId, 'branch:', branchId);
      
      // Find pending reservations for this book at this branch
      const reservations = await Reservation.findAll({
        where: { 
          book_id: bookId,
          pickup_branch_id: branchId,
          is_ready: false,
          status: 'pending'
        },
        include: [
          {
            model: Transaction,
            as: 'reservation_transaction',
            required: false // LEFT JOIN in case transaction doesn't exist yet
          },
          {
            model: Book,
            as: 'reservation_book'
          },
          {
            model: Branch,
            as: 'reservation_pickup_branch'
          },
          {
            model: User,
            as: 'reservation_user'
          }
        ]
      });

      console.log(`[NOTIFICATION] Found ${reservations.length} pending reservations`);

      for (const reservation of reservations) {
        try {
          // Mark as ready
          await reservation.update({ 
            is_ready: true, 
            ready_at: new Date() 
          });

          const book = await Book.findByPk(bookId);
          const branch = await Branch.findByPk(branchId);

          // Send notification
          await this.sendNotification({
            type: 'reservation_ready',
            userId: reservation.user_id,
            data: {
              reservation_id: reservation.id,
              reservation: reservation.toJSON(),
              book: book ? book.toJSON() : null,
              branch: branch ? branch.toJSON() : null,
              transaction: reservation.reservation_transaction ? 
                          reservation.reservation_transaction.toJSON() : null
            }
          });

          console.log(`[NOTIFICATION] Marked reservation ${reservation.id} as ready`);

        } catch (reservationError) {
          console.error(`[NOTIFICATION] Error processing reservation ${reservation.id}:`, reservationError);
        }
      }
    } catch (error) {
      console.error('[NOTIFICATION] Reservation ready check error:', error);
      throw error;
    }
  }

  // Helper method to send reservation confirmation
  static async sendReservationConfirmation(reservationId, bookId, branchId, userId) {
    try {
      const reservation = await Reservation.findByPk(reservationId, {
        include: [
          { model: Book, as: 'reservation_book' },
          { model: Branch, as: 'reservation_pickup_branch' },
          { model: User, as: 'reservation_user' }
        ]
      });

      if (!reservation) {
        console.error('[NOTIFICATION] Reservation not found:', reservationId);
        return;
      }

      await this.sendNotification({
        type: 'reservation_confirmation',
        userId: userId,
        data: {
          reservation_id: reservation.id,
          reservation: reservation.toJSON(),
          book: reservation.reservation_book ? reservation.reservation_book.toJSON() : null,
          branch: reservation.reservation_pickup_branch ? reservation.reservation_pickup_branch.toJSON() : null,
          reservation_expires: reservation.reservation_expires
        }
      });

    } catch (error) {
      console.error('[NOTIFICATION] Send reservation confirmation error:', error);
    }
  }

  // Helper method to send borrow confirmation
  static async sendBorrowConfirmation(borrowingId, transactionId, userId) {
    try {
      const borrowing = await Borrowing.findByPk(borrowingId, {
        include: [
          {
            model: Transaction,
            as: 'borrowing_transaction',
            include: [
              { model: Book, as: 'transaction_book' },
              { model: Branch, as: 'transaction_branch' }
            ]
          }
        ]
      });

      if (!borrowing) {
        console.error('[NOTIFICATION] Borrowing not found:', borrowingId);
        return;
      }

      const transaction = borrowing.borrowing_transaction;

      await this.sendNotification({
        type: 'borrow_confirmation',
        userId: userId,
        data: {
          borrowing_id: borrowing.id,
          transaction_id: transactionId,
          borrowing: borrowing.toJSON(),
          book: transaction?.transaction_book ? transaction.transaction_book.toJSON() : null,
          branch: transaction?.transaction_branch ? transaction.transaction_branch.toJSON() : null,
          due_date: borrowing.due_date
        }
      });

    } catch (error) {
      console.error('[NOTIFICATION] Send borrow confirmation error:', error);
    }
  }

  // Helper method to send return confirmation
  static async sendReturnConfirmation(transactionId, userId) {
    try {
      const transaction = await Transaction.findByPk(transactionId, {
        include: [
          { model: Book, as: 'transaction_book' },
          { model: Branch, as: 'transaction_branch' },
          { model: Borrowing, as: 'transaction_borrowing' }
        ]
      });

      if (!transaction) {
        console.error('[NOTIFICATION] Transaction not found:', transactionId);
        return;
      }

      await this.sendNotification({
        type: 'return_confirmation',
        userId: userId,
        data: {
          transaction_id: transaction.id,
          transaction: transaction.toJSON(),
          book: transaction.transaction_book ? transaction.transaction_book.toJSON() : null,
          borrowing: transaction.transaction_borrowing ? transaction.transaction_borrowing.toJSON() : null
        }
      });

    } catch (error) {
      console.error('[NOTIFICATION] Send return confirmation error:', error);
    }
  }
}

module.exports = NotificationService;