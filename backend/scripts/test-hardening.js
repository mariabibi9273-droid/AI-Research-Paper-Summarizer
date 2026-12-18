const path = require('path');
const fs = require('fs');
const http = require('http');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');
const rateLimit = require('../lib/rateLimit');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const email = `hardening.${Date.now()}@example.com`;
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
  return { status: res.status, headers: res.headers, json };
}

function rawRequest(method, route, { headers = {}, body } = {}) {
  const url = new URL(BASE + route);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks),
          })
        );
      }
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function buildLongPdf(title) {
  const lines = [title, 'Abstract: A study of deep learning models.'];
  for (let i = 1; i <= 90; i += 1) {
    lines.push(
      `Line ${String(i).padStart(2, '0')}: We evaluate gradient boosting and neural networks on clinical imaging datasets with multiple cohorts.`
    );
  }
  const escaped = (value) => value.replace(/[()\\]/g, '\\$&');
  const stream = `BT /F1 10 Tf 50 760 Td ${lines
    .map((line, index) => `${index === 0 ? '' : '0 -8 Td '}(${escaped(line)}) Tj`)
    .join(' ')} ET\n`;

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Title (${escaped(title)}) /Author (Hardening Test) >>`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((objectBody, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${objectBody}\nendobj\n`;
  });

  const xrefStart = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

function testRateLimiterUnit() {
  const limiter = rateLimit({ max: 2, windowMs: 60_000, keyPrefix: 'unit-test' });
  const makeRes = () => ({
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.code = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  });

  let allowed = 0;
  limiter({ ip: '10.0.0.1' }, makeRes(), () => {
    allowed += 1;
  });
  limiter({ ip: '10.0.0.1' }, makeRes(), () => {
    allowed += 1;
  });
  const blockedRes = makeRes();
  limiter({ ip: '10.0.0.1' }, blockedRes, () => {
    allowed += 1;
  });
  const otherIp = makeRes();
  let otherAllowed = false;
  limiter({ ip: '10.0.0.2' }, otherIp, () => {
    otherAllowed = true;
  });

  check('rate limiter allows up to max', allowed === 2, String(allowed));
  check('rate limiter blocks over max (429)', blockedRes.code === 429 && blockedRes.headers['Retry-After'] > 0);
  check('rate limiter tracks IPs separately', otherAllowed === true);
}

(async () => {
  console.log(`Testing hardening at ${BASE}\n`);

  const health = await api('GET', '/api/health');
  check('health ok', health.status === 200 && health.json?.ok === true);
  check('x-powered-by removed', !health.headers.get('x-powered-by'));
  check('nosniff header set', health.headers.get('x-content-type-options') === 'nosniff');
  check('frame options set', health.headers.get('x-frame-options') === 'DENY');
  check('referrer policy set', health.headers.get('referrer-policy') === 'no-referrer');
  check('rate limit headers present', Number(health.headers.get('x-ratelimit-limit')) > 0);

  const corsRes = await fetch(BASE + '/api/health', {
    headers: { Origin: 'http://localhost:5173' },
  });
  check(
    'CORS header present in dev',
    corsRes.headers.get('access-control-allow-origin') === '*',
    corsRes.headers.get('access-control-allow-origin')
  );

  const smallRaw = await rawRequest('GET', '/api/health', {
    headers: { 'Accept-Encoding': 'gzip' },
  });
  check('small response is not compressed', !smallRaw.headers['content-encoding']);

  const signup = await api('POST', '/api/auth/signup', {
    body: { name: 'Hardening User', email, password },
  });
  check('signup still works', signup.status === 201);
  const token = signup.json?.token;

  const form = new FormData();
  form.append('file', new Blob([buildLongPdf('Compression Test Paper')], { type: 'application/pdf' }), 'long.pdf');
  const uploadRes = await fetch(BASE + '/api/papers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const upload = await uploadRes.json();
  check('long pdf uploaded', uploadRes.status === 201, JSON.stringify(upload).slice(0, 120));

  const detailRaw = await rawRequest('GET', `/api/papers/${upload.paper.id}`, {
    headers: { Authorization: `Bearer ${token}`, 'Accept-Encoding': 'gzip' },
  });
  check(
    'large detail response is gzipped',
    detailRaw.headers['content-encoding'] === 'gzip',
    String(detailRaw.headers['content-encoding'])
  );
  check('gzip actually reduces bytes', detailRaw.body.length < 30_000);

  const badJson = await rawRequest('POST', '/api/auth/login', {
    headers: { 'Content-Type': 'application/json' },
    body: '{ this is not json',
  });
  check('invalid json body 400', badJson.status === 400, String(badJson.status));

  testRateLimiterUnit();

  await api('DELETE', `/api/papers/${upload.paper.id}`, { token });
  const cleanup = db.prepare('DELETE FROM users WHERE email = ?').run(email);
  if (signup.json?.user?.id) {
    fs.rmSync(path.join(uploadsRoot, String(signup.json.user.id)), { recursive: true, force: true });
  }
  console.log(`\nCleanup: ${cleanup.changes} test user(s) removed`);
  console.log(`${passed}/${passed + failed} passed`);

  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('\nTest error:', err.message);
  console.error(`Kya server chal raha hai? (${BASE})`);
  process.exit(1);
});
