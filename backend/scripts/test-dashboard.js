const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const uploadsRoot = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads');
const emailA = `dash.a.${Date.now()}@example.com`;
const emailB = `dash.b.${Date.now()}@example.com`;
const newEmailA = `dash.a2.${Date.now()}@example.com`;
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
    `<< /Title (${escaped(title)}) /Author (Dash Test) /CreationDate (D:20240115000000Z) >>`,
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

(async () => {
  console.log(`Testing dashboard, profile & preferences API at ${BASE}\n`);

  const noAuth = await api('GET', '/api/dashboard');
  check('dashboard without auth 401', noAuth.status === 401, JSON.stringify(noAuth.json));

  const userA = await api('POST', '/api/auth/signup', {
    body: { name: 'Dash A', email: emailA, password },
  });
  const userB = await api('POST', '/api/auth/signup', {
    body: { name: 'Dash B', email: emailB, password },
  });
  check('setup: two users created', userA.status === 201 && userB.status === 201);
  const tokenA = userA.json?.token;
  const tokenB = userB.json?.token;

  const empty = await api('GET', '/api/dashboard', { token: tokenA });
  check(
    'dashboard empty stats are zeros',
    empty.status === 200 &&
      empty.json?.stats?.totalPapers === 0 &&
      empty.json?.stats?.totalSummaries === 0 &&
      empty.json?.stats?.totalFavorites === 0 &&
      empty.json?.stats?.totalGapAnalyses === 0,
    JSON.stringify(empty.json?.stats)
  );
  check(
    'dashboard activity ranges present',
    Array.isArray(empty.json?.activity?.['7D']?.values) &&
      empty.json.activity['7D'].values.length === 7 &&
      Array.isArray(empty.json?.activity?.['30D']?.values) &&
      Array.isArray(empty.json?.activity?.['90D']?.values) &&
      empty.json?.recentPapers?.length === 0,
    JSON.stringify(empty.json?.activity)
  );

  const pdfA = buildPdf('Dash Paper One', [
    'Dash Paper One',
    'This study explores machine learning models for early disease detection.',
    'We train a compact neural network on clinical records from three hospitals.',
    'Results show high accuracy and improved recall over baseline screening tools.',
    'Limitations include a small cohort and lack of prospective validation.',
  ]);
  const pdfB = buildPdf('Dash Paper Two', [
    'Dash Paper Two',
    'Federated learning keeps patient records private across multiple clinics.',
    'We combine secure aggregation with a lightweight model for rural hospitals.',
    'Results indicate comparable accuracy with much lower communication cost.',
    'Future work should test fairness across demographic groups.',
  ]);

  const uploadA = await uploadPdf(tokenA, pdfA, 'dash-one.pdf');
  const uploadB = await uploadPdf(tokenA, pdfB, 'dash-two.pdf');
  check(
    'setup: two pdfs uploaded',
    uploadA.status === 201 && uploadB.status === 201,
    JSON.stringify([uploadA.json, uploadB.json])
  );
  const idA = uploadA.json?.paper?.id;
  const idB = uploadB.json?.paper?.id;

  const summary = await api('POST', `/api/papers/${idA}/summary`, { token: tokenA });
  check('setup: summary generated', summary.status === 200, JSON.stringify(summary.json));
  const favorite = await api('PATCH', `/api/papers/${idA}/favorite`, {
    token: tokenA,
    body: { favorite: true },
  });
  check('setup: favorite toggled', favorite.status === 200 && favorite.json?.paper?.isFavorite === true);
  const gap = await api('POST', '/api/research-gap', {
    token: tokenA,
    body: { paperId1: idA, paperId2: idB },
  });
  check('setup: gap analysis done', gap.status === 200 && typeof gap.json?.result?.score === 'number');

  const dash = await api('GET', '/api/dashboard', { token: tokenA });
  const stats = dash.json?.stats || {};
  check(
    'dashboard stats reflect real data',
    dash.status === 200 &&
      stats.totalPapers === 2 &&
      stats.totalSummaries === 1 &&
      stats.totalFavorites === 1 &&
      stats.totalGapAnalyses === 1,
    JSON.stringify(stats)
  );
  check(
    'dashboard this-week counters',
    stats.papersThisWeek === 2 && stats.summariesThisWeek === 1 && stats.gapsThisWeek === 1,
    JSON.stringify(stats)
  );
  check(
    'dashboard activity counts uploaded papers',
    dash.json?.activity?.['7D']?.values?.reduce((sum, n) => sum + n, 0) === 2 &&
      dash.json?.activity?.['30D']?.values?.reduce((sum, n) => sum + n, 0) === 2 &&
      dash.json?.activity?.['90D']?.values?.reduce((sum, n) => sum + n, 0) === 2,
    JSON.stringify(dash.json?.activity)
  );
  const recent = dash.json?.recentPapers || [];
  check(
    'dashboard recent papers newest first with flags',
    recent.length === 2 &&
      recent[0].id === idB &&
      recent[0].hasSummary === false &&
      recent[1].id === idA &&
      recent[1].hasSummary === true &&
      recent[1].isFavorite === true,
    JSON.stringify(recent)
  );

  // Original PDF download
  const fileNoAuth = await fetch(`${BASE}/api/papers/${idA}/file`);
  check('file download without auth 401', fileNoAuth.status === 401);
  const fileCross = await fetch(`${BASE}/api/papers/${idA}/file`, {
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  check('file download other user 404', fileCross.status === 404);
  const fileRes = await fetch(`${BASE}/api/papers/${idA}/file`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  const fileText = await fileRes.text();
  check(
    'file download returns original pdf',
    fileRes.status === 200 &&
      (fileRes.headers.get('content-type') || '').includes('pdf') &&
      (fileRes.headers.get('content-disposition') || '').includes('attachment') &&
      fileText.startsWith('%PDF-'),
    `${fileRes.status} ${fileRes.headers.get('content-type')} ${fileRes.headers.get('content-disposition')}`
  );

  // Profile update
  const rename = await api('PATCH', '/api/auth/me', {
    token: tokenA,
    body: { name: 'Dash Updated' },
  });
  check('patch me updates name', rename.status === 200 && rename.json?.user?.name === 'Dash Updated');
  const reemail = await api('PATCH', '/api/auth/me', {
    token: tokenA,
    body: { email: newEmailA },
  });
  check(
    'patch me updates email',
    reemail.status === 200 && reemail.json?.user?.email === newEmailA,
    JSON.stringify(reemail.json)
  );
  const meAfter = await api('GET', '/api/auth/me', { token: tokenA });
  check(
    'get me reflects updated profile + createdAt + preferences',
    meAfter.status === 200 &&
      meAfter.json?.user?.name === 'Dash Updated' &&
      meAfter.json?.user?.email === newEmailA &&
      Boolean(meAfter.json?.user?.createdAt) &&
      meAfter.json?.user?.preferences?.email === true,
    JSON.stringify(meAfter.json)
  );
  const dupEmail = await api('PATCH', '/api/auth/me', {
    token: tokenA,
    body: { email: emailB },
  });
  check('patch me duplicate email 409', dupEmail.status === 409, JSON.stringify(dupEmail.json));
  const badName = await api('PATCH', '/api/auth/me', { token: tokenA, body: { name: 'X' } });
  check('patch me short name 400', badName.status === 400);
  const badEmail = await api('PATCH', '/api/auth/me', { token: tokenA, body: { email: 'not-an-email' } });
  check('patch me invalid email 400', badEmail.status === 400);
  const emptyPatch = await api('PATCH', '/api/auth/me', { token: tokenA, body: {} });
  check('patch me empty body 400', emptyPatch.status === 400);
  const crossPatch = await api('PATCH', '/api/auth/me', { body: { name: 'No Auth' } });
  check('patch me without auth 401', crossPatch.status === 401);

  // Password change
  const wrongCurrent = await api('PATCH', '/api/auth/password', {
    token: tokenA,
    body: { currentPassword: 'wrong-pass', newPassword: 'newsecret123' },
  });
  check(
    'password wrong current 400 (not 401)',
    wrongCurrent.status === 400 && /incorrect/i.test(wrongCurrent.json?.error || ''),
    JSON.stringify(wrongCurrent.json)
  );
  const shortNew = await api('PATCH', '/api/auth/password', {
    token: tokenA,
    body: { currentPassword: password, newPassword: '123' },
  });
  check('password short new 400', shortNew.status === 400);
  const missing = await api('PATCH', '/api/auth/password', {
    token: tokenA,
    body: { currentPassword: password },
  });
  check('password missing fields 400', missing.status === 400);
  const changed = await api('PATCH', '/api/auth/password', {
    token: tokenA,
    body: { currentPassword: password, newPassword: 'newsecret123' },
  });
  check('password change 200', changed.status === 200 && changed.json?.ok === true);
  const oldLogin = await api('POST', '/api/auth/login', {
    body: { email: newEmailA, password },
  });
  check('old password login rejected 401', oldLogin.status === 401);
  const newLogin = await api('POST', '/api/auth/login', {
    body: { email: newEmailA, password: 'newsecret123' },
  });
  check('new password login works', newLogin.status === 200 && typeof newLogin.json?.token === 'string');
  const tokenAfter = newLogin.json?.token;

  // Preferences
  const prefsDefault = await api('GET', '/api/auth/me', { token: tokenAfter });
  check(
    'default preferences',
    prefsDefault.json?.user?.preferences?.email === true &&
      prefsDefault.json.user.preferences.weekly === true &&
      prefsDefault.json.user.preferences.citations === false &&
      prefsDefault.json.user.preferences.autoSave === true,
    JSON.stringify(prefsDefault.json?.user?.preferences)
  );
  const prefsPatch = await api('PATCH', '/api/auth/preferences', {
    token: tokenAfter,
    body: { email: false, citations: true },
  });
  check(
    'patch preferences merges and saves',
    prefsPatch.status === 200 &&
      prefsPatch.json?.preferences?.email === false &&
      prefsPatch.json.preferences.weekly === true &&
      prefsPatch.json.preferences.citations === true &&
      prefsPatch.json.preferences.autoSave === true,
    JSON.stringify(prefsPatch.json)
  );
  const prefsMe = await api('GET', '/api/auth/me', { token: tokenAfter });
  check(
    'preferences persisted in /me',
    prefsMe.json?.user?.preferences?.email === false &&
      prefsMe.json.user.preferences.citations === true
  );
  const prefsBad = await api('PATCH', '/api/auth/preferences', {
    token: tokenAfter,
    body: { email: 'yes' },
  });
  check('patch preferences invalid type 400', prefsBad.status === 400);
  const prefsEmpty = await api('PATCH', '/api/auth/preferences', {
    token: tokenAfter,
    body: {},
  });
  check('patch preferences empty body 400', prefsEmpty.status === 400);

  // Cleanup
  const cleanupUsers = db.prepare('DELETE FROM users WHERE email IN (?, ?, ?)').run(emailA, emailB, newEmailA);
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
