const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const db = require('../db');
const auth = require('../middleware/auth');
const { generateSummary } = require('../lib/summarizer');
const { rankRelated } = require('../lib/similarity');
const { extractPdf } = require('../lib/pdfText');
const { importPaper, ImportError } = require('../lib/paperImport');
const { extractDoi } = require('../lib/openAlex');

const router = express.Router();
const backendRoot = path.resolve(__dirname, '..');
const uploadsRoot = path.resolve(backendRoot, process.env.UPLOAD_DIR || './uploads');
const maxMb = Number(process.env.MAX_FILE_MB) || 50;
const maxBytes = maxMb * 1024 * 1024;

fs.mkdirSync(uploadsRoot, { recursive: true });

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const dir = path.join(uploadsRoot, String(req.user.id));
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase() || '.pdf';
    const base =
      path
        .basename(file.originalname, path.extname(file.originalname))
        .replace(/[^a-z0-9-_]+/gi, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'paper';
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${base}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: maxBytes, files: 1 },
  fileFilter(req, file, cb) {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      path.extname(file.originalname).toLowerCase() === '.pdf';
    if (!isPdf) return cb(new Error('Only PDF files are allowed.'));
    cb(null, true);
  },
});

function uploadPdf(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: `File too large. Maximum ${maxMb}MB allowed.` });
      }
      return res.status(400).json({ error: err.message });
    }
    return res.status(400).json({ error: err.message || 'Upload failed.' });
  });
}

const insertPaper = db.prepare(
  'INSERT INTO papers (user_id, title, authors, year, venue, file_path, text, doi) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);
const findPaper = db.prepare('SELECT * FROM papers WHERE id = ? AND user_id = ?');
const findPaperById = db.prepare('SELECT * FROM papers WHERE id = ?');
const listUserPapers = db.prepare(
  'SELECT * FROM papers WHERE user_id = ? ORDER BY datetime(created_at) DESC, id DESC'
);
const deletePaper = db.prepare('DELETE FROM papers WHERE id = ? AND user_id = ?');
const updateFavorite = db.prepare(
  'UPDATE papers SET is_favorite = ? WHERE id = ? AND user_id = ?'
);
const updateSummary = db.prepare(
  "UPDATE papers SET summary = ?, summary_updated_at = datetime('now') WHERE id = ? AND user_id = ?"
);

const escapeLike = (value) => value.replace(/[\\%_]/g, (ch) => `\\${ch}`);

const toPaper = (row, { includeText = false } = {}) => ({
  id: row.id,
  title: row.title,
  authors: row.authors,
  year: row.year,
  venue: row.venue,
  doi: row.doi || null,
  fileName: row.file_path ? path.basename(row.file_path) : null,
  isFavorite: row.is_favorite === 1,
  hasSummary: row.summary != null,
  summary: (includeText || row.summary != null) ? row.summary : undefined,
  createdAt: row.created_at,
  ...(includeText ? { text: row.text } : {}),
});

const parseId = (raw) => {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const cleanText = (value, max) => {
  if (value == null) return null;
  const text = String(value).replace(/\u0000/g, '').trim();
  return text ? text.slice(0, max) : null;
};

router.use(auth);

// POST /api/papers — upload a PDF and extract its text
router.post('/', uploadPdf, async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: 'PDF file is required (form field name: "file").' });
  }

  const absPath = req.file.path;
  try {
    const buffer = fs.readFileSync(absPath);
    const { text, info } = await extractPdf(buffer);
    if (!text) {
      fs.rmSync(absPath, { force: true });
      return res.status(400).json({
        error: 'Could not extract text from this PDF. Scanned/image-only PDFs are not supported yet.',
      });
    }

    const infoDict = info.info || {};
    const fallbackTitle = path
      .basename(req.file.originalname, path.extname(req.file.originalname))
      .replace(/[_-]+/g, ' ');
    const dateNode = typeof info.getDateNode === 'function' ? info.getDateNode() : {};
    const createdYear = dateNode.CreationDate
      ? String(dateNode.CreationDate.getFullYear())
      : '';

    const title = cleanText(req.body.title || infoDict.Title || fallbackTitle, 300) || 'Untitled';
    const authors = cleanText(req.body.authors || infoDict.Author, 300);
    const year = cleanText(req.body.year || createdYear, 10);
    const venue = cleanText(req.body.venue, 200);
    const filePath = path.relative(backendRoot, absPath).split(path.sep).join('/');

    const result = insertPaper.run(
      req.user.id,
      title,
      authors,
      year,
      venue,
      filePath,
      text,
      extractDoi(text)
    );
    const paper = findPaper.get(result.lastInsertRowid, req.user.id);

    res.status(201).json({ paper: toPaper(paper, { includeText: true }) });
  } catch (err) {
    fs.rmSync(absPath, { force: true });
    if (err && /pdf/i.test(err.name || '')) {
      return res.status(400).json({ error: 'Could not read this PDF. The file may be corrupt.' });
    }
    next(err);
  }
});

