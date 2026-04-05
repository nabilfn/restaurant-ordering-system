const express = require('express');
const router = express.Router();
const { getRevenueOverTime, getOrdersPerHour, getPopularItems, getOverallStats } = require('../controllers/analyticsController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

router.get('/revenue', protect, restrictTo('admin', 'staff'), getRevenueOverTime);
router.get('/hourly', protect, restrictTo('admin', 'staff'), getOrdersPerHour);
router.get('/popular', protect, restrictTo('admin', 'staff'), getPopularItems);
router.get('/stats', protect, restrictTo('admin', 'staff'), getOverallStats);

module.exports = router;