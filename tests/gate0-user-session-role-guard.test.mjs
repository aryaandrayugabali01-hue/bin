import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const tokens = {
  user: 'gate0-member-session-role-guard',
  admin: 'gate0-admin-session-role-guard',
  owner: 'gate0-owner-session-role-guard'
};
const tokenHash = value => createHash('sha256').update(value).digest('base64');

class RoleGuardD1 {
  constructor() {
    this.users = [
      { id: 'member-a', role: 'user', status: 'ACTIVE', phone: '081200000001', display_name: 'Member A', email: 'member-a@example.test', created_at: '2026-01-01T00:00:00.000Z', bank: null, account_number: null, account_name: null, is_verified: 0 },
      { id: 'admin-a', role: 'admin', status: 'ACTIVE', phone: null, display_name: 'Admin A', email: 'admin-a@example.test', created_at: '2026-01-01T00:00:00.000Z', bank: null, account_number: null, account_name: null, is_verified: 0 },
      { id: 'owner-a', role: 'owner', status: 'ACTIVE', phone: null, display_name: 'Owner A', email: 'owner-a@example.test', created_at: '2026-01-01T00:00:00.000Z', bank: null, account_number: null, account_name: null, is_verified: 0 }
    ];
    this.sessions = new Map(Object.entries(tokens).map(([role, token]) => [tokenHash(token), role === 'user' ? 'member-a' : role + '-a']));
    this.walletReads = [];
    this.writes = 0;
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      async first() {
        if (this.sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
        if (this.sql.includes('FROM sessions s JOIN users u')) {
          const [hash, now] = this.args;
          const id = db.sessions.get(hash);
          const user = db.users.find(row => row.id === id && row.status === 'ACTIVE');
          if (!user || !now) return null;
          return { ...user };
        }
        throw new Error('Unexpected RoleGuardD1 first query: ' + this.sql);
      },
      async all() {
        if (this.sql.includes('FROM wallets WHERE user_id=?')) {
          db.walletReads.push(this.args[0]);
          return { results: [] };
        }
        throw new Error('Unexpected RoleGuardD1 all query: ' + this.sql);
      },
      async run() {
        db.writes += 1;
        return { meta: { changes: 1 } };
      }
    };
  }
}

function walletRequest(cookieName, token) {
  return new Request('https://biner.my.id/api/wallet', {
    method: 'GET',
    headers: { Cookie: cookieName + '=' + encodeURIComponent(token) }
  });
}

test('Admin and Owner identities cannot enter Member APIs by copying a control token into biner_session', async () => {
  for (const role of ['admin', 'owner']) {
    const DB = new RoleGuardD1();
    const response = await app.fetch(walletRequest('biner_session', tokens[role]), { DB }, {});
    const payload = await response.json();

    assert.equal(response.status, 403, role);
    assert.equal(payload.error.code, 'FORBIDDEN', role);
    assert.deepEqual(DB.walletReads, [], role);
    assert.equal(DB.writes, 0, role);
  }
});

test('a valid Member session still reads only its own wallet rows', async () => {
  const DB = new RoleGuardD1();
  const response = await app.fetch(walletRequest('biner_session', tokens.user), { DB }, {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  assert.deepEqual(DB.walletReads, ['member-a']);
  assert.equal(DB.writes, 0);
});

test('the separate Admin or Owner cookie alone never authenticates a Member API', async () => {
  for (const [cookieName, token] of [['biner_admin_session', tokens.admin], ['biner_owner_session', tokens.owner]]) {
    const DB = new RoleGuardD1();
    const response = await app.fetch(walletRequest(cookieName, token), { DB }, {});
    assert.equal(response.status, 401, cookieName);
    assert.deepEqual(DB.walletReads, []);
    assert.equal(DB.writes, 0);
  }
});
