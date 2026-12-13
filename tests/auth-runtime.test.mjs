import assert from 'node:assert/strict';
import { createHash, pbkdf2Sync, randomBytes, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const INVITE = 'binerlive';
const INVITE_HASH = createHash('sha256').update(INVITE).digest('base64');
const SECOND_INVITE = 'ibiner';
const SECOND_INVITE_HASH = createHash('sha256').update(SECOND_INVITE).digest('base64');
const LEGACY_INVITE = 'NXSK82MHOGE0';
const sourceText = (await import('node:fs')).readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');

class FakeD1 {
  constructor() {
    this.inviteUses = 0;
    this.invites = [];
    this.users = [];
    this.wallets = [];
    this.ledger = [];
    this.sessions = [];
    this.audit = [];
    this.authAttempts = new Map();
    this.ownerGuardId = null;
  }

  prepare(sql) {
    const db = this;
    const statement = {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); }
    };
    return statement;
  }

  async all(sql, args = []) {
    if (sql.includes('INSERT INTO auth_attempts') && sql.includes('RETURNING key')) {
      const now = Number(args[0]);
      const keyCount = (args.length - 3) / 2;
      assert.ok(Number.isInteger(keyCount) && keyCount >= 1, 'rate limiter must bind at least one key');
      const keys = args.slice(1, 1 + keyCount);
      const currentRows = keys.map(key => this.authAttempts.get(key));
      const denied = currentRows.some(row => {
        if (!row) return false;
        const expired = now - Number(row.window_started_at || 0) > 900;
        return Number(row.blocked_until || 0) > now || (!expired && row.attempts >= 8);
      });
      if (denied) return { results: [] };
      const results = [];
      for (let index = 0; index < keys.length; index += 1) {
        const key = keys[index];
        const current = currentRows[index];
        const expired = !current || now - Number(current.window_started_at || 0) > 900;
        const attempts = expired ? 1 : current.attempts + 1;
        const blocked_until = expired ? 0 : (attempts >= 8 ? now + 900 : Number(current.blocked_until || 0));
        const row = { attempts, window_started_at: expired ? now : current.window_started_at, blocked_until };
        this.authAttempts.set(key, row);
        results.push({ key, ...row });
      }
      return { results };
    }
    if (sql.includes('FROM invite_codes')) return { results: this.invites.map(({ id, is_active, use_count, created_at, last_used_at }) => ({ id, is_active, use_count, created_at, last_used_at })) };
    if (sql.includes("FROM users WHERE role='owner'")) return { results: this.users.filter(row => row.role === 'owner').slice(0, 2).map(({ id, email, display_name, role, status }) => ({ id, email, display_name, role, status })) };
    return { results: [] };
  }
  async first(sql, args) {
    if (sql.includes('INSERT INTO auth_attempts') && sql.includes('RETURNING key')) {
      const [key, rawNow] = args;
      const now = Number(rawNow);
      const previous = this.authAttempts.get(key);
      if (previous && Number(previous.blocked_until || 0) > now) return null;
      const reset = !previous || now - Number(previous.window_started_at || 0) > 900;
      const attempts = reset ? 1 : previous.attempts + 1;
      const delay = reset ? 1 : attempts >= 7 ? 60 : Math.pow(2, attempts - 1);
      this.authAttempts.set(key, { attempts, window_started_at: reset ? now : previous.window_started_at, blocked_until: now + delay });
      return { key };
    }
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('SELECT attempts,window_started_at,blocked_until FROM auth_attempts')) {
      return this.authAttempts.get(args[0]) || null;
    }
    if (sql.includes('SELECT blocked_until FROM auth_attempts')) {
      return { blocked_until: this.authAttempts.get(args[0])?.blocked_until || 0 };
    }
    if (sql.includes('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1')) {
      return this.ownerGuardId ? { owner_user_id: this.ownerGuardId } : null;
    }
    if (sql.includes('SELECT code_hash FROM invite_codes')) {
      const issued = this.invites.find(row => row.code_hash === args[0]);
      if (issued) return issued.is_active === 1 ? { code_hash: issued.code_hash } : null;
      return [INVITE_HASH, SECOND_INVITE_HASH].includes(args[0]) ? { code_hash: args[0] } : null;
    }
    if (sql.includes('SELECT id FROM users WHERE phone=? LIMIT 1')) {
      const user = this.users.find(row => row.phone === args[0]);
      return user ? { id: user.id } : null;
    }
    if (sql.includes('SELECT id FROM users WHERE email=? COLLATE NOCASE LIMIT 1')) {
      const user = this.users.find(row => String(row.email || '').toLowerCase() === String(args[0]).toLowerCase());
      return user ? { id: user.id } : null;
    }
    if (sql.includes("SELECT user_id AS id FROM auth_identities WHERE provider='google' AND lower(email)=? LIMIT 1")) {
      return null;
    }
    if (sql.includes('SELECT id,email,phone,display_name,password_hash,role,status FROM users WHERE phone=?')) {
      return this.users.find(row => row.phone === args[0]) || null;
    }
    if (sql.includes('SELECT id,email,display_name,role,status,password_hash FROM users WHERE email=? AND role=\'admin\' LIMIT 1')) {
      return this.users.find(row => row.email === args[0] && row.role === 'admin') || null;
    }
    if (sql.includes('SELECT id,email,display_name,role,status FROM users WHERE email=?')) {
      return this.users.find(row => row.email === args[0]) || null;
    }
    if (sql.includes('FROM sessions s JOIN users u')) {
      const [tokenHash, now] = args;
      const session = this.sessions.find(row => row.token_hash === tokenHash && row.expires_at > now);
      if (!session) return null;
      const user = this.users.find(row => row.id === session.user_id);
      if (!user || user.status !== 'ACTIVE') return null;
      return {
        id: user.id, email: user.phone || user.display_name, phone: user.phone,
        display_name: user.display_name, role: user.role, status: user.status,
        created_at: user.created_at, bank: null, account_number: null,
        account_name: null, is_verified: 0
      };
    }
    throw new Error('Unexpected fake D1 first() query: ' + sql);
  }

  async run(sql, args) {
    if (sql.startsWith('INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until) VALUES')) {
      const [key,window_started_at,blocked_until] = args;
      this.authAttempts.set(key, { attempts: 1, window_started_at, blocked_until });
      return { meta: { changes: 1 } };
    }
    if (sql.includes('INSERT INTO auth_attempts')) {
      const [key] = args;
      const current = this.authAttempts.get(key) || { attempts: 0, blocked_until: 0 };
      this.authAttempts.set(key, { ...current, attempts: current.attempts + 1 });
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("DELETE FROM auth_attempts WHERE key LIKE 'login-challenge:account:%' AND blocked_until<=?")) {
      const now = Number(args[0]);
      for (const [key,row] of [...this.authAttempts.entries()]) {
        if (key.startsWith('login-challenge:account:') && Number(row.blocked_until || 0) <= now) this.authAttempts.delete(key);
      }
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith('DELETE FROM auth_attempts WHERE key LIKE ?')) {
      const prefix = String(args[0]).replace(/%$/, '');
      for (const key of [...this.authAttempts.keys()]) if (key.startsWith(prefix)) this.authAttempts.delete(key);
      return { meta: { changes: 1 } };
    }
    if (sql.includes('DELETE FROM auth_attempts')) {
      this.authAttempts.delete(args[0]);
      return { meta: { changes: 1 } };
    }
    if (sql.includes('INSERT INTO sessions')) {
      const [token_hash, user_id, expires_at] = args;
      this.sessions.push({ token_hash, user_id, expires_at });
      return { meta: { changes: 1 } };
    }
    if (sql.includes('INSERT OR IGNORE INTO users')) {
      const [id,email,display_name,role] = args;
      if (!this.users.some(row => row.email === email)) {
        this.users.push({ id,email,display_name,role,status:'ACTIVE',phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString() });
      }
      return { meta: { changes: 1 } };
    }
    if (sql.includes('UPDATE users SET display_name=?')) {
      const [displayName,,id] = args;
      const user = this.users.find(row => row.id === id);
      if (user) user.display_name = displayName;
      return { meta: { changes: user ? 1 : 0 } };
    }
    if (sql.includes('INSERT INTO invite_codes')) {
      const [id, code_hash, created_at] = args;
      this.invites.push({ id, code_hash, is_active: 1, use_count: 0, created_at, last_used_at: null });
      return { meta: { changes: 1 } };
    }
    if (sql.includes('INSERT INTO audit_logs')) {
      this.audit.push(args);
      return { meta: { changes: 1 } };
    }
    throw new Error('Unexpected fake D1 run() query: ' + sql);
  }

  async batch(statements) {
    const results = [];
    let lastChanges = 0;
    for (const statement of statements) {
      const { sql, args } = statement;
      if (sql.startsWith('UPDATE auth_attempts SET attempts=2')) {
        const [key, now] = args;
        const row = this.authAttempts.get(key);
        if (row && Number(row.attempts) === 1 && Number(row.blocked_until) > Number(now)) {
          row.attempts = 2;
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('UPDATE auth_attempts SET attempts=8,window_started_at=?,blocked_until=?')) {
        const [windowStartedAt,blockedUntil,key,blockedNow,windowNow,challengeKey,challengeNow] = args;
        const row = this.authAttempts.get(key);
        const challenge = this.authAttempts.get(challengeKey);
        const blocked = row && (
          Number(row.blocked_until || 0) > Number(blockedNow) ||
          (Number(row.window_started_at || 0) >= Number(windowNow) - 900 && Number(row.attempts || 0) >= 8)
        );
        if (row && blocked && challenge && Number(challenge.attempts) === 2 && Number(challenge.blocked_until) > Number(challengeNow)) {
          row.attempts = 8;
          row.window_started_at = Number(windowStartedAt);
          row.blocked_until = Number(blockedUntil);
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('DELETE FROM auth_attempts WHERE key=? AND attempts=2')) {
        const [key] = args;
        const row = this.authAttempts.get(key);
        if (row && Number(row.attempts) === 2) { this.authAttempts.delete(key); lastChanges = 1; }
        else lastChanges = 0;
      } else if (sql.startsWith('UPDATE invite_codes')) {
        const issued = this.invites.find(row => row.code_hash === args[1]);
        if (issued && issued.is_active === 1) { issued.use_count += 1; issued.last_used_at = args[0]; lastChanges = 1; }
        else if (!issued && [INVITE_HASH, SECOND_INVITE_HASH].includes(args[1])) { this.inviteUses += 1; lastChanges = 1; }
        else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO users(id,email,phone,invite_code_used,display_name,password_hash) VALUES')) {
        const [id,email,phone,invite_code_used,display_name,password_hash] = args;
        const exists = this.users.some(row => row.phone === phone || row.email === email);
        if (!exists) {
          this.users.push({
            id,email,phone,invite_code_used,display_name,password_hash,
            role:'user',status:'ACTIVE',created_at:new Date().toISOString()
          });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO wallets')) {
        const [userId,asset] = args;
        if (this.users.some(row => row.id === userId)) {
          this.wallets.push({ user_id:userId,asset,available_units:0,locked_units:0 });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('UPDATE wallets SET available_units=? WHERE user_id=?')) {
        const [amount,userId] = args;
        const wallet = this.wallets.find(row => row.user_id === userId && row.asset === 'USDT');
        if (wallet) { wallet.available_units = amount; lastChanges = 1; }
        else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO ledger')) {
        this.ledger.push(args);
        lastChanges = 1;
      } else if (sql.startsWith("INSERT INTO users(id,email,display_name,password_hash,role,status) SELECT")) {
        const [id,email,displayName] = args;
        const hasOwner = this.users.some(row => row.role === 'owner');
        const emailExists = this.users.some(row => row.email === email);
        if (!hasOwner && !emailExists) {
          this.users.push({ id,email,display_name:displayName,password_hash:'control-secret-only',role:'owner',status:'ACTIVE',phone:null,created_at:new Date().toISOString() });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO owner_guard(singleton_id,owner_user_id)')) {
        const [ownerId, expectedId] = args;
        const owners = this.users.filter(row => row.role === 'owner');
        if (!this.ownerGuardId && owners.length === 1 && owners[0].id === ownerId && ownerId === expectedId && owners[0].status === 'ACTIVE') {
          this.ownerGuardId = ownerId;
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO audit_logs')) {
        this.audit.push(args);
        lastChanges = 1;
      } else {
        throw new Error('Unexpected fake D1 batch() query: ' + sql);
      }
      results.push({ meta: { changes: lastChanges } });
    }
    return results;
  }
}


function solveLoginProof(challenge) {
  const prefix = 'BINER_LOGIN_POW_V1:' + challenge.id + ':' + challenge.nonce + ':';
  for (let solution = 0; solution < 50000000; solution += 1) {
    const bytes = createHash('sha256').update(prefix + solution).digest();
    if (bytes[0] === 0 && bytes[1] === 0 && (bytes[2] & 0xf0) === 0) return String(solution);
  }
  throw new Error('Unable to solve login proof in the test budget.');
}

function request(path, body, headers = {}) {
  return new Request('https://biner.web.id' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type':'application/json', 'CF-Connecting-IP':'203.0.113.10', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test('password hashing uses the Cloudflare Workers WebCrypto iteration ceiling', () => {
  const constant = sourceText.match(/const PASSWORD_HASH_ITERATIONS = (\d+);/);
  assert.ok(constant, 'shared password iteration constant must exist');
  assert.equal(Number(constant[1]), 100000);
  assert.ok(sourceText.includes('const iterations = PASSWORD_HASH_ITERATIONS;'));
  assert.ok(sourceText.includes('iterations !== PASSWORD_HASH_ITERATIONS'));
});


test('registration creates a Member account, session and reusable login path without legacy wallets', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const response = await app.fetch(request('/api/auth/register', {
    phone:'081234567890', password:'BinerTest!2026'
  }), env, {});
  assert.equal(response.status, 201);
  assert.match(response.headers.get('Set-Cookie') || '', /biner_session=.*HttpOnly; Secure/);
  assert.equal(DB.users.length, 1);
  assert.equal(DB.wallets.length, 0);
  assert.equal(DB.ledger.length, 0);
  assert.equal(DB.ledger.length, 0);
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.inviteUses, 0);

  const cookie = response.headers.get('Set-Cookie').split(';')[0];
  const me = await app.fetch(request('/api/auth/me', undefined, { Cookie:cookie }), env, {});
  assert.equal(me.status, 200);
  assert.equal((await me.json()).user.role, 'user');

  const login = await app.fetch(request('/api/auth/login', {
    phone:'081234567890', password:'BinerTest!2026'
  }), env, {});
  assert.equal(login.status, 200);
  assert.equal(DB.sessions.length, 2);
});

test('registration no longer requires invitation codes and ignores legacy invite fields', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const first = await app.fetch(request('/api/auth/register', {
    phone:'081234567890', password:'BinerTest!2026'
  }), env, {});
  assert.equal(first.status, 201);
  const second = await app.fetch(request('/api/auth/register', {
    phone:'081234567891', password:'BinerTest!2026', inviteCode:'NOT-A-REAL-CODE'
  }), env, {});
  assert.equal(second.status, 201);
  assert.equal(DB.inviteUses, 0);
  assert.equal(DB.users.length, 2);
  assert.equal(DB.wallets.length, 0);

  const duplicate = await app.fetch(request('/api/auth/register', {
    phone:'081234567890', password:'AnotherPass!2026'
  }), env, {});
  assert.equal(duplicate.status, 409);
  assert.equal((await duplicate.json()).error.code, 'PHONE_EXISTS');
  assert.equal(DB.users.length, 2);
});
 
test('registration email budget cannot be reset with fresh phone numbers and distributed IPs', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const original = await app.fetch(request('/api/auth/register', {
    phone: '081234567890',
    email: 'target@example.test',
    password: 'BinerTest!2026',
    displayName: 'Target Member'
  }, { 'CF-Connecting-IP': '203.0.113.30' }), env, {});
  assert.equal(original.status, 201);

  const attempts = [];
  for (let index = 1; index <= 9; index += 1) {
    attempts.push(await app.fetch(request('/api/auth/register', {
      phone: '08123456789' + index,
      email: 'target@example.test',
      password: 'BinerTest!2026',
      displayName: 'Duplicate Email Attempt'
    }, { 'CF-Connecting-IP': '203.0.113.' + (40 + index) }), env, {}));
  }
  assert.deepEqual(attempts.map(response => response.status), [409,409,409,409,409,409,409,409,429]);
  const emailBudget = DB.authAttempts.get('register:email:target@example.test');
  assert.equal(emailBudget.attempts, 8);
  assert.ok(emailBudget.blocked_until > Math.floor(Date.now() / 1000));
  assert.equal(DB.authAttempts.has('register:ip:203.0.113.49'), false);
  assert.equal(DB.authAttempts.has('register:account:081234567899'), false);
  assert.equal(DB.users.length, 1);
  assert.equal(DB.sessions.length, 1);
});

test('Admin and Owner credentials establish separate role-validated sessions', async () => {
  const DB = new FakeD1();
  const env = {
    DB,
    ADMIN_USERNAME:'runtime-admin',
    ADMIN_PASSWORD:'AdminRuntime!2026',
    OWNER_USERNAME:'runtime-owner',
    OWNER_PASSWORD:'OwnerRuntime!2026'
  };

  const adminLogin = await app.fetch(request('/api/admin/login', {
    username:env.ADMIN_USERNAME, password:env.ADMIN_PASSWORD
  }), env, {});
  assert.equal(adminLogin.status, 200);
  const adminCookie = adminLogin.headers.get('Set-Cookie').split(';')[0];
  assert.match(adminLogin.headers.get('Set-Cookie'), /^biner_admin_session=/);
  const adminSession = await app.fetch(request('/api/admin/login', undefined, { Cookie:adminCookie }), env, {});
  assert.equal(adminSession.status, 200);
  assert.equal((await adminSession.json()).user.role, 'admin');
  const adminOnOwnerRoute = await app.fetch(request('/api/owner/login', undefined, { Cookie:adminCookie }), env, {});
  assert.equal(adminOnOwnerRoute.status, 401);

  const ownerLogin = await app.fetch(request('/api/owner/login', {
    username:env.OWNER_USERNAME, password:env.OWNER_PASSWORD
  }), env, {});
  assert.equal(ownerLogin.status, 200);
  const ownerCookie = ownerLogin.headers.get('Set-Cookie').split(';')[0];
  assert.match(ownerLogin.headers.get('Set-Cookie'), /^biner_owner_session=/);
  const ownerSession = await app.fetch(request('/api/owner/login', undefined, { Cookie:ownerCookie }), env, {});
  assert.equal(ownerSession.status, 200);
  assert.equal((await ownerSession.json()).user.role, 'owner');
  const ownerOnAdminRoute = await app.fetch(request('/api/admin/login', undefined, { Cookie:ownerCookie }), env, {});
  assert.equal(ownerOnAdminRoute.status, 401);
});


test('Admin invitation API is locked to the two-code whitelist and cannot issue extra codes', async () => {
  const DB = new FakeD1();
  const env = {
    DB,
    ADMIN_USERNAME:'runtime-admin',
    ADMIN_PASSWORD:'AdminRuntime!2026',
    OWNER_USERNAME:'runtime-owner',
    OWNER_PASSWORD:'OwnerRuntime!2026'
  };
  const login = await app.fetch(request('/api/admin/login', {
    username:env.ADMIN_USERNAME, password:env.ADMIN_PASSWORD
  }), env, {});
  assert.equal(login.status, 200);
  const adminCookie = login.headers.get('Set-Cookie').split(';')[0];

  const created = await app.fetch(request('/api/admin/invites', {}, { Cookie:adminCookie }), env, {});
  assert.equal(created.status, 403);
  assert.equal((await created.json()).error.code, 'INVITATION_WHITELIST_LOCKED');
  assert.equal(DB.invites.length, 0);

  const listed = await app.fetch(request('/api/admin/invites', undefined, { Cookie:adminCookie }), env, {});
  assert.equal(listed.status, 200);
  const listBody = await listed.json();
  assert.deepEqual(listBody.allowedCodes, ['ibiner', 'binerlive']);
  assert.equal(listBody.invitationManagementLocked, true);
  assert.equal(listBody.invites.length, 0);
  assert.equal(JSON.stringify(listBody).includes('code_hash'), false);

  const legacy = await app.fetch(request('/api/auth/register', {
    phone:'089999900001', password:'BinerQA!2026', inviteCode:LEGACY_INVITE
  }), env, {});
  assert.equal(legacy.status, 201);
  assert.equal((await legacy.json()).user.role, 'user');
  assert.equal(DB.inviteUses, 0);

  const ownerLogin = await app.fetch(request('/api/owner/login', {
    username:env.OWNER_USERNAME, password:env.OWNER_PASSWORD
  }), env, {});
  assert.equal(ownerLogin.status, 200);
  const ownerToken = ownerLogin.headers.get('Set-Cookie').split(';')[0].split('=').slice(1).join('=');
  const ownerCookieAsAdmin = 'biner_admin_session=' + ownerToken;
  const forbidden = await app.fetch(request('/api/admin/invites', {}, { Cookie:ownerCookieAsAdmin }), env, {});
  assert.equal(forbidden.status, 403);
});


test('Member invalid credentials reserve stable account and source-IP budgets before verification', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const password = 'BinerRecovery!2026';
  const registration = await app.fetch(request('/api/auth/register', {
    phone: '081234567890', email: 'backoff-target@example.test', password, displayName: 'Synthetic Target'
  }), env, {});
  assert.equal(registration.status, 201);
  const user = DB.users[0];
  const accountKey = 'login:account:' + user.id;
  const ipKey = 'login:ip:203.0.113.77';
  const response = await app.fetch(request('/api/auth/login', {
    identifier: user.phone, password: 'WrongPassword!2026'
  }, { 'CF-Connecting-IP': '203.0.113.77' }), env, {});
  assert.equal(response.status, 401);
  assert.equal(DB.authAttempts.get(accountKey).attempts, 1);
  assert.equal(DB.authAttempts.get(ipKey).attempts, 1);
  assert.equal(DB.sessions.length, 1);
});

