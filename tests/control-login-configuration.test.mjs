import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

function controlLoginSource() {
  const helperStart = worker.indexOf('async function admitDualRateLimitAttempt(');
  const helperEnd = worker.indexOf('\nfunction randomHex', helperStart);
  const start = worker.indexOf('async function controlLogin(');
  const end = worker.indexOf('\nasync function clearAuthRateLimit(', start);
  assert.ok(helperStart >= 0 && helperEnd > helperStart && start >= 0 && end > start, 'control login and dual-key admission sources must be present');
  return worker.slice(helperStart, helperEnd) + '\n' + worker.slice(start, end);
}

async function invokeControlLogin({ role = 'admin', env = {}, body, managed = null, passwordValid = false, admitted = true, blockedKeys = [] }) {
  const rateLimitCalls = [];
  let verifyCalls = 0;
  const context = {
    env: {
      ...env,
      DB: {
        prepare(sql) {
          return {
            bind(...args) {
              return {
                first: async () => {
                  if (sql.includes('INSERT INTO auth_attempts') && sql.includes('RETURNING key')) {
                    const key = args[0];
                    rateLimitCalls.push({ type:'account-admit', key });
                    return blockedKeys.includes(key) ? null : { key };
                  }
                  return managed;
                },
                all: async () => {
                  const keyCount = (args.length - 3) / 2;
                  const keys = args.slice(1, 1 + keyCount);
                  rateLimitCalls.push({ type: 'admit', keys });
                  const blocked = !admitted || keys.some(key => blockedKeys.includes(key));
                  return { results: blocked ? [] : keys.map(key => ({ key })) };
                }
              };
            }
          };
        }
      }
    },
    request: { headers: { get: () => '198.51.100.10' } },
    role,
    readJson: async () => body,
    prepareLoginChallenge: async (_env, key) => ({ challenged: blockedKeys.includes(key) }),
    loginChallengeIssueLimiterKey: request => 'login-challenge:ip:' + request.headers.get('CF-Connecting-IP'),
    constantTimeEqual: (left, right) => left === right,
    digest: async () => 'managed-admin-fingerprint',
    verifyPassword: async () => { verifyCalls += 1; return passwordValid; },
    clearAuthRateLimit: async (_env, key) => rateLimitCalls.push({ type: 'clear', key, success: true }),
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
  return { result, rateLimitCalls, verifyCalls };
}

test('missing Admin credentials return a configuration error without consuming login attempts', async () => {
  const { result, rateLimitCalls } = await invokeControlLogin({
    env: { ADMIN_USERNAME: 'bineradmin' },
    body: { username: 'bineradmin', password: 'anything' }
  });
  assert.equal(result.kind, 'fail');
  assert.equal(result.status, 503);
  assert.equal(result.code, 'CONTROL_LOGIN_NOT_CONFIGURED');
  assert.match(result.message, /ADMIN_PASSWORD/);
  assert.deepEqual(rateLimitCalls, []);
});

test('configured Admin credentials reserve account and source-IP budgets before credential comparison', async () => {
  const { result, rateLimitCalls, verifyCalls } = await invokeControlLogin({ env:{ADMIN_USERNAME:'bineradmin',ADMIN_PASSWORD:'correct-secret'}, body:{username:'bineradmin',password:'wrong-secret'} });
  assert.equal(result.kind,'fail'); assert.equal(result.status,401); assert.equal(result.code,'INVALID_CREDENTIALS');
  assert.deepEqual(rateLimitCalls,[{type:'admit',keys:['control-login:ip:admin:198.51.100.10','control-login:user:admin:bineradmin']}]);
  assert.equal(verifyCalls,0);
});

test('an active managed Admin can verify correct credentials after its compute-only challenge is satisfied', async () => {
  const { result, rateLimitCalls, verifyCalls } = await invokeControlLogin({
    body:{username:'opsadmin',password:'managed-password'},
    managed:{id:'admin-1',email:'managed-admin@example.internal',display_name:'opsadmin',role:'admin',status:'ACTIVE',password_hash:'stored-hash'},
    passwordValid:true,
    blockedKeys:['control-login:user:admin:opsadmin']
  });
  assert.equal(result.kind,'json'); assert.equal(result.status,200); assert.equal(result.payload.authenticated,true); assert.equal(result.payload.user.role,'admin');
  assert.deepEqual(rateLimitCalls,[{type:'clear',key:'control-login:ip:admin:198.51.100.10',success:true},{type:'clear',key:'control-login:user:admin:opsadmin',success:true},{type:'clear',key:'login-challenge:ip:198.51.100.10',success:true}]);
  assert.equal(verifyCalls,1);
});

test('valid control credentials pass the compute-only anti-automation challenge before bypassing an active failure budget', async () => {
  const { result, rateLimitCalls, verifyCalls } = await invokeControlLogin({
    env:{ADMIN_USERNAME:'bineradmin',ADMIN_PASSWORD:'correct-secret'},
    body:{username:'bineradmin',password:'correct-secret'},
    blockedKeys:['control-login:user:admin:bineradmin']
  });
  assert.equal(result.kind,'json'); assert.equal(result.status,200);
  assert.deepEqual(rateLimitCalls,[{type:'clear',key:'control-login:ip:admin:198.51.100.10',success:true},{type:'clear',key:'control-login:user:admin:bineradmin',success:true},{type:'clear',key:'login-challenge:ip:198.51.100.10',success:true}]);
  assert.equal(verifyCalls,0);
});

test('invalid managed Admin credentials reserve account and source-IP budgets before PBKDF2 verification', async () => {
  const { result, rateLimitCalls, verifyCalls } = await invokeControlLogin({
    body:{username:'opsadmin',password:'wrong-managed-password'},
    managed:{id:'admin-1',email:'managed-admin@example.internal',display_name:'opsadmin',role:'admin',status:'ACTIVE',password_hash:'stored-hash'},
    passwordValid:false
  });
  assert.equal(result.kind,'fail'); assert.equal(result.status,401); assert.equal(result.code,'INVALID_CREDENTIALS');
  assert.deepEqual(rateLimitCalls,[{type:'admit',keys:['control-login:ip:admin:198.51.100.10','control-login:user:admin:opsadmin']}]);
  assert.equal(verifyCalls,1);
});

test('the control login notice announces configuration errors accessibly', () => {
  assert.match(ui, /const notice=isControl\?'<div class="notice" role="status" aria-live="polite" aria-atomic="true">/);
  assert.match(ui, /notice\.textContent=err\.message/);
});
test('blocked control login is rejected before checking the configured password', async () => {
  const { result, rateLimitCalls, verifyCalls } = await invokeControlLogin({ env:{ADMIN_USERNAME:'bineradmin',ADMIN_PASSWORD:'correct-secret'}, body:{username:'bineradmin',password:'correct-secret'}, admitted:false });
  assert.equal(result.kind,'fail'); assert.equal(result.status,429); assert.equal(result.code,'RATE_LIMITED');
  assert.deepEqual(rateLimitCalls,[{type:'admit',keys:['control-login:ip:admin:198.51.100.10','control-login:user:admin:bineradmin']}]);
  assert.equal(verifyCalls,0);
});
