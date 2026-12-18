const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const emailA = `gap.a.${Date.now()}@example.com`;
const emailB = `gap.b.${Date.now()}@example.com`;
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

function buildPdf(title, lines) {
  const escaped = (value) => value.replace(/[()\\]/g, '\\$&');
  const body = lines
    .map((line, index) => `${index === 0 ? '' : '0 -24 Td '}(${escaped(line)}) Tj`)
    .join(' ');
  const content = `BT /F1 14 Tf 72 720 Td ${body} ET`;
  const stream = `${content}\n`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Title (${escaped(title)}) /Author (Gap Test) /CreationDate (D:20240115000000Z) >>`,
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

const VALID_TONES = ['orange', 'blue', 'violet'];

function shapeOk(result) {
  if (!result || !Array.isArray(result.gaps) || result.gaps.length !== 3) return false;
  if (!Array.isArray(result.directions) || result.directions.length !== 4) return false;
  if (typeof result.score !== 'number' || result.score < 0 || result.score > 100) return false;
  return result.gaps.every(
    (gap) =>
      typeof gap.title === 'string' &&
      typeof gap.description === 'string' &&
      VALID_TONES.includes(gap.tone) &&
      Number.isInteger(gap.level) &&
      gap.level >= 0 &&
      gap.level <= 100 &&
      typeof gap.label === 'string'
  );
}

async function testGeminiIntegration(paperA, paperB) {
  const { findResearchGap } = require('../lib/researchGap');
  const realFetch = global.fetch;
  let calls = 0;

  process.env.GEMINI_API_KEY = 'test-key';
  process.env.GEMINI_MODEL = 'gemini-test-model';
  delete process.env.RESEARCH_GAP_PROVIDER;

  const geminiPayload = {
    gaps: [
      { title: 'Gap One', description: 'First gap.', level: 81 },
      { title: 'Gap Two', description: 'Second gap.', level: 72 },
      { title: 'Gap Three', description: 'Third gap.', level: 64 },
    ],
    directions: ['d1', 'd2', 'd3', 'd4'],
    score: 77,
  };

  global.fetch = async (url, options) => {
    calls += 1;
    if (calls === 1) {
      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: `\`\`\`json\n${JSON.stringify(geminiPayload)}\n\`\`\`` }] } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response('not json at all', { status: 200 });
  };

  const aiResult = await findResearchGap(paperA, paperB);
  check('gemini gap analysis used when key present', aiResult.provider === 'gemini', aiResult.provider);
  check('gemini json sanitized to 3 gaps', aiResult.result?.gaps?.length === 3);
  check(
    'tones mapped to UI colors',
    aiResult.result?.gaps?.map((gap) => gap.tone).join(',') === 'orange,blue,violet'
  );
  check(
    'labels derived from level',
    aiResult.result?.gaps?.[0]?.label === '81% severity' &&
      aiResult.result?.gaps?.[1]?.label === 'High' &&
      aiResult.result?.gaps?.[2]?.label === 'Moderate',
    JSON.stringify(aiResult.result?.gaps?.map((gap) => gap.label))
  );
  check('gemini score kept', aiResult.result?.score === 77);

  const badJson = await findResearchGap(paperA, paperB);
  check('invalid gemini output falls back to heuristic', badJson.provider === 'heuristic', badJson.provider);

  process.env.RESEARCH_GAP_PROVIDER = 'heuristic';
  let calledAfterForce = false;
  global.fetch = async () => {
    calledAfterForce = true;
    return new Response('{}', { status: 200 });
  };
  const forced = await findResearchGap(paperA, paperB);
  check(
    'RESEARCH_GAP_PROVIDER=heuristic skips gemini',
    forced.provider === 'heuristic' && !calledAfterForce
  );

  global.fetch = realFetch;
  delete process.env.GEMINI_API_KEY;
  delete process.env.RESEARCH_GAP_PROVIDER;
}

(async () => {
  console.log(`Testing research-gap API at ${BASE}\n`);

  const userA = await api('POST', '/api/auth/signup', {
    body: { name: 'Gap A', email: emailA, password },
  });
  const userB = await api('POST', '/api/auth/signup', {
    body: { name: 'Gap B', email: emailB, password },
  });
  check('setup: two users created', userA.status === 201 && userB.status === 201);

  const tokenA = userA.json?.token;
  const tokenB = userB.json?.token;

  const uploadA = await uploadPdf(
    tokenA,
    buildPdf('Deep Learning for Healthcare Analytics', [
      'Deep Learning for Healthcare Analytics',
      'We train a convolutional network on chest X-ray images.',
      'The dataset contains images from a single hospital.',
    ]),
    'gap-a.pdf'
  );
  const uploadB = await uploadPdf(
    tokenA,
    buildPdf('Federated Learning for Privacy', [
      'Federated Learning for Privacy',
      'We keep data on devices and aggregate model updates.',
      'Experiments use simulated clients in a laboratory setting.',
    ]),
    'gap-b.pdf'
  );
  check('setup: two pdfs uploaded', uploadA.status === 201 && uploadB.status === 201);

  const idA = uploadA.json?.paper?.id;
  const idB = uploadB.json?.paper?.id;

  const noAuth = await api('POST', '/api/research-gap', { body: { paperId1: idA, paperId2: idB } });
  check('gap without auth 401', noAuth.status === 401, JSON.stringify(noAuth.json));

  const missing = await api('POST', '/api/research-gap', { token: tokenA, body: { paperId1: idA } });
  check('missing second paper 400', missing.status === 400, JSON.stringify(missing.json));

  const same = await api('POST', '/api/research-gap', {
    token: tokenA,
    body: { paperId1: idA, paperId2: idA },
  });
  check('same paper rejected 400', same.status === 400, JSON.stringify(same.json));

  const crossUser = await api('POST', '/api/research-gap', {
    token: tokenB,
    body: { paperId1: idA, paperId2: idB },
  });
  check('other user papers 404', crossUser.status === 404, JSON.stringify(crossUser.json));

  const analysis = await api('POST', '/api/research-gap', {
    token: tokenA,
    body: { paperId1: idA, paperId2: idB },
  });
  check('gap analysis 200', analysis.status === 200, JSON.stringify(analysis.json));
  check('provider is heuristic (no key)', analysis.json?.provider === 'heuristic', analysis.json?.provider);
  check('result matches frontend shape', shapeOk(analysis.json?.result), JSON.stringify(analysis.json?.result));
  check(
    'papers echoed back',
    analysis.json?.papers?.[0]?.id === idA && analysis.json?.papers?.[1]?.id === idB
  );
  check(
    'directions mention both papers',
    Array.isArray(analysis.json?.result?.directions) &&
      analysis.json.result.directions.some((d) => d.includes('Deep Learning')) &&
      analysis.json.result.directions.some((d) => d.includes('Federated Learning'))
  );

  const repeat = await api('POST', '/api/research-gap', {
    token: tokenA,
    body: { paperId1: idA, paperId2: idB },
  });
  check(
    'heuristic result is deterministic',
    JSON.stringify(repeat.json?.result) === JSON.stringify(analysis.json?.result)
  );

  await testGeminiIntegration(
    { title: uploadA.json?.paper?.title, text: uploadA.json?.paper?.text },
    { title: uploadB.json?.paper?.title, text: uploadB.json?.paper?.text }
  );

  for (const id of [idA, idB]) await api('DELETE', `/api/papers/${id}`, { token: tokenA });
  const cleanupUsers = db.prepare('DELETE FROM users WHERE email IN (?, ?)').run(emailA, emailB);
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
