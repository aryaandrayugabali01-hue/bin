import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const memberA = { id:'member-a', email:'a@example.test', phone:'000000000001', display_name:'Member A', role:'user', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 };
const memberB = { id:'member-b', email:'b@example.test', phone:'000000000002', display_name:'Member B', role:'user', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 };
const admin = { id:'admin-a', email:'admin@example.test', phone:null, display_name:'Admin A', role:'admin', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:1 };
const tokenA = 'profile-member-a-session-token';
const tokenB = 'profile-member-b-session-token';
const tokenAdmin = 'profile-admin-session-token';
const hash = token => createHash('sha256').update(token).digest('base64');

class ProfileD1 {
  constructor() {
    this.users = [structuredClone(memberA), structuredClone(memberB), structuredClone(admin)];
    this.sessions = new Map([[hash(tokenA), memberA.id], [hash(tokenB), memberB.id], [hash(tokenAdmin), admin.id]]);
    this.audits = [];
    this.updates = [];
  }
  prepare(sql) {
    const db = this;
    return {
      sql, args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }
  async first(sql, args) {
    if (sql.includes('FROM sessions s JOIN users u')) {
      const id = this.sessions.get(args[0]);
      return this.users.find(user => user.id === id && user.status === 'ACTIVE') || null;
    }
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    throw new Error('Unexpected first query: ' + sql);
  }
  async all(sql, args) {
    throw new Error('Unexpected all query: ' + sql);
  }
  async run(sql, args) {
    if (sql.includes('UPDATE users SET display_name=?')) {
      const row = this.users.find(user => user.id === args[2]);
      if (!row) return { meta: { changes: 0 } };
      row.display_name = args[0];
      row.updated_at = args[1];
      this.updates.push({ user_id: args[2], display_name: args[0] });
      return { meta: { changes: 1 } };
    }
    if (sql.includes('INSERT INTO audit_logs')) {
      this.audits.push({ actor_user_id: args[1], action: args[2], entity_type: args[3], entity_id: args[4] });
      return { meta: { changes: 1 } };
    }
    throw new Error('Unexpected run query: ' + sql);
  }
}

function profileRequest(token, body, cookieName = 'biner_session') {
  return new Request('https://biner.my.id/api/profile', {
    method: 'PATCH',
    headers: { Cookie: cookieName + '=' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

test('Member A can only update the profile resolved from Member A server session', async () => {
  const db = new ProfileD1();
  const response = await app.fetch(profileRequest(tokenA, { name:'Updated A', user_id:memberB.id, id:memberB.id }), { DB:db }, {});
  assert.equal(response.status, 200);
  assert.equal(db.users.find(user => user.id === memberA.id).display_name, 'Updated A');
  assert.equal(db.users.find(user => user.id === memberB.id).display_name, 'Member B');
  assert.deepEqual(db.updates, [{ user_id:memberA.id, display_name:'Updated A' }]);
  assert.equal(db.audits.length, 1);
  assert.equal(db.audits[0].actor_user_id, memberA.id);
  assert.equal(db.audits[0].entity_id, memberA.id);
});

test('Admin role cannot use a Member session cookie to mutate Member profile', async () => {
  const db = new ProfileD1();
  const response = await app.fetch(profileRequest(tokenAdmin, { name:'Escalated Admin' }), { DB:db }, {});
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error.code, 'FORBIDDEN');
  assert.equal(db.updates.length, 0);
  assert.equal(db.audits.length, 0);
});

test('Admin cookie is not accepted as a Member profile session', async () => {
  const db = new ProfileD1();
  const response = await app.fetch(profileRequest(tokenAdmin, { name:'No Member Cookie' }, 'biner_admin_session'), { DB:db }, {});
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error.code, 'UNAUTHENTICATED');
  assert.equal(db.updates.length, 0);
});
