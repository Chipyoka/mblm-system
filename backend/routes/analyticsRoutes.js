const express = require('express');
const {
  getDashboardTotals,
  getChartData,
  getPopularBooks
} = require('../controllers/analyticController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes protected
router.use(protect);

router.get('/dashboard-totals', getDashboardTotals);
router.get('/chart-data', getChartData);
router.get('/popular-books', getPopularBooks);

module.exports = router;