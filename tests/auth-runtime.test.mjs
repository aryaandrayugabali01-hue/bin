import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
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
    this.ownerGuard = null;
    this.audit = [];
    this.authAttempts = new Map();
    this.failAudit = false;
    this.injectOwnerClaimOnGuardRead = false;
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
    if (sql.includes('INSERT INTO auth_attempts') && sql.includes('RETURNING key,attempts,blocked_until')) {
      const now = args[0];
      const keyCount = (sql.match(/SELECT \? AS key/g) || []).length;
      const keys = args.slice(1, 1 + keyCount);
      const blocked = keys.some(key => {
        const row = this.authAttempts.get(key);
        return row && (row.blocked_until > now || (row.window_started_at >= now - 900 && row.attempts >= 8));
      });
      if (blocked) return { results: [] };
      const results = [];
      for (const key of keys) {
        const current = this.authAttempts.get(key);
        const expired = !current || now - current.window_started_at > 900;
        const attempts = expired ? 1 : current.attempts + 1;
        const windowStartedAt = expired ? now : current.window_started_at;
        const blockedUntil = attempts >= 8 ? now + 900 : (current?.blocked_until || 0);
        const row = { attempts, window_started_at:windowStartedAt, blocked_until:blockedUntil };
        this.authAttempts.set(key, row);
        results.push({ key, ...row });
      }
      return { results };
    }
    if (sql.includes("FROM users WHERE role='owner'")) return { results: this.users.filter(row => row.role === 'owner').slice(0, 2).map(({ id, email, display_name, role, status }) => ({ id, email, display_name, role, status })) };
    if (sql.includes('FROM invite_codes')) return { results: this.invites.map(({ id, is_active, use_count, created_at, last_used_at }) => ({ id, is_active, use_count, created_at, last_used_at })) };
    return { results: [] };
  }

  async first(sql, args) {
    if (sql.includes('SELECT owner_user_id FROM owner_guard')) {
      if (this.injectOwnerClaimOnGuardRead) {
        this.injectOwnerClaimOnGuardRead = false;
        this.users.push({
          id:'concurrent-owner', email:'concurrent-owner@example.invalid', phone:null,
          display_name:'Concurrent Owner', role:'owner', status:'ACTIVE',
          created_at:new Date().toISOString(), password_hash:'control-secret-only'
        });
        this.ownerGuard = { owner_user_id:'concurrent-owner' };
        return null;
      }
      return this.ownerGuard;
    }
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('SELECT blocked_until FROM auth_attempts')) {
      return { blocked_until: this.authAttempts.get(args[0])?.blocked_until || 0 };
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
    if (sql.includes('SELECT id,email,phone,display_name,password_hash,role,status FROM users WHERE phone=?')) {
      return this.users.find(row => row.phone === args[0]) || null;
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
      if (user.role === 'owner' && (!sql.includes('owner_guard') || this.ownerGuard?.owner_user_id !== user.id)) return null;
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
    if (sql.includes('INSERT INTO audit_logs') && this.failAudit) throw new Error('Synthetic audit write failure');
    if (sql.includes('INSERT INTO auth_attempts')) {
      const [key, now] = args;
      const current = this.authAttempts.get(key) || { attempts: 0, window_started_at: now, blocked_until: 0 };
      const expired = now - current.window_started_at > 900;
      const attempts = expired ? 1 : current.attempts + 1;
      const windowStartedAt = expired ? now : current.window_started_at;
      const blockedUntil = attempts >= 8 ? now + 900 : current.blocked_until;
      this.authAttempts.set(key, { attempts, window_started_at:windowStartedAt, blocked_until:blockedUntil });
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
    if (this.failAudit && statements.some(statement => statement.sql.includes('INSERT INTO audit_logs'))) {
      throw new Error('Synthetic audit batch failure');
    }
    const results = [];
    let lastChanges = 0;
    for (const statement of statements) {
      const { sql, args } = statement;
      if (sql.startsWith('UPDATE invite_codes')) {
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
        if (!this.users.some(row => row.role === 'owner')) {
          this.users.push({ id,email,display_name:displayName,password_hash:'control-secret-only',role:'owner',status:'ACTIVE',created_at:new Date().toISOString() });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith("INSERT INTO owner_guard(singleton_id,owner_user_id)")) {
        const [ownerId, candidateId] = args;
        if (sql.includes("role='user'")) {
          const candidate = this.users.find(row => row.id === candidateId && row.role === 'user' && row.status === 'ACTIVE');
          if (!this.ownerGuard && candidate && !this.users.some(row => row.role === 'owner')) {
            this.ownerGuard = { owner_user_id:ownerId };
            lastChanges = 1;
          } else lastChanges = 0;
        } else {
          const owner = this.users.find(row => row.id === ownerId && row.role === 'owner' && row.status === 'ACTIVE');
          if (!this.ownerGuard && owner && this.users.filter(row => row.role === 'owner').length === 1) {
            this.ownerGuard = { owner_user_id:ownerId };
            lastChanges = 1;
          } else lastChanges = 0;
        }
      } else if (sql.startsWith("UPDATE users SET role='owner'")) {
        const [updatedAt, userId, guardUserId] = args;
        const candidate = this.users.find(row => row.id === userId && row.role === 'user' && row.status === 'ACTIVE');
        if (candidate && this.ownerGuard?.owner_user_id === guardUserId && !this.users.some(row => row.role === 'owner')) {
          candidate.role = 'owner';
          candidate.updated_at = updatedAt;
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('DELETE FROM sessions WHERE token_hash=? AND user_id=? AND changes()=1')) {
        const [tokenHash, userId] = args;
        if (lastChanges === 1) {
          const before = this.sessions.length;
          this.sessions = this.sessions.filter(row => !(row.user_id === userId && row.token_hash === tokenHash));
          lastChanges = before - this.sessions.length;
        } else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO sessions (token_hash,user_id,expires_at)')) {
        const [tokenHash, userId, expiresAt, ownerId, guardUserId] = args;
        const owner = this.users.find(row => row.id === ownerId && row.role === 'owner' && row.status === 'ACTIVE');
        const previousStatementChanged = !sql.includes('changes()=1') || lastChanges === 1;
        if (previousStatementChanged && owner && this.ownerGuard?.owner_user_id === guardUserId) {
          this.sessions.push({ token_hash:tokenHash, user_id:userId, expires_at:expiresAt });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO audit_logs')) {
        if (!sql.includes('WHERE changes()=1') || lastChanges === 1) {
          this.audit.push(args);
          lastChanges = 1;
        } else lastChanges = 0;
      } else {
        throw new Error('Unexpected fake D1 batch() query: ' + sql);
      }
      results.push({ meta: { changes: lastChanges } });
    }
    return results;
  }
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
 

test('successful registrations consume the per-IP rate-limit budget', async () => {
  const DB = new FakeD1();
  const env = { DB };
  for (let index = 0; index < 8; index += 1) {
    const phone = '081234567' + String(index).padStart(3, '0');
    const response = await app.fetch(request('/api/auth/register', {
      phone, password:'BinerTest!2026'
    }), env, {});
    assert.equal(response.status, 201, 'registration ' + index + ' should be admitted');
  }

  assert.equal(DB.authAttempts.get('register:203.0.113.10')?.attempts, 8);
  const blocked = await app.fetch(request('/api/auth/register', {
    phone:'081234567999', password:'BinerTest!2026'
  }), env, {});
  assert.equal(blocked.status, 429);
  assert.equal((await blocked.json()).error.code, 'RATE_LIMITED');
  assert.equal(DB.users.length, 8, 'the blocked ninth registration must not create an account');
});

test('Owner sessions are accepted only for the singleton owner_guard account', async () => {
  const DB = new FakeD1();
  const token = 'owner-guard-token';
  const now = new Date().toISOString();
  DB.users.push({
    id:'owner-guard-user', email:'owner@example.invalid', phone:null,
    display_name:'QA Owner', role:'owner', status:'ACTIVE',
    created_at:now, password_hash:'control-secret-only'
  });
  DB.sessions.push({
    token_hash:createHash('sha256').update(token).digest('base64'),
    user_id:'owner-guard-user',
    expires_at:new Date(Date.now() + 60_000).toISOString()
  });
  const env = { DB };
  const ownerSessionRequest = () => app.fetch(
    request('/api/owner/login', undefined, { Cookie:'biner_owner_session=' + token }),
    env,
    {}
  );

  const missingGuard = await ownerSessionRequest();
  assert.equal(missingGuard.status, 401, 'an Owner row without singleton guard must not authenticate');

  DB.ownerGuard = { owner_user_id:'different-owner' };
  const mismatchedGuard = await ownerSessionRequest();
  assert.equal(mismatchedGuard.status, 401, 'an Owner session must not authenticate when the guard points elsewhere');

  DB.ownerGuard = { owner_user_id:'owner-guard-user' };
  const guardedOwner = await ownerSessionRequest();
  assert.equal(guardedOwner.status, 200);
  assert.equal((await guardedOwner.json()).user.role, 'owner');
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


test('Owner bootstrap promotes a Member through the Member session, issues an Owner session, and supports recovery', async () => {
  const DB = new FakeD1();
  const bootstrapKey = '0fdc4095f8f82fe54dee635baff00f3a72dff40b734e3895b3cddcb359656511';
  const env = { DB, BINER_BOOTSTRAP_KEY:bootstrapKey };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567892', password:'BinerBootstrap!2026'
  }), env, {});
  assert.equal(registration.status, 201);
  const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];
  const registeredUser = (await registration.clone().json()).user;

  const bootstrap = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey }, { Cookie:memberCookie }), env, {});
  assert.equal(bootstrap.status, 200);
  assert.match(bootstrap.headers.get('Set-Cookie') || '', /^biner_owner_session=.*HttpOnly; Secure; SameSite=Strict/);
  assert.equal(DB.users.find(row => row.id === registeredUser.id)?.role, 'owner');
  assert.equal(DB.ownerGuard?.owner_user_id, registeredUser.id);
  assert.equal(DB.sessions.length, 1);

  const ownerCookie = bootstrap.headers.get('Set-Cookie').split(';')[0];
  const ownerSession = await app.fetch(request('/api/owner/login', undefined, { Cookie:ownerCookie }), env, {});
  assert.equal(ownerSession.status, 200);
  assert.equal((await ownerSession.json()).user.role, 'owner');
  const revokedMemberSession = await app.fetch(request('/api/auth/me', undefined, { Cookie:memberCookie }), env, {});
  assert.equal(revokedMemberSession.status, 401);

  const memberLogin = await app.fetch(request('/api/auth/login', {
    phone:'081234567892', password:'BinerBootstrap!2026'
  }), env, {});
  assert.equal(memberLogin.status, 200);
  const reauthenticatedMemberCookie = memberLogin.headers.get('Set-Cookie').split(';')[0];
  const recovered = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey }, { Cookie:reauthenticatedMemberCookie }), env, {});
  assert.equal(recovered.status, 200);
  assert.match(recovered.headers.get('Set-Cookie') || '', /^biner_owner_session=/);
  assert.equal(DB.sessions.length, 2, 'the recovered Owner session is added without revoking existing valid Owner sessions');
  const recoveredOwnerCookie = recovered.headers.get('Set-Cookie').split(';')[0];
  const recoveredOwnerSession = await app.fetch(request('/api/owner/login', undefined, { Cookie:recoveredOwnerCookie }), env, {});
  assert.equal(recoveredOwnerSession.status, 200);
});

