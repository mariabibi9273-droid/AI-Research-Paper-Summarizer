const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
const email = `test.${Date.now()}@example.com`;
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

async function call(method, route, { token, body } = {}) {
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
    // non-JSON response
  }
  return { status: res.status, json };
}

(async () => {
  console.log(`Testing auth API at ${BASE}\n`);

  const health = await call('GET', '/api/health');
  check('health returns ok', health.status === 200 && health.json?.ok === true, JSON.stringify(health.json));
  if (health.json?.ok !== true) {
    console.log('\nServer reachable nahi hai. Pehle "npm run dev" chala kar server start karo.');
    process.exit(1);
  }

  const signup = await call('POST', '/api/auth/signup', {
    body: { name: 'Test User', email, password },
  });
  check('signup 201 + token', signup.status === 201 && typeof signup.json?.token === 'string', JSON.stringify(signup.json));
  check('signup hides password', signup.json?.user?.password_hash === undefined);

  const dup = await call('POST', '/api/auth/signup', {
    body: { name: 'Test User', email, password },
  });
  check('duplicate signup 409', dup.status === 409, JSON.stringify(dup.json));

  const weak = await call('POST', '/api/auth/signup', {
    body: { name: 'X', email: 'x@y.z', password: '123' },
  });
  check('weak password 400', weak.status === 400, JSON.stringify(weak.json));

  const login = await call('POST', '/api/auth/login', { body: { email, password } });
  check('login 200 + token', login.status === 200 && typeof login.json?.token === 'string', JSON.stringify(login.json));

  const badLogin = await call('POST', '/api/auth/login', {
    body: { email, password: 'wrong-password' },
  });
  check('wrong password 401', badLogin.status === 401, JSON.stringify(badLogin.json));

  const token = login.json?.token;
  const me = await call('GET', '/api/auth/me', { token });
  check('me 200 with token', me.status === 200 && me.json?.user?.email === email, JSON.stringify(me.json));

  const noToken = await call('GET', '/api/auth/me');
  check('me 401 without token', noToken.status === 401);

  const badToken = await call('GET', '/api/auth/me', { token: 'not-a-real-token' });
  check('me 401 with bad token', badToken.status === 401);

  const notFound = await call('GET', '/api/nope');
  check('unknown route 404', notFound.status === 404);

  const cleanup = db.prepare('DELETE FROM users WHERE email = ?').run(email);
  console.log(`\nTest user cleanup: ${cleanup.changes} row(s) removed`);
  console.log(`${passed}/${passed + failed} passed`);

  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('\nTest error:', err.message);
  console.error(`Kya server chal raha hai? (${BASE})`);
  process.exit(1);
});
