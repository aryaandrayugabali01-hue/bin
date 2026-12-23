import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

function controlLoginSource() {
  const start = worker.indexOf('async function controlLogin(');
  const end = worker.indexOf('\nasync function rateLimitAuth(', start);
  assert.ok(start >= 0 && end > start, 'controlLogin source must be present');
  const login = worker.slice(start, end);
  const helperStart = worker.indexOf('async function admitDualRateLimitAttempt(');
  const helperEnd = worker.indexOf('\nasync function authBlocked(', helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart, 'atomic dual rate limiter source must be present');
  return login + '\n' + worker.slice(helperStart, helperEnd);
}

async function invokeControlLogin({ role = 'admin', env = {}, body, managed = null, passwordValid = false, ensureError = null }) {
  const rateLimitWrites = [];
  const internalWarnings = [];
  const context = {
    env: {
      ...env,
      DB: {
        prepare(sql) {
          return {
            bind(...args) {
              return {
                first: async () => managed,
                run: async () => {
                  if (sql.includes('INSERT INTO auth_attempts')) rateLimitWrites.push({sql,args});
                  return { meta: { changes: sql.includes('INSERT INTO auth_attempts') ? (sql.match(/SELECT \? AS key/g) || []).length : 1 } };
                }
              };
            }
          };
        },
        batch: async statements => Promise.all(statements.map(statement => statement.run()))
      }
    },
    request: { headers: { get: () => '198.51.100.10' } },
    role,
    authBlocked: async () => false,
    readJson: async () => body,
    constantTimeEqual: (left, right) => left === right,
    digest: async () => 'managed-admin-fingerprint',
    verifyPassword: async () => passwordValid,
    ensureControlUser: async (_env, _role, username) => {
      if (ensureError) throw ensureError;
      return { id: 'control-1', email: username, display_name: username, role, status: 'ACTIVE' };
    },
    sessionForUser: async () => 'session-token',
    audit: async () => {},
    sessionCookie: () => 'session-cookie',
    console: { warn: (...args) => internalWarnings.push(args) },
    json: (payload, status, headers) => ({ kind: 'json', payload, status, headers }),
    fail: (message, status, code) => ({ kind: 'fail', message, status, code })
  };
  const result = await vm.runInNewContext(
    controlLoginSource() + '\ncontrolLogin(request, env, role);',
    context
  );
  return { result, rateLimitWrites, internalWarnings };
}

test('missing Admin credentials use the same generic failure as an invalid password', async () => {
  const missing = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'bineradmin' },
    body: { username: 'bineradmin', password: 'anything' }
  });
  const invalid = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'bineradmin', ADMIN_PASSWORD: 'correct-secret' },
    body: { username: 'bineradmin', password: 'wrong-secret' }
  });
  for (const result of [missing.result, invalid.result]) {
    assert.equal(result.kind, 'fail');
    assert.equal(result.status, 401);
    assert.equal(result.code, 'INVALID_CREDENTIALS');
    assert.equal(result.message, 'Username atau password tidak sesuai.');
  }
  assert.equal(missing.rateLimitWrites.length, 1);
  assert.equal(invalid.rateLimitWrites.length, 1);
  assert.ok(missing.internalWarnings.flat().join(' ').includes('CREDENTIALS_NOT_CONFIGURED_OR_MANAGED_ACCOUNT_MISSING'));
});

test('missing or partial Owner credentials are indistinguishable from an invalid password', async () => {
  const cases = await Promise.all([
    invokeControlLogin({ role: 'owner', body: { username: 'owner', password: 'anything' } }),
    invokeControlLogin({ role: 'owner', env: { OWNER_USERNAME: 'owner' }, body: { username: 'owner', password: 'anything' } }),
    invokeControlLogin({ role: 'owner', env: { OWNER_USERNAME: 'owner', OWNER_PASSWORD: 'correct-secret' }, body: { username: 'owner', password: 'wrong-secret' } })
  ]);
  for (const { result, rateLimitWrites } of cases) {
    assert.equal(result.kind, 'fail');
    assert.equal(result.status, 401);
    assert.equal(result.code, 'INVALID_CREDENTIALS');
    assert.equal(result.message, 'Username atau password tidak sesuai.');
    assert.equal(rateLimitWrites.length, 1);
  }
  assert.ok(cases[0].internalWarnings.flat().join(' ').includes('CREDENTIALS_NOT_CONFIGURED'));
  assert.ok(cases[1].internalWarnings.flat().join(' ').includes('CREDENTIAL_PAIR_INCOMPLETE'));
});

test('disabled Owner state remains internal and does not change the public login response', async () => {
  const { result, internalWarnings } = await invokeControlLogin({
    role: 'owner',
    env: { OWNER_USERNAME: 'owner', OWNER_PASSWORD: 'correct-secret' },
    body: { username: 'owner', password: 'correct-secret' },
    ensureError: Object.assign(new Error('internal disabled Owner state'), {
      status: 403, code: 'CONTROL_ACCOUNT_DISABLED'
    })
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 401);
  assert.equal(result.code, 'INVALID_CREDENTIALS');
  assert.equal(result.message, 'Username atau password tidak sesuai.');
  assert.ok(internalWarnings.flat().join(' ').includes('CONTROL_ACCOUNT_DISABLED'));
});

test('configured Admin credentials with a wrong password remain an authentication failure', async () => {
  const { result, rateLimitWrites } = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'bineradmin', ADMIN_PASSWORD: 'correct-secret' },
    body: { username: 'bineradmin', password: 'wrong-secret' }
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 401);
  assert.equal(result.code, 'INVALID_CREDENTIALS');
  assert.equal(rateLimitWrites.length, 1);
});

test('an active managed Admin can still log in without bootstrap secrets', async () => {
  const { result, rateLimitWrites } = await invokeControlLogin({
    body: { username: 'opsadmin', password: 'managed-password' },
    managed: {
      id: 'admin-1',
      email: 'managed-admin@example.internal',
      display_name: 'opsadmin',
      role: 'admin',
      status: 'ACTIVE',
      password_hash: 'stored-hash'
    },
    passwordValid: true
  });
  assert.equal(result.kind, 'json');
  assert.equal(result.status, 200);
  assert.equal(result.payload.authenticated, true);
  assert.equal(result.payload.user.role, 'admin');
  assert.equal(rateLimitWrites.length, 1);
});

test('the control login notice announces configuration errors accessibly', () => {
  assert.match(ui, /const notice=isControl\?'<div class="notice" role="status" aria-live="polite" aria-atomic="true">/);
  assert.match(ui, /notice\.textContent=err\.message/);
});