test('Owner bootstrap audit failure must not strand a promoted account without its Owner cookie', async () => {
  const DB = new FakeD1();
  const bootstrapKey = '0fdc4095f8f82fe54dee635baff00f3a72dff40b734e3895b3cddcb359656511';
  const env = { DB, BINER_BOOTSTRAP_KEY:bootstrapKey };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567899', password:'BinerBootstrap!2026'
  }), env, {});
  assert.equal(registration.status, 201);
  const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];
  const registeredUser = (await registration.clone().json()).user;

  DB.failAudit = true;
  const bootstrap = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey }, {
    Cookie:memberCookie
  }), env, {});

  assert.equal(bootstrap.status, 500);
  assert.equal(bootstrap.headers.get('Set-Cookie'), null);
  assert.equal(DB.users.find(row => row.id === registeredUser.id)?.role, 'user');
  assert.equal(DB.ownerGuard, null);
  assert.equal(DB.sessions.length, 1, 'the failed atomic batch must retain the original Member session');

  const retry = await app.fetch(request('/api/auth/me', undefined, {
    Cookie:memberCookie
  }), env, {});
  assert.equal(retry.status, 200, 'the Member session remains usable after the failed bootstrap');
  assert.equal((await retry.json()).user.role, 'user');
});

test('concurrent Owner bootstrap conflict preserves the losing Member session', async () => {
  const DB = new FakeD1();
  const bootstrapKey = '0fdc4095f8f82fe54dee635baff00f3a72dff40b734e3895b3cddcb359656511';
  const env = { DB, BINER_BOOTSTRAP_KEY:bootstrapKey };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567890', password:'BinerBootstrap!2026'
  }), env, {});
  assert.equal(registration.status, 201);
  const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];
  const member = (await registration.clone().json()).user;

  // Simulate another bootstrap transaction claiming owner_guard after this
  // request's read but before its atomic write batch.
  DB.injectOwnerClaimOnGuardRead = true;
  const bootstrap = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey }, {
    Cookie:memberCookie
  }), env, {});

  assert.equal(bootstrap.status, 409);
  assert.equal(DB.ownerGuard?.owner_user_id, 'concurrent-owner');
  assert.equal(DB.users.find(row => row.id === member.id)?.role, 'user');
  assert.equal(DB.sessions.length, 1, 'a losing concurrent claimant must retain its Member session');
  const retry = await app.fetch(request('/api/auth/me', undefined, { Cookie:memberCookie }), env, {});
  assert.equal(retry.status, 200, 'the Member session remains usable after a concurrent Owner claim');
  assert.equal((await retry.json()).user.role, 'user');
});

