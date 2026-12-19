const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');
const {
  normalizeDoi,
  arxivPdfUrl,
  arxivDoiFromUrl,
  isPrivateAddress,
  assertPublicUrl,
} = require('../lib/paperImport');
const { abstractFromInvertedIndex, pickPdfUrl } = require('../lib/openAlex');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const email = `import.${Date.now()}@example.com`;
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

(async () => {
  // --- Unit tests: DOI normalization ---
  check('normalizeDoi accepts bare DOI', normalizeDoi('10.48550/arXiv.1706.03762') === '10.48550/arxiv.1706.03762');
  check(
    'normalizeDoi accepts doi.org URL',
    normalizeDoi('https://doi.org/10.1038/nature14539') === '10.1038/nature14539'
  );
  check('normalizeDoi accepts doi: prefix', normalizeDoi('doi: 10.1145/3292500.3330701') === '10.1145/3292500.3330701');
  check('normalizeDoi strips trailing punctuation', normalizeDoi('10.1038/nature14539.') === '10.1038/nature14539');
  check('normalizeDoi rejects junk', normalizeDoi('not-a-doi') === null && normalizeDoi('') === null);

  // --- Unit tests: arXiv link handling ---
  check('arxivPdfUrl converts abs link', arxivPdfUrl('https://arxiv.org/abs/1706.03762') === 'https://arxiv.org/pdf/1706.03762');
  check('arxivPdfUrl keeps version', arxivPdfUrl('https://arxiv.org/pdf/1706.03762v7.pdf') === 'https://arxiv.org/pdf/1706.03762v7');
  check('arxivPdfUrl ignores non-arXiv hosts', arxivPdfUrl('https://example.com/abs/1706.03762') === null);
  check('arxivDoiFromUrl builds arXiv DOI', arxivDoiFromUrl('https://arxiv.org/abs/1706.03762v5') === '10.48550/arxiv.1706.03762');

  // --- Unit tests: SSRF guard ---
  check('private IPv4 ranges blocked', ['127.0.0.1', '10.0.0.5', '172.16.1.1', '192.168.1.1', '169.254.169.254', '0.0.0.0'].every(isPrivateAddress));
  check('private IPv6 ranges blocked', ['::1', '::', 'fc00::1', 'fe80::1'].every(isPrivateAddress));
  check('public IPv4 allowed', ['8.8.8.8', '1.1.1.1', '151.101.1.42'].every((ip) => !isPrivateAddress(ip)));

  let rejected = false;
  try {
    await assertPublicUrl('http://127.0.0.1:3000/api/health');
  } catch (err) {
    rejected = err.status === 400;
  }
  check('assertPublicUrl rejects loopback URL', rejected);

  rejected = false;
  try {
    await assertPublicUrl('file:///C:/Windows/win.ini');
  } catch (err) {
    rejected = err.status === 400;
  }
  check('assertPublicUrl rejects non-http protocol', rejected);

  // --- Unit tests: OpenAlex abstract/PDF helpers ---
  const abstract = abstractFromInvertedIndex({
    This: [0],
    is: [1],
    'a': [2],
    test: [3, 5],
    abstract: [4],
  });
  check('abstractFromInvertedIndex rebuilds text', abstract === 'This is a test abstract test', abstract);
  check('abstractFromInvertedIndex handles empty input', abstractFromInvertedIndex(null) === '');

  check(
    'pickPdfUrl prefers best_oa_location.pdf_url',
    pickPdfUrl({
      best_oa_location: { pdf_url: 'https://example.org/a.pdf' },
      open_access: { oa_url: 'https://example.org/landing' },
      locations: [{ pdf_url: 'https://example.org/b.pdf' }],
    }) === 'https://example.org/a.pdf'
  );
  check('pickPdfUrl returns null when no PDF link', pickPdfUrl({ locations: [{}] }) === null);
  check(
    'pickPdfUrl prefers a location PDF over an oa_url landing page',
    pickPdfUrl({
      best_oa_location: { pdf_url: null },
      open_access: { oa_url: 'https://example.org/abstract.html' },
      locations: [{ pdf_url: null }, { pdf_url: 'https://arxiv.org/pdf/1706.03762' }],
    }) === 'https://arxiv.org/pdf/1706.03762'
  );

  // --- Route tests ---
  const signup = await api('POST', '/api/auth/signup', {
    body: { name: 'Import Tester', email, password },
  });
  check('signup for import test succeeds', signup.status === 201 && Boolean(signup.json?.token), JSON.stringify(signup.json));
  const token = signup.json?.token;

  const noAuth = await api('POST', '/api/papers/import', { body: { doi: '10.1038/nature14539' } });
  check('import without auth returns 401', noAuth.status === 401);

  const empty = await api('POST', '/api/papers/import', { token, body: {} });
  check('import with no doi or url returns 400', empty.status === 400, JSON.stringify(empty.json));

  const both = await api('POST', '/api/papers/import', {
    token,
    body: { doi: '10.1038/nature14539', url: 'https://arxiv.org/abs/1706.03762' },
  });
  check('import with both doi and url returns 400', both.status === 400, JSON.stringify(both.json));

  const badDoi = await api('POST', '/api/papers/import', { token, body: { doi: 'not-a-doi' } });
  check('import with invalid DOI returns 400', badDoi.status === 400 && /DOI/i.test(badDoi.json?.error || ''), JSON.stringify(badDoi.json));

  const ssrf = await api('POST', '/api/papers/import', {
    token,
    body: { url: 'http://127.0.0.1:3000/api/health' },
  });
  check('import blocks private/localhost URL', ssrf.status === 400 && /private|local/i.test(ssrf.json?.error || ''), JSON.stringify(ssrf.json));

  const badProto = await api('POST', '/api/papers/import', {
    token,
    body: { url: 'ftp://example.com/paper.pdf' },
  });
  check('import blocks non-http URL', badProto.status === 400, JSON.stringify(badProto.json));

  // Cleanup
  const cleanup = db.prepare('DELETE FROM users WHERE email = ?').run(email);
  const userId = signup.json?.user?.id;
  if (userId) fs.rmSync(path.join(uploadsRoot, String(userId)), { recursive: true, force: true });

  console.log(`\nCleanup: ${cleanup.changes} test user(s) removed`);
  console.log(`${passed}/${passed + failed} passed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('\nTest error:', err.message);
  console.error(`Kya server chal raha hai? (${BASE})`);
  process.exit(1);
});
