import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const OWNER_TOKEN = 'gate0-owner-target-race-session';
const ADMIN_TOKEN = 'gate0-admin-user-status-session';
const hash = token => createHash('sha256').update(token).digest('base64');

const IDS = {
  owner: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  adminA: '11111111-1111-4111-8111-111111111111',
  adminB: '22222222-2222-4222-8222-222222222222',
  member: '33333333-3333-4333-8333-333333333333',
  otherOwner: '44444444-4444-4444-8444-444444444444'
};

const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user','admin','owner')),
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','FROZEN','CLOSED')),
  phone TEXT,
  bank TEXT,
  account_number TEXT,
  account_name TEXT,
  is_verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT '2026-12-12T00:00:00.000Z'
);
CREATE TABLE auth_identities (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  provider_subject TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id),
  email TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT '2026-12-12T00:00:00.000Z',
  UNIQUE(provider, provider_subject),
  UNIQUE(provider, user_id)
);
CREATE TABLE system_control (
  singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1),
  is_paused INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL DEFAULT '',
  updated_by TEXT,
  updated_at TEXT
);
INSERT INTO system_control(singleton_id,is_paused) VALUES(1,0);
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT '2026-12-12T00:00:00.000Z'
);
`;

function createFixture({ adminCount = 2, roleRaceTarget = null, synchronizeAdminCountReads = false } = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(SCHEMA);
  const now = '2026-12-12T00:00:00.000Z';
  const insert = sqlite.prepare(`
    INSERT INTO users(id,email,display_name,password_hash,role,status,created_at,updated_at)
    VALUES(?,?,?,?,?,'ACTIVE',?,?)
  `);
  insert.run(IDS.owner, 'owner@gate0.test', 'QA Owner', 'unused', 'owner', now, now);
  insert.run(IDS.member, 'member@gate0.test', 'QA Member', 'unused', 'user', now, now);
  insert.run(IDS.otherOwner, 'other-owner@gate0.test', 'Other QA Owner', 'unused', 'owner', now, now);
  if (adminCount >= 1) insert.run(IDS.adminA, 'admin-a@gate0.test', 'QA Admin A', 'unused', 'admin', now, now);
  if (adminCount >= 2) insert.run(IDS.adminB, 'admin-b@gate0.test', 'QA Admin B', 'unused', 'admin', now, now);

  const expiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const sessionInsert = sqlite.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)');
  sessionInsert.run(hash(OWNER_TOKEN), IDS.owner, expiry);
  sessionInsert.run(hash(ADMIN_TOKEN), adminCount ? IDS.adminA : IDS.owner, expiry);

  let countReads = 0;
  let releaseCountReads;
  const countReadsBarrier = new Promise(resolve => { releaseCountReads = resolve; });

  const DB = {
    prepare(sql) {
      let args = [];
      return {
        sql,
        get args() { return args; },
        bind(...values) { args = values; return this; },
        async first() {
          const row = sqlite.prepare(sql).get(...args) || null;
          if (roleRaceTarget && sql === 'SELECT id,role,status FROM users WHERE id=? LIMIT 1' && args[0] === roleRaceTarget) {
            sqlite.prepare("UPDATE users SET role='owner' WHERE id=?").run(roleRaceTarget);
          }
          if (synchronizeAdminCountReads && sql === "SELECT COUNT(*) AS count FROM users WHERE role='admin' AND status='ACTIVE'") {
            countReads += 1;
            if (countReads === 2) releaseCountReads();
            await countReadsBarrier;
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

function ownerDeleteRequest(id) {
  return new Request('https://biner.my.id/api/owner/admins/' + id, {
    method: 'DELETE',
    headers: { Cookie: 'biner_owner_session=' + OWNER_TOKEN }
  });
}

function adminStatusRequest(id, status = 'FROZEN') {
  return new Request('https://biner.my.id/api/admin/users/' + id + '/status', {
    method: 'POST',
    headers: {
      Cookie: 'biner_admin_session=' + ADMIN_TOKEN,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status })
  });
}

function activeAdminCount(sqlite) {
  return sqlite.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin' AND status='ACTIVE'").get().n;
}

test('Owner target ID cannot delete a Member or another Owner account', async () => {
  const { sqlite, DB } = createFixture();
  for (const id of [IDS.member, IDS.otherOwner]) {
    const response = await app.fetch(ownerDeleteRequest(id), { DB }, {});
    assert.equal(response.status, 404);
    assert.equal((await response.json()).error.code, 'ADMIN_NOT_FOUND');
  }
  assert.equal(sqlite.prepare('SELECT status FROM users WHERE id=?').get(IDS.member).status, 'ACTIVE');
  assert.equal(sqlite.prepare('SELECT status FROM users WHERE id=?').get(IDS.otherOwner).status, 'ACTIVE');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs').get().n, 0);
  sqlite.close();
});

test('Owner cannot delete the last active Admin', async () => {
  const { sqlite, DB } = createFixture({ adminCount: 1 });
  const response = await app.fetch(ownerDeleteRequest(IDS.adminA), { DB }, {});
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'LAST_ACTIVE_ADMIN');
  assert.equal(activeAdminCount(sqlite), 1);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs').get().n, 0);
  sqlite.close();
});

test('concurrent Owner target deletions preserve at least one active Admin', async () => {
  const { sqlite, DB } = createFixture({ adminCount: 2, synchronizeAdminCountReads: true });
  const [a, b] = await Promise.all([
    app.fetch(ownerDeleteRequest(IDS.adminA), { DB }, {}),
    app.fetch(ownerDeleteRequest(IDS.adminB), { DB }, {})
  ]);
  const responses = [a, b];
  const statuses = responses.map(response => response.status).sort((x, y) => x - y);
  assert.deepEqual(statuses, [200, 409]);
  assert.equal(activeAdminCount(sqlite), 1);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin' AND status='CLOSED'").get().n, 1);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs WHERE action=\'ADMIN_DISABLED\'').get().n, 1);
  sqlite.close();
});

test('Admin target ID role change between lookup and update is rejected without false success or audit', async () => {
  const { sqlite, DB } = createFixture({ roleRaceTarget: IDS.member });
  const response = await app.fetch(adminStatusRequest(IDS.member), { DB }, {});
  assert.equal(sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(IDS.member).role, 'owner');
  assert.equal(sqlite.prepare('SELECT status FROM users WHERE id=?').get(IDS.member).status, 'ACTIVE');
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'USER_STATUS_CONFLICT');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs').get().n, 0);
  sqlite.close();
});

test('Admin can change only a Member target status and records the matching audit event', async () => {
  const { sqlite, DB } = createFixture();
  const response = await app.fetch(adminStatusRequest(IDS.member), { DB }, {});
  assert.equal(response.status, 200);
  const memberAfter = sqlite.prepare('SELECT role,status FROM users WHERE id=?').get(IDS.member);\n  assert.equal(memberAfter.role, 'user');\n  assert.equal(memberAfter.status, 'FROZEN');
  assert.equal(sqlite.prepare('SELECT status FROM users WHERE id=?').get(IDS.adminB).status, 'ACTIVE');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs WHERE action=\'USER_FROZEN\' AND entity_id=?').get(IDS.member).n, 1);
  sqlite.close();
});

test('Admin target ID cannot freeze another Admin, an Owner, or the acting Admin', async () => {
  const { sqlite, DB } = createFixture();
  for (const id of [IDS.adminA, IDS.adminB, IDS.owner, IDS.otherOwner]) {
    const response = await app.fetch(adminStatusRequest(id), { DB }, {});
    assert.equal(response.status, 403);
  }
  assert.equal(activeAdminCount(sqlite), 2);
  assert.equal(sqlite.prepare('SELECT status FROM users WHERE id=?').get(IDS.owner).status, 'ACTIVE');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs').get().n, 0);
  sqlite.close();
});