test('Owner bootstrap rejects invalid keys, existing Owner conflicts, and Admin cookies', async () => {
  const invalidDB = new FakeD1();
  const bootstrapKey = '0fdc4095f8f82fe54dee635baff00f3a72dff40b734e3895b3cddcb359656511';
  const invalidEnv = { DB:invalidDB, BINER_BOOTSTRAP_KEY:bootstrapKey };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567893', password:'BinerBootstrap!2026'
  }), invalidEnv, {});
  const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];
  const invalid = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey:'invalid' }, { Cookie:memberCookie }), invalidEnv, {});
  assert.equal(invalid.status, 403);
  assert.equal((await invalid.json()).error.code, 'INVALID_BOOTSTRAP_KEY');
  assert.equal(invalidDB.users[0].role, 'user');
  assert.equal(invalidDB.ownerGuard, null);
  assert.equal(invalidDB.sessions.length, 1);

  const conflictDB = new FakeD1();
  conflictDB.users.push({
    id:'existing-owner', email:'owner@example.invalid', phone:null,
    display_name:'Existing Owner', role:'owner', status:'ACTIVE',
    created_at:new Date().toISOString(), password_hash:'control-secret-only'
  });
  conflictDB.ownerGuard = { owner_user_id:'existing-owner' };
  const conflictEnv = { DB:conflictDB, BINER_BOOTSTRAP_KEY:bootstrapKey };
  const conflictRegistration = await app.fetch(request('/api/auth/register', {
    phone:'081234567894', password:'BinerBootstrap!2026'
  }), conflictEnv, {});
  const conflictCookie = conflictRegistration.headers.get('Set-Cookie').split(';')[0];
  const conflict = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey }, { Cookie:conflictCookie }), conflictEnv, {});
  assert.equal(conflict.status, 409);
  assert.equal((await conflict.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
  assert.equal(conflictDB.users.find(row => row.phone === '081234567894')?.role, 'user');
  assert.equal(conflictDB.ownerGuard?.owner_user_id, 'existing-owner');

  const adminDB = new FakeD1();
  const adminEnv = {
    DB:adminDB, BINER_BOOTSTRAP_KEY:bootstrapKey,
    ADMIN_USERNAME:'runtime-admin', ADMIN_PASSWORD:'AdminRuntime!2026'
  };
  const adminLogin = await app.fetch(request('/api/admin/login', {
    username:adminEnv.ADMIN_USERNAME, password:adminEnv.ADMIN_PASSWORD
  }), adminEnv, {});
  assert.equal(adminLogin.status, 200);
  const adminCookie = adminLogin.headers.get('Set-Cookie').split(';')[0];
  const adminBootstrap = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey }, { Cookie:adminCookie }), adminEnv, {});
  assert.equal(adminBootstrap.status, 401);
});

