const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const emailA = `summary.a.${Date.now()}@example.com`;
const emailB = `summary.b.${Date.now()}@example.com`;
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

async function uploadPdf(token, buffer, filename) {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: 'application/pdf' }), filename);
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
    'BT /F1 14 Tf 72 720 Td (Deep Learning for Healthcare Analytics) Tj 0 -24 Td (Authors: Chen, L.; Kumar, R.) Tj 0 -24 Td (Abstract: This paper studies deep learning models for disease diagnosis.) Tj 0 -24 Td (We train a convolutional network on chest X-ray images.) Tj 0 -24 Td (The model achieves high accuracy on the test set.) Tj ET';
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

async function testGeminiIntegration() {
  const { generateSummary } = require('../lib/summarizer');
  const realFetch = global.fetch;
  const calls = [];

  process.env.GEMINI_API_KEY = 'test-key';
  process.env.GEMINI_MODEL = 'gemini-test-model';
  delete process.env.SUMMARY_PROVIDER;

  global.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    return new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: 'Mocked Gemini summary.' }] } }],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const result = await generateSummary('This is paper text about deep learning.');
  check('gemini path used when key present', result.provider === 'gemini', JSON.stringify(result));
  check('gemini summary parsed', result.summary === 'Mocked Gemini summary.', result.summary);
  check(
    'gemini request has model + key header',
    calls[0]?.url.includes('gemini-test-model') &&
      calls[0]?.options?.headers?.['x-goog-api-key'] === 'test-key',
    JSON.stringify(calls[0]?.url)
  );

  const body = JSON.parse(calls[0]?.options?.body || '{}');
  const prompt = body?.contents?.[0]?.parts?.[0]?.text || '';
  check('gemini prompt wraps paper text', prompt.includes('<paper>') && prompt.includes('deep learning'));

  global.fetch = async () =>
    new Response('quota exceeded', { status: 429 });
  const fallback = await generateSummary('Deep learning helps diagnose diseases early.');
  check('gemini failure falls back to extractive', fallback.provider === 'extractive', JSON.stringify(fallback));

  process.env.SUMMARY_PROVIDER = 'extractive';
  let called = false;
  global.fetch = async () => {
    called = true;
    return new Response('{}', { status: 200 });
  };
  const forced = await generateSummary('Forced offline summary test sentence here.');
  check('SUMMARY_PROVIDER=extractive skips gemini', forced.provider === 'extractive' && !called);

  global.fetch = realFetch;
  delete process.env.GEMINI_API_KEY;
  delete process.env.SUMMARY_PROVIDER;
}

(async () => {
  console.log(`Testing summary API at ${BASE}\n`);

  const userA = await api('POST', '/api/auth/signup', {
    body: { name: 'Summary A', email: emailA, password },
  });
  const userB = await api('POST', '/api/auth/signup', {
    body: { name: 'Summary B', email: emailB, password },
  });
  check('setup: two users created', userA.status === 201 && userB.status === 201);

  const tokenA = userA.json?.token;
  const tokenB = userB.json?.token;

  const upload = await uploadPdf(tokenA, buildSamplePdf(), 'summary-sample.pdf');
  check('setup: pdf uploaded', upload.status === 201, JSON.stringify(upload.json));
  const paperId = upload.json?.paper?.id;

  const beforeSummary = await api('GET', '/api/papers?summary=true', { token: tokenA });
  check('summary=true filter empty before summary', beforeSummary.json?.total === 0, String(beforeSummary.json?.total));

  const noAuth = await api('POST', `/api/papers/${paperId}/summary`);
  check('summary without auth 401', noAuth.status === 401, JSON.stringify(noAuth.json));

  const crossUser = await api('POST', `/api/papers/${paperId}/summary`, { token: tokenB });
  check('other user cannot summarize (404)', crossUser.status === 404, JSON.stringify(crossUser.json));

  const generated = await api('POST', `/api/papers/${paperId}/summary`, { token: tokenA });
  check('summary 200', generated.status === 200, JSON.stringify(generated.json));
  check('provider is extractive (no key)', generated.json?.provider === 'extractive', generated.json?.provider);
  check('cached flag false on first run', generated.json?.cached === false);
  const summaryText = generated.json?.paper?.summary;
  check('summary has content', typeof summaryText === 'string' && summaryText.length > 20, summaryText);
  check(
    'summary mentions the paper topic',
    /deep learning|abstract|diagnosis/i.test(summaryText || ''),
    summaryText
  );

  const detail = await api('GET', `/api/papers/${paperId}`, { token: tokenA });
  check('summary persisted in DB', detail.json?.paper?.summary === summaryText);

  const cached = await api('POST', `/api/papers/${paperId}/summary`, { token: tokenA });
  check('second call is cached', cached.json?.cached === true && cached.json?.provider === 'cached');
  check('cached summary unchanged', cached.json?.paper?.summary === summaryText);

  const refreshed = await api('POST', `/api/papers/${paperId}/summary?refresh=true`, { token: tokenA });
  check('refresh regenerates', refreshed.json?.cached === false && refreshed.json?.provider === 'extractive');
  check('refresh keeps content', typeof refreshed.json?.paper?.summary === 'string');

  const list = await api('GET', '/api/papers', { token: tokenA });
  check('list reports hasSummary', list.json?.papers?.[0]?.hasSummary === true);

  const summaryOnly = await api('GET', '/api/papers?summary=true', { token: tokenA });
  check(
    'summary=true filter returns summarized paper',
    summaryOnly.json?.total === 1 && summaryOnly.json?.papers?.[0]?.id === paperId,
    JSON.stringify({ total: summaryOnly.json?.total, id: summaryOnly.json?.papers?.[0]?.id })
  );

  await testGeminiIntegration();

  await api('DELETE', `/api/papers/${paperId}`, { token: tokenA });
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
