const { Op } = require('sequelize');
const NotificationService = require('../services/notificationService');
const Borrowing = require('../models/Borrowing');
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');

/**
 * Send due date reminders for books due in 2 days
 * This job runs daily to notify users about upcoming due dates
 */
const sendDueRemindersJob = async () => {
  const jobName = 'DUE_REMINDER_JOB';
  console.log(`[${jobName}] Starting job at ${new Date().toISOString()}`);
  
  try {
    // Calculate date 2 days from now
    const twoDaysFromNow = new Date();
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
    
    // Set time range for the entire day
    const startOfDay = new Date(twoDaysFromNow);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(twoDaysFromNow);
    endOfDay.setHours(23, 59, 59, 999);

    // Find all active borrowings due in exactly 2 days
    const borrowings = await Borrowing.findAll({
      where: {
        returned_date: null, // Only active borrowings (not returned)
        due_date: {
          [Op.between]: [startOfDay, endOfDay] // Due in exactly 2 days
        }
      },
      include: [
        {
          model: Transaction,
          as: 'borrowing_transaction',
          required: true, // INNER JOIN - only borrowings with transactions
          include: [
            { 
              model: Book, 
              as: 'transaction_book',
              required: true // INNER JOIN - only transactions with books
            },
            { 
              model: User, 
              as: 'transaction_user',
              required: true // INNER JOIN - only transactions with users
            }
          ]
        }
      ]
    });

    console.log(`[${jobName}] Found ${borrowings.length} borrowings due on ${twoDaysFromNow.toDateString()}`);
    
    let sentCount = 0;
    let failedCount = 0;
    const results = [];

    // Send reminder for each borrowing
    for (const [index, borrowing] of borrowings.entries()) {
      try {
        const transaction = borrowing.borrowing_transaction;
        const book = transaction.transaction_book;
        const user = transaction.transaction_user;

        console.log(`[${jobName}] Processing ${index + 1}/${borrowings.length}: Book "${book.title}" for user ${user.email}`);
        
        // Prepare notification data
        const notificationData = {
          borrowing_id: borrowing.id,
          transaction_id: transaction.id,
          book: book.toJSON(),
          borrowing: {
            ...borrowing.toJSON(),
            due_date: borrowing.due_date,
            borrowed_date: borrowing.borrowed_date
          },
          transaction: transaction.toJSON(),
          due_date: borrowing.due_date
        };

        // Send notification
        await NotificationService.sendNotification({
          type: 'due_reminder',
          userId: transaction.user_id,
          data: notificationData
        });

        console.log(`[${jobName}] ✓ Sent reminder for borrowing ${borrowing.id}`);
        
        sentCount++;
        results.push({
          borrowing_id: borrowing.id,
          user_id: transaction.user_id,
          user_email: user.email,
          book_title: book.title,
          due_date: borrowing.due_date,
          status: 'sent',
          timestamp: new Date().toISOString()
        });
        
      } catch (error) {
        console.error(`[${jobName}] ✗ Failed for borrowing ${borrowing?.id}:`, error.message);
        failedCount++;
        results.push({
          borrowing_id: borrowing?.id,
          user_id: borrowing?.user_id,
          status: 'failed',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Job summary
    const summary = {
      job: jobName,
      timestamp: new Date().toISOString(),
      total_found: borrowings.length,
      sent_successfully: sentCount,
      failed: failedCount,
      results: results
    };

    console.log(`[${jobName}] Completed: ${sentCount} sent, ${failedCount} failed`);
    console.log(`[${jobName}] Summary:`, JSON.stringify(summary, null, 2));
    
    return summary;

  } catch (error) {
    console.error(`[${jobName}] Job execution failed:`, error);
    return {
      job: jobName,
      timestamp: new Date().toISOString(),
      status: 'failed',
      error: error.message
    };
  }
};

/**
 * Manual trigger function (for testing)
 */
const sendDueRemindersManual = async () => {
  console.log('[MANUAL] Manually triggering due reminder job...');
  const result = await sendDueRemindersJob();
  return result;
};

module.exports = {
  sendDueRemindersJob,
  sendDueRemindersManual
};