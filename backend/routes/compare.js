const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const { comparePapers } = require('../lib/compare');

const router = express.Router();

const findPaper = db.prepare('SELECT * FROM papers WHERE id = ? AND user_id = ?');

const parseId = (raw) => {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const toComparePaper = (row) => ({
  id: row.id,
  title: row.title,
  authors: row.authors,
  year: row.year,
  venue: row.venue,
  isFavorite: row.is_favorite === 1,
  hasSummary: row.summary != null,
  createdAt: row.created_at,
});

router.use(auth);

// POST /api/compare — body: { paperId1, paperId2 }
router.post('/', async (req, res, next) => {
  const id1 = parseId(req.body?.paperId1);
  const id2 = parseId(req.body?.paperId2);

  if (!id1 || !id2) {
    return res.status(400).json({ error: 'Two paper IDs are required.' });
  }
  if (id1 === id2) {
    return res.status(400).json({ error: 'Please select two different papers.' });
  }

  const paperA = findPaper.get(id1, req.user.id);
  const paperB = findPaper.get(id2, req.user.id);
  if (!paperA || !paperB) {
    return res.status(404).json({ error: 'Paper not found.' });
  }

  try {
    const { similarity, result, provider } = await comparePapers(paperA, paperB);
    res.json({
      provider,
      similarity,
      papers: [toComparePaper(paperA), toComparePaper(paperB)],
      result,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
