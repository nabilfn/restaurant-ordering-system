const express = require('express');
const router = express.Router();
const { getPoints, getPointsHistory, earnPoints, redeemPoints } = require('../controllers/pointsController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/:user_id', protect, getPoints);
router.get('/:user_id/history', protect, getPointsHistory);
router.post('/earn', protect, earnPoints);
router.post('/redeem', protect, redeemPoints);

module.exports = router;