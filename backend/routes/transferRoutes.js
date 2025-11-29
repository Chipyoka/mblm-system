// routes/transferRoutes.js
const express = require('express');
const {
  scanOutgoingTransfer,
  scanIncomingTransfer,
  getUserTransfers,
  getBranchTransfers
} = require('../controllers/transferController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All transfer routes require authentication
router.use(protect);

// User endpoints
router.get('/my-transfers', getUserTransfers);

// Staff endpoints
router.post('/scan-outgoing', authorize('staff'), scanOutgoingTransfer);
router.post('/scan-incoming', authorize('staff'), scanIncomingTransfer);
router.get('/branch-transfers', authorize('staff'), getBranchTransfers);

module.exports = router;
