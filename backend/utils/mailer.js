const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Safe property access helper
const safeGet = (obj, path, defaultValue = '') => {
  if (!obj) return defaultValue;
  const keys = path.split('.');
  let result = obj;
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key];
    } else {
      return defaultValue;
    }
  }
  return result;
};

// Format date safely
const safeFormatDate = (dateString, defaultValue = '') => {
  if (!dateString) return defaultValue;
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  } catch {
    return defaultValue;
  }
};

// Get ID for display - prioritizes reservation_id, then transaction_id, then id
const getDisplayId = (data) => {
  const reservationId = safeGet(data, 'reservation.id') || 
                       safeGet(data, 'transaction.reservation_id') || 
                       safeGet(data, 'reservation_id');
  
  const transactionId = safeGet(data, 'transaction.id') || 
                       safeGet(data, 'transaction.transaction_id') || 
                       safeGet(data, 'transaction_id');
  
  if (reservationId && reservationId !== 'N/A') {
    return { type: 'Reservation ID', value: reservationId };
  }
  if (transactionId && transactionId !== 'N/A') {
    return { type: 'Transaction ID', value: transactionId };
  }
  
  const anyId = safeGet(data, 'id') || safeGet(data, 'transaction.id');
  if (anyId) {
    return { type: 'ID', value: anyId };
  }
  
  return { type: 'ID', value: 'N/A' };
};

// Email templates with safe property access
const emailTemplates = {
  reservation_confirmation: (user, data) => {
    const bookTitle = safeGet(data, 'book.title', 'the book');
    const userName = safeGet(user, 'full_name') || safeGet(user, 'username', 'User');
    const idInfo = getDisplayId(data);
    const branchName = safeGet(data, 'branch.name') || 
                      safeGet(data, 'transaction.pickup_branch.name') || 
                      safeGet(data, 'pickup_branch.name', 'the library');
    const expiryDate = safeFormatDate(
      safeGet(data, 'reservation_expires') || 
      safeGet(data, 'reservation.reservation_expires') || 
      safeGet(data, 'transaction.reservation_expires'),
      '2 days from now'
    );

    return {
      subject: `Book Reservation Confirmation - ${bookTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">Reservation Confirmed!</h2>
          <p>Dear ${userName},</p>
          <p>Your reservation for <strong>${bookTitle}</strong> has been confirmed.</p>
          
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Reservation Details:</strong></p>
            <p>📚 <strong>Book:</strong> ${bookTitle}</p>
            <p>🏢 <strong>Pickup Branch:</strong> ${branchName}</p>
            <p>📋 <strong>${idInfo.type}:</strong> ${idInfo.value}</p>
            <p>⏰ <strong>Pickup Before:</strong> ${expiryDate}</p>
          </div>
          
          <p>Please visit the library within 2 days to collect your book.</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated message from the Library Management System. Please do not reply to this email.</p>
          </div>
        </div>
      `
    };
  },

  reservation_ready: (user, data) => {
    const bookTitle = safeGet(data, 'book.title', 'the book');
    const userName = safeGet(user, 'full_name') || safeGet(user, 'username', 'User');
    const idInfo = getDisplayId(data);
    const branchName = safeGet(data, 'branch.name') || 
                      safeGet(data, 'transaction.branch.name') || 
                      safeGet(data, 'pickup_branch.name', 'the library');
    const expiryDate = safeFormatDate(
      safeGet(data, 'reservation_expires') || 
      safeGet(data, 'transaction.reservation_expires'),
      'soon'
    );

    return {
      subject: `Your Book is Ready for Pickup - ${bookTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #27ae60; border-bottom: 2px solid #2ecc71; padding-bottom: 10px;">Book Ready for Pickup!</h2>
          <p>Dear ${userName},</p>
          <p>Your reserved book <strong>${bookTitle}</strong> is now ready for pickup.</p>
          
          <div style="background-color: #e8f6f3; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Pickup Information:</strong></p>
            <p>📚 <strong>Book:</strong> ${bookTitle}</p>
            <p>🏢 <strong>Pickup Branch:</strong> ${branchName}</p>
            <p>📋 <strong>${idInfo.type}:</strong> ${idInfo.value}</p>
            ${expiryDate ? `<p>⏰ <strong>Collect before:</strong> ${expiryDate}</p>` : ''}
          </div>
          
          <p><strong>⚠️ Important:</strong> Please collect your book as soon as possible.</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated message from the Library Management System. Please do not reply to this email.</p>
          </div>
        </div>
      `
    };
  },

  borrow_confirmation: (user, data) => {
    const bookTitle = safeGet(data, 'book.title', 'the book');
    const userName = safeGet(user, 'full_name') || safeGet(user, 'username', 'User');
    const dueDate = safeFormatDate(
      safeGet(data, 'borrowing.due_date') || 
      safeGet(data, 'due_date') || 
      safeGet(data, 'transaction.due_date'),
      'please check your account'
    );
    const idInfo = getDisplayId(data);
    const branchName = safeGet(data, 'branch.name') || 
                      safeGet(data, 'transaction.branch.name', 'the library');

    return {
      subject: `Book Borrowed - ${bookTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #2980b9; border-bottom: 2px solid #3498db; padding-bottom: 10px;">Book Successfully Borrowed</h2>
          <p>Dear ${userName},</p>
          <p>You have successfully borrowed <strong>${bookTitle}</strong>.</p>
          
          <div style="background-color: #ebf5fb; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Borrowing Details:</strong></p>
            <p>📚 <strong>Book:</strong> ${bookTitle}</p>
            <p>🏢 <strong>Branch:</strong> ${branchName}</p>
            <p>📅 <strong>Due Date:</strong> ${dueDate}</p>
            <p>📋 <strong>${idInfo.type}:</strong> ${idInfo.value}</p>
          </div>
          
          <p>📌 <strong>Reminder:</strong> Please return the book on or before the due date to avoid late fees.</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated message from the Library Management System. Please do not reply to this email.</p>
          </div>
        </div>
      `
    };
  },

  due_reminder: (user, data) => {
    const bookTitle = safeGet(data, 'book.title', 'the book');
    const userName = safeGet(user, 'full_name') || safeGet(user, 'username', 'User');
    const dueDate = safeFormatDate(safeGet(data, 'borrowing.due_date') || safeGet(data, 'due_date'), 'soon');
    const idInfo = getDisplayId(data);

    return {
      subject: `Due Date Reminder - ${bookTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #f39c12; border-bottom: 2px solid #f1c40f; padding-bottom: 10px;">Book Due Date Reminder</h2>
          <p>Dear ${userName},</p>
          <p>This is a friendly reminder that your book <strong>${bookTitle}</strong> is due in 2 days.</p>
          
          <div style="background-color: #fef9e7; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Due Date:</strong> ${dueDate}</p>
            <p><strong>${idInfo.type}:</strong> ${idInfo.value}</p>
          </div>
          
          <p>⏰ <strong>Please return the book on time to avoid late fees.</strong></p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated reminder from the Library Management System.</p>
          </div>
        </div>
      `
    };
  },

  overdue_alert: (user, data) => {
    const bookTitle = safeGet(data, 'book.title', 'the book');
    const userName = safeGet(user, 'full_name') || safeGet(user, 'username', 'User');
    const dueDate = safeFormatDate(safeGet(data, 'borrowing.due_date') || safeGet(data, 'due_date'), 'the due date');
    const idInfo = getDisplayId(data);

    return {
      subject: `OVERDUE Book - ${bookTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px; background-color: #fff5f5;">
          <h2 style="color: #c0392b; border-bottom: 2px solid #e74c3c; padding-bottom: 10px;">⚠️ Overdue Book Alert!</h2>
          <p>Dear ${userName},</p>
          <p>Your book <strong>${bookTitle}</strong> is now overdue.</p>
          
          <div style="background-color: #fadbd8; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>⚠️ URGENT ACTION REQUIRED</strong></p>
            <p>📚 <strong>Book:</strong> ${bookTitle}</p>
            <p>📅 <strong>Due Date:</strong> ${dueDate}</p>
            <p>📋 <strong>${idInfo.type}:</strong> ${idInfo.value}</p>
            <p>🚨 <strong>Status:</strong> OVERDUE</p>
          </div>
          
          <p><strong>⚠️ Important:</strong> Please return the book immediately to avoid accumulating late fees.</p>
          <p>Late fees are charged per day for overdue books.</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated overdue alert from the Library Management System.</p>
          </div>
        </div>
      `
    };
  },

  return_confirmation: (user, data) => {
    const bookTitle = safeGet(data, 'book.title', 'the book');
    const userName = safeGet(user, 'full_name') || safeGet(user, 'username', 'User');
    const idInfo = getDisplayId(data);

    return {
      subject: `Book Returned - ${bookTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #16a085; border-bottom: 2px solid #1abc9c; padding-bottom: 10px;">Book Successfully Returned</h2>
          <p>Dear ${userName},</p>
          <p>You have successfully returned <strong>${bookTitle}</strong>.</p>
          
          <div style="background-color: #e8f8f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p>✅ <strong>Return Complete</strong></p>
            <p>📚 <strong>Book:</strong> ${bookTitle}</p>
            <p>📋 <strong>${idInfo.type}:</strong> ${idInfo.value}</p>
            <p>🕒 <strong>Return Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          
          <p>Thank you for using our library services!</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated confirmation from the Library Management System.</p>
          </div>
        </div>
      `
    };
  },

  // ... keep transfer templates as they are, or update similarly
};

