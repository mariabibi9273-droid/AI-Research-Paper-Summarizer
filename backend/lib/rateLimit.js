/**
 * Small in-memory fixed-window rate limiter. No external store needed for a
 * single-process app; swap for Redis if the API is ever scaled out.
 */
function rateLimit({ windowMs = 15 * 60 * 1000, max = 300, keyPrefix = 'api' } = {}) {
  const hits = new Map();

  return function limitingMiddleware(req, res, next) {
    const now = Date.now();
    const key = `${keyPrefix}:${req.ip}`;
    let entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - entry.count));

    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    // Keep the map from growing forever on a long-running process.
    if (hits.size > 5000) {
      for (const [storedKey, storedEntry] of hits) {
        if (now > storedEntry.resetAt) hits.delete(storedKey);
      }
    }

    next();
  };
}

module.exports = rateLimit;
