const jwt = require('jsonwebtoken');
const db = require('../db');

const findUserById = db.prepare(
  'SELECT id, name, email, created_at FROM users WHERE id = ?'
);

module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }

  const user = findUserById.get(Number(payload.sub));
  if (!user) {
    return res.status(401).json({ error: 'Account no longer exists.' });
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at,
  };
  next();
};
