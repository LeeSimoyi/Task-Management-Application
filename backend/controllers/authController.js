const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.register = async (req, res) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (fullName.length < 2 || fullName.length > 100)
      return res.status(400).json({ message: 'Full name must be 2–100 characters.' });
    if (!EMAIL_RE.test(email) || email.length > 150)
      return res.status(400).json({ message: 'Enter a valid email address.' });
    if (password.length < 6 || password.length > 72)
      return res.status(400).json({ message: 'Password must be 6–72 characters.' });

    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });

    const hash = await bcrypt.hash(password, 10);
    await db.execute('INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)', [fullName, email, hash]);
    res.status(201).json({ message: 'Account created. You can now log in.' });
  } catch (err) {
    if (String(err.code).startsWith('SQLITE_CONSTRAINT'))
      return res.status(409).json({ message: 'An account with this email already exists.' });
    console.error(err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });

    const [rows] = await db.execute('SELECT id, full_name, email, password, created_at FROM users WHERE email = ?', [email]);
    const user = rows[0];
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) return res.status(401).json({ message: 'Incorrect email or password.' });

    res.json({
      token: signToken(user.id),
      user: { id: user.id, fullName: user.full_name, email: user.email, createdAt: user.created_at },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

exports.me = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT id, full_name, email, created_at FROM users WHERE id = ?', [req.userId]);
    if (!rows.length) return res.status(404).json({ message: 'User not found.' });
    const u = rows[0];
    res.json({ user: { id: u.id, fullName: u.full_name, email: u.email, createdAt: u.created_at } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};
