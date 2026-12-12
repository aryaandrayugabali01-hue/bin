import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const userToken = 'biner-idempotency-failure-user-session';
const adminToken = 'biner-idempotency-failure-admin-session';
const tokenHash = token => createHash('sha256').update(token).digest('base64');

function account(role, id, token) {
  return {
    id,
    email: role + '@biner.test',
    phone: '081234567890',
    display_name: role.toUpperCase() + ' Test',
    role,
    status: 'ACTIVE',
    created_at: '2026-11-17T00:00:00.000Z',
    bank: 'Bank Test',
    account_number: '1234567890',
    account_name: 'Test Account',
    is_verified: 1,
    token_hash: tokenHash(token)
  };
}

class FailingBatchD1 {
  constructor(user) {
    this.user = user;
    this.idempotency = null;
    this.insertCount = 0;
    this.releaseCount = 0;
    this.batchCount = 0;
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }

  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('FROM sessions s JOIN users u')) {
      assert.equal(args[0], this.user.token_hash);
      return this.user;
    }
    if (sql === 'SELECT id,role FROM users WHERE id=? LIMIT 1') {
      return { id: args[0], role: 'user' };
    }
    if (sql.includes('SELECT request_hash,status,response_json FROM idempotency_requests')) {
      return this.idempotency;
    }
    throw new Error('Unexpected first query: ' + sql);
  }

  async all(sql) {
    throw new Error('Unexpected all query: ' + sql);
  }

  async run(sql, args) {
    if (sql.includes('INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status)')) {
      if (this.idempotency) throw new Error('Duplicate test idempotency row');
      this.idempotency = {
        request_hash: args[3],
        status: 'PROCESSING',
        response_json: null
      };
      this.insertCount += 1;
      return { meta: { changes: 1 } };
    }
    if (sql.includes('DELETE FROM idempotency_requests')) {
      this.idempotency = null;
      this.releaseCount += 1;
      return { meta: { changes: 1 } };
    }
    throw new Error('Unexpected run query: ' + sql);
  }

  async batch() {
    this.batchCount += 1;
    throw new Error('Simulated D1 batch failure');
  }
}

function mutationRequest(path, token, cookieName, key, body) {
  return new Request('https://biner.web.id' + path, {
    method: 'POST',
    headers: {
      Cookie: cookieName + '=' + token,
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
      'CF-Connecting-IP': '203.0.113.10'
    },
    body: JSON.stringify(body)
  });
}

async function assertBatchFailureReleasesTicket({ path, token, cookieName, role, body, key }) {
  const db = new FailingBatchD1(account(role, role + '-failure-test', token));
  const response = await app.fetch(
    mutationRequest(path, token, cookieName, key, body),
    { DB: db },
    {}
  );

  assert.equal(response.status, 500);
  assert.equal(db.batchCount, 1);
  assert.equal(db.insertCount, 1);
  assert.equal(db.releaseCount, 1);
  assert.equal(db.idempotency, null, 'failed D1 batch must not leave a PROCESSING ticket');
}

test('withdrawal releases its idempotency ticket when the D1 batch throws', async () => {
  await assertBatchFailureReleasesTicket({
    path: '/api/withdrawals',
    token: userToken,
    cookieName: 'biner_session',
    role: 'user',
    key: 'withdrawal-batch-failure-0001',
    body: { asset: 'IDR', amount: '2000000' }
  });
});

test('exchange releases its idempotency ticket when the D1 batch throws', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async url => {
    assert.equal(String(url), 'https://open.er-api.com/v6/latest/USD');
    return new Response(JSON.stringify({
      result: 'success',
      rates: { IDR: 16000 },
      time_last_update_utc: 'Tue, 17 Nov 2026 00:00:01 +0000'
    }), { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    await assertBatchFailureReleasesTicket({
      path: '/api/exchange',
      token: userToken,
      cookieName: 'biner_session',
      role: 'user',
      key: 'exchange-batch-failure-0001',
      body: { fromAsset: 'IDR', toAsset: 'USDT', amount: '2000000' }
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Admin wallet adjustment releases its idempotency ticket when the D1 batch throws', async () => {
  await assertBatchFailureReleasesTicket({
    path: '/api/admin/wallet/adjust',
    token: adminToken,
    cookieName: 'biner_admin_session',
    role: 'admin',
    key: 'admin-adjust-batch-failure-01',
    body: {
      userId: 'target-user',
      asset: 'USDT',
      amount: '1',
      direction: 'ADD',
      note: 'Test adjustment failure'
    }
  });
});
