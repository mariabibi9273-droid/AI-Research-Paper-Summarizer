const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const DAY_MS = 24 * 60 * 60 * 1000;

const countPapers = db.prepare('SELECT COUNT(*) AS n FROM papers WHERE user_id = ?');
const countSummaries = db.prepare(
  'SELECT COUNT(*) AS n FROM papers WHERE user_id = ? AND summary IS NOT NULL'
);
const countFavorites = db.prepare(
  'SELECT COUNT(*) AS n FROM papers WHERE user_id = ? AND is_favorite = 1'
);
const countGapAnalyses = db.prepare(
  'SELECT COUNT(*) AS n FROM gap_analyses WHERE user_id = ?'
);
const countPapersThisWeek = db.prepare(
  "SELECT COUNT(*) AS n FROM papers WHERE user_id = ? AND datetime(created_at) >= datetime('now', '-7 days')"
);
const countSummariesThisWeek = db.prepare(
  "SELECT COUNT(*) AS n FROM papers WHERE user_id = ? AND summary IS NOT NULL AND summary_updated_at IS NOT NULL AND datetime(summary_updated_at) >= datetime('now', '-7 days')"
);
const countGapsThisWeek = db.prepare(
  "SELECT COUNT(*) AS n FROM gap_analyses WHERE user_id = ? AND datetime(created_at) >= datetime('now', '-7 days')"
);
const listPaperTimestamps = db.prepare(
  'SELECT created_at FROM papers WHERE user_id = ?'
);
const listRecentPapers = db.prepare(`
  SELECT id, title, authors, year, venue, is_favorite, summary, created_at
  FROM papers
  WHERE user_id = ?
  ORDER BY datetime(created_at) DESC, id DESC
  LIMIT 5
`);

const parseUtcDate = (value) => new Date(`${String(value).replace(' ', 'T')}Z`);

const startOfUtcDay = (date) =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

// Buckets paper uploads into `bucketCount` equal ranges covering the last `days`.
const buildActivity = (timestamps, now, days, bucketCount) => {
  const todayStart = startOfUtcDay(now);
  const rangeStart = todayStart - (days - 1) * DAY_MS;
  const bucketDays = days / bucketCount;
  const bucketMs = bucketDays * DAY_MS;
  const values = Array(bucketCount).fill(0);

  for (const stamp of timestamps) {
    const time = stamp.getTime();
    if (Number.isNaN(time) || time < rangeStart || time >= todayStart + DAY_MS) continue;
    const index = Math.min(bucketCount - 1, Math.floor((time - rangeStart) / bucketMs));
    values[index] += 1;
  }

  const labels = values.map((_, index) =>
    new Date(rangeStart + index * bucketMs).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    })
  );

  return { labels, values };
};

// GET /api/dashboard — real stats, activity chart data and recent papers for the user
router.get('/', (req, res) => {
  const userId = req.user.id;
  const now = new Date();
  const timestamps = listPaperTimestamps
    .all(userId)
    .map((row) => parseUtcDate(row.created_at))
    .filter((date) => !Number.isNaN(date.getTime()));

  const stats = {
    totalPapers: countPapers.get(userId).n,
    totalSummaries: countSummaries.get(userId).n,
    totalFavorites: countFavorites.get(userId).n,
    totalGapAnalyses: countGapAnalyses.get(userId).n,
    papersThisWeek: countPapersThisWeek.get(userId).n,
    summariesThisWeek: countSummariesThisWeek.get(userId).n,
    gapsThisWeek: countGapsThisWeek.get(userId).n,
  };

  const recentPapers = listRecentPapers.all(userId).map((row) => ({
    id: row.id,
    title: row.title,
    authors: row.authors,
    year: row.year,
    venue: row.venue,
    isFavorite: row.is_favorite === 1,
    hasSummary: row.summary != null,
    createdAt: row.created_at,
  }));

  res.json({
    stats,
    activity: {
      '7D': buildActivity(timestamps, now, 7, 7),
      '30D': buildActivity(timestamps, now, 30, 6),
      '90D': buildActivity(timestamps, now, 90, 6),
    },
    recentPapers,
  });
});

module.exports = router;