test('Member login atomically reserves the account budget before PBKDF2 across concurrent source IPs', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const password = 'BinerRecovery!2026';
  const registration = await app.fetch(request('/api/auth/register', {
    phone: '081234567892', email: 'threshold-member@example.test', password, displayName: 'Threshold Member'
  }), env, {});
  assert.equal(registration.status, 201);
  const user = DB.users[0];
  const accountKey = 'login:account:' + user.id;
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 7, window_started_at: now - 5, blocked_until: 0 });

  const responses = await Promise.all(Array.from({ length: 24 }, (_, index) => app.fetch(request('/api/auth/login', {
    identifier: user.phone, password: 'WrongPassword!2026'
  }, { 'CF-Connecting-IP': '203.0.113.' + (100 + index) }), env, {})));
  const counts = responses.reduce((result, response) => {
    result[response.status] = (result[response.status] || 0) + 1;
    return result;
  }, {});
  assert.equal(counts[401], 1);
  assert.equal(counts[429], 23);
  const accountLimiter = DB.authAttempts.get(accountKey);
  assert.equal(accountLimiter.attempts, 8);
  assert.ok(accountLimiter.blocked_until > now);
  const sourceIpRows = [...DB.authAttempts.entries()].filter(([key]) => key.startsWith('login:ip:'));
  assert.equal(sourceIpRows.length, 1, 'only the single admitted request reserves a source-IP slot');
  assert.equal(sourceIpRows[0][1].attempts, 1);
  assert.equal(DB.sessions.length, 1);
});

