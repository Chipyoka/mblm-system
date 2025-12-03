const express = require('express');
const {
  reserveBook,
  getReservations,
  borrowBook,
  getBorrows,
  scanOutgoing,
  scanIncoming,
  getUserTransactions,
  getBranchTransactions ,
  triggerDueReminders
} = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes protected
router.use(protect);

router.post('/reserve', reserveBook);
router.post('/borrow', borrowBook);
router.post('/scan-outgoing', authorize('staff'), scanOutgoing);
router.post('/scan-incoming', authorize('staff'), scanIncoming);
router.get('/my-transactions', getUserTransactions);
router.get('/branch-borrows', getBorrows);
router.get('/branch-reservations', getReservations);
router.get('/branch-transactions', authorize('staff'), getBranchTransactions);
// In your routes file
router.post('/trigger-due-reminders', authorize('staff'), triggerDueReminders);

module.exports = router;