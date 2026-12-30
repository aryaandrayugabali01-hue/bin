import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

function controlLoginSource() {
  const start = worker.indexOf('async function controlLogin(');
  const end = worker.indexOf('\nasync function admitDualRateLimitAttempt(', start);
  assert.ok(start >= 0 && end > start, 'controlLogin source must be present');
  const login = worker.slice(start, end);
  const helperStart = worker.indexOf('async function admitDualRateLimitAttempt(');
  const helperEnd = worker.indexOf('\nconst LEGACY_DISABLED_API_ROUTES', helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart, 'atomic dual rate limiter source must be present');
  return login + '\n' + worker.slice(helperStart, helperEnd);
}

async function invokeControlLogin({ role = 'admin', env = {}, body, managed = null, passwordValid = false }) {
  const rateLimitWrites = [];
  let ensureControlUserCalls = 0;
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
      ensureControlUserCalls += 1;
      return { id: 'control-1', email: username, display_name: username, role, status: 'ACTIVE' };
    },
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
  return { result, rateLimitWrites, ensureControlUserCalls };
}

test('legacy Admin secret bindings cannot create an account or bypass Owner provisioning', async () => {
  const { result, rateLimitWrites, ensureControlUserCalls } = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'legacy-admin', ADMIN_PASSWORD: 'legacy-admin-secret' },
    body: { username: 'legacy-admin', password: 'legacy-admin-secret' }
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 401);
  assert.equal(result.code, 'INVALID_CREDENTIALS');
  assert.equal(rateLimitWrites.length, 1);
  assert.equal(ensureControlUserCalls, 0, 'Admin login must never auto-create a control account');
});

test('an existing managed Admin with an incorrect password remains an authentication failure', async () => {
  const { result, rateLimitWrites, ensureControlUserCalls } = await invokeControlLogin({
    body: { username: 'opsadmin', password: 'wrong-password' },
    managed: {
      id: 'admin-1',
      email: 'managed-admin@example.internal',
      display_name: 'opsadmin',
      role: 'admin',
      status: 'ACTIVE',
      password_hash: 'stored-hash'
    },
    passwordValid: false
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 401);
  assert.equal(result.code, 'INVALID_CREDENTIALS');
  assert.equal(rateLimitWrites.length, 1);
  assert.equal(ensureControlUserCalls, 0);
});

test('Owner-provisioned Admin login uses the managed account even when legacy secrets exist', async () => {
  const { result, rateLimitWrites, ensureControlUserCalls } = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'legacy-admin', ADMIN_PASSWORD: 'legacy-admin-secret' },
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
  assert.equal(result.payload.user.id, 'admin-1');
  assert.equal(rateLimitWrites.length, 1);
  assert.equal(ensureControlUserCalls, 0, 'managed Admin login must not provision another account');
});

test('direct Owner credentials retain the singleton Owner bootstrap path', async () => {
  const { result, ensureControlUserCalls } = await invokeControlLogin({
    role: 'owner',
    env: { OWNER_USERNAME: 'owner-qa', OWNER_PASSWORD: 'owner-secret' },
    body: { username: 'owner-qa', password: 'owner-secret' }
  });
  assert.equal(result.kind, 'json');
  assert.equal(result.status, 200);
  assert.equal(result.payload.user.role, 'owner');
  assert.equal(ensureControlUserCalls, 1);
});

test('the control login notice announces configuration errors accessibly', () => {
  assert.match(ui, /const notice=isControl\?'<div class="notice" role="status" aria-live="polite" aria-atomic="true">/);
  assert.match(ui, /notice\.textContent=err\.message/);
});
