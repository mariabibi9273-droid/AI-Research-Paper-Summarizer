const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const { getCitationNetwork, OpenAlexError } = require('../lib/openAlex');

const router = express.Router();

const findPaper = db.prepare('SELECT * FROM papers WHERE id = ? AND user_id = ?');

const parseId = (raw) => {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const toPaper = (row) => ({
  id: row.id,
  title: row.title,
  authors: row.authors,
  year: row.year,
  venue: row.venue,
  fileName: row.file_path ? row.file_path.split('/').pop() : null,
  isFavorite: row.is_favorite === 1,
  hasSummary: row.summary != null,
  createdAt: row.created_at,
});

router.use(auth);

// GET /api/citations/:paperId?limit=6 — OpenAlex references + citing works for a user's paper
router.get('/:paperId', async (req, res, next) => {
  const paperId = parseId(req.params.paperId);
  if (!paperId) return res.status(404).json({ error: 'Paper not found.' });

  const paper = findPaper.get(paperId, req.user.id);
  if (!paper) return res.status(404).json({ error: 'Paper not found.' });

  const rawLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(rawLimit) ? Math.min(10, Math.max(1, rawLimit)) : 6;

  try {
    const network = await getCitationNetwork(paper, { limit });
    res.json({ paper: toPaper(paper), ...network });
  } catch (err) {
    if (err instanceof OpenAlexError) {
      return res.status(err.status >= 400 && err.status < 600 ? err.status : 502).json({
        error: err.message,
      });
    }
    next(err);
  }
});

module.exports = router;