test('Owner bootstrap rejects malformed configured keys before counting attempts', async () => {
  const DB = new FakeD1();
  const env = { DB, BINER_BOOTSTRAP_KEY:'not-a-256-bit-hex-secret' };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567898', password:'BinerBootstrap!2026'
  }), env, {});
  const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];
  const response = await app.fetch(request('/api/owner/bootstrap', {
    bootstrapKey:env.BINER_BOOTSTRAP_KEY
  }, { Cookie:memberCookie }), env, {});
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.code, 'BOOTSTRAP_KEY_CONFIGURATION_INVALID');
  assert.equal(DB.authAttempts.get('register:203.0.113.10')?.attempts, 1, 'successful registration keeps its IP budget entry');
  assert.equal(DB.authAttempts.get('owner-bootstrap:ip:203.0.113.10'), undefined);
  assert.equal(DB.users[0].role, 'user');
  assert.equal(DB.ownerGuard, null);
});

test('Owner bootstrap remains disabled when separate Owner credentials are configured', async () => {
  const DB = new FakeD1();
  const env = {
    DB,
    BINER_BOOTSTRAP_KEY:'0fdc4095f8f82fe54dee635baff00f3a72dff40b734e3895b3cddcb359656511',
    OWNER_USERNAME:'runtime-owner',
    OWNER_PASSWORD:'OwnerRuntime!2026'
  };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567895', password:'BinerBootstrap!2026'
  }), env, {});
  const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];
  const blocked = await app.fetch(request('/api/owner/bootstrap', {
    bootstrapKey:env.BINER_BOOTSTRAP_KEY
  }, { Cookie:memberCookie }), env, {});
  assert.equal(blocked.status, 403);
  assert.equal((await blocked.json()).error.code, 'OWNER_LOGIN_SEPARATE');
  assert.equal(DB.users[0].role, 'user');
  assert.equal(DB.ownerGuard, null);
});


