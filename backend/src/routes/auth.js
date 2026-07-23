const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const pool = require('../db');

// In-memory store for reset tokens { token -> { userId, email, expiresAt } }
const resetTokens = new Map();

// Helper: generate token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password } = req.body;

    try {
      // Check if email already exists
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ success: false, message: 'Email already registered. Please log in.' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const result = await pool.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
        [name, email, hashedPassword]
      );

      const user = result.rows[0];
      const token = generateToken(user);

      res.status(201).json({
        success: true,
        message: 'Account created successfully!',
        data: { token, user: { id: user.id, name: user.name, email: user.email } },
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ success: false, message: 'Registration failed. Try again.' });
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // Find user
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      if (result.rows.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const user = result.rows[0];

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const token = generateToken(user);

      res.json({
        success: true,
        message: `Welcome back, ${user.name}!`,
        data: { token, user: { id: user.id, name: user.name, email: user.email } },
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ success: false, message: 'Login failed. Try again.' });
    }
  }
);

// GET /api/auth/me — get current user info
router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch user.' });
  }
});

module.exports = router;

// GET /api/auth/me — get current user info
router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch user.' });
  }
});

// POST /api/auth/forgot-password
// Accepts email, returns a reset token (valid 15 minutes)
router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Valid email is required').normalizeEmail()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { email } = req.body;

    try {
      const result = await pool.query('SELECT id, name, email FROM users WHERE email = $1', [email]);

      // Always respond the same way — don't reveal if email exists
      if (result.rows.length === 0) {
        return res.json({
          success: true,
          message: 'If that email is registered, a reset code has been generated.',
          data: null,
        });
      }

      const user = result.rows[0];

      // Generate a 6-digit code
      const resetCode = crypto.randomInt(100000, 999999).toString();
      const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes

      // Store in memory (keyed by email)
      resetTokens.set(email, { userId: user.id, code: resetCode, expiresAt });

      // In a real app you'd email this. Here we return it directly for local use.
      res.json({
        success: true,
        message: 'Reset code generated successfully.',
        data: { resetCode, expiresMinutes: 15, name: user.name },
      });
    } catch (err) {
      console.error('Forgot password error:', err);
      res.status(500).json({ success: false, message: 'Failed to process request.' });
    }
  }
);

// POST /api/auth/reset-password
// Accepts email + resetCode + newPassword
router.post(
  '/reset-password',
  [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('resetCode').notEmpty().withMessage('Reset code is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { email, resetCode, newPassword } = req.body;

    try {
      const stored = resetTokens.get(email);

      if (!stored) {
        return res.status(400).json({ success: false, message: 'No reset code found. Please request a new one.' });
      }

      if (Date.now() > stored.expiresAt) {
        resetTokens.delete(email);
        return res.status(400).json({ success: false, message: 'Reset code has expired. Please request a new one.' });
      }

      if (stored.code !== resetCode.trim()) {
        return res.status(400).json({ success: false, message: 'Invalid reset code. Please check and try again.' });
      }

      // Hash new password and update
      const hashedPassword = await bcrypt.hash(newPassword, 12);
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, stored.userId]);

      // Clean up token
      resetTokens.delete(email);

      res.json({ success: true, message: 'Password reset successfully! You can now log in.' });
    } catch (err) {
      console.error('Reset password error:', err);
      res.status(500).json({ success: false, message: 'Failed to reset password.' });
    }
  }
);

module.exports = router;
