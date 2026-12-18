const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const { findResearchGap } = require('../lib/researchGap');

const router = express.Router();
router.use(auth);

const findPaper = db.prepare(
  'SELECT id, title, text FROM papers WHERE id = ? AND user_id = ?'
);

const parseId = (raw) => {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// POST /api/research-gap  body: { paperId1, paperId2 }
router.post('/', async (req, res, next) => {
  const id1 = parseId(req.body?.paperId1 ?? req.body?.paper1);
  const id2 = parseId(req.body?.paperId2 ?? req.body?.paper2);

  if (!id1 || !id2) {
    return res.status(400).json({
      error: 'Two paper ids are required: "paperId1" and "paperId2".',
    });
  }
  if (id1 === id2) {
    return res.status(400).json({ error: 'Please select two different papers.' });
  }

  const paperA = findPaper.get(id1, req.user.id);
  const paperB = findPaper.get(id2, req.user.id);
  if (!paperA || !paperB) {
    return res.status(404).json({ error: 'Paper not found.' });
  }

  if (!paperA.text?.trim() || !paperB.text?.trim()) {
    return res.status(400).json({ error: 'One of the selected papers has no extracted text.' });
  }

  try {
    const { result, provider } = await findResearchGap(paperA, paperB);
    db.prepare(
      'INSERT INTO gap_analyses (user_id, paper_id_1, paper_id_2, score, provider) VALUES (?, ?, ?, ?, ?)'
    ).run(req.user.id, paperA.id, paperB.id, result?.score ?? null, provider ?? null);
    res.json({
      provider,
      result,
      papers: [
        { id: paperA.id, title: paperA.title },
        { id: paperB.id, title: paperB.title },
      ],
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
