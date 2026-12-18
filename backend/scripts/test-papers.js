const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const emailA = `papers.a.${Date.now()}@example.com`;
const emailB = `papers.b.${Date.now()}@example.com`;
const password = 'secret123';

let passed = 0;
let failed = 0;

function check(name, ok, detail) {
  if (ok) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL  ${name}${detail ? `  -> ${detail}` : ''}`);
  }
}

async function api(method, route, { token, body } = {}) {
  const res = await fetch(BASE + route, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // ignore
  }
  return { status: res.status, json };
}

async function uploadPdf(token, buffer, filename, type = 'application/pdf') {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type }), filename);
  const res = await fetch(BASE + '/api/papers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // ignore
  }
  return { status: res.status, json };
}

function buildSamplePdf() {
  const content =
    'BT /F1 18 Tf 72 720 Td (Deep Learning for Healthcare Analytics) Tj 0 -30 Td (Authors: Chen, L.; Kumar, R.) Tj 0 -30 Td (Abstract: This paper studies deep learning models for diagnosis.) Tj ET';
  const stream = `${content}\n`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Title (Deep Learning for Healthcare Analytics) /Author (Chen, L.; Kumar, R.) /CreationDate (D:20240115000000Z) >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefStart = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

(async () => {
  console.log(`Testing papers API at ${BASE}\n`);

  const userA = await api('POST', '/api/auth/signup', {
    body: { name: 'Papers A', email: emailA, password },
  });
  const userB = await api('POST', '/api/auth/signup', {
    body: { name: 'Papers B', email: emailB, password },
  });
  check('setup: two users created', userA.status === 201 && userB.status === 201);

  const tokenA = userA.json?.token;
  const tokenB = userB.json?.token;

  const upload = await uploadPdf(tokenA, buildSamplePdf(), 'sample-paper.pdf');
  check('upload pdf 201', upload.status === 201, JSON.stringify(upload.json));
  const paper = upload.json?.paper;
  check('metadata title extracted', paper?.title === 'Deep Learning for Healthcare Analytics', paper?.title);
  check('metadata author extracted', paper?.authors === 'Chen, L.; Kumar, R.', paper?.authors);
  check('metadata year extracted', paper?.year === '2024', paper?.year);
  check('text extracted', typeof paper?.text === 'string' && paper.text.includes('Abstract: This paper studies'), JSON.stringify(paper?.text)?.slice(0, 80));

  const uploadNoAuth = await uploadPdf('bad-token', buildSamplePdf(), 'x.pdf');
  check('upload without auth 401', uploadNoAuth.status === 401, JSON.stringify(uploadNoAuth.json));

  const uploadBadType = await uploadPdf(tokenA, Buffer.from('hello'), 'notes.txt', 'text/plain');
  check('non-pdf rejected 400', uploadBadType.status === 400, JSON.stringify(uploadBadType.json));

  const list = await api('GET', '/api/papers', { token: tokenA });
  check('list returns 1 paper', list.status === 200 && list.json?.papers?.length === 1, JSON.stringify(list.json?.papers?.length));
  check('list hides full text', list.json?.papers?.[0]?.text === undefined);

  const page = await api('GET', '/api/papers?limit=1&offset=0', { token: tokenA });
  check(
    'pagination metadata returned',
    page.json?.total === 1 && page.json?.limit === 1 && page.json?.offset === 0,
    JSON.stringify({ total: page.json?.total, limit: page.json?.limit, offset: page.json?.offset })
  );
  const emptyPage = await api('GET', '/api/papers?limit=1&offset=5', { token: tokenA });
  check(
    'offset past end returns empty page',
    emptyPage.json?.papers?.length === 0 && emptyPage.json?.total === 1
  );
  const clamped = await api('GET', '/api/papers?limit=999', { token: tokenA });
  check('limit clamped to 100', clamped.json?.limit === 100, String(clamped.json?.limit));

  const searchHit = await api('GET', '/api/papers?search=healthcare', { token: tokenA });
  check('search finds paper', searchHit.json?.papers?.length === 1);
  const searchMiss = await api('GET', '/api/papers?search=quantum', { token: tokenA });
  check('search miss returns 0', searchMiss.json?.papers?.length === 0);

  const detail = await api('GET', `/api/papers/${paper.id}`, { token: tokenA });
  check('detail includes text', detail.status === 200 && detail.json?.paper?.text?.includes('Deep Learning'));

  const favorite = await api('PATCH', `/api/papers/${paper.id}/favorite`, {
    token: tokenA,
    body: { favorite: true },
  });
  check('favorite set true', favorite.json?.paper?.isFavorite === true, JSON.stringify(favorite.json));
  const favorites = await api('GET', '/api/papers?favorite=true', { token: tokenA });
  check('favorite filter works', favorites.json?.papers?.length === 1);

  const crossAccess = await api('GET', `/api/papers/${paper.id}`, { token: tokenB });
  check('other user cannot read paper (404)', crossAccess.status === 404, JSON.stringify(crossAccess.json));
  const crossDelete = await api('DELETE', `/api/papers/${paper.id}`, { token: tokenB });
  check('other user cannot delete paper (404)', crossDelete.status === 404);

  const fileOnDisk = path.join(uploadsRoot, String(userA.json?.user?.id), paper.fileName);
  check('file exists on disk after upload', fs.existsSync(fileOnDisk));

  const removal = await api('DELETE', `/api/papers/${paper.id}`, { token: tokenA });
  check('delete paper 200', removal.status === 200, JSON.stringify(removal.json));
  check('file removed from disk', !fs.existsSync(fileOnDisk));

  const listAfter = await api('GET', '/api/papers', { token: tokenA });
  check('list empty after delete', listAfter.json?.papers?.length === 0);

  const cleanupUsers = db
    .prepare('DELETE FROM users WHERE email IN (?, ?)')
    .run(emailA, emailB);
  for (const id of [userA.json?.user?.id, userB.json?.user?.id]) {
    if (id) fs.rmSync(path.join(uploadsRoot, String(id)), { recursive: true, force: true });
  }
  console.log(`\nCleanup: ${cleanupUsers.changes} test user(s) removed`);
  console.log(`${passed}/${passed + failed} passed`);

  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('\nTest error:', err.message);
  console.error(`Kya server chal raha hai? (${BASE})`);
  process.exit(1);
});
