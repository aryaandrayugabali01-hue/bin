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

async function invokeControlLogin({ role = 'admin', env = {}, body, managed = null, passwordValid = false }) {
  const rateLimitWrites = [];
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
    hashPassword: async () => 'dummy-hash',
    ensureOwnerControlUser: async () => ({id:'owner-qa',email:'owner',display_name:'owner',role:'owner',status:'ACTIVE'}),
    ensureControlUser: async (_env, _role, username) => ({
      id: 'control-1', email: username, display_name: username, role, status: 'ACTIVE'
    }),
    sessionForUser: async () => 'session-token',
    audit: async () => {},
    sessionCookie: () => 'session-cookie',
    json: (payload, status, headers) => ({ kind: 'json', payload, status, headers }),
    fail: (message, status, code) => ({ kind: 'fail', message, status, code })
  };
  const result = await vm.runInNewContext(
    controlLoginSource() + '\ncontrolLogin(request, env, role);',
    context
  );
  return { result, rateLimitWrites };
}

test('missing Admin credentials return a configuration error without consuming login attempts', async () => {
  const { result, rateLimitWrites } = await invokeControlLogin({
    env: {},
    body: { username: 'bineradmin', password: 'anything' }
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 503);
  assert.equal(result.code, 'CONTROL_LOGIN_NOT_CONFIGURED');
  assert.match(result.message, /Admin/);
  assert.equal(rateLimitWrites.length, 0);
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
