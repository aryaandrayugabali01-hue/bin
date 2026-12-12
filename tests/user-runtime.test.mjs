import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token = 'biner-user-runtime-session';
const tokenHash = createHash('sha256').update(token).digest('base64');
const user = {
  id: 'user-runtime-1', email: '081234567890', phone: '081234567890',
  display_name: 'User Runtime', role: 'user', status: 'ACTIVE',
  created_at: '2026-11-17T00:00:00.000Z', bank: null, account_number: null,
  account_name: null, is_verified: 0
};

class UserD1 {
  constructor() {
    this.walletRows = [
      { asset: 'USDT', available_units: 1000000000000, locked_units: 0, updated_at: '2026-11-17T00:00:00.000Z' },
      { asset: 'BTC', available_units: 50000000, locked_units: 0, updated_at: '2026-11-17T00:00:00.000Z' }
    ];
  }

  prepare(sql) {
    const db = this;
    const statement = {
      sql, args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return Promise.resolve({ meta: { changes: 0 } }); }
    };
    return statement;
  }

  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('FROM sessions s JOIN users u')) {
      assert.equal(args[0], tokenHash);
      return user;
    }
    throw new Error('Unexpected first query: ' + sql);
  }

  async all(sql) {
    if (sql.includes('FROM wallets WHERE user_id=?')) return { results: this.walletRows };
    if (sql.includes('FROM ledger WHERE user_id=?')) {
      return { results: [{
        id: 'ledger-signup-1', asset: 'USDT', event_type: 'DEMO_CREDIT',
        available_delta: 1000000000000, locked_delta: 0, reference_type: 'SYSTEM',
        reference_id: 'SIGNUP', note: 'Saldo simulasi awal', created_at: '2026-11-17T00:00:00.000Z'
      }] };
    }
    if (sql.includes('FROM deposit_requests WHERE user_id=?')) {
      return { results: [{
        id: 'deposit-pending-1', asset: 'IDR', amount_units: 2000000, status: 'PENDING',
        reference_note: 'Test request', method: 'Rekening Pribadi', review_note: null,
        created_at: '2026-11-17T00:01:00.000Z', reviewed_at: null
      }] };
    }
    if (sql.includes('FROM withdrawal_requests WHERE user_id=?')) {
      return { results: [{
        id: 'withdraw-pending-1', asset: 'IDR', amount_units: 500000, status: 'PENDING',
        destination: 'BCA | ****1234 | USER', review_note: null,
        created_at: '2026-11-17T00:02:00.000Z', reviewed_at: null
      }] };
    }
    if (sql.includes('FROM exchange_trades WHERE user_id=?')) {
      return { results: [{
        id: 'exchange-1', from_asset: 'IDR', to_asset: 'USDT',
        from_units: 2000000, to_units: 12500000, from_price_usdt: 0.00000625,
        to_price_usdt: 1, fee_units: 0, created_at: '2026-11-17T00:03:00.000Z'
      }] };
    }
    if (sql.includes('FROM positions WHERE user_id=?')) {
      return { results: [{
        id: 'position-settled-1', symbol: 'BTCUSDT', side: 'LONG',
        margin_units: 100000000, quantity_units: 1000000, multiplier_x: 5, leverage: 5,
        entry_price: 90000, exit_price: 91000, pnl_units: 5000000, status: 'CLOSED',
        opened_at: '2026-11-17T00:04:00.000Z', closed_at: '2026-11-17T00:05:00.000Z',
        settlement_note: 'Settled by Admin'
      }] };
    }
    throw new Error('Unexpected all query: ' + sql);
  }
}

function userRequest(path) {
  return new Request('https://biner.web.id' + path, {
    method: 'GET',
    headers: { Cookie: 'biner_session=' + token }
  });
}

test('wallet balances remain available when the public market source is offline', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline test fixture'); };
  try {
    const response = await app.fetch(userRequest('/api/wallet'), { DB: new UserD1(), BINER_LEGACY_FEATURES: 'enabled' }, {});
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.marketAvailable, false);
    assert.equal(body.wallets.length, 2);
    assert.equal(body.wallets.find(row => row.asset === 'USDT').available, 10000);
    assert.equal(body.wallets.find(row => row.asset === 'BTC').price_usdt, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('User transaction history includes pending requests and settled trading details', async () => {
  const response = await app.fetch(userRequest('/api/transactions'), { DB: new UserD1(), BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.ok(body.transactions.some(row => row.id === 'deposit-pending-1' && row.status === 'pending'));
  assert.ok(body.transactions.some(row => row.id === 'withdraw-pending-1' && row.status === 'pending'));
  assert.ok(body.transactions.some(row => row.id === 'exchange-1' && row.type === 'exchange'));
  const trade = body.transactions.find(row => row.id === 'position-settled-1');
  assert.equal(trade.type, 'trade_settled');
  const detail = JSON.parse(trade.detail);
  assert.equal(detail.margin, 1);
  assert.equal(detail.profitLoss, 0.05);
  assert.equal(detail.returnedBalance, 1.05);
});


test('User auth snapshot returns the current server-side bank verification state', async () => {
  class VerifiedUserD1 extends UserD1 {
    async first(sql, args) {
      const result = await super.first(sql, args);
      if (sql.includes('FROM sessions s JOIN users u')) return { ...result, is_verified: 1, bank: 'BCA', account_number: '1234567890', account_name: 'Verified User' };
      return result;
    }
  }
  const response = await app.fetch(userRequest('/api/auth/me'), { DB: new VerifiedUserD1(), BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.user.is_verified, 1);
  assert.equal(body.user.bank, 'BCA');
  assert.equal(body.user.account_number, '1234567890');
});

test('protected User wallet endpoint rejects a missing session before returning account data', async () => {
  const response = await app.fetch(new Request('https://biner.web.id/api/wallet'), { DB: new UserD1(), BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 401);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'UNAUTHENTICATED');
});

test('User positions endpoint returns settled database values without inventing market mark or floating P/L', async () => {
  const response = await app.fetch(userRequest('/api/trading/positions'), { DB: new UserD1(), BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.positions.length, 1);
  const position = body.positions[0];
  assert.equal(position.id, 'position-settled-1');
  assert.equal(position.margin, 1);
  assert.equal(position.pnl, 0.05);
  assert.equal(position.returnedBalance, 1.05);
  assert.equal(position.statusLabel, 'settled');
  assert.equal(Object.hasOwn(position, 'markPrice'), false);
  assert.equal(Object.hasOwn(position, 'pnlPercent'), false);
});
