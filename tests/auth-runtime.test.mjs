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
    this.ownerGuard = [];
    this.authAttempts = new Map();
    this.schemaCapabilities = null;
    this.schemaCapabilitySql = null;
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
    if (sql.includes("pragma_table_info('users')") && sql.includes('koin_contract_migrations')) {
      this.schemaCapabilitySql = sql;
      if (!this.schemaCapabilities) throw new Error('Synthetic schema capability probe unavailable.');
      return this.schemaCapabilities;
    }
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
    if (sql.includes("SELECT auth_epoch FROM users WHERE id=? AND status='ACTIVE'")) {
      const user = this.users.find(row => row.id === args[0] && row.status === 'ACTIVE');
      return user ? { auth_epoch: Number(user.auth_epoch || 0) } : null;
    }
    if (sql.includes('FROM users WHERE lower(email)=?')) {
      const user = this.users.find(row => String(row.email || '').toLowerCase() === String(args[0]).toLowerCase()) || null;
      return user && (!sql.includes("AND role='user'") || user.role === 'user') ? user : null;
    }
    if (sql.includes('FROM users WHERE email=?')) {
      return this.users.find(row => row.email === args[0]) || null;
    }
    if (sql.includes('FROM users WHERE phone=?')) {
      const user = this.users.find(row => row.phone === args[0]) || null;
      return user && (!sql.includes("AND role='user'") || user.role === 'user') ? user : null;
    }
    if (sql.includes('FROM sessions s JOIN users u')) {
      const [tokenHash, now] = args;
      const session = this.sessions.find(row => row.token_hash === tokenHash && row.expires_at > now);
      if (!session) return null;
      const user = this.users.find(row => row.id === session.user_id);
      if (!user || user.status !== 'ACTIVE') return null;
      if (Number(session.auth_epoch || 0) !== Number(user.auth_epoch || 0)) return null;
      if (user.role === 'owner' && !this.ownerGuard.some(row => row.singleton_id === 1 && row.owner_user_id === user.id)) return null;
      return {
        id: user.id, email: user.phone || user.display_name, phone: user.phone,
        display_name: user.display_name, role: user.role, status: user.status,
        created_at: user.created_at, bank: null, account_number: null,
        account_name: null, is_verified: 0,
        session_auth_epoch: Number(session.auth_epoch || 0)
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
      if (!this.users.some(row => row.role === 'owner')) this.users.push({id,email,display_name:displayName,role:'owner',status:'ACTIVE',auth_epoch:0,phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString()});
      return {meta:{changes:this.users.some(row=>row.id===id)?1:0}};
    }
    if (sql.includes('INSERT INTO owner_guard')) {
      const [ownerId, guardedUserId] = args;
      const guardedOwner = this.users.find(row => row.id === guardedUserId && row.role === 'owner' && row.status === 'ACTIVE');
      const changes = !this.ownerGuard.some(row => row.singleton_id === 1) &&
        guardedOwner && this.users.filter(row => row.role === 'owner').length === 1;
      if (changes) this.ownerGuard.push({ singleton_id: 1, owner_user_id: ownerId });
      return { meta: { changes: changes ? 1 : 0 } };
    }
    if (sql.includes('INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch)')) {
      const [token_hash, expires_at, user_id, auth_epoch] = args;
      const user = this.users.find(row => row.id === user_id && row.status === 'ACTIVE' && Number(row.auth_epoch || 0) === Number(auth_epoch));
      if (user) this.sessions.push({ token_hash, user_id, expires_at, auth_epoch: Number(auth_epoch) });
      return { meta: { changes: user ? 1 : 0 } };
    }
    if (sql.includes('INSERT OR IGNORE INTO users')) {
      const [id,email,display_name,role] = args;
      if (!this.users.some(row => row.email === email)) {
        this.users.push({ id,email,display_name,role,status:'ACTIVE',auth_epoch:0,phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString() });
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
          this.users.push({ id,email,display_name:displayName,role:'owner',status:'ACTIVE',auth_epoch:0,phone:null,password_hash:'control-secret-only',created_at:new Date().toISOString() });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('INSERT INTO owner_guard')) {
        const [ownerId, guardedUserId] = args;
        const guardedOwner = this.users.find(row => row.id === guardedUserId && row.role === 'owner' && row.status === 'ACTIVE');
        if (guardedOwner && !this.ownerGuard.some(row => row.singleton_id === 1) &&
            this.users.filter(row => row.role === 'owner').length === 1) {
          this.ownerGuard.push({ singleton_id: 1, owner_user_id: ownerId });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.startsWith('UPDATE users SET role=\'owner\'')) {
        const [userId] = args;
        const owner=this.users.find(row=>row.id===userId&&row.role==='user'&&row.status==='ACTIVE');
        if(owner&&this.users.filter(row=>row.role==='owner').length===0){owner.role='owner';owner.auth_epoch=Number(owner.auth_epoch||0)+1;lastChanges=1;}else lastChanges=0;
      } else if (sql.startsWith('INSERT INTO users(id,email,phone,invite_code_used,display_name,password_hash) VALUES')) {
        const [id,email,phone,invite_code_used,display_name,password_hash] = args;
        const exists = this.users.some(row => row.phone === phone || row.email === email);
        if (!exists) {
          this.users.push({
            id,email,phone,invite_code_used,display_name,password_hash,
            role:'user',status:'ACTIVE',auth_epoch:0,created_at:new Date().toISOString()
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
    headers: { 'Content-Type':'application/json', 'CF-Connecting-IP':'203.0.113.10', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}


async function seedManagedAdmin(DB, username, password) {
  const fingerprint = createHash('sha256')
    .update('managed-admin:' + username.toLowerCase())
    .digest('base64')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase()
    .slice(0, 24);
  const salt = randomBytes(16);
  const passwordHash = 'pbkdf2$100000$' + salt.toString('base64') + '$' +
    pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('base64');
  DB.users.push({
    id: 'managed-admin-' + username,
    email: 'managed-admin-' + fingerprint + '@internal.biner.invalid',
    display_name: username,
    role: 'admin',
    status: 'ACTIVE',
    password_hash: passwordHash,
    auth_epoch: 0,
    phone: null,
    created_at: new Date().toISOString()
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

test('Member login refuses a privileged account after Owner promotion', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567892', password:'BinerTest!2026', displayName:'QA Promoted Owner'
  }), env, {});
  assert.equal(registration.status, 201);
  const ownerId = DB.users[0].id;
  DB.users[0].role = 'owner';
  DB.ownerGuard.push({ singleton_id:1, owner_user_id:ownerId });
  const sessionsBeforeLogin = DB.sessions.length;
  const login = await app.fetch(request('/api/auth/login', {
    phone:'081234567892', password:'BinerTest!2026'
  }), env, {});
  assert.equal(login.status, 401);
  assert.equal((await login.json()).error.code, 'INVALID_CREDENTIALS');
  assert.equal(DB.sessions.length, sessionsBeforeLogin, 'Member login must not issue a session for an Owner');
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
 
test('Owner-provisioned Admin and Owner credentials establish separate role-validated sessions', async () => {
  const DB = new FakeD1();
  await seedManagedAdmin(DB, 'runtime-admin', 'AdminRuntime!2026');
  const env = {
    DB,
    ADMIN_USERNAME:'legacy-secret-admin',
    ADMIN_PASSWORD:'LegacyAdminSecret!2026',
    OWNER_USERNAME:'runtime-owner',
    OWNER_PASSWORD:'OwnerRuntime!2026'
  };

  const adminLogin = await app.fetch(request('/api/admin/login', {
    username:'runtime-admin', password:'AdminRuntime!2026'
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
  await seedManagedAdmin(DB, 'runtime-admin', 'AdminRuntime!2026');
  const env = {
    DB,
    ADMIN_USERNAME:'legacy-secret-admin',
    ADMIN_PASSWORD:'LegacyAdminSecret!2026',
    OWNER_USERNAME:'runtime-owner',
    OWNER_PASSWORD:'OwnerRuntime!2026'
  };
  const login = await app.fetch(request('/api/admin/login', {
    username:'runtime-admin', password:'AdminRuntime!2026'
  }), env, {});
  assert.equal(login.status, 200);
  const adminCookie = login.headers.get('Set-Cookie').split(';')[0];

  const created = await app.fetch(request('/api/admin/invites', {}, { Cookie:adminCookie, Origin:'https://biner.web.id', 'Sec-Fetch-Site':'same-origin' }), env, {});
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


test('registration cannot preclaim the reserved internal system email namespace', async () => {
  const DB = new FakeD1();
  const response = await app.fetch(request('/api/auth/register', {
    phone:'081234567892', email:'owner-control@internal.biner.invalid',
    password:'BinerTest!2026'
  }), { DB }, {});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, 'RESERVED_EMAIL_DOMAIN');
  assert.equal(DB.users.length, 0);
  assert.equal(DB.sessions.length, 0);
});

test('successful Member login preserves the shared IP rate limit', async () => {
  const DB = new FakeD1();
  const env = { DB };
  const registration = await app.fetch(request('/api/auth/register', {
    phone:'081234567890', password:'BinerTest!2026'
  }), env, {});
  assert.equal(registration.status, 201);

  for (let index = 1; index <= 7; index += 1) {
    const failed = await app.fetch(request('/api/auth/login', {
      phone:'08123456789' + index, password:'wrong-password-' + index
    }), env, {});
    assert.equal(failed.status, 401);
  }

  const success = await app.fetch(request('/api/auth/login', {
    phone:'081234567890', password:'BinerTest!2026'
  }), env, {});
  assert.equal(success.status, 200);
  assert.equal(DB.authAttempts.has('member-login:identifier:081234567890'), false);

  const ipLimit = DB.authAttempts.get('member-login:ip:203.0.113.10');
  assert.equal(ipLimit?.attempts, 8);
  assert.ok(ipLimit?.blocked_until > Math.floor(Date.now() / 1000));

  const blocked = await app.fetch(request('/api/auth/login', {
    phone:'081234567899', password:'any-password'
  }), env, {});
  assert.equal(blocked.status, 429);
});

test('successful Owner control login preserves the shared IP rate limit', async () => {
  const DB = new FakeD1();
  const env = {
    DB,
    OWNER_USERNAME:'runtime-owner',
    OWNER_PASSWORD:'OwnerRuntime!2026'
  };

  for (let index = 1; index <= 7; index += 1) {
    const failed = await app.fetch(request('/api/owner/login', {
      username:'guess-' + index, password:'wrong-password-' + index
    }), env, {});
    assert.equal(failed.status, 401);
  }

  const success = await app.fetch(request('/api/owner/login', {
    username:env.OWNER_USERNAME, password:env.OWNER_PASSWORD
  }), env, {});
  assert.equal(success.status, 200);
  assert.equal(DB.authAttempts.has('control-login:owner:user:runtime-owner'), false);

  const ipLimit = DB.authAttempts.get('control-login:owner:ip:203.0.113.10');
  assert.equal(ipLimit?.attempts, 8);
  assert.ok(ipLimit?.blocked_until > Math.floor(Date.now() / 1000));

  const blocked = await app.fetch(request('/api/owner/login', {
    username:'another-owner-id', password:'any-password'
  }), env, {});
  assert.equal(blocked.status, 429);
});


test('Koin APIs fail closed when schema capability is unknown or any required Koin contract migration is missing', async () => {
  async function requestKoinWithCapabilities(schemaCapabilities) {
    const DB = new FakeD1();
    const token = 'qa-koin-schema-gate-fixed-token';
    const userId = '00000000-0000-4000-8000-000000000541';
    DB.schemaCapabilities = schemaCapabilities;
    DB.users.push({
      id:userId,
      email:'qa-koin-schema-gate@example.test',
      display_name:'QA Schema Gate Member',
      phone:'081234567891',
      role:'user',
      status:'ACTIVE',
      auth_epoch:0,
      created_at:new Date().toISOString()
    });
    DB.sessions.push({
      token_hash:createHash('sha256').update(token).digest('base64'),
      user_id:userId,
      expires_at:new Date(Date.now()+60*60*1000).toISOString(),
      auth_epoch:0
    });
    const response = await app.fetch(request('/api/koin/account', undefined, {
      Cookie:'biner_session='+token
    }), {DB}, {});
    return { response, DB };
  }

  const missingContractMigration = await requestKoinWithCapabilities({
    user_auth_epoch:1,
    session_auth_epoch:1,
    admin_assignments:1,
    koin_contract_migrations:4
  });
  assert.equal(missingContractMigration.response.status,503);
  assert.equal((await missingContractMigration.response.json()).error.code,'KOIN_SCHEMA_UPGRADE_REQUIRED');
  assert.match(missingContractMigration.DB.schemaCapabilitySql,/0030_koin_canonical_market_reference_symbols\.sql/);

  const unknownSchema = await requestKoinWithCapabilities(null);
  assert.equal(unknownSchema.response.status,503);
  assert.equal((await unknownSchema.response.json()).error.code,'KOIN_SCHEMA_UPGRADE_REQUIRED');
});
