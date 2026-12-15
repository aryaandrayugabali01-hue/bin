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
  return worker.slice(start, end);
}

async function invokeControlLogin({ role = 'admin', env = {}, body, managed = null, passwordValid = false }) {
  const admissionCalls = [];
  const cleanupCalls = [];
  const context = {
    env: {
      ...env,
      DB: {
        prepare(sql) {
          return { bind(...values) { return { sql, values, first: async () => managed }; } };
        },
        async batch(statements) {
          cleanupCalls.push(statements.map(statement => statement.values?.[0]));
          return statements.map(() => ({ meta: { changes: 1 } }));
        }
      }
    },
    request: { headers: { get: () => '198.51.100.10' } },
    role,
    readJson: async () => body,
    constantTimeEqual: (left, right) => left === right,
    digest: async () => 'managed-admin-fingerprint',
    verifyPassword: async () => passwordValid,
    admitDualRateLimitAttempt: async (_env, keys) => { admissionCalls.push(keys); return true; },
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
  return { result, admissionCalls, cleanupCalls };
}

test('missing Admin credentials return a configuration error without consuming login attempts', async () => {
  const { result, admissionCalls, cleanupCalls } = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'bineradmin' },
    body: { username: 'bineradmin', password: 'anything' }
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 503);
  assert.equal(result.code, 'CONTROL_LOGIN_NOT_CONFIGURED');
  assert.match(result.message, /ADMIN_PASSWORD/);
  assert.deepEqual(admissionCalls, []);
  assert.deepEqual(cleanupCalls, []);
});

test('configured Admin credentials with a wrong password are rejected after dual-scope rate-limit admission', async () => {
  const { result, admissionCalls, cleanupCalls } = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'bineradmin', ADMIN_PASSWORD: 'correct-secret' },
    body: { username: 'bineradmin', password: 'wrong-secret' }
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 401);
  assert.equal(result.code, 'INVALID_CREDENTIALS');
  assert.deepEqual(admissionCalls.map(keys => Array.from(keys)), [['control-login:admin:ip:198.51.100.10', 'control-login:admin:user:bineradmin']]);
  assert.deepEqual(cleanupCalls, []);
});

test('an active managed Admin login clears only its identity bucket and preserves the shared IP bucket', async () => {
  const { result, admissionCalls, cleanupCalls } = await invokeControlLogin({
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
  assert.deepEqual(admissionCalls.map(keys => Array.from(keys)), [['control-login:admin:ip:198.51.100.10', 'control-login:admin:user:opsadmin']]);
  assert.deepEqual(cleanupCalls, [['control-login:admin:user:opsadmin']]);
});

test('the control login notice announces configuration errors accessibly', () => {
  assert.match(ui, /const notice=isControl\?'<div class="notice" role="status" aria-live="polite" aria-atomic="true">/);
  assert.match(ui, /notice\.textContent=err\.message/);
});
