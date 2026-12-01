const express = require('express');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { protect } = require('../middleware/auth');

const router = express.Router();

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
  token: generateToken(user._id),
});

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    // Type-check first: a non-string email (object/array/number) used to crash
    // on .toLowerCase() below and surface as a 500.
    if (
      typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password
    ) {
      return res.status(400).json({ message: 'Name, email and password are required and must be strings' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'User already exists with this email' });

    const user = await User.create({ name, email, password });
    res.status(201).json(userResponse(user));
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    // Type-check first: a non-string email crashed on .toLowerCase() and a
    // non-string password made bcrypt.compare throw — both surfaced as 500s.
    if (typeof email !== 'string' || !email || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Email and password are required and must be strings' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (user && (await user.matchPassword(password))) {
      return res.json(userResponse(user));
    }
    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/profile
router.get('/profile', protect, (req, res) => {
  const { _id, name, email, isAdmin } = req.user;
  res.json({ _id, name, email, isAdmin });
});

module.exports = router;
