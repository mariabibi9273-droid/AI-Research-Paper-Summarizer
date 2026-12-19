const express = require('express');
const cors = require('cors');
const compression = require('compression');
require('dotenv').config();

const db = require('./db');
const authRoutes = require('./routes/auth');
const paperRoutes = require('./routes/papers');
const compareRoutes = require('./routes/compare');
const citationRoutes = require('./routes/citations');
const researchGapRoutes = require('./routes/researchGap');
const contactRoutes = require('./routes/contact');
const dashboardRoutes = require('./routes/dashboard');
const rateLimit = require('./lib/rateLimit');

const app = express();
app.disable('x-powered-by');

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : {}));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Compress JSON responses over 1KB (list/detail responses benefit most)
app.use(compression());
app.use(express.json({ limit: '1mb' }));

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;

app.use(
  rateLimit({
    windowMs,
    max: Number(process.env.RATE_LIMIT_MAX) || 600,
    keyPrefix: 'api',
  })
);

app.get('/api/health', (req, res) => {
  const { ok } = db.prepare('SELECT 1 AS ok').get();
  res.json({ ok: ok === 1 });
});

app.use(
  '/api/auth',
  rateLimit({
    windowMs,
    max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 60,
    keyPrefix: 'auth',
  }),
  authRoutes
);
app.use(
  '/api/papers/import',
  rateLimit({
    windowMs,
    max: Number(process.env.IMPORT_RATE_LIMIT_MAX) || 20,
    keyPrefix: 'import',
  })
);
app.use('/api/papers', paperRoutes);
app.use('/api/compare', compareRoutes);
app.use('/api/citations', citationRoutes);
app.use('/api/research-gap', researchGapRoutes);
app.use(
  '/api/contact',
  rateLimit({
    windowMs,
    max: Number(process.env.CONTACT_RATE_LIMIT_MAX) || 20,
    keyPrefix: 'contact',
  }),
  contactRoutes
);
app.use('/api/dashboard', dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body too large.' });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
