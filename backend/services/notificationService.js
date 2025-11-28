const { sendNotificationEmail } = require('../utils/mailer');
const User = require('../models/User');
const Book = require('../models/Book');
const Branch = require('../models/Branch');

class NotificationService {
  // Send immediate notification
  static async sendNotification(notificationType, userId, data) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        console.error('User not found for notification');
        return;
      }

      // Send email (fire and forget)
      sendNotificationEmail(notificationType, user, data)
        .then(result => {
          if (result.success) {
            console.log(`Notification sent: ${notificationType} to ${user.email}`);
          } else {
            console.error(`Notification failed: ${notificationType}`, result.error);
          }
        })
        .catch(error => {
          console.error(`Notification error: ${notificationType}`, error);
        });

    } catch (error) {
      console.error('Notification service error:', error);
    }
  }

  // Check and send reservation ready notifications
  static async checkReservationReady(bookId, branchId) {
    try {
      // Find pending reservations for this book at this branch
      const { Transaction, Reservation } = require('../models');
      
      const reservations = await Reservation.findAll({
        include: [{
          model: Transaction,
          where: { 
            book_id: bookId,
            branch_id: branchId,
            status: 'pending',
            type: 'reservation'
          }
        }],
        where: { is_ready: false }
      });

      for (const reservation of reservations) {
        // Mark as ready and send notification
        await reservation.update({ 
          is_ready: true, 
          ready_at: new Date() 
        });

        const book = await Book.findByPk(bookId);
        const user = await User.findByPk(reservation.Transaction.user_id);
        const branch = await Branch.findByPk(reservation.pickup_branch_id);

        await this.sendNotification('reservation_ready', user.id, {
          book,
          transaction: { ...reservation.toJSON(), branch }
        });
      }
    } catch (error) {
      console.error('Reservation ready check error:', error);
    }
  }
}

module.exports = NotificationService;