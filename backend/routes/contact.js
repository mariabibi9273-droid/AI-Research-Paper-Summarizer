const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

const SUBJECTS = new Set([
  'General question',
  'Account help',
  'Upload issue',
  'AI summary feedback',
  'Technical problem',
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const insertMessage = db.prepare(
  'INSERT INTO contact_messages (user_id, name, email, subject, message) VALUES (?, ?, ?, ?, ?)'
);
const findMessage = db.prepare('SELECT * FROM contact_messages WHERE id = ? AND user_id = ?');

const clean = (value) =>
  typeof value === 'string' ? value.replace(/\u0000/g, '').trim() : '';

router.use(auth);

// POST /api/contact — store a support message for the logged-in user
router.post('/', (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email);
  const subject = clean(req.body?.subject);
  const message = clean(req.body?.message);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'Name, email, subject and message are all required.' });
  }
  if (name.length > 120) {
    return res.status(400).json({ error: 'Name must be 120 characters or fewer.' });
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!SUBJECTS.has(subject)) {
    return res.status(400).json({ error: 'Please choose a valid subject.' });
  }
  if (message.length < 5) {
    return res.status(400).json({ error: 'Message must be at least 5 characters.' });
  }
  if (message.length > 5000) {
    return res.status(400).json({ error: 'Message must be 5000 characters or fewer.' });
  }

  const result = insertMessage.run(req.user.id, name, email, subject, message);
  const saved = findMessage.get(result.lastInsertRowid, req.user.id);

  res.status(201).json({
    ok: true,
    ticketId: saved.id,
    status: saved.status,
    createdAt: saved.created_at,
  });
});

module.exports = router;
