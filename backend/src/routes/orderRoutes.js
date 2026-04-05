const express = require('express');
const router = express.Router();
const { placeOrder, getOrders, updateStatus, getCustomerOrders, getOrderItems } = require('../controllers/orderController');

router.post('/', placeOrder);
router.get('/', getOrders);
router.patch('/:id/status', updateStatus);
router.get('/customer/:customer_id', getCustomerOrders);
router.get('/:id/items', getOrderItems);

module.exports = router;