// POST /api/papers/import — add a paper from a DOI or a PDF/arXiv URL
router.post('/import', async (req, res, next) => {
  const body = req.body || {};
  const doi = typeof body.doi === 'string' ? body.doi.trim() : '';
  const url = typeof body.url === 'string' ? body.url.trim() : '';

  if ((!doi && !url) || (doi && url)) {
    return res.status(400).json({ error: 'Provide either a DOI or a PDF/arXiv URL.' });
  }
  if (doi.length > 300 || url.length > 2000) {
    return res.status(400).json({ error: 'Input is too long.' });
  }

  let imported;
  try {
    imported = await importPaper({ doi: doi || null, url: url || null });
  } catch (err) {
    if (err instanceof ImportError) {
      return res.status(err.status >= 400 && err.status < 600 ? err.status : 400).json({
        error: err.message,
      });
    }
    return next(err);
  }

  let filePath = null;
  if (imported.pdfBuffer) {
    const dir = path.join(uploadsRoot, String(req.user.id));
    fs.mkdirSync(dir, { recursive: true });
    const slug =
      String(imported.title || '')
        .replace(/[^a-z0-9-_]+/gi, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'imported-paper';
    const fileName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${slug}.pdf`;
    const absPath = path.join(dir, fileName);
    fs.writeFileSync(absPath, imported.pdfBuffer);
    filePath = path.relative(backendRoot, absPath).split(path.sep).join('/');
  }

  try {
    const result = insertPaper.run(
      req.user.id,
      cleanText(imported.title, 300) || 'Untitled',
      cleanText(imported.authors, 300),
      cleanText(imported.year, 10),
      cleanText(imported.venue, 200),
      filePath,
      imported.text,
      cleanText(imported.doi, 120)
    );
    const paper = findPaper.get(result.lastInsertRowid, req.user.id);
    return res.status(201).json({
      paper: toPaper(paper, { includeText: true }),
      source: {
        kind: doi ? 'doi' : 'url',
        doi: imported.doi || null,
        pdfUrl: imported.pdfUrl || null,
        usedAbstract: Boolean(imported.usedAbstract),
      },
    });
  } catch (err) {
    if (filePath) fs.rmSync(path.resolve(backendRoot, filePath), { force: true });
    return next(err);
  }
});

// GET /api/papers?search=&favorite=true|false&summary=true|false&sort=newest|oldest|title&limit=20&offset=0
router.get('/', (req, res) => {
  const { search, favorite, summary, sort } = req.query;
  const where = ['user_id = ?'];
  const params = [req.user.id];

  if (typeof search === 'string' && search.trim()) {
    const like = `%${escapeLike(search.trim())}%`;
    where.push("(title LIKE ? ESCAPE '\\' OR authors LIKE ? ESCAPE '\\' OR venue LIKE ? ESCAPE '\\')");
    params.push(like, like, like);
  }
  if (favorite === 'true' || favorite === '1') where.push('is_favorite = 1');
  if (favorite === 'false' || favorite === '0') where.push('is_favorite = 0');
  if (summary === 'true' || summary === '1') where.push('summary IS NOT NULL');
  if (summary === 'false' || summary === '0') where.push('summary IS NULL');

  const orderBy =
    sort === 'oldest'
      ? 'datetime(created_at) ASC, id ASC'
      : sort === 'title'
        ? 'title COLLATE NOCASE ASC'
        : 'datetime(created_at) DESC, id DESC';

  const bounded = (raw, fallback, min, max) => {
    const value = Number.parseInt(raw, 10);
    return Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : fallback;
  };
  const limit = bounded(req.query.limit, 50, 1, 100);
  const offset = bounded(req.query.offset, 0, 0, 1000000);

  const whereSql = where.join(' AND ');
  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM papers WHERE ${whereSql}`)
    .get(...params);

  const rows = db
    .prepare(
      `SELECT * FROM papers WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  res.json({
    papers: rows.map((row) => toPaper(row)),
    total,
    limit,
    offset,
  });
});

// GET /api/papers/:id/related?limit=5 — TF-IDF related papers from the user's library
router.get('/:id/related', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Paper not found.' });

  const paper = findPaper.get(id, req.user.id);
  if (!paper) return res.status(404).json({ error: 'Paper not found.' });

  const rawLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(rawLimit) ? Math.min(20, Math.max(1, rawLimit)) : 5;
  const rows = listUserPapers.all(req.user.id);
  const ranked = rankRelated(paper, rows, limit);

  res.json({
    paper: toPaper(paper),
    related: ranked.map(({ paper: row, score, sharedKeywords }) => ({
      id: row.id,
      title: row.title,
      authors: row.authors,
      year: row.year,
      venue: row.venue,
      score,
      sharedKeywords,
      hasSummary: row.summary != null,
      isFavorite: row.is_favorite === 1,
      createdAt: row.created_at,
    })),
  });
});

// GET /api/papers/:id/file — download the original PDF (auth required)
router.get('/:id/file', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Paper not found.' });

  const paper = findPaper.get(id, req.user.id);
  if (!paper) return res.status(404).json({ error: 'Paper not found.' });
  if (!paper.file_path) {
    return res.status(404).json({ error: 'PDF file is not available for this paper.' });
  }

  const absPath = path.resolve(backendRoot, paper.file_path);
  if (!absPath.startsWith(uploadsRoot) || !fs.existsSync(absPath)) {
    return res.status(404).json({ error: 'PDF file is not available for this paper.' });
  }

  const safeName =
    `${paper.title.replace(/[^a-zA-Z0-9\s._-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'paper'}.pdf`;
  res.download(absPath, safeName);
});

// GET /api/papers/:id
router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Paper not found.' });

  const paper = findPaper.get(id, req.user.id);
  if (!paper) return res.status(404).json({ error: 'Paper not found.' });

  res.json({ paper: toPaper(paper, { includeText: true }) });
});

// POST /api/papers/:id/summary?refresh=true — generate and store AI summary
router.post('/:id/summary', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Paper not found.' });

  const paper = findPaper.get(id, req.user.id);
  if (!paper) return res.status(404).json({ error: 'Paper not found.' });
  if (!paper.text || !paper.text.trim()) {
    return res.status(400).json({ error: 'This paper has no extracted text to summarize.' });
  }

  const refresh =
    req.query.refresh === 'true' || req.query.refresh === '1' || req.body?.refresh === true;

  if (paper.summary && !refresh) {
    return res.json({ paper: toPaper(paper), provider: 'cached', cached: true });
  }

  try {
    const { summary, provider } = await generateSummary(paper.text);
    updateSummary.run(summary, id, req.user.id);
    res.json({
      paper: toPaper(findPaper.get(id, req.user.id)),
      provider,
      cached: false,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/papers/:id/favorite  body: { favorite?: boolean }
router.patch('/:id/favorite', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Paper not found.' });

  const paper = findPaper.get(id, req.user.id);
  if (!paper) return res.status(404).json({ error: 'Paper not found.' });

  const favorite =
    typeof req.body.favorite === 'boolean' ? req.body.favorite : paper.is_favorite !== 1;

  updateFavorite.run(favorite ? 1 : 0, id, req.user.id);
  res.json({ paper: toPaper(findPaper.get(id, req.user.id)) });
});

// DELETE /api/papers/:id
router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Paper not found.' });

  const paper = findPaperById.get(id);
  if (!paper || paper.user_id !== req.user.id) {
    return res.status(404).json({ error: 'Paper not found.' });
  }

  deletePaper.run(id, req.user.id);

  if (paper.file_path) {
    const absPath = path.resolve(backendRoot, paper.file_path);
    if (absPath.startsWith(uploadsRoot)) {
      try {
        fs.rmSync(absPath, { force: true });
      } catch (err) {
        console.error('Failed to delete paper file:', absPath, err.message);
      }
    }
  }

  res.json({ ok: true });
});

module.exports = router;
