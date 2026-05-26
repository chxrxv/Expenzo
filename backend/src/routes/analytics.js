const express = require('express');
const { getOverview, getMonthlyAnalytics, getCategoryBreakdown, getRecentTransactions } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/overview', getOverview);
router.get('/monthly', getMonthlyAnalytics);
router.get('/categories', getCategoryBreakdown);
router.get('/recent-transactions', getRecentTransactions);

module.exports = router;
