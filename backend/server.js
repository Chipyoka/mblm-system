const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { Branch, User, Book, Transaction, Reservation, Borrowing, Transfer } = require('./models');
const { connectDB, sequelize } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const transferRoutes = require('./routes/transferRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adminRoutes = require('./routes/adminRoutes');

const cron = require('node-cron');
const { sendDueRemindersJob } = require('./jobs/dueReminderJob');




const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.send('MBLMS Backend is running');
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/analytics', analyticsRoutes); 
app.use('/api/admin', adminRoutes); 

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB(); // connect to database first

  // Sync all models with database
  sequelize.sync({ alter: true }) // Use { force: true } only in development to drop tables
    .then(() => {
      console.log('Database synced successfully');
    })
    .catch(err => {
      console.error('Database sync error:', err);
    });

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

// Configure cron job
// In app.js/server.js
const setupCronJobs = () => {
  if (process.env.CRON_DUE_REMINDERS_ENABLED !== 'true') {
    console.log('⚠️  Cron jobs disabled by environment variable');
    return;
  }
  
  const schedule = process.env.CRON_DUE_REMINDERS_SCHEDULE || '0 9 * * *';
  const timezone = process.env.CRON_DUE_REMINDERS_TIMEZONE || 'UTC';
  
  console.log(`Setting up due reminder cron: ${schedule} (${timezone})`);
  
  cron.schedule(schedule, async () => {
    console.log(`⏰ CRON [${timezone}]: Running due reminder job`);
    await sendDueRemindersJob();
  }, {
    scheduled: true,
    timezone: timezone
  });
  
  console.log('✅ Due reminder cron job scheduled');
};


startServer();

// Call this function when your server starts
setupCronJobs();
