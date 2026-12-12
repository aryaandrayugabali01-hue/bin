import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token = 'biner-trade-rate-limit-session';
const tokenHash = createHash('sha256').update(token).digest('base64');
const user = {
  id: 'trade-rate-limit-user',
  email: '081234567891',
  phone: '081234567891',
  display_name: 'Trade Rate Limit User',
  role: 'user',
  status: 'ACTIVE',
  created_at: '2026-11-17T00:00:00.000Z',
  bank: null,
  account_number: null,
  account_name: null,
  is_verified: 0
};

class RateLimitD1 {
  constructor() {
    this.windows = new Map();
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
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('FROM sessions s JOIN users u')) {
      assert.equal(args[0], tokenHash);
      return user;
    }
    if (sql.includes('INSERT INTO trade_open_rate_limits')) {
      const [userId, now] = args;
      const current = this.windows.get(userId);
      const next = !current || now - current.windowStartedAt >= 60000
        ? { windowStartedAt: now, hits: 1 }
        : { windowStartedAt: current.windowStartedAt, hits: current.hits + 1 };
      this.windows.set(userId, next);
      return { ...next };
    }
    throw new Error('Unexpected first query: ' + sql);
  }
  async all(sql) { throw new Error('Unexpected all query: ' + sql); }
  async run(sql) { throw new Error('Unexpected run query: ' + sql); }
}

function openRequest() {
  return new Request('https://biner.web.id/api/trading/open', {
    method: 'POST',
    headers: {
      Cookie: 'biner_session=' + token,
      'Content-Type': 'application/json'
    },
    body: '{}'
  });
}

test('Trade opening rejects the 31st request from the same User within 60 seconds', async () => {
  const db = new RateLimitD1();
  for (let n = 1; n <= 30; n++) {
    const response = await app.fetch(openRequest(), { DB: db }, {});
    assert.equal(response.status, 400, 'request ' + n + ' should reach trade payload validation');
  }
  const limited = await app.fetch(openRequest(), { DB: db }, {});
  assert.equal(limited.status, 429);
  const body = await limited.json();
  assert.equal(body.error.code, 'TRADE_RATE_LIMITED');
  assert.match(body.error.message, /30 pengajuan Trade dalam 60 detik/);
  const retryAfter = Number(limited.headers.get('Retry-After'));
  assert.ok(Number.isInteger(retryAfter) && retryAfter > 0 && retryAfter <= 60);

  // A fresh 60-second window restores the full allowance.
  db.windows.set(user.id, { windowStartedAt: Date.now() - 60000, hits: 30 });
  const afterWindow = await app.fetch(openRequest(), { DB: db }, {});
  assert.equal(afterWindow.status, 400, 'the first request in a fresh window should reach payload validation');
  assert.equal(db.windows.get(user.id).hits, 1);
});
