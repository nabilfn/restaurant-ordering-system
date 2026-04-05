const pool = require('../config/db');

// Revenue over time (last 7 days)
const getRevenueOverTime = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        SUM(total_price) as revenue,
        COUNT(*) as orders
      FROM orders
      WHERE status = 'completed'
        AND created_at >= NOW() - INTERVAL '7 days'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch revenue data' });
  }
};

// Orders per hour today
const getOrdersPerHour = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as orders
      FROM orders
      WHERE DATE(created_at) = CURRENT_DATE
      GROUP BY hour
      ORDER BY hour ASC
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch hourly data' });
  }
};

// Most popular items
const getPopularItems = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        m.name,
        m.category,
        SUM(oi.quantity) as total_ordered,
        SUM(oi.price) as total_revenue
      FROM order_items oi
      JOIN menu_items m ON oi.menu_item_id = m.id
      GROUP BY m.id, m.name, m.category
      ORDER BY total_ordered DESC
      LIMIT 5
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch popular items' });
  }
};

// Overall stats
const getOverallStats = async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status = 'completed') as total_completed,
        COUNT(*) FILTER (WHERE DATE(created_at) = CURRENT_DATE) as today_orders,
        SUM(total_price) FILTER (WHERE status = 'completed') as total_revenue,
        SUM(total_price) FILTER (WHERE status = 'completed' AND DATE(created_at) = CURRENT_DATE) as today_revenue,
        AVG(predicted_ready_time) FILTER (WHERE predicted_ready_time IS NOT NULL) as avg_prep_time
      FROM orders
    `);
    res.json({ success: true, data: stats.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

module.exports = { getRevenueOverTime, getOrdersPerHour, getPopularItems, getOverallStats };