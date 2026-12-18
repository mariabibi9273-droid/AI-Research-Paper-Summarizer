const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const emailA = `contact.a.${Date.now()}@example.com`;
const emailB = `contact.b.${Date.now()}@example.com`;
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
  console.log(`Testing Contact API at ${BASE}\n`);

  const tableColumns = db
    .prepare('PRAGMA table_info(contact_messages)')
    .all()
    .map((col) => col.name);
  check(
    'contact_messages table exists with expected columns',
    ['id', 'user_id', 'name', 'email', 'subject', 'message', 'status', 'created_at'].every((col) =>
      tableColumns.includes(col)
    ),
    JSON.stringify(tableColumns)
  );

  const userA = await api('POST', '/api/auth/signup', {
    body: { name: 'Contact A', email: emailA, password },
  });
  const userB = await api('POST', '/api/auth/signup', {
    body: { name: 'Contact B', email: emailB, password },
  });
  check('setup: two users created', userA.status === 201 && userB.status === 201);
  const tokenA = userA.json?.token;
  const tokenB = userB.json?.token;
  const userIdA = userA.json?.user?.id;
  const userIdB = userB.json?.user?.id;

  const valid = {
    name: 'Contact A',
    email: emailA,
    subject: 'Technical problem',
    message: 'The Compare Papers button keeps loading on my laptop.',
  };

  const noAuth = await api('POST', '/api/contact', { body: valid });
  check('contact without auth returns 401', noAuth.status === 401);

  const missing = await api('POST', '/api/contact', {
    token: tokenA,
    body: { name: 'A', email: emailA, subject: 'General question' },
  });
  check(
    'contact missing message returns 400',
    missing.status === 400 && /required/i.test(missing.json?.error || ''),
    JSON.stringify(missing.json)
  );

  const badEmail = await api('POST', '/api/contact', {
    token: tokenA,
    body: { ...valid, email: 'not-an-email' },
  });
  check(
    'contact invalid email returns 400',
    badEmail.status === 400 && /valid email/i.test(badEmail.json?.error || '')
  );

  const badSubject = await api('POST', '/api/contact', {
    token: tokenA,
    body: { ...valid, subject: 'Something random' },
  });
  check(
    'contact invalid subject returns 400',
    badSubject.status === 400 && /valid subject/i.test(badSubject.json?.error || '')
  );

  const shortMessage = await api('POST', '/api/contact', {
    token: tokenA,
    body: { ...valid, message: 'hey' },
  });
  check(
    'contact too-short message returns 400',
    shortMessage.status === 400 && /at least 5/i.test(shortMessage.json?.error || '')
  );

  const longMessage = await api('POST', '/api/contact', {
    token: tokenA,
    body: { ...valid, message: 'x'.repeat(5001) },
  });
  check(
    'contact too-long message returns 400',
    longMessage.status === 400 && /5000/i.test(longMessage.json?.error || '')
  );

  const created = await api('POST', '/api/contact', { token: tokenA, body: valid });
  const ticketId = created.json?.ticketId;
  const saved = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(ticketId);
  check(
    'contact valid submission returns 201 ticket',
    created.status === 201 &&
      created.json?.ok === true &&
      Number.isInteger(ticketId) &&
      created.json?.status === 'open' &&
      typeof created.json?.createdAt === 'string' &&
      created.json.createdAt.length > 0,
    JSON.stringify(created.json)
  );
  check(
    'contact message is persisted for the logged-in user',
    saved &&
      saved.user_id === userIdA &&
      saved.name === valid.name &&
      saved.email === emailA &&
      saved.subject === valid.subject &&
      saved.message === valid.message &&
      saved.status === 'open',
    JSON.stringify(saved)
  );

  const second = await api('POST', '/api/contact', {
    token: tokenB,
    body: { ...valid, name: 'Contact B', email: emailB, subject: 'Account help', message: 'Please help me reset my password.' },
  });
  const savedB = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(second.json?.ticketId);
  check(
    'second user message is stored under their own user id',
    second.status === 201 &&
      second.json?.ticketId !== ticketId &&
      savedB?.user_id === userIdB &&
      savedB?.subject === 'Account help' &&
      savedB?.message === 'Please help me reset my password.',
    JSON.stringify({ second: second.json, savedB })
  );

  // Cleanup (cascade removes contact_messages)
  const cleanup = db.prepare('DELETE FROM users WHERE email IN (?, ?)').run(emailA, emailB);
  const remaining = db
    .prepare('SELECT COUNT(*) AS count FROM contact_messages WHERE id IN (?, ?)')
    .get(ticketId, second.json?.ticketId);
  check(
    'deleting test users cascades their contact messages',
    cleanup.changes === 2 && remaining.count === 0,
    JSON.stringify({ cleanup: cleanup.changes, remaining })
  );

  console.log(`\nCleanup: ${cleanup.changes} test user(s) removed`);
  console.log(`${passed}/${passed + failed} passed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('\nTest error:', err.message);
  console.error(`Kya server chal raha hai? (${BASE})`);
  process.exit(1);
});
