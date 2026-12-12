import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const TOKENS = {
  admin: 'gate0-admin-wallet-adjust-session',
  adminUuid: 'gate0-admin-uuid-session',
  owner: 'gate0-owner-session',
  adminUuid2: 'gate0-admin-uuid2-session'
};
const tokenHash = token => createHash('sha256').update(token).digest('base64');
const UNIT = 100000000;

const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin','owner')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','FROZEN','CLOSED')),
  phone TEXT,
  bank TEXT,
  account_number TEXT,
  account_name TEXT,
  is_verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE auth_identities (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  provider_subject TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_login_at TEXT,
  UNIQUE(provider, provider_subject),
  UNIQUE(provider, user_id)
);
CREATE TABLE wallets (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  asset TEXT NOT NULL,
  available_units INTEGER NOT NULL DEFAULT 0 CHECK (available_units >= 0),
  locked_units INTEGER NOT NULL DEFAULT 0 CHECK (locked_units >= 0),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (user_id, asset)
);
CREATE TABLE ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  asset TEXT NOT NULL,
  event_type TEXT NOT NULL,
  available_delta INTEGER NOT NULL DEFAULT 0,
  locked_delta INTEGER NOT NULL DEFAULT 0,
  reference_type TEXT,
  reference_id TEXT,
  idempotency_key TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key)
);
CREATE TABLE idempotency_requests (
  user_id TEXT NOT NULL REFERENCES users(id),
  operation TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PROCESSING' CHECK (status IN ('PROCESSING','COMPLETED')),
  response_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT,
  PRIMARY KEY (user_id, operation, idempotency_key)
);
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE system_control (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK (is_paused IN (0, 1)),
  reason TEXT NOT NULL DEFAULT ''
);
INSERT INTO system_control(singleton_id,is_paused,reason) VALUES(1,0,'');
`;

function createD1({ changeTargetToOwnerAfterLookup = null, changeStatusTargetToOwnerAfterLookup = null } = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(SCHEMA);
  const insertUser = sqlite.prepare(`
    INSERT INTO users(id,email,display_name,password_hash,role,status,phone)
    VALUES(?,?,?,?,?,'ACTIVE',?)
  `);
  insertUser.run('gate0-admin', 'admin@gate0.test', 'Gate0 Admin', 'not-used', 'admin', '080000000001');
  insertUser.run('gate0-member', 'member@gate0.test', 'Gate0 Member', 'not-used', 'user', '080000000002');
  insertUser.run('gate0-target-admin', 'target-admin@gate0.test', 'Target Admin', 'not-used', 'admin', '080000000003');
  insertUser.run('gate0-target-owner', 'target-owner@gate0.test', 'Target Owner', 'not-used', 'owner', '080000000004');
  insertUser.run('11111111-1111-4111-8111-111111111111', 'gate0-admin-uuid@gate0.test', 'Gate0 UUID Admin', 'not-used', 'admin', '080000000005');
  insertUser.run('22222222-2222-4222-8222-222222222222', 'gate0-member-uuid@gate0.test', 'Gate0 UUID Member', 'not-used', 'user', '080000000006');
  insertUser.run('33333333-3333-4333-8333-333333333333', 'gate0-owner-uuid@gate0.test', 'Gate0 UUID Owner', 'not-used', 'owner', '080000000007');
  insertUser.run('44444444-4444-4444-8444-444444444444', 'gate0-admin-uuid2@gate0.test', 'Gate0 UUID Admin 2', 'not-used', 'admin', '080000000008');

  const expiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  sqlite.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)')
    .run(tokenHash(TOKENS.admin), 'gate0-admin', expiry);
  sqlite.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)')
    .run(tokenHash(TOKENS.adminUuid), '11111111-1111-4111-8111-111111111111', expiry);
  sqlite.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)')
    .run(tokenHash(TOKENS.owner), '33333333-3333-4333-8333-333333333333', expiry);
  sqlite.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)')
    .run(tokenHash(TOKENS.adminUuid2), '44444444-4444-4444-8444-444444444444', expiry);

  const insertWallet = sqlite.prepare('INSERT INTO wallets(user_id,asset,available_units,locked_units) VALUES(?,?,?,0)');
  for (const id of ['gate0-member', 'gate0-target-admin', 'gate0-target-owner']) {
    insertWallet.run(id, 'USDT', 10 * UNIT);
  }

  const DB = {
    prepare(sql) {
      let args = [];
      return {
        sql,
        get args() { return args; },
        bind(...values) { args = values; return this; },
        async first() {
          const row = sqlite.prepare(sql).get(...args) || null;
          if (changeTargetToOwnerAfterLookup &&
              sql === 'SELECT id,role FROM users WHERE id=? LIMIT 1' &&
              args[0] === changeTargetToOwnerAfterLookup) {
            sqlite.prepare("UPDATE users SET role='owner' WHERE id=?").run(changeTargetToOwnerAfterLookup);
          }
          if (changeStatusTargetToOwnerAfterLookup &&
              sql === 'SELECT id,role,status FROM users WHERE id=? LIMIT 1' &&
              args[0] === changeStatusTargetToOwnerAfterLookup) {
            sqlite.prepare("UPDATE users SET role='owner' WHERE id=?").run(changeStatusTargetToOwnerAfterLookup);
          }
          return row;
        },
        async all() {
          return { results: sqlite.prepare(sql).all(...args) };
        },
        async run() {
          const result = sqlite.prepare(sql).run(...args);
          return { meta: { changes: Number(result.changes) } };
        }
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = [];
        for (const statement of statements) {
          const result = sqlite.prepare(statement.sql).run(...statement.args);
          results.push({ meta: { changes: Number(result.changes) } });
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    }
  };

  return { sqlite, DB };
}

function request(targetId, idempotencyKey) {
  return new Request('https://biner.my.id/api/admin/wallet/adjust', {
    method: 'POST',
    headers: {
      Cookie: 'biner_admin_session=' + TOKENS.admin,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey
    },
    body: JSON.stringify({
      userId: targetId,
      asset: 'USDT',
      amount: 1,
      direction: 'ADD',
      note: 'Gate0 synthetic role-boundary regression'
    })
  });
}

function counts(sqlite) {
  return {
    ledger: sqlite.prepare('SELECT COUNT(*) AS n FROM ledger').get().n,
    idempotency: sqlite.prepare('SELECT COUNT(*) AS n FROM idempotency_requests').get().n,
    audit: sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs').get().n
  };
}

test('valid Admin session cannot adjust a wallet owned by an Admin or Owner account', async () => {
  for (const target of [
    { id: 'gate0-target-admin', role: 'admin' },
    { id: 'gate0-target-owner', role: 'owner' }
  ]) {
    const { sqlite, DB } = createD1();
    const before = sqlite.prepare('SELECT available_units FROM wallets WHERE user_id=? AND asset=?').get(target.id, 'USDT').available_units;

    const response = await app.fetch(request(target.id, 'gate0-wallet-adjust-' + target.role), { DB }, {});
    const payload = await response.json();

    assert.equal(response.status, 403);
    assert.equal(payload.error.code, 'WALLET_TARGET_ROLE_FORBIDDEN');
    assert.equal(sqlite.prepare('SELECT available_units FROM wallets WHERE user_id=? AND asset=?').get(target.id, 'USDT').available_units, before);
    assert.deepEqual(counts(sqlite), { ledger: 0, idempotency: 0, audit: 0 });
    sqlite.close();
  }
});

test('valid Admin session can adjust a Member wallet and records one ledger and audit event', async () => {
  const { sqlite, DB } = createD1();
  const response = await app.fetch(request('gate0-member', 'gate0-wallet-adjust-member-success'), { DB }, {});
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.ok, true);
  assert.equal(sqlite.prepare('SELECT available_units FROM wallets WHERE user_id=? AND asset=?').get('gate0-member', 'USDT').available_units, 11 * UNIT);
  assert.deepEqual(counts(sqlite), { ledger: 1, idempotency: 1, audit: 1 });
  assert.equal(sqlite.prepare('SELECT status FROM idempotency_requests').get().status, 'COMPLETED');
  sqlite.close();
});

test('wallet update SQL rechecks Member role inside the atomic batch after eligibility lookup', async () => {
  const { sqlite, DB } = createD1({ changeTargetToOwnerAfterLookup: 'gate0-member' });
  const before = sqlite.prepare('SELECT available_units FROM wallets WHERE user_id=? AND asset=?').get('gate0-member', 'USDT').available_units;

  const response = await app.fetch(request('gate0-member', 'gate0-wallet-adjust-role-race'), { DB }, {});
  const payload = await response.json();

  assert.equal(sqlite.prepare('SELECT role FROM users WHERE id=?').get('gate0-member').role, 'owner');
  assert.equal(response.status, 409);
  assert.equal(payload.ok, false);
  assert.equal(sqlite.prepare('SELECT available_units FROM wallets WHERE user_id=? AND asset=?').get('gate0-member', 'USDT').available_units, before);
  assert.deepEqual(counts(sqlite), { ledger: 0, idempotency: 0, audit: 0 });
  sqlite.close();
});


const RESOURCE_IDS = {
  admin: '11111111-1111-4111-8111-111111111111',
  member: '22222222-2222-4222-8222-222222222222',
  owner: '33333333-3333-4333-8333-333333333333',
  secondAdmin: '44444444-4444-4444-8444-444444444444'
};

function adminStatusRequest(targetId, status = 'FROZEN') {
  return new Request('https://biner.my.id/api/admin/users/' + targetId + '/status', {
    method: 'POST',
    headers: {
      Cookie: 'biner_admin_session=' + TOKENS.adminUuid,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status })
  });
}

function ownerDeleteRequest(targetId) {
  return new Request('https://biner.my.id/api/owner/admins/' + targetId, {
    method: 'DELETE',
    headers: { Cookie: 'biner_owner_session=' + TOKENS.owner }
  });
}

function resourceCounts(sqlite) {
  return {
    audit: sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs').get().n,
    activeAdmins: sqlite.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin' AND status='ACTIVE'").get().n
  };
}

test('Admin resource-ID tampering cannot change status of Admin or Owner control accounts', async () => {
  for (const target of [
    { id: RESOURCE_IDS.admin, role: 'admin' },
    { id: RESOURCE_IDS.owner, role: 'owner' }
  ]) {
    const { sqlite, DB } = createD1();
    const before = sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(target.id);
    const response = await app.fetch(adminStatusRequest(target.id), { DB }, {});
    const payload = await response.json();

    assert.equal(response.status, 403, target.role + ' target must be rejected');
    assert.equal(payload.error.code, 'ROLE_CHANGE_FORBIDDEN');
    assert.deepEqual(sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(target.id), before);
    assert.equal(resourceCounts(sqlite).audit, 0);
    sqlite.close();
  }
});

test('Admin cannot change its own status by substituting its own resource ID', async () => {
  const { sqlite, DB } = createD1();
  const before = sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(RESOURCE_IDS.admin);
  const response = await app.fetch(adminStatusRequest(RESOURCE_IDS.admin), { DB }, {});
  const payload = await response.json();

  assert.equal(response.status, 403);
  assert.equal(payload.error.code, 'ROLE_CHANGE_FORBIDDEN');
  assert.deepEqual(sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(RESOURCE_IDS.admin), before);
  assert.equal(resourceCounts(sqlite).audit, 0);
  sqlite.close();
});

test('Admin status route rejects malformed resource IDs before any mutation', async () => {
  const { sqlite, DB } = createD1();
  const response = await app.fetch(adminStatusRequest('not-a-uuid'), { DB }, {});
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.equal(payload.error.code, 'INVALID_USER_STATUS');
  assert.equal(resourceCounts(sqlite).audit, 0);
  sqlite.close();
});

test('Admin status update rechecks target role inside the atomic write after lookup', async () => {
  const { sqlite, DB } = createD1({ changeStatusTargetToOwnerAfterLookup: RESOURCE_IDS.member });
  const response = await app.fetch(adminStatusRequest(RESOURCE_IDS.member), { DB }, {});
  const payload = await response.json();
  const target = sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(RESOURCE_IDS.member);

  assert.equal(target.role, 'owner', 'the fixture simulates a concurrent role change');
  assert.equal(target.status, 'ACTIVE', 'the route must not apply the stale Member authorization');
  assert.equal(response.status, 409);
  assert.equal(payload.error.code, 'USER_STATUS_CONFLICT');
  assert.equal(resourceCounts(sqlite).audit, 0);
  sqlite.close();
});

test('Owner cannot delete a Member or Owner by substituting a control-account resource ID', async () => {
  for (const target of [
    { id: RESOURCE_IDS.member, role: 'user' },
    { id: RESOURCE_IDS.owner, role: 'owner' }
  ]) {
    const { sqlite, DB } = createD1();
    const before = sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(target.id);
    const response = await app.fetch(ownerDeleteRequest(target.id), { DB }, {});
    const payload = await response.json();

    assert.equal(response.status, 404, target.role + ' target must not be treated as an Admin account');
    assert.equal(payload.error.code, 'ADMIN_NOT_FOUND');
    assert.deepEqual(sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(target.id), before);
    assert.equal(resourceCounts(sqlite).audit, 0);
    sqlite.close();
  }
});

test('Owner cannot disable the last active Admin through a substituted resource ID', async () => {
  const { sqlite, DB } = createD1();
  sqlite.prepare("UPDATE users SET status='CLOSED' WHERE role='admin' AND id<>?").run(RESOURCE_IDS.admin);
  assert.equal(resourceCounts(sqlite).activeAdmins, 1);

  const response = await app.fetch(ownerDeleteRequest(RESOURCE_IDS.admin), { DB }, {});
  const payload = await response.json();
  const target = sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(RESOURCE_IDS.admin);

  assert.equal(response.status, 409);
  assert.equal(payload.error.code, 'LAST_ACTIVE_ADMIN');
  assert.deepEqual(target, { role: 'admin', status: 'ACTIVE' });
  assert.equal(resourceCounts(sqlite).audit, 0);
  sqlite.close();
});

test('Owner can disable only a selected Admin and the status, session, and audit writes stay atomic', async () => {
  const { sqlite, DB } = createD1();
  const response = await app.fetch(ownerDeleteRequest(RESOURCE_IDS.secondAdmin), { DB }, {});
  const payload = await response.json();
  const target = sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(RESOURCE_IDS.secondAdmin);
  const audit = sqlite.prepare("SELECT action,entity_id FROM audit_logs WHERE action='ADMIN_DISABLED'").all();
  const remainingSessions = sqlite.prepare('SELECT COUNT(*) AS n FROM sessions WHERE user_id=?').get(RESOURCE_IDS.secondAdmin).n;

  assert.equal(response.status, 200);
  assert.equal(payload.admin.status, 'CLOSED');
  assert.deepEqual(target, { role: 'admin', status: 'CLOSED' });
  assert.equal(audit.length, 1);
  assert.equal(audit[0].entity_id, RESOURCE_IDS.secondAdmin);
  assert.equal(remainingSessions, 0);
  sqlite.close();
});