test('Managed Admin login atomically reserves the account budget before PBKDF2 across concurrent source IPs', async () => {
  const DB = new FakeD1();
  const username = 'qa-managed-admin-threshold';
  const password = 'ManagedAdmin!2026';
  const fingerprint = createHash('sha256').update('managed-admin:' + username).digest('base64');
  const email = 'managed-admin-' + fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24) + '@internal.biner.invalid';
  const salt = randomBytes(16);
  const passwordHash = 'pbkdf2$100000 before retrying a blocked account from another IP', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const password = 'BinerRecovery!2026';
  const registration = await app.fetch(request('/api/auth/register', {
    phone: '081234567891', email: 'recovery@example.test', password, displayName: 'Synthetic Recovery'
  }), env, {});
  assert.equal(registration.status, 201);
  const user = DB.users[0];
  const accountKey = 'login:account:' + user.id;
  const ipKey = 'login:ip:203.0.113.78';
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });
  DB.authAttempts.set(ipKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });

  const challengeResponse = await app.fetch(request('/api/auth/login', {
    identifier: user.phone, password
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(challengeResponse.status, 429);
  const challengeBody = await challengeResponse.json();
  assert.equal(challengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.equal(challengeBody.challenge.difficulty, 20);
  assert.equal(DB.sessions.length, 1, 'no session is created before the challenge is solved');

  const parallelChallengeResponse = await app.fetch(request('/api/auth/login', {
    identifier: user.phone, password
  }, { 'CF-Connecting-IP': '203.0.113.79' }), env, {});
  assert.equal(parallelChallengeResponse.status, 429);
  const parallelChallengeBody = await parallelChallengeResponse.json();
  assert.equal(parallelChallengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.notEqual(parallelChallengeBody.challenge.id, challengeBody.challenge.id);
  assert.ok([...DB.authAttempts.keys()].some(key => key.includes(':' + challengeBody.challenge.id + ':')));
  assert.ok([...DB.authAttempts.keys()].some(key => key.includes(':' + parallelChallengeBody.challenge.id + ':')),
    'a challenge issued from another IP must not invalidate the first active proof');

  const solution = solveLoginProof(challengeBody.challenge);
  const login = await app.fetch(request('/api/auth/login', {
    identifier: user.phone,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(login.status, 200, await login.clone().text());
  assert.equal((await login.json()).user.id, user.id);
  assert.equal(DB.authAttempts.has(accountKey), false);
  assert.equal(DB.authAttempts.has(ipKey), false, 'a valid challenge prevents an attacker-controlled IP counter from locking out the correct account holder');
  assert.equal(DB.authAttempts.has('login-challenge:ip:203.0.113.78'), false);
  assert.equal(DB.sessions.length, 2);

  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 1, blocked_until: now + 900 });
  const replay = await app.fetch(request('/api/auth/login', {
    identifier: user.phone,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(replay.status, 429);
  const replayBody = await replay.json();
  assert.equal(replayBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.notEqual(replayBody.challenge.id, challengeBody.challenge.id, 'replayed challenge is rejected and replaced');
});


test('Managed Admin PBKDF2 verification is gated by the same one-time step-up challenge', async () => {
  const DB = new FakeD1();
  const username = 'qa-managed-admin';
  const password = 'ManagedAdmin!2026';
  const fingerprint = createHash('sha256').update('managed-admin:' + username).digest('base64');
  const email = 'managed-admin-' + fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24) + '@internal.biner.invalid';
  const salt = randomBytes(16);
  const passwordHash = 'pbkdf2$100000$' + salt.toString('base64') + '$' + pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('base64');
  DB.users.push({
    id: 'managed-admin-qa',
    email,
    display_name: username,
    role: 'admin',
    status: 'ACTIVE',
    password_hash: passwordHash,
    phone: null,
    created_at: new Date().toISOString()
  });
  const accountKey = 'control-login:user:admin:' + username;
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });
  const env = { DB };

  const challengeResponse = await app.fetch(request('/api/admin/login', {
    username, password
  }, { 'CF-Connecting-IP': '203.0.113.88' }), env, {});
  assert.equal(challengeResponse.status, 429);
  const challengeBody = await challengeResponse.json();
  assert.equal(challengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.equal(DB.sessions.length, 0, 'managed Admin PBKDF2 is not reached before proof-of-work');

  const solution = solveLoginProof(challengeBody.challenge);
  const login = await app.fetch(request('/api/admin/login', {
    username,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.88' }), env, {});
  assert.equal(login.status, 200, await login.clone().text());
  assert.equal((await login.json()).user.role, 'admin');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.authAttempts.has(accountKey), false);
});
 + salt.toString('base64') + ' before retrying a blocked account from another IP', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const password = 'BinerRecovery!2026';
  const registration = await app.fetch(request('/api/auth/register', {
    phone: '081234567891', email: 'recovery@example.test', password, displayName: 'Synthetic Recovery'
  }), env, {});
  assert.equal(registration.status, 201);
  const user = DB.users[0];
  const accountKey = 'login:account:' + user.id;
  const ipKey = 'login:ip:203.0.113.78';
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });
  DB.authAttempts.set(ipKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });

  const challengeResponse = await app.fetch(request('/api/auth/login', {
    identifier: user.phone, password
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(challengeResponse.status, 429);
  const challengeBody = await challengeResponse.json();
  assert.equal(challengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.equal(challengeBody.challenge.difficulty, 20);
  assert.equal(DB.sessions.length, 1, 'no session is created before the challenge is solved');

  const parallelChallengeResponse = await app.fetch(request('/api/auth/login', {
    identifier: user.phone, password
  }, { 'CF-Connecting-IP': '203.0.113.79' }), env, {});
  assert.equal(parallelChallengeResponse.status, 429);
  const parallelChallengeBody = await parallelChallengeResponse.json();
  assert.equal(parallelChallengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.notEqual(parallelChallengeBody.challenge.id, challengeBody.challenge.id);
  assert.ok([...DB.authAttempts.keys()].some(key => key.includes(':' + challengeBody.challenge.id + ':')));
  assert.ok([...DB.authAttempts.keys()].some(key => key.includes(':' + parallelChallengeBody.challenge.id + ':')),
    'a challenge issued from another IP must not invalidate the first active proof');

  const solution = solveLoginProof(challengeBody.challenge);
  const login = await app.fetch(request('/api/auth/login', {
    identifier: user.phone,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(login.status, 200, await login.clone().text());
  assert.equal((await login.json()).user.id, user.id);
  assert.equal(DB.authAttempts.has(accountKey), false);
  assert.equal(DB.authAttempts.has(ipKey), false, 'a valid challenge prevents an attacker-controlled IP counter from locking out the correct account holder');
  assert.equal(DB.authAttempts.has('login-challenge:ip:203.0.113.78'), false);
  assert.equal(DB.sessions.length, 2);

  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 1, blocked_until: now + 900 });
  const replay = await app.fetch(request('/api/auth/login', {
    identifier: user.phone,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(replay.status, 429);
  const replayBody = await replay.json();
  assert.equal(replayBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.notEqual(replayBody.challenge.id, challengeBody.challenge.id, 'replayed challenge is rejected and replaced');
});


test('Managed Admin PBKDF2 verification is gated by the same one-time step-up challenge', async () => {
  const DB = new FakeD1();
  const username = 'qa-managed-admin';
  const password = 'ManagedAdmin!2026';
  const fingerprint = createHash('sha256').update('managed-admin:' + username).digest('base64');
  const email = 'managed-admin-' + fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24) + '@internal.biner.invalid';
  const salt = randomBytes(16);
  const passwordHash = 'pbkdf2$100000$' + salt.toString('base64') + '$' + pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('base64');
  DB.users.push({
    id: 'managed-admin-qa',
    email,
    display_name: username,
    role: 'admin',
    status: 'ACTIVE',
    password_hash: passwordHash,
    phone: null,
    created_at: new Date().toISOString()
  });
  const accountKey = 'control-login:user:admin:' + username;
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });
  const env = { DB };

  const challengeResponse = await app.fetch(request('/api/admin/login', {
    username, password
  }, { 'CF-Connecting-IP': '203.0.113.88' }), env, {});
  assert.equal(challengeResponse.status, 429);
  const challengeBody = await challengeResponse.json();
  assert.equal(challengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.equal(DB.sessions.length, 0, 'managed Admin PBKDF2 is not reached before proof-of-work');

  const solution = solveLoginProof(challengeBody.challenge);
  const login = await app.fetch(request('/api/admin/login', {
    username,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.88' }), env, {});
  assert.equal(login.status, 200, await login.clone().text());
  assert.equal((await login.json()).user.role, 'admin');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.authAttempts.has(accountKey), false);
});
 + pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('base64');
  DB.users.push({
    id: 'managed-admin-threshold-qa',
    email,
    display_name: username,
    role: 'admin',
    status: 'ACTIVE',
    password_hash: passwordHash,
    phone: null,
    created_at: new Date().toISOString()
  });
  const accountKey = 'control-login:user:admin:' + username;
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 7, window_started_at: now - 5, blocked_until: 0 });

  const responses = await Promise.all(Array.from({ length: 24 }, (_, index) => app.fetch(request('/api/admin/login', {
    username, password: 'WrongManagedAdmin!2026'
  }, { 'CF-Connecting-IP': '203.0.113.' + (120 + index) }), { DB }, {})));
  const counts = responses.reduce((result, response) => {
    result[response.status] = (result[response.status] || 0) + 1;
    return result;
  }, {});
  assert.equal(counts[401], 1);
  assert.equal(counts[429], 23);
  const accountLimiter = DB.authAttempts.get(accountKey);
  assert.equal(accountLimiter.attempts, 8);
  assert.ok(accountLimiter.blocked_until > now);
  const sourceIpRows = [...DB.authAttempts.entries()].filter(([key]) => key.startsWith('control-login:ip:admin:'));
  assert.equal(sourceIpRows.length, 1, 'only the single admitted managed-Admin request reserves a source-IP slot');
  assert.equal(sourceIpRows[0][1].attempts, 1);
  assert.equal(DB.sessions.length, 0);
});

test('Member login uses a one-time proof-of-work step-up before retrying a blocked account from another IP', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const password = 'BinerRecovery!2026';
  const registration = await app.fetch(request('/api/auth/register', {
    phone: '081234567891', email: 'recovery@example.test', password, displayName: 'Synthetic Recovery'
  }), env, {});
  assert.equal(registration.status, 201);
  const user = DB.users[0];
  const accountKey = 'login:account:' + user.id;
  const ipKey = 'login:ip:203.0.113.78';
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });
  DB.authAttempts.set(ipKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });

  const challengeResponse = await app.fetch(request('/api/auth/login', {
    identifier: user.phone, password
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(challengeResponse.status, 429);
  const challengeBody = await challengeResponse.json();
  assert.equal(challengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.equal(challengeBody.challenge.difficulty, 20);
  assert.equal(DB.sessions.length, 1, 'no session is created before the challenge is solved');

  const parallelChallengeResponse = await app.fetch(request('/api/auth/login', {
    identifier: user.phone, password
  }, { 'CF-Connecting-IP': '203.0.113.79' }), env, {});
  assert.equal(parallelChallengeResponse.status, 429);
  const parallelChallengeBody = await parallelChallengeResponse.json();
  assert.equal(parallelChallengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.notEqual(parallelChallengeBody.challenge.id, challengeBody.challenge.id);
  assert.ok([...DB.authAttempts.keys()].some(key => key.includes(':' + challengeBody.challenge.id + ':')));
  assert.ok([...DB.authAttempts.keys()].some(key => key.includes(':' + parallelChallengeBody.challenge.id + ':')),
    'a challenge issued from another IP must not invalidate the first active proof');

  const solution = solveLoginProof(challengeBody.challenge);
  const login = await app.fetch(request('/api/auth/login', {
    identifier: user.phone,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(login.status, 200, await login.clone().text());
  assert.equal((await login.json()).user.id, user.id);
  assert.equal(DB.authAttempts.has(accountKey), false);
  assert.equal(DB.authAttempts.has(ipKey), false, 'a valid challenge prevents an attacker-controlled IP counter from locking out the correct account holder');
  assert.equal(DB.authAttempts.has('login-challenge:ip:203.0.113.78'), false);
  assert.equal(DB.sessions.length, 2);

  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 1, blocked_until: now + 900 });
  const replay = await app.fetch(request('/api/auth/login', {
    identifier: user.phone,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.78' }), env, {});
  assert.equal(replay.status, 429);
  const replayBody = await replay.json();
  assert.equal(replayBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.notEqual(replayBody.challenge.id, challengeBody.challenge.id, 'replayed challenge is rejected and replaced');
});


test('Managed Admin PBKDF2 verification is gated by the same one-time step-up challenge', async () => {
  const DB = new FakeD1();
  const username = 'qa-managed-admin';
  const password = 'ManagedAdmin!2026';
  const fingerprint = createHash('sha256').update('managed-admin:' + username).digest('base64');
  const email = 'managed-admin-' + fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24) + '@internal.biner.invalid';
  const salt = randomBytes(16);
  const passwordHash = 'pbkdf2$100000$' + salt.toString('base64') + '$' + pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('base64');
  DB.users.push({
    id: 'managed-admin-qa',
    email,
    display_name: username,
    role: 'admin',
    status: 'ACTIVE',
    password_hash: passwordHash,
    phone: null,
    created_at: new Date().toISOString()
  });
  const accountKey = 'control-login:user:admin:' + username;
  const now = Math.floor(Date.now() / 1000);
  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });
  const env = { DB };

  const challengeResponse = await app.fetch(request('/api/admin/login', {
    username, password
  }, { 'CF-Connecting-IP': '203.0.113.88' }), env, {});
  assert.equal(challengeResponse.status, 429);
  const challengeBody = await challengeResponse.json();
  assert.equal(challengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.equal(DB.sessions.length, 0, 'managed Admin PBKDF2 is not reached before proof-of-work');

  const solution = solveLoginProof(challengeBody.challenge);
  const login = await app.fetch(request('/api/admin/login', {
    username,
    password,
    loginChallenge: { id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution }
  }, { 'CF-Connecting-IP': '203.0.113.88' }), env, {});
  assert.equal(login.status, 200, await login.clone().text());
  assert.equal((await login.json()).user.role, 'admin');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.authAttempts.has(accountKey), false);
});
