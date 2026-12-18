const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const emailA = `cmp.a.${Date.now()}@example.com`;
const emailB = `cmp.b.${Date.now()}@example.com`;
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
    `<< /Title (${escaped(title)}) /Author (Compare Test) /CreationDate (D:20240115000000Z) >>`,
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

async function testUnitSimilarity() {
  const { tokenize, similarityScore, rankRelated, offlineCompare } = require('../lib/similarity');

  const tokens = tokenize('The neural networks process patient records and patient data.');
  check(
    'tokenize normalizes plurals and drops stopwords',
    tokens.includes('neural') &&
      tokens.includes('network') &&
      tokens.includes('patient') &&
      tokens.includes('record') &&
      !tokens.includes('the') &&
      !tokens.includes('and'),
    JSON.stringify(tokens)
  );

  const mlA = {
    id: 1,
    title: 'Deep Learning for Disease Detection',
    text: 'We train a convolutional neural network on hospital patient records. The model reaches high accuracy on clinical imaging data. Limitations include a small single dataset.',
  };
  const mlB = {
    id: 2,
    title: 'Federated Neural Networks for Clinical Imaging',
    text: 'We train local neural network models on patient records from several hospitals. The models reach high accuracy while keeping clinical data private.',
  };
  const farm = {
    id: 3,
    title: 'Drip Irrigation and Crop Yield',
    text: 'Farmers apply soil moisture sensors and drip irrigation to improve wheat crop yield in dry regions. The field trial measures water use and harvest weight.',
  };

  const related = similarityScore(mlA, mlB);
  const unrelated = similarityScore(mlA, farm);
  check(
    'similarity scores related papers above unrelated',
    related > 20 && related > unrelated && unrelated < 15,
    `related=${related} unrelated=${unrelated}`
  );

  const ranked = rankRelated(mlA, [mlA, mlB, farm], 5);
  check(
    'rankRelated excludes target and zero-score papers, keeps best match first',
    ranked.length === 1 &&
      ranked[0].paper.id === mlB.id &&
      ranked[0].score > 0 &&
      ranked.every((item) => item.paper.id !== farm.id) &&
      ranked[0].sharedKeywords.length > 0,
    JSON.stringify(ranked.map((item) => ({ id: item.paper.id, score: item.score })))
  );
  check(
    'rankRelated respects limit',
    rankRelated(mlA, [mlA, mlB, farm], 1).length === 1
  );

  const offline = offlineCompare(mlA, mlB);
  check(
    'offline compare returns all comparison fields',
    offline.similarity > 0 &&
      Array.isArray(offline.result.commonThemes) &&
      offline.result.commonThemes.length > 0 &&
      Array.isArray(offline.result.differences) &&
      offline.result.differences.length >= 1 &&
      ['methodology', 'dataset', 'results', 'limitations'].every(
        (field) =>
          typeof offline.result.comparison[field]?.paper1 === 'string' &&
          offline.result.comparison[field].paper1.length > 0 &&
          typeof offline.result.comparison[field]?.paper2 === 'string' &&
          offline.result.comparison[field].paper2.length > 0
      ) &&
      typeof offline.result.verdict === 'string' &&
      offline.result.verdict.length > 20,
    JSON.stringify(offline.result).slice(0, 400)
  );
}

async function testGeminiComparison() {
  const { comparePapers } = require('../lib/compare');
  const realFetch = global.fetch;
  const calls = [];

  process.env.GEMINI_API_KEY = 'test-key';
  process.env.GEMINI_MODEL = 'gemini-test-model';
  delete process.env.COMPARE_PROVIDER;

  const paperA = {
    id: 1,
    title: 'Paper A',
    text: 'We train a neural network on patient records to predict disease.',
  };
  const paperB = {
    id: 2,
    title: 'Paper B',
    text: 'We apply federated learning to train models across hospitals.',
  };

  const payload = {
    commonThemes: ['Mock Theme'],
    differences: ['Mock difference one.', 'Mock difference two.'],
    comparison: {
      methodology: { paper1: 'Neural network.', paper2: 'Federated learning.' },
      dataset: { paper1: 'Patient records.', paper2: 'Hospital records.' },
      results: { paper1: 'High accuracy.', paper2: 'Comparable accuracy.' },
      limitations: { paper1: 'Small sample.', paper2: 'Privacy overhead.' },
    },
    verdict: 'Mock verdict comparing both papers.',
  };

  global.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    return new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const result = await comparePapers(paperA, paperB);
  check('gemini compare used when key present', result.provider === 'gemini', result.provider);
  check(
    'gemini compare returns parsed result',
    result.result.commonThemes[0] === 'Mock Theme' &&
      result.result.comparison.methodology.paper1 === 'Neural network.' &&
      result.result.verdict === 'Mock verdict comparing both papers.',
    JSON.stringify(result.result)
  );
  check(
    'gemini compare request uses model, key header and JSON schema mode',
    calls[0]?.url.includes('gemini-test-model') &&
      calls[0]?.options?.headers?.['x-goog-api-key'] === 'test-key' &&
      JSON.parse(calls[0]?.options?.body || '{}')?.generationConfig?.responseMimeType ===
        'application/json',
    JSON.stringify(calls[0]?.url)
  );

  global.fetch = async () =>
    new Response('not json at all', { status: 200 });
  const bad = await comparePapers(paperA, paperB);
  check('invalid gemini compare falls back offline', bad.provider === 'offline', bad.provider);

  process.env.COMPARE_PROVIDER = 'offline';
  let calledWhenForced = false;
  global.fetch = async () => {
    calledWhenForced = true;
    return new Response('{}', { status: 200 });
  };
  const forced = await comparePapers(paperA, paperB);
  check(
    'COMPARE_PROVIDER=offline skips gemini',
    forced.provider === 'offline' && !calledWhenForced,
    forced.provider
  );

  global.fetch = realFetch;
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_MODEL;
  delete process.env.COMPARE_PROVIDER;
}