// Send email function
const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('[EMAIL] Skipped - SMTP not configured');
      return { success: true, messageId: 'simulated', reason: 'SMTP not configured' };
    }

    // Validate email address
    if (!to || !to.includes('@')) {
      console.log('[EMAIL] Skipped - Invalid email address:', to);
      return { success: false, error: 'Invalid email address' };
    }

    const info = await transporter.sendMail({
      from: `"Library Management System" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });

    console.log('[EMAIL] Sent:', info.messageId, 'to', to);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[EMAIL] Sending failed:', error.message);
    return { 
      success: false, 
      error: error.message,
      code: error.code
    };
  }
};

// Send notification email
const sendNotificationEmail = async (notificationType, user, data) => {
  try {
    console.log('[EMAIL] Attempting to send:', notificationType, 'to', user?.email);
    
    if (!user || !user.email) {
      console.error('[EMAIL] Failed - No user or email provided');
      return { success: false, error: 'No user or email provided' };
    }

    const template = emailTemplates[notificationType];
    if (!template) {
      console.error('[EMAIL] Failed - No template for:', notificationType);
      return { success: false, error: `No template found for ${notificationType}` };
    }

    const emailContent = template(user, data);
    
    if (!emailContent || !emailContent.subject || !emailContent.html) {
      console.error('[EMAIL] Failed - Invalid template output for:', notificationType);
      return { success: false, error: 'Invalid template output' };
    }

    const result = await sendEmail(user.email, emailContent.subject, emailContent.html);
    
    return result;
  } catch (error) {
    console.error('[EMAIL] Notification failed:', notificationType, error.message);
    return { 
      success: false, 
      error: error.message,
      notificationType 
    };
  }
};

module.exports = {
  transporter,
  sendEmail,
  sendNotificationEmail,
  emailTemplates
};