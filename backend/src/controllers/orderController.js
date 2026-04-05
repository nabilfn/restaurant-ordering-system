const { createOrder, getAllOrders, updateOrderStatus } = require('../models/orderModel');
const axios = require('axios');
const pool = require('../config/db');

const getPrediction = async (items, kitchen_load = 0) => {
  try {
    const now = new Date();
    const res = await axios.post('http://localhost:8000/predict/prep-time', {
      order_size: items.length,
      hour_of_day: now.getHours(),
      day_of_week: now.getDay(),
      menu_item_id: items[0].menu_item_id,
      kitchen_load
    });
    return res.data.predicted_time;
  } catch (err) {
    console.error('AI prediction failed:', err.message);
    return null;
  }
};

const placeOrder = async (req, res) => {
  try {
    const { customer_id, total_price, items } = req.body;

    // Get AI prediction first
    const predicted_time = await getPrediction(items);
    console.log(`🤖 AI predicted prep time: ${predicted_time} mins`);

    const order = await createOrder(customer_id, total_price, items, predicted_time);

    const io = req.app.get('io');
    io.to('kitchen').emit('new_order', order);
    io.to('pos').emit('new_order', order);

    res.status(201).json({ success: true, order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to place order' });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await getAllOrders();
    res.json({ success: true, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await updateOrderStatus(id, status);

    const io = req.app.get('io');
    io.to('kitchen').emit('order_updated', order);
    io.to('pos').emit('order_updated', order);
    io.to('customer').emit('order_updated', order);

    res.json({ success: true, order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update status' });
  }
};

const getCustomerOrders = async (req, res) => {
  try {
    const { customer_id } = req.params;
    const result = await pool.query(
      `SELECT * FROM orders WHERE customer_id = $1 ORDER BY created_at DESC`,
      [customer_id]
    );
    res.json({ success: true, orders: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

const getOrderItems = async (req, res) => {
  try {
    const { id } = req.params;
    const orderResult = await pool.query(
      `SELECT o.*, u.name as customer_name 
       FROM orders o
       LEFT JOIN users u ON o.customer_id = u.id
       WHERE o.id = $1`,
      [id]
    );
    const itemsResult = await pool.query(
      `SELECT oi.*, m.name as item_name, m.category
       FROM order_items oi
       JOIN menu_items m ON oi.menu_item_id = m.id
       WHERE oi.order_id = $1`,
      [id]
    );
    res.json({
      success: true,
      order: orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch order details' });
  }
};

module.exports = { placeOrder, getOrders, updateStatus, getCustomerOrders, getOrderItems };