(async () => {
  console.log(`Testing compare & related APIs at ${BASE}\n`);

  await testUnitSimilarity();
  await testGeminiComparison();

  const userA = await api('POST', '/api/auth/signup', {
    body: { name: 'Compare A', email: emailA, password },
  });
  const userB = await api('POST', '/api/auth/signup', {
    body: { name: 'Compare B', email: emailB, password },
  });
  check('setup: two users created', userA.status === 201 && userB.status === 201);
  const tokenA = userA.json?.token;
  const tokenB = userB.json?.token;

  const pdfMl1 = buildPdf('Deep Learning for Chronic Disease Detection', [
    'Deep Learning for Chronic Disease Detection',
    'We train a convolutional neural network on 12,000 patient records from three hospitals.',
    'Our model achieves 91 percent accuracy for early chronic disease detection.',
    'Limitations include a small single health system dataset and missing clinical values.',
  ]);
  const pdfMl2 = buildPdf('Federated Neural Networks for Clinical Analytics', [
    'Federated Neural Networks for Clinical Analytics',
    'We train local neural network models on patient records across five hospitals.',
    'The federated model achieves 88 percent accuracy while keeping clinical data private.',
    'Limitations include limited demographic diversity and lack of real-world validation.',
  ]);
  const pdfFarm = buildPdf('Drip Irrigation and Wheat Crop Yield', [
    'Drip Irrigation and Wheat Crop Yield',
    'Farmers apply soil moisture sensors and drip irrigation to improve wheat crop yield.',
    'The field trial measures water use and harvest weight across dry regions.',
    'Results show that drip irrigation reduces water consumption by 30 percent.',
  ]);
  const pdfOther = buildPdf('Other User Paper on Neural Networks', [
    'Other User Paper on Neural Networks',
    'We train a neural network on patient records for clinical disease prediction.',
  ]);

  const upMl1 = await uploadPdf(tokenA, pdfMl1, 'ml-one.pdf');
  const upMl2 = await uploadPdf(tokenA, pdfMl2, 'ml-two.pdf');
  const upFarm = await uploadPdf(tokenA, pdfFarm, 'farm.pdf');
  const upOther = await uploadPdf(tokenB, pdfOther, 'other.pdf');
  check(
    'setup: four pdfs uploaded',
    upMl1.status === 201 &&
      upMl2.status === 201 &&
      upFarm.status === 201 &&
      upOther.status === 201,
    JSON.stringify([upMl1.status, upMl2.status, upFarm.status, upOther.status])
  );
  const idMl1 = upMl1.json?.paper?.id;
  const idMl2 = upMl2.json?.paper?.id;
  const idFarm = upFarm.json?.paper?.id;
  const idOther = upOther.json?.paper?.id;

  // Related papers
  const relNoAuth = await api('GET', `/api/papers/${idMl1}/related`);
  check('related without auth 401', relNoAuth.status === 401);

  const relMissing = await api('GET', '/api/papers/999999/related', { token: tokenA });
  check(
    'related missing paper 404',
    relMissing.status === 404 && /not found/i.test(relMissing.json?.error || '')
  );

  const relCross = await api('GET', `/api/papers/${idOther}/related`, { token: tokenA });
  check('related other user paper 404', relCross.status === 404, JSON.stringify(relCross.json));

  const relRes = await api('GET', `/api/papers/${idMl1}/related`, { token: tokenA });
  const related = relRes.json?.related || [];
  check(
    'related returns best matching user paper and drops unrelated ones',
    relRes.status === 200 &&
      relRes.json?.paper?.id === idMl1 &&
      related.length >= 1 &&
      related.every((item) => item.id !== idMl1 && !('text' in item) && item.score > 0) &&
      related[0].id === idMl2 &&
      related[0].score > 0 &&
      related[0].score <= 100 &&
      Array.isArray(related[0].sharedKeywords) &&
      related[0].sharedKeywords.length > 0 &&
      related[0].hasSummary === false &&
      typeof related[0].isFavorite === 'boolean' &&
      !related.some((item) => item.id === idFarm),
    JSON.stringify({ related, paper: relRes.json?.paper?.id })
  );

  const relLimit = await api('GET', `/api/papers/${idMl1}/related?limit=1`, { token: tokenA });
  check('related respects limit', relLimit.status === 200 && relLimit.json?.related?.length === 1);
  const relBadLimit = await api('GET', `/api/papers/${idMl1}/related?limit=-4`, { token: tokenA });
  check(
    'related clamps negative limit to 1',
    relBadLimit.status === 200 && relBadLimit.json?.related?.length === 1
  );

  // Compare
  const cmpNoAuth = await api('POST', '/api/compare', {
    body: { paperId1: idMl1, paperId2: idMl2 },
  });
  check('compare without auth 401', cmpNoAuth.status === 401);

  const cmpMissing = await api('POST', '/api/compare', {
    token: tokenA,
    body: { paperId1: idMl1 },
  });
  check('compare missing id 400', cmpMissing.status === 400);

  const cmpSame = await api('POST', '/api/compare', {
    token: tokenA,
    body: { paperId1: idMl1, paperId2: idMl1 },
  });
  check('compare same paper 400', cmpSame.status === 400);

  const cmpCross = await api('POST', '/api/compare', {
    token: tokenA,
    body: { paperId1: idMl1, paperId2: idOther },
  });
  check('compare other user paper 404', cmpCross.status === 404, JSON.stringify(cmpCross.json));

  const cmpRes = await api('POST', '/api/compare', {
    token: tokenA,
    body: { paperId1: idMl1, paperId2: idMl2 },
  });
  const cmp = cmpRes.json || {};
  const result = cmp.result || {};
  const comparison = result.comparison || {};
  check(
    'compare returns offline provider shape',
    cmpRes.status === 200 &&
      cmp.provider === 'offline' &&
      typeof cmp.similarity === 'number' &&
      cmp.similarity >= 0 &&
      cmp.similarity <= 100 &&
      cmp.papers?.length === 2 &&
      cmp.papers[0].id === idMl1 &&
      cmp.papers[1].id === idMl2 &&
      !('text' in cmp.papers[0]),
    JSON.stringify({ provider: cmp.provider, similarity: cmp.similarity, papers: cmp.papers })
  );
  check(
    'compare result has themes, differences, fields and verdict',
    Array.isArray(result.commonThemes) &&
      result.commonThemes.length >= 1 &&
      Array.isArray(result.differences) &&
      result.differences.length >= 1 &&
      ['methodology', 'dataset', 'results', 'limitations'].every(
        (field) =>
          typeof comparison[field]?.paper1 === 'string' &&
          comparison[field].paper1.length > 0 &&
          typeof comparison[field]?.paper2 === 'string' &&
          comparison[field].paper2.length > 0
      ) &&
      typeof result.verdict === 'string' &&
      result.verdict.includes(String(cmp.similarity)),
    JSON.stringify(result).slice(0, 500)
  );
  check(
    'compare methodology differs between the two papers',
    comparison.methodology?.paper1 !== comparison.methodology?.paper2,
    JSON.stringify(comparison.methodology)
  );

  const cmpUnrelated = await api('POST', '/api/compare', {
    token: tokenA,
    body: { paperId1: idMl1, paperId2: idFarm },
  });
  check(
    'unrelated papers score lower than related pair',
    cmpUnrelated.status === 200 &&
      cmpUnrelated.json?.similarity < cmp.similarity &&
      cmpUnrelated.json?.result?.verdict?.length > 20,
    `${cmpUnrelated.json?.similarity} vs ${cmp.similarity}`
  );

  // Cleanup
  const cleanup = db.prepare('DELETE FROM users WHERE email IN (?, ?)').run(emailA, emailB);
  for (const id of [userA.json?.user?.id, userB.json?.user?.id]) {
    if (id) fs.rmSync(path.join(uploadsRoot, String(id)), { recursive: true, force: true });
  }
  console.log(`\nCleanup: ${cleanup.changes} test user(s) removed`);
  console.log(`${passed}/${passed + failed} passed`);

  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('\nTest error:', err.message);
  console.error(`Kya server chal raha hai? (${BASE})`);
  process.exit(1);
});
