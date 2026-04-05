const express = require('express');
const router = express.Router();
const {
  getAllMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability,
  getAllUsers
} = require('../controllers/menuController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

router.get('/', getAllMenuItems);
router.post('/', protect, restrictTo('admin'), createMenuItem);
router.put('/:id', protect, restrictTo('admin'), updateMenuItem);
router.delete('/:id', protect, restrictTo('admin'), deleteMenuItem);
router.patch('/:id/toggle', protect, restrictTo('admin'), toggleAvailability);
router.get('/users', protect, restrictTo('admin'), getAllUsers);

module.exports = router;