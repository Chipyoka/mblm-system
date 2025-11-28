const express = require('express');
const {
  reserveBook,
  borrowBook,
  scanOutgoing,
  scanIncoming,
  getUserTransactions,
  getBranchTransactions 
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
router.get('/branch-transactions', authorize('staff'), getBranchTransactions);

module.exports = router;