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
    this.audit = [];
    this.ownerGuard = [];
    this.authAttempts = new Map();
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

  async all(sql) {
    if (sql.includes('FROM invite_codes')) return { results: this.invites.map(({ id, is_active, use_count, created_at, last_used_at }) => ({ id, is_active, use_count, created_at, last_used_at })) };
    if (sql.includes("FROM users WHERE role='owner'")) return { results: this.users.filter(row => row.role === 'owner').slice(0, 2) };
    return { results: [] };
  }

  async batch(statements) {
    const results = [];
    for (const statement of statements) results.push(await statement.run());
    return results;
  }

  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('SELECT blocked_until FROM auth_attempts')) {
      return { blocked_until: this.authAttempts.get(args[0])?.blocked_until || 0 };
    }
    if (sql.includes('SELECT owner_user_id FROM owner_guard')) {
      const guard = this.ownerGuard.find(row => row.singleton_id === 1);
      return guard ? { owner_user_id: guard.owner_user_id } : null;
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
      if (user.role === 'owner' && (!this.ownerGuard.some(row => row.singleton_id === 1 && row.owner_user_id === user.id) || this.users.filter(row => row.role === 'owner').length !== 1)) return null;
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
    if (sql.includes('INSERT INTO auth_attempts')) {
      const keyCount = (sql.match(/SELECT \? AS key/g) || []).length;
      const now = Number(args[0]);
      const keys = args.slice(1, 1 + keyCount);
      const denied = keys.some(key => {
        const row = this.authAttempts.get(key);
        return row && (row.blocked_until > now || (row.window_started_at >= now - 900 && row.attempts >= 8));
      });
      if (denied) return { meta: { changes: 0 } };
      for (const key of keys) {
        const current = this.authAttempts.get(key) || { attempts: 0, window_started_at: now, blocked_until: 0 };
        const expired = now - current.window_started_at > 900;
        const attempts = expired ? 1 : current.attempts + 1;
        this.authAttempts.set(key, {
          attempts,
          window_started_at: expired ? now : current.window_started_at,
          blocked_until: attempts >= 8 ? now + 900 : 0
        });
      }
      return { meta: { changes: keys.length } };
    }
    if (sql.includes('DELETE FROM auth_attempts')) {
      this.authAttempts.delete(args[0]);
      return { meta: { changes: 1 } };
    }
    if (sql.includes("INSERT INTO users(id,email,display_name,password_hash,role,status) SELECT ?,?,?,'control-secret-only','owner','ACTIVE'")) {
      const [id,email,displayName] = args;
      if (!this.users.some(row => row.role === 'owner')) this.users.push({id,email,display_name:displayName,role:'owner',status:'ACTIVE',phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString()});
      return {meta:{changes:this.users.some(row=>row.id===id)?1:0}};
    }
    if (sql.includes('INSERT INTO owner_guard')) {
      const [singletonId,ownerId] = args;
      const owner = this.users.find(row=>row.id===ownerId&&row.role==='owner'&&row.status==='ACTIVE');
      const changes = !this.ownerGuard.length && owner && this.users.filter(row=>row.role==='owner').length===1;
      if(changes)this.ownerGuard.push({singleton_id:singletonId,owner_user_id:ownerId});
      return {meta:{changes:changes?1:0}};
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
      if (sql.startsWith('DELETE FROM auth_attempts WHERE key=?')) {
        this.authAttempts.delete(args[0]);
        lastChanges = 1;
      } else if (sql.startsWith('UPDATE invite_codes')) {
        const issued = this.invites.find(row => row.code_hash === args[1]);
        if (issued && issued.is_active === 1) { issued.use_count += 1; issued.last_used_at = args[0]; lastChanges = 1; }
        else if (!issued && [INVITE_HASH, SECOND_INVITE_HASH].includes(args[1])) { this.inviteUses += 1; lastChanges = 1; }
        else lastChanges = 0;
      } else if (sql.includes("INSERT INTO users(id,email,display_name,password_hash,role,status) SELECT ?,?,?,'control-secret-only','owner','ACTIVE'")) {
        const [id,email,displayName] = args;
        if (!this.users.some(row => row.role === 'owner') && !this.users.some(row => row.email === email)) {
          this.users.push({ id,email,display_name:displayName,role:'owner',status:'ACTIVE',phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString() });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO owner_guard')) {
        const singletonId = sql.includes('SELECT 1,?') ? 1 : args[0];
        const ownerId = sql.includes('SELECT 1,?') ? args[0] : args[1];
        const expectedOwnerId = sql.includes('SELECT 1,?') ? args[1] : ownerId;
        const owner=this.users.find(row=>row.id===ownerId&&row.id===expectedOwnerId&&row.role==='owner'&&row.status==='ACTIVE');
        if(owner&&!this.ownerGuard.some(row=>row.singleton_id===singletonId)&&this.users.filter(row=>row.role==='owner').length===1){
          this.ownerGuard.push({singleton_id:singletonId,owner_user_id:ownerId});lastChanges=1;
        }else lastChanges=0;
      } else if (sql.startsWith('UPDATE users SET role=\'owner\'')) {
        const [userId] = args;
        const owner=this.users.find(row=>row.id===userId&&row.role==='user'&&row.status==='ACTIVE');
        if(owner&&this.users.filter(row=>row.role==='owner').length===0){owner.role='owner';lastChanges=1;}else lastChanges=0;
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

function request(path, body, headers = {}) {
  return new Request('https://biner.web.id' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type':'application/json', 'CF-Connecting-IP':'203.0.113.10', ...(body === undefined ? {} : { Origin:'https://biner.web.id' }), ...headers },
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
 
test('Admin and Owner credentials establish separate role-validated sessions for a guard-bound Owner', async () => {
  const DB = new FakeD1();
  DB.users.push({id:'runtime-owner-id',email:'runtime-owner@internal.biner.invalid',display_name:'runtime-owner',role:'owner',status:'ACTIVE',phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString()});
  DB.ownerGuard.push({singleton_id:1,owner_user_id:'runtime-owner-id'});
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
  DB.users.push({id:'runtime-owner-id',email:'runtime-owner@internal.biner.invalid',display_name:'runtime-owner',role:'owner',status:'ACTIVE',phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString()});
  DB.ownerGuard.push({singleton_id:1,owner_user_id:'runtime-owner-id'});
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


test('successful Member login clears only the identifier bucket and preserves the shared IP failure counter', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567890', password:'BinerTest!2026'
  }), env, {});
  assert.equal(registration.status, 201);

  const now = Math.floor(Date.now() / 1000);
  const ipKey = 'member-login:ip:203.0.113.10';
  const identifierKey = 'member-login:identifier:081234567890';
  DB.authAttempts.set(ipKey, { attempts:3, window_started_at:now - 30, blocked_until:0 });
  DB.authAttempts.set(identifierKey, { attempts:3, window_started_at:now - 30, blocked_until:0 });

  const login = await app.fetch(request('/api/auth/login', {
    phone:'081234567890', password:'BinerTest!2026'
  }), env, {});
  assert.equal(login.status, 200);
  assert.equal(DB.authAttempts.get(ipKey)?.attempts, 4, 'successful login must not erase failures shared by this IP');
  assert.equal(DB.authAttempts.has(identifierKey), false, 'successful login may clear only this identifier bucket');
});


test('unsafe cookie-authenticated mutations reject cross-origin and missing request context before session changes', async () => {
  const DB = new FakeD1();
  const token = 'qa-csrf-session-token-only';
  DB.sessions.push({
    token_hash:createHash('sha256').update(token).digest('base64'),
    user_id:'qa-member-csrf',
    expires_at:new Date(Date.now()+60_000).toISOString()
  });
  const env = { DB };
  const cases = [
    {
      name:'cross-origin Origin and Fetch Metadata',
      headers:{ Origin:'https://attacker.example', 'Sec-Fetch-Site':'cross-site' }
    },
    {
      name:'same-origin Origin with cross-site Fetch Metadata',
      headers:{ Origin:'https://biner.web.id', 'Sec-Fetch-Site':'cross-site' }
    },
    {
      name:'missing Origin and Fetch Metadata',
      headers:{}
    }
  ];

  for (const scenario of cases) {
    const response = await app.fetch(new Request('https://biner.web.id/api/auth/logout', {
      method:'POST',
      headers:{
        Cookie:'biner_session='+encodeURIComponent(token),
        ...scenario.headers
      }
    }), env, {});
    assert.equal(response.status,403,scenario.name);
    assert.equal((await response.json()).error.code,'CROSS_ORIGIN_FORBIDDEN',scenario.name);
    assert.equal(DB.sessions.length,1,'rejected CSRF requests must not revoke the session');
    assert.equal(DB.audit.length,0,'rejected CSRF requests must not append an audit event');
  }
});
