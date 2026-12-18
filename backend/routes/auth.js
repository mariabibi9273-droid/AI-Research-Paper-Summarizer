const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
const SALT_ROUNDS = 12;

const insertUser = db.prepare(
  'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
);
const findUserByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
const findUserById = db.prepare(
  'SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?'
);
const updateUserNameEmail = db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?');
const updateUserPassword = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');

const DEFAULT_PREFERENCES = {
  email: true,
  weekly: true,
  citations: false,
  autoSave: true,
};

const findPreferences = db.prepare(
  'SELECT email_notifications, weekly_digest, citation_alerts, auto_save_summaries FROM user_preferences WHERE user_id = ?'
);
const upsertPreferences = db.prepare(`
  INSERT INTO user_preferences
    (user_id, email_notifications, weekly_digest, citation_alerts, auto_save_summaries)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(user_id) DO UPDATE SET
    email_notifications = excluded.email_notifications,
    weekly_digest = excluded.weekly_digest,
    citation_alerts = excluded.citation_alerts,
    auto_save_summaries = excluded.auto_save_summaries
`);

const getPreferences = (userId) => {
  const row = findPreferences.get(userId);
  if (!row) return { ...DEFAULT_PREFERENCES };
  return {
    email: row.email_notifications === 1,
    weekly: row.weekly_digest === 1,
    citations: row.citation_alerts === 1,
    autoSave: row.auto_save_summaries === 1,
  };
};

const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.created_at ?? user.createdAt,
  preferences: getPreferences(user.id),
});

const signToken = (user) =>
  jwt.sign(
    { sub: String(user.id), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

router.post('/signup', async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email =
    typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }
  if (password.length > 128) {
    return res.status(400).json({ error: 'Password is too long.' });
  }

  if (findUserByEmail.get(email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let info;
  try {
    info = insertUser.run(name, email, passwordHash);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    throw err;
  }

  const user = { id: info.lastInsertRowid, name, email };
  res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
});

router.post('/login', async (req, res) => {
  const email =
    typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = findUserByEmail.get(email);
  const passwordOk = user ? await bcrypt.compare(password, user.password_hash) : false;

  if (!passwordOk) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  res.json({ token: signToken(user), user: toPublicUser(user) });
});

router.get('/me', auth, (req, res) => {
  res.json({ user: { ...req.user, preferences: getPreferences(req.user.id) } });
});

// PATCH /api/auth/me — update name and/or email
router.patch('/me', auth, (req, res) => {
  const body = req.body || {};
  const updates = [];
  const params = [];

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (name.length > 80) {
      return res.status(400).json({ error: 'Name is too long.' });
    }
    updates.push('name = ?');
    params.push(name);
  }

  if (body.email !== undefined) {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const existing = findUserByEmail.get(email);
    if (existing && existing.id !== req.user.id) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    updates.push('email = ?');
    params.push(email);
  }

  if (!updates.length) {
    return res.status(400).json({ error: 'Nothing to update. Provide "name" and/or "email".' });
  }

  try {
    params.push(req.user.id);
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    throw err;
  }

  const user = findUserById.get(req.user.id);
  res.json({ user: toPublicUser(user) });
});

// PATCH /api/auth/password — change password (400 on wrong current password, never 401)
router.patch('/password', auth, async (req, res) => {
  const body = req.body || {};
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Please fill in both password fields.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  if (newPassword.length > 128) {
    return res.status(400).json({ error: 'Password is too long.' });
  }

  const user = findUserById.get(req.user.id);
  if (!user) {
    return res.status(401).json({ error: 'Account no longer exists.' });
  }

  const passwordOk = await bcrypt.compare(currentPassword, user.password_hash);
  if (!passwordOk) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  const hash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  updateUserPassword.run(hash, req.user.id);
  res.json({ ok: true, message: 'Password updated successfully.' });
});

// PATCH /api/auth/preferences — save notification preferences
router.patch('/preferences', auth, (req, res) => {
  const body = req.body || {};
  const keys = ['email', 'weekly', 'citations', 'autoSave'];
  const next = getPreferences(req.user.id);
  let touched = false;

  for (const key of keys) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== 'boolean') {
      return res.status(400).json({ error: `"${key}" must be true or false.` });
    }
    next[key] = body[key];
    touched = true;
  }

  if (!touched) {
    return res
      .status(400)
      .json({ error: 'No valid preferences provided (email, weekly, citations, autoSave).' });
  }

  upsertPreferences.run(
    req.user.id,
    next.email ? 1 : 0,
    next.weekly ? 1 : 0,
    next.citations ? 1 : 0,
    next.autoSave ? 1 : 0
  );
  res.json({ preferences: next });
});

module.exports = router;
