const path = require('path');
const fs = require('fs');
const http = require('http');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const STUB_URL = process.env.OPENALEX_API_URL || 'http://127.0.0.1:3199';
const emailA = `cite.a.${Date.now()}@example.com`;
const emailB = `cite.b.${Date.now()}@example.com`;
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
    `<< /Title (${escaped(title)}) /Author (Citation Test) /CreationDate (D:20240115000000Z) >>`,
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

function work(id, title, year, citedByCount, referencedWorks = []) {
  return {
    id: `https://openalex.org/${id}`,
    doi: `https://doi.org/10.1000/${id.toLowerCase()}`,
    title,
    publication_year: year,
    cited_by_count: citedByCount,
    referenced_works: referencedWorks,
    authorships: [
      { author: { display_name: 'Ada Lovelace' } },
      { author: { display_name: 'Alan Turing' } },
    ],
    primary_location: {
      landing_page_url: `https://example.org/${id.toLowerCase()}`,
      source: { display_name: 'Journal of Tests' },
    },
    type: 'article',
  };
}

async function testUnit() {
  const realFetch = global.fetch;
  const previousBase = process.env.OPENALEX_API_URL;
  const previousMailto = process.env.OPENALEX_MAILTO;
  delete process.env.OPENALEX_MAILTO;
  process.env.OPENALEX_API_URL = 'https://api.openalex.org';

  const {
    getCitationNetwork,
    titleSimilarity,
    extractDoi,
    shortId,
    OpenAlexError,
  } = require('../lib/openAlex');

  check(
    'titleSimilarity exact title is 1 and near title is lower',
    titleSimilarity('Attention Is All You Need', 'attention is all you need!') === 1 &&
      titleSimilarity('Attention Is All You Need', 'Attention Is All You Need In Speech Separation') < 1
  );
  check(
    'titleSimilarity does not accept a different disease as a match',
    titleSimilarity(
      'Deep Learning for Early Detection of Chronic Diseases',
      'Early Detection of Chronic Kidney Disease Using Deep Learning'
    ) < 0.999
  );
  check(
    'extractDoi finds DOI and strips trailing punctuation',
    extractDoi('Published at doi: 10.48550/arXiv.1706.03762.') === '10.48550/arXiv.1706.03762',
    extractDoi('no doi here')
  );
  check('shortId extracts OpenAlex work id', shortId('https://openalex.org/W2626778328') === 'W2626778328');

  // Mocked success path: title lookup + references + citing works
  const calls = [];
  const attention = work('W2626778328', 'Attention Is All You Need', 2017, 132883, [
    'https://openalex.org/W11',
    'https://openalex.org/W12',
  ]);
  const citingA = work('W31', 'Citing Paper A', 2021, 500);
  const citingB = work('W32', 'Citing Paper B', 2022, 700);
  const refA = work('W11', 'Reference Paper A', 2014, 100);
  const refB = work('W12', 'Reference Paper B', 2015, 300);

  global.fetch = async (url) => {
    calls.push(String(url));
    if (url.includes('search=')) {
      return new Response(
        JSON.stringify({
          results: [work('W9', 'Attention Is All You Need In Speech Separation', 2021, 1068), attention],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.includes('filter=openalex_id')) {
      return new Response(JSON.stringify({ results: [refA, refB] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.includes('filter=cites')) {
      return new Response(JSON.stringify({ results: [citingA, citingB] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response('not found', { status: 404 });
  };

  const net = await getCitationNetwork(
    { title: 'Attention Is All You Need', text: 'A transformer architecture paper.' },
    { limit: 1 }
  );
  check(
    'getCitationNetwork matches exact title and maps work fields',
    net.found === true &&
      net.match === 'title' &&
      net.source === 'openalex' &&
      net.work?.id === 'W2626778328' &&
      net.work?.authors === 'Ada Lovelace, Alan Turing' &&
      net.work?.year === '2017' &&
      net.work?.venue === 'Journal of Tests' &&
      net.citedByCount === 132883 &&
      net.referencedCount === 2,
    JSON.stringify(net.work)
  );
  check(
    'getCitationNetwork returns top reference and citing work within limit',
    net.references.length === 1 &&
      net.references[0].title === 'Reference Paper B' &&
      net.references[0].citedByCount === 300 &&
      net.citedBy.length === 1 &&
      net.citedBy[0].title === 'Citing Paper B' &&
      net.citedBy[0].citedByCount === 700,
    JSON.stringify({ references: net.references, citedBy: net.citedBy })
  );
  check(
    'getCitationNetwork requests batch references and cites filter',
    calls.some((url) => decodeURIComponent(url).includes('filter=openalex_id:W11')) &&
      calls.some((url) => decodeURIComponent(url).includes('filter=cites:W2626778328')) &&
      calls.some((url) => url.includes('per-page=1')) &&
      calls.every((url) => !url.includes('mailto=')),
    JSON.stringify(calls)
  );

  // DOI path
  const doiCalls = [];
  const doiWork = work('W55', 'DOI Paper', 2020, 5, []);
  global.fetch = async (url) => {
    doiCalls.push(String(url));
    if (url.includes('/works/https://doi.org/10.48550/arXiv.1706.03762')) {
      return new Response(JSON.stringify(doiWork), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.includes('filter=cites')) {
      return new Response(JSON.stringify({ results: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response('not found', { status: 404 });
  };
  const doiNet = await getCitationNetwork(
    { title: 'Unrelated metadata title', text: 'Paper header doi:10.48550/arXiv.1706.03762' },
    { limit: 2 }
  );
  check(
    'getCitationNetwork prefers DOI when PDF text includes one',
    doiNet.found === true &&
      doiNet.match === 'doi' &&
      doiNet.work?.id === 'W55' &&
      doiCalls[0].includes('/works/https://doi.org/10.48550/arXiv.1706.03762') &&
      doiNet.references.length === 0,
    JSON.stringify(doiCalls)
  );

  // No confident match -> suggestions and no extra requests
  const missCalls = [];
  global.fetch = async (url) => {
    missCalls.push(String(url));
    return new Response(
      JSON.stringify({
        results: [work('W88', 'A Different Kidney Study', 2024, 3), work('W89', 'Another Paper', 2023, 1)],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };
  const miss = await getCitationNetwork(
    { title: 'Deep Learning for Early Detection of Chronic Diseases', text: 'General abstract' },
    { limit: 3 }
  );
  check(
    'getCitationNetwork returns suggestions when no confident match',
    miss.found === false &&
      miss.references.length === 0 &&
      miss.citedBy.length === 0 &&
      miss.suggestions.length === 2 &&
      miss.suggestions[0].title === 'A Different Kidney Study' &&
      missCalls.length === 1 &&
      miss.message.length > 10,
    JSON.stringify(miss)
  );

  // Network failure and HTTP failure
  global.fetch = async () => {
    throw new TypeError('fetch failed');
  };
  let networkError = null;
  try {
    await getCitationNetwork({ title: 'Attention Is All You Need', text: 'x' });
  } catch (err) {
    networkError = err;
  }
  check(
    'OpenAlex network failure becomes OpenAlexError 502',
    networkError instanceof OpenAlexError && networkError.status === 502,
    String(networkError?.message)
  );

  global.fetch = async () => new Response('rate limited', { status: 429 });
  let httpError = null;
  try {
    await getCitationNetwork({ title: 'Attention Is All You Need', text: 'x' });
  } catch (err) {
    httpError = err;
  }
  check(
    'OpenAlex non-200 response becomes OpenAlexError 502',
    httpError instanceof OpenAlexError && httpError.status === 502 && /429/.test(httpError.message),
    String(httpError?.message)
  );

  global.fetch = realFetch;
  if (previousBase === undefined) delete process.env.OPENALEX_API_URL;
  else process.env.OPENALEX_API_URL = previousBase;
  if (previousMailto === undefined) delete process.env.OPENALEX_MAILTO;
  else process.env.OPENALEX_MAILTO = previousMailto;
}

function startStub() {
  const url = new URL(STUB_URL);
  if (!['127.0.0.1', 'localhost'].includes(url.hostname)) {
    return Promise.resolve(null);
  }
  const port = Number(url.port) || 3199;
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url, STUB_URL);
    const send = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    if (reqUrl.pathname !== '/works') return send(404, { error: 'Not found' });
    const search = reqUrl.searchParams.get('search');
    const filter = reqUrl.searchParams.get('filter') || '';

    if (search) {
      if (/stub citation paper/i.test(search)) {
        return send(200, {
          results: [
            work('W900', 'Stub Citation Paper', 2023, 42, [
              'https://openalex.org/W901',
              'https://openalex.org/W902',
            ]),
            work('W990', 'Stub Citation Paper Extended Edition', 2024, 1, []),
          ],
        });
      }
      return send(200, { results: [] });
    }

    if (filter.startsWith('openalex_id:')) {
      const limit = Number(reqUrl.searchParams.get('per-page')) || 10;
      const refs = [
        work('W901', 'Stub Reference Low', 2010, 10),
        work('W902', 'Stub Reference High', 2012, 30),
      ].slice(0, limit);
      return send(200, { results: refs });
    }

    if (filter.startsWith('cites:')) {
      const limit = Number(reqUrl.searchParams.get('per-page')) || 10;
      const citing = [
        work('W904', 'Stub Citing Lower', 2024, 50),
        work('W903', 'Stub Citing Higher', 2025, 90),
      ].slice(0, limit);
      return send(200, { results: citing });
    }

    return send(200, { results: [] });
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  console.log(`Testing OpenAlex citation network at ${BASE} (stub ${STUB_URL})\n`);

  await testUnit();

  const stub = await startStub();

  const userA = await api('POST', '/api/auth/signup', {
    body: { name: 'Citation A', email: emailA, password },
  });
  const userB = await api('POST', '/api/auth/signup', {
    body: { name: 'Citation B', email: emailB, password },
  });
  check('setup: two users created', userA.status === 201 && userB.status === 201);
  const tokenA = userA.json?.token;
  const tokenB = userB.json?.token;

  const pdfStub = buildPdf('Stub Citation Paper', [
    'Stub Citation Paper',
    'This paper tests the OpenAlex citation network integration.',
    'It contains no DOI so the title lookup path is used.',
  ]);
  const pdfMiss = buildPdf('Missing From OpenAlex', [
    'Missing From OpenAlex',
    'This title should not match any work returned by the stub.',
  ]);
  const pdfOther = buildPdf('Stub Citation Paper', [
    'Stub Citation Paper',
    'Another user uploaded this paper for cross-user checks.',
  ]);

  const upStub = await uploadPdf(tokenA, pdfStub, 'stub-paper.pdf');
  const upMiss = await uploadPdf(tokenA, pdfMiss, 'missing-paper.pdf');
  const upOther = await uploadPdf(tokenB, pdfOther, 'other-paper.pdf');
  check(
    'setup: three PDFs uploaded',
    upStub.status === 201 && upMiss.status === 201 && upOther.status === 201,
    JSON.stringify([upStub.status, upMiss.status, upOther.status])
  );
  const idStub = upStub.json?.paper?.id;
  const idMiss = upMiss.json?.paper?.id;
  const idOther = upOther.json?.paper?.id;

  const noAuth = await api('GET', `/api/citations/${idStub}`);
  check('citations without auth returns 401', noAuth.status === 401);

  const badId = await api('GET', '/api/citations/not-a-number', { token: tokenA });
  check('citations invalid id returns 404', badId.status === 404);

  const missing = await api('GET', '/api/citations/999999', { token: tokenA });
  check('citations missing paper returns 404', missing.status === 404);

  const cross = await api('GET', `/api/citations/${idOther}`, { token: tokenA });
  check('citations cross-user paper returns 404', cross.status === 404, JSON.stringify(cross.json));

  const res = await api('GET', `/api/citations/${idStub}?limit=5`, { token: tokenA });
  const data = res.json || {};
  check(
    'citations returns OpenAlex work, references and citing works',
    res.status === 200 &&
      data.found === true &&
      data.source === 'openalex' &&
      data.match === 'title' &&
      data.paper?.id === idStub &&
      data.work?.id === 'W900' &&
      data.work?.title === 'Stub Citation Paper' &&
      data.citedByCount === 42 &&
      data.referencedCount === 2 &&
      data.references?.length === 2 &&
      data.citedBy?.length === 2 &&
      !('text' in (data.paper || {})),
    JSON.stringify(data).slice(0, 500)
  );
  check(
    'citations lists are sorted by citation count',
    data.references?.[0]?.title === 'Stub Reference High' &&
      data.references?.[0]?.citedByCount === 30 &&
      data.citedBy?.[0]?.title === 'Stub Citing Higher' &&
      data.citedBy?.[0]?.citedByCount === 90,
    JSON.stringify({ references: data.references, citedBy: data.citedBy })
  );

  const limited = await api('GET', `/api/citations/${idStub}?limit=1`, { token: tokenA });
  check(
    'citations respects limit parameter',
    limited.status === 200 &&
      limited.json?.references?.length === 1 &&
      limited.json?.citedBy?.length === 1,
    JSON.stringify({ refs: limited.json?.references?.length, citing: limited.json?.citedBy?.length })
  );

  const clamped = await api('GET', `/api/citations/${idStub}?limit=-3`, { token: tokenA });
  check(
    'citations clamps negative limit to 1',
    clamped.status === 200 &&
      clamped.json?.references?.length === 1 &&
      clamped.json?.citedBy?.length === 1
  );

  const missRes = await api('GET', `/api/citations/${idMiss}`, { token: tokenA });
  check(
    'citations returns graceful not-found state with no citations',
    missRes.status === 200 &&
      missRes.json?.found === false &&
      Array.isArray(missRes.json?.suggestions) &&
      missRes.json?.references?.length === 0 &&
      missRes.json?.citedBy?.length === 0 &&
      /OpenAlex/i.test(missRes.json?.message || ''),
    JSON.stringify(missRes.json)
  );

  // Cleanup
  const cleanup = db.prepare('DELETE FROM users WHERE email IN (?, ?)').run(emailA, emailB);
  for (const id of [userA.json?.user?.id, userB.json?.user?.id]) {
    if (id) fs.rmSync(path.join(uploadsRoot, String(id)), { recursive: true, force: true });
  }
  if (stub) await new Promise((resolve) => stub.close(resolve));

  console.log(`\nCleanup: ${cleanup.changes} test user(s) removed`);
  console.log(`${passed}/${passed + failed} passed`);
  process.exit(failed ? 1 : 0);
})().catch(async (err) => {
  console.error('\nTest error:', err.message);
  console.error(`Kya server chal raha hai? (${BASE})`);
  process.exit(1);
});
