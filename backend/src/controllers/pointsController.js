const pool = require('../config/db');

// Get user points balance
const getPoints = async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await pool.query(
      'SELECT points FROM users WHERE id = $1',
      [user_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, points: result.rows[0].points });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch points' });
  }
};

// Get points transaction history
const getPointsHistory = async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await pool.query(
      `SELECT pt.*, o.total_price 
       FROM points_transactions pt
       LEFT JOIN orders o ON pt.order_id = o.id
       WHERE pt.user_id = $1
       ORDER BY pt.created_at DESC`,
      [user_id]
    );
    res.json({ success: true, transactions: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch history' });
  }
};

// Earn points after order
const earnPoints = async (req, res) => {
  try {
    const { user_id, order_id, total_price } = req.body;

    // 1 point per RM1 spent
    const pointsEarned = Math.floor(Number(total_price));

    // Update user points
    await pool.query(
      'UPDATE users SET points = points + $1 WHERE id = $2',
      [pointsEarned, user_id]
    );

    // Update order
    await pool.query(
      'UPDATE orders SET points_earned = $1 WHERE id = $2',
      [pointsEarned, order_id]
    );

    // Record transaction
    await pool.query(
      `INSERT INTO points_transactions (user_id, order_id, points, type, description)
       VALUES ($1, $2, $3, 'earned', $4)`,
      [user_id, order_id, pointsEarned, `Earned from Order #${order_id}`]
    );

    // Get updated balance
    const result = await pool.query('SELECT points FROM users WHERE id = $1', [user_id]);

    res.json({ success: true, points_earned: pointsEarned, total_points: result.rows[0].points });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to earn points' });
  }
};

// Redeem points for discount
const redeemPoints = async (req, res) => {
  try {
    const { user_id, points_to_redeem, order_id } = req.body;

    // Check user has enough points
    const userResult = await pool.query('SELECT points FROM users WHERE id = $1', [user_id]);
    const currentPoints = userResult.rows[0].points;

    if (currentPoints < points_to_redeem) {
      return res.status(400).json({ success: false, message: 'Insufficient points' });
    }

    // 1 point = RM0.01 discount
    const discount = points_to_redeem * 0.01;

    // Deduct points
    await pool.query(
      'UPDATE users SET points = points - $1 WHERE id = $2',
      [points_to_redeem, user_id]
    );

    // Update order
    await pool.query(
      'UPDATE orders SET points_used = $1 WHERE id = $2',
      [points_to_redeem, order_id]
    );

    // Record transaction
    await pool.query(
      `INSERT INTO points_transactions (user_id, order_id, points, type, description)
       VALUES ($1, $2, $3, 'redeemed', $4)`,
      [user_id, order_id, points_to_redeem, `Redeemed for Order #${order_id}`]
    );

    const updatedResult = await pool.query('SELECT points FROM users WHERE id = $1', [user_id]);

    res.json({
      success: true,
      discount,
      points_used: points_to_redeem,
      remaining_points: updatedResult.rows[0].points
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to redeem points' });
  }
};

module.exports = { getPoints, getPointsHistory, earnPoints, redeemPoints };