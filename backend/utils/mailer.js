const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Email templates
const emailTemplates = {
  reservation_confirmation: (user, book, reservation) => ({
    subject: `Book Reservation Confirmation - ${book.title}`,
    html: `
      <h2>Reservation Confirmed!</h2>
      <p>Dear ${user.full_name},</p>
      <p>Your reservation for <strong>${book.title}</strong> has been confirmed.</p>
      <p><strong>Reservation ID:</strong> ${reservation.transaction_id}</p>
      <p><strong>Pickup Branch:</strong> ${reservation.pickup_branch.name}</p>
      <p><strong>Pickup Before:</strong> ${new Date(reservation.reservation_expires).toLocaleDateString()}</p>
      <p>Please visit the library within 2 days to collect your book.</p>
    `
  }),

  reservation_ready: (user, book, reservation) => ({
    subject: `Your Book is Ready for Pickup - ${book.title}`,
    html: `
      <h2>Book Ready for Pickup!</h2>
      <p>Dear ${user.full_name},</p>
      <p>Your reserved book <strong>${book.title}</strong> is now ready for pickup.</p>
      <p><strong>Reservation ID:</strong> ${reservation.transaction_id}</p>
      <p><strong>Pickup Branch:</strong> ${reservation.pickup_branch.name}</p>
      <p>Please collect it before: ${new Date(reservation.reservation_expires).toLocaleDateString()}</p>
    `
  }),

  borrow_confirmation: (user, book, borrowing) => ({
    subject: `Book Borrowed - ${book.title}`,
    html: `
      <h2>Book Successfully Borrowed</h2>
      <p>Dear ${user.full_name},</p>
      <p>You have successfully borrowed <strong>${book.title}</strong>.</p>
      <p><strong>Due Date:</strong> ${new Date(borrowing.due_date).toLocaleDateString()}</p>
      <p>Please return the book on or before the due date to avoid late fees.</p>
    `
  }),

  due_reminder: (user, book, borrowing) => ({
    subject: `Due Date Reminder - ${book.title}`,
    html: `
      <h2>Book Due Date Reminder</h2>
      <p>Dear ${user.full_name},</p>
      <p>This is a reminder that your book <strong>${book.title}</strong> is due in 2 days.</p>
      <p><strong>Due Date:</strong> ${new Date(borrowing.due_date).toLocaleDateString()}</p>
      <p>Please return the book to avoid late fees.</p>
    `
  }),

  overdue_alert: (user, book, borrowing) => ({
    subject: `OVERDUE Book - ${book.title}`,
    html: `
      <h2>Overdue Book Alert!</h2>
      <p>Dear ${user.full_name},</p>
      <p>Your book <strong>${book.title}</strong> is 1 day overdue.</p>
      <p><strong>Due Date:</strong> ${new Date(borrowing.due_date).toLocaleDateString()}</p>
      <p>Please return the book immediately to avoid accumulating late fees.</p>
    `
  }),

  return_confirmation: (user, book) => ({
    subject: `Book Returned - ${book.title}`,
    html: `
      <h2>Book Successfully Returned</h2>
      <p>Dear ${user.full_name},</p>
      <p>You have successfully returned <strong>${book.title}</strong>.</p>
      <p>Thank you for using our library services!</p>
    `
  }),

  transfer_initiated: (user, book, transfer) => ({
    subject: `Book Transfer Initiated - ${book.title}`,
    html: `
      <h2>Book Transfer Started</h2>
      <p>Dear ${user.full_name},</p>
      <p>Your requested book <strong>${book.title}</strong> is being transferred.</p>
      <p><strong>From:</strong> ${transfer.from_branch.name}</p>
      <p><strong>To:</strong> ${transfer.to_branch.name}</p>
      <p>You will be notified when the book arrives at your branch.</p>
    `
  }),

  transfer_ready: (user, book, transfer) => ({
    subject: `Transferred Book Ready - ${book.title}`,
    html: `
      <h2>Transferred Book Ready for Pickup</h2>
      <p>Dear ${user.full_name},</p>
      <p>Your requested book <strong>${book.title}</strong> has been scanned for transfer and is ready at ${transfer.from_branch.name}.</p>
      <p>Please visit to collect your book.</p>
    `
  }),

  transfer_return: (user, book, transfer) => ({
    subject: `Transfer Book Returned - ${book.title}`,
    html: `
      <h2>Transferred Book Return Complete</h2>
      <p>Dear ${user.full_name},</p>
      <p>Your transferred book <strong>${book.title}</strong> has been scanned and returned to ${transfer.to_branch.name}.</p>
      <p>Transfer process completed successfully.</p>
    `
  })
};

// Send email function
const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.SMTP_HOST) {
      console.log('Email not sent - SMTP not configured');
      return { success: true, messageId: 'simulated' };
    }

    const info = await transporter.sendMail({
      from: `"Library Management System" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });

    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Send notification email
const sendNotificationEmail = async (notificationType, user, data) => {
  try {
    const template = emailTemplates[notificationType];
    if (!template) {
      throw new Error(`No template found for ${notificationType}`);
    }

    const emailContent = template(user, data.book, data.transaction || data.borrowing || data.transfer);
    
    const result = await sendEmail(user.email, emailContent.subject, emailContent.html);
    
    return result;
  } catch (error) {
    console.error('Notification email failed:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  transporter,
  sendEmail,
  sendNotificationEmail
};