test('Owner bootstrap binds the Member session and gates issuance on a successful singleton promotion', () => {
  assert.ok(sourceText.includes("const isOwnerBootstrap = path === '/api/owner/bootstrap' && method === 'POST';"));
  assert.ok(sourceText.includes('SELECT ?,?,? WHERE changes()=1 AND EXISTS'));
  assert.ok(sourceText.includes('DELETE FROM sessions WHERE token_hash=? AND user_id=? AND changes()=1'));
});


test('Owner bootstrap atomically limits concurrent attempts by Member and source IP', async () => {
  const DB = new FakeD1();
  const env = { DB, BINER_BOOTSTRAP_KEY:'0fdc4095f8f82fe54dee635baff00f3a72dff40b734e3895b3cddcb359656511' };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567896', password:'BinerBootstrap!2026'
  }), env, {});
  const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];

  const burst = await Promise.all(Array.from({ length:24 }, () => app.fetch(request('/api/owner/bootstrap', {
    bootstrapKey:'X'.repeat(64)
  }, { Cookie:memberCookie }), env, {})));
  const counts = burst.reduce((acc, response) => {
    acc[response.status] = (acc[response.status] || 0) + 1;
    return acc;
  }, {});
  assert.equal(counts[403], 8, 'only eight invalid keys may reach constant-time comparison');
  assert.equal(counts[429], 16, 'all concurrent excess attempts must be denied');
  assert.equal(DB.authAttempts.get('owner-bootstrap:ip:203.0.113.10')?.attempts, 8);
  assert.equal(DB.authAttempts.get('owner-bootstrap:user:' + DB.users[0].id)?.attempts, 8);
  assert.equal(DB.users[0].role, 'user');
  assert.equal(DB.ownerGuard, null);

  const sameMemberNewIp = await app.fetch(request('/api/owner/bootstrap', {
    bootstrapKey:env.BINER_BOOTSTRAP_KEY
  }, { Cookie:memberCookie, 'CF-Connecting-IP':'203.0.113.11' }), env, {});
  assert.equal(sameMemberNewIp.status, 429, 'the per-Member key prevents IP rotation from resetting attempts');

  const secondRegistration = await app.fetch(request('/api/auth/register', {
    phone:'081234567897', password:'BinerBootstrap!2026'
  }), env, {});
  const secondCookie = secondRegistration.headers.get('Set-Cookie').split(';')[0];
  const sameIpSecondMember = await app.fetch(request('/api/owner/bootstrap', {
    bootstrapKey:env.BINER_BOOTSTRAP_KEY
  }, { Cookie:secondCookie }), env, {});
  assert.equal(sameIpSecondMember.status, 429, 'the per-IP key limits attempts across Members sharing an IP');
  assert.equal(DB.authAttempts.has('owner-bootstrap:user:' + DB.users[1].id), false, 'a blocked dual-key attempt must not increment either key');
});


