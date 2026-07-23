const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');

// All expense routes require authentication
router.use(authMiddleware);

// GET all expenses for logged-in user
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { category, startDate, endDate, limit = 100 } = req.query;

    let query = `SELECT * FROM expenses WHERE user_id = $1`;
    const params = [userId];
    let idx = 2;

    if (category) { query += ` AND category = $${idx++}`; params.push(category); }
    if (startDate) { query += ` AND date >= $${idx++}`; params.push(startDate); }
    if (endDate)   { query += ` AND date <= $${idx++}`; params.push(endDate); }

    query += ` ORDER BY date DESC LIMIT $${idx}`;
    params.push(parseInt(limit));

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch expenses' });
  }
});

// GET summary
router.get('/summary', async (req, res) => {
  try {
    const userId = req.user.id;

    const totalResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM expenses WHERE user_id=$1`,
      [userId]
    );
    const categoryResult = await pool.query(
      `SELECT category, SUM(amount) as total, COUNT(*) as count
       FROM expenses WHERE user_id=$1 GROUP BY category ORDER BY total DESC`,
      [userId]
    );
    const monthlyResult = await pool.query(
      `SELECT TO_CHAR(date, 'YYYY-MM') as month, SUM(amount) as total, COUNT(*) as count
       FROM expenses WHERE user_id=$1 GROUP BY month ORDER BY month DESC LIMIT 12`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        total: totalResult.rows[0],
        byCategory: categoryResult.rows,
        byMonth: monthlyResult.rows,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch summary' });
  }
});

// POST create expense
router.post(
  '/',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be positive'),
    body('category').notEmpty().withMessage('Category is required'),
    body('date').isDate().withMessage('Valid date is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const userId = req.user.id;
      const { title, amount, category, description, date } = req.body;

      const result = await pool.query(
        `INSERT INTO expenses (user_id, title, amount, category, description, date)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [userId, title, amount, category, description || '', date]
      );

      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: 'Failed to create expense' });
    }
  }
);

// PUT update expense
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, amount, category, description, date } = req.body;

    const result = await pool.query(
      `UPDATE expenses SET title=$1, amount=$2, category=$3, description=$4, date=$5
       WHERE id=$6 AND user_id=$7 RETURNING *`,
      [title, amount, category, description, date, id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update expense' });
  }
});

// DELETE expense
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'DELETE FROM expenses WHERE id=$1 AND user_id=$2 RETURNING *',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete expense' });
  }
});

module.exports = router;
