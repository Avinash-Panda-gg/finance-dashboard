const express = require('express');
const router = express.Router();
const {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentActivity,
  getWeeklyTrends,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All dashboard routes require login
router.use(protect, authorize('viewer', 'analyst', 'admin'));

router.get('/summary',         getSummary);
router.get('/category-totals', getCategoryTotals);
router.get('/monthly-trends',  getMonthlyTrends);
router.get('/recent',          getRecentActivity);
router.get('/weekly-trends',   getWeeklyTrends);

module.exports = router;