test('Owner bootstrap and control login fail closed with partial Owner credential configuration', async () => {
  const bootstrapKey = '0fdc4095f8f82fe54dee635baff00f3a72dff40b734e3895b3cddcb359656511';
  const partialConfigurations = [
    { OWNER_USERNAME:'runtime-owner' },
    { OWNER_PASSWORD:'OwnerRuntime!2026' }
  ];

  for (let index = 0; index < partialConfigurations.length; index += 1) {
    const DB = new FakeD1();
    const env = { DB, BINER_BOOTSTRAP_KEY:bootstrapKey, ...partialConfigurations[index] };
    const registration = await app.fetch(request('/api/auth/register', {
      phone:'08123456789' + (index + 6), password:'BinerBootstrap!2026'
    }), env, {});
    assert.equal(registration.status, 201);
    const memberCookie = registration.headers.get('Set-Cookie').split(';')[0];

    const bootstrap = await app.fetch(request('/api/owner/bootstrap', { bootstrapKey }, { Cookie:memberCookie }), env, {});
    assert.equal(bootstrap.status, 503);
    assert.equal((await bootstrap.json()).error.code, 'OWNER_CREDENTIAL_CONFIGURATION_INVALID');

    const login = await app.fetch(request('/api/owner/login', {
      username:env.OWNER_USERNAME || 'runtime-owner',
      password:env.OWNER_PASSWORD || 'OwnerRuntime!2026'
    }), env, {});
    assert.equal(login.status, 503);
    assert.equal((await login.json()).error.code, 'OWNER_CREDENTIAL_CONFIGURATION_INVALID');
    assert.equal(DB.users[0].role, 'user');
    assert.equal(DB.ownerGuard, null);
  }
});


test('reproduces same-site cross-origin profile mutation without an Origin guard', async () => {
  const DB = new FakeD1();
  const token = 'same-site-csrf-session';
  const user = {
    id:'qa-member-csrf', email:'qa-member-csrf@example.invalid', phone:'081234567899',
    display_name:'Original Member', role:'user', status:'ACTIVE',
    created_at:new Date().toISOString()
  };
  DB.users.push(user);
  DB.sessions.push({
    token_hash:createHash('sha256').update(token).digest('base64'),
    user_id:user.id,
    expires_at:new Date(Date.now() + 60_000).toISOString()
  });

  const csrfRequest = new Request('https://biner.my.id/api/profile', {
    method:'PATCH',
    headers:{
      Cookie:'biner_session=' + token,
      Origin:'https://evil.my.id',
      'Sec-Fetch-Site':'same-site',
      'Content-Type':'text/plain'
    },
    body:JSON.stringify({ name:'Changed by cross-origin request' })
  });
  const response = await app.fetch(csrfRequest, { DB }, {});
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
  assert.equal(DB.users[0].display_name, 'Original Member');

  const sameOriginRequest = new Request('https://biner.my.id/api/profile', {
    method:'PATCH',
    headers:{
      Cookie:'biner_session=' + token,
      Origin:'https://biner.my.id',
      'Sec-Fetch-Site':'same-origin',
      'Content-Type':'text/plain'
    },
    body:JSON.stringify({ name:'Changed by same-origin request' })
  });
  const sameOriginResponse = await app.fetch(sameOriginRequest, { DB }, {});
  assert.equal(sameOriginResponse.status, 200);
  assert.equal(DB.users[0].display_name, 'Changed by same-origin request');

  const serverRequest = new Request('https://biner.my.id/api/profile', {
    method:'PATCH',
    headers:{ Cookie:'biner_session=' + token, 'Content-Type':'text/plain' },
    body:JSON.stringify({ name:'Changed by no-Origin server request' })
  });
  const serverResponse = await app.fetch(serverRequest, { DB }, {});
  assert.equal(serverResponse.status, 200);
  assert.equal(DB.users[0].display_name, 'Changed by no-Origin server request');

  const crossSiteRequest = new Request('https://biner.my.id/api/profile', {
    method:'PATCH',
    headers:{
      Cookie:'biner_session=' + token,
      'Sec-Fetch-Site':'cross-site',
      'Content-Type':'text/plain'
    },
    body:JSON.stringify({ name:'Blocked cross-site mutation' })
  });
  const crossSiteResponse = await app.fetch(crossSiteRequest, { DB }, {});
  assert.equal(crossSiteResponse.status, 403);
  assert.equal((await crossSiteResponse.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
  assert.equal(DB.users[0].display_name, 'Changed by no-Origin server request');
});
