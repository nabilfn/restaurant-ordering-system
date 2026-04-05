const pool = require('../config/db');

const createOrder = async (customer_id, total_price, items, predicted_ready_time = null) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const orderResult = await client.query(
      `INSERT INTO orders (customer_id, total_price, predicted_ready_time) 
       VALUES ($1, $2, $3) RETURNING *`,
      [customer_id, total_price, predicted_ready_time]
    );
    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, quantity, price) 
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.menu_item_id, item.quantity, item.price]
      );
    }

    await client.query('COMMIT');
    return order;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getAllOrders = async () => {
  const result = await pool.query(
    `SELECT * FROM orders ORDER BY created_at DESC`
  );
  return result.rows;
};

const updateOrderStatus = async (order_id, status) => {
  const result = await pool.query(
    `UPDATE orders SET status = $1 WHERE id = $2 RETURNING *`,
    [status, order_id]
  );
  return result.rows[0];
};

module.exports = { createOrder, getAllOrders, updateOrderStatus };