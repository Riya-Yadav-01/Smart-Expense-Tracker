const express = require('express');
const router = express.Router();
const pool = require('../db');
const { generateInsights } = require('../services/aiService');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// POST generate AI report
router.post('/generate', async (req, res) => {
  try {
    const userId = req.user.id;

    const expensesResult = await pool.query(
      `SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC`, [userId]
    );

    const totalResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM expenses WHERE user_id=$1`, [userId]
    );
    const categoryResult = await pool.query(
      `SELECT category, SUM(amount) as total, COUNT(*) as count
       FROM expenses WHERE user_id=$1 GROUP BY category ORDER BY total DESC`, [userId]
    );
    const monthlyResult = await pool.query(
      `SELECT TO_CHAR(date, 'YYYY-MM') as month, SUM(amount) as total, COUNT(*) as count
       FROM expenses WHERE user_id=$1 GROUP BY month ORDER BY month DESC LIMIT 12`, [userId]
    );

    const summary = {
      total: totalResult.rows[0],
      byCategory: categoryResult.rows,
      byMonth: monthlyResult.rows,
    };

    const insights = await generateInsights(expensesResult.rows, summary);

    const reportResult = await pool.query(
      `INSERT INTO ai_reports (user_id, report_data) VALUES ($1, $2) RETURNING *`,
      [userId, JSON.stringify({ insights, summary, generatedAt: new Date() })]
    );

    res.json({
      success: true,
      data: {
        reportId: reportResult.rows[0].id,
        insights,
        summary,
        expenseCount: expensesResult.rows.length,
        generatedAt: reportResult.rows[0].generated_at,
      },
    });
  } catch (err) {
    console.error('Report error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to generate report' });
  }
});

// GET latest report
router.get('/latest', async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT * FROM ai_reports WHERE user_id=$1 ORDER BY generated_at DESC LIMIT 1`, [userId]
    );
    if (result.rows.length === 0) return res.json({ success: true, data: null });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch report' });
  }
});

module.exports = router;
