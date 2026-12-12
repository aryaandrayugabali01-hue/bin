import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token = 'biner-user-runtime-session';
const tokenHash = createHash('sha256').update(token).digest('base64');
const user = {
  id: 'synthetic-koin-member', email: 'member@example.invalid', phone: '080000000000',
  display_name: 'Synthetic Koin Member', role: 'user', status: 'ACTIVE',
  created_at: '2026-12-12T00:00:00.000Z', bank: null, account_number: null,
  account_name: null, is_verified: 0
};
class UserD1 {
  constructor() { this.writes = 0; }
  prepare(sql) {
    const db = this;
    return {
      sql, args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { throw new Error('Koin Member must not read legacy wallet/ledger tables: ' + sql); },
      run() { db.writes++; throw new Error('Koin Member must not write legacy wallet/ledger tables: ' + sql); }
    };
  }
  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('FROM sessions s JOIN users u')) { assert.equal(args[0], tokenHash); return user; }
    throw new Error('Unexpected read query: ' + sql);
  }
}
function userRequest(path) {
  return new Request('https://biner.my.id' + path, { method:'GET', headers:{ Cookie:'biner_session='+token } });
}

test('Member wallet endpoint is outside the non-cash Koin scope', async () => {
  const DB = new UserD1();
  const response = await app.fetch(userRequest('/api/wallet'), { DB }, {});
  assert.equal(response.status, 410);
  assert.equal((await response.json()).error.code, 'KOIN_NON_CASH_SCOPE');
  assert.equal(DB.writes, 0);
});

test('Member transaction history endpoint is outside the non-cash Koin scope', async () => {
  const DB = new UserD1();
  const response = await app.fetch(userRequest('/api/transactions'), { DB }, {});
  assert.equal(response.status, 410);
  assert.equal((await response.json()).error.code, 'KOIN_NON_CASH_SCOPE');
  assert.equal(DB.writes, 0);
});

test('Member asset-position endpoint is outside the non-cash Koin scope', async () => {
  const DB = new UserD1();
  const response = await app.fetch(userRequest('/api/trading/positions'), { DB }, {});
  assert.equal(response.status, 410);
  assert.equal((await response.json()).error.code, 'KOIN_NON_CASH_SCOPE');
  assert.equal(DB.writes, 0);
});

test('User auth snapshot returns the current server-side account verification state', async () => {
  class VerifiedUserD1 extends UserD1 {
    async first(sql, args) {
      const result = await super.first(sql, args);
      if (sql.includes('FROM sessions s JOIN users u')) return { ...result, is_verified: 1 };
      return result;
    }
  }
  const response = await app.fetch(userRequest('/api/auth/me'), { DB: new VerifiedUserD1() }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.user.is_verified, 1);
  assert.equal(body.user.role, 'user');
});

test('protected User identity endpoint rejects a missing session', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/auth/me'), { DB: new UserD1() }, {});
  assert.equal(response.status, 401);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'UNAUTHENTICATED');
});
