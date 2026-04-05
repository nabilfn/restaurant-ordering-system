const pool = require('../config/db');

const getAllMenuItems = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM menu_items ORDER BY category, name');
    res.json({ success: true, items: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch menu items' });
  }
};

const createMenuItem = async (req, res) => {
  try {
    const { name, price, category, prep_time_estimate } = req.body;
    const result = await pool.query(
      `INSERT INTO menu_items (name, price, category, is_available, prep_time_estimate)
       VALUES ($1, $2, $3, true, $4) RETURNING *`,
      [name, price, category, prep_time_estimate]
    );
    res.status(201).json({ success: true, item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to create menu item' });
  }
};

const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category, prep_time_estimate } = req.body;
    const result = await pool.query(
      `UPDATE menu_items SET name=$1, price=$2, category=$3, prep_time_estimate=$4
       WHERE id=$5 RETURNING *`,
      [name, price, category, prep_time_estimate, id]
    );
    res.json({ success: true, item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update menu item' });
  }
};

const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM menu_items WHERE id=$1', [id]);
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete menu item' });
  }
};

const toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE menu_items SET is_available = NOT is_available WHERE id=$1 RETURNING *`,
      [id]
    );
    res.json({ success: true, item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to toggle availability' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ success: true, users: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

module.exports = { getAllMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability, getAllUsers };