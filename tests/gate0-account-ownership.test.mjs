import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const tokenA = 'gate0-isolation-user-a-session';
const tokenB = 'gate0-isolation-user-b-session';
const hash = token => createHash('sha256').update(token).digest('base64');

const userA = {
  id: 'gate0-user-a', email: 'a@gate0.test', phone: '081111111111',
  display_name: 'Gate0 User A', role: 'user', status: 'ACTIVE',
  created_at: '2026-12-11T00:00:00.000Z', bank: null,
  account_number: null, account_name: null, is_verified: 0
};
const userB = {
  id: 'gate0-user-b', email: 'b@gate0.test', phone: '082222222222',
  display_name: 'Gate0 User B', role: 'user', status: 'ACTIVE',
  created_at: '2026-12-11T00:00:00.000Z', bank: null,
  account_number: null, account_name: null, is_verified: 0
};

const mouA = '11111111-1111-4111-8111-111111111111';
const mouB = '22222222-2222-4222-8222-222222222222';

class OwnershipD1 {
  constructor() {
    this.users = [structuredClone(userA), structuredClone(userB)];
    this.sessions = new Map([[hash(tokenA), this.users[0]], [hash(tokenB), this.users[1]]]);
    this.wallets = [
      { user_id: userA.id, asset: 'IDR', available_units: 110000000, locked_units: 0, updated_at: '2026-12-11T00:00:00.000Z' },
      { user_id: userB.id, asset: 'USDT', available_units: 220000000, locked_units: 0, updated_at: '2026-12-11T00:00:00.000Z' }
    ];
    this.ledger = [
      { id: 'ledger-a', user_id: userA.id, asset: 'IDR', event_type: 'QA_A', available_delta: 110000000, locked_delta: 0, reference_type: 'QA', reference_id: 'a', note: 'A only', created_at: '2026-12-11T00:00:00.000Z' },
      { id: 'ledger-b', user_id: userB.id, asset: 'USDT', event_type: 'QA_B', available_delta: 220000000, locked_delta: 0, reference_type: 'QA', reference_id: 'b', note: 'B only', created_at: '2026-12-11T00:00:00.000Z' }
    ];
    this.deposits = [];
    this.withdrawals = [];
    this.exchanges = [];
    this.positions = [
      { id: 'position-a', user_id: userA.id, symbol: 'BTCUSDT', side: 'LONG', margin_units: 100000000, quantity_units: 1000000, multiplier_x: 1, leverage: 1, entry_price: 90000, exit_price: 91000, pnl_units: 1000000, status: 'CLOSED', opened_at: '2026-12-11T00:00:00.000Z', closed_at: '2026-12-11T00:01:00.000Z', settlement_note: 'A only' },
      { id: 'position-b', user_id: userB.id, symbol: 'ETHUSDT', side: 'SHORT', margin_units: 200000000, quantity_units: 2000000, multiplier_x: 1, leverage: 1, entry_price: 3000, exit_price: 2900, pnl_units: 2000000, status: 'CLOSED', opened_at: '2026-12-11T00:00:00.000Z', closed_at: '2026-12-11T00:01:00.000Z', settlement_note: 'B only' }
    ];
    this.mous = [
      { id: mouA, user_id: userA.id, title: 'MOU A', document_number: 'A-1', effective_date: '2026-12-11', status: 'PENDING_SIGNATURE', signature_name: null, signed_at: null, created_at: '2026-12-11T00:00:00.000Z', sent_at: '2026-12-11T00:00:00.000Z', investor_full_name: 'A', investor_phone: '081111111111', investor_address: 'Address A', investment_amount: '', tenor: '', body: 'A body', body_sha256: 'a'.repeat(64), signature_data_url: null },
      { id: mouB, user_id: userB.id, title: 'MOU B', document_number: 'B-1', effective_date: '2026-12-11', status: 'PENDING_SIGNATURE', signature_name: null, signed_at: null, created_at: '2026-12-11T00:00:00.000Z', sent_at: '2026-12-11T00:00:00.000Z', investor_full_name: 'B', investor_phone: '082222222222', investor_address: 'Address B', investment_amount: '', tenor: '', body: 'B body', body_sha256: 'b'.repeat(64), signature_data_url: null }
    ];
    this.auditRows = [];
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
    if (sql.includes('FROM sessions s JOIN users u')) return this.sessions.get(args[0]) || null;
    if (sql.includes('FROM mou_documents WHERE id=? AND user_id=?')) {
      return this.mous.find(row => row.id === args[0] && row.user_id === args[1]) || null;
    }
    throw new Error('Unexpected first query: ' + sql);
  }

  async all(sql, args) {
    const userId = args?.[0];
    if (sql.includes('FROM wallets WHERE user_id=?')) return { results: this.wallets.filter(row => row.user_id === userId) };
    if (sql.includes('FROM ledger WHERE user_id=?')) return { results: this.ledger.filter(row => row.user_id === userId) };
    if (sql.includes('FROM deposit_requests WHERE user_id=?')) return { results: this.deposits.filter(row => row.user_id === userId) };
    if (sql.includes('FROM withdrawal_requests WHERE user_id=?')) return { results: this.withdrawals.filter(row => row.user_id === userId) };
    if (sql.includes('FROM exchange_trades WHERE user_id=?')) return { results: this.exchanges.filter(row => row.user_id === userId) };
    if (sql.includes('FROM positions WHERE user_id=?')) return { results: this.positions.filter(row => row.user_id === userId) };
    if (sql.includes('FROM mou_documents WHERE user_id=?')) return { results: this.mous.filter(row => row.user_id === userId) };
    throw new Error('Unexpected all query: ' + sql);
  }

  async run(sql, args) {
    if (sql.startsWith('UPDATE users SET display_name=?')) {
      const row = this.users.find(user => user.id === args[2]);
      if (!row) return { meta: { changes: 0 } };
      row.display_name = args[0];
      return { meta: { changes: 1 } };
    }
    if (sql.includes('INSERT INTO audit_logs')) {
      this.auditRows.push(args);
      return { meta: { changes: 1 } };
    }
    throw new Error('Unexpected run query: ' + sql);
  }
}

function request(path, token, method = 'GET', body) {
  return new Request('https://biner.my.id' + path, {
    method,
    headers: {
      Cookie: 'biner_session=' + token,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' })
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
}

test('A/B sessions receive only their own wallet rows', async () => {
  const DB = new OwnershipD1();
  const a = await app.fetch(request('/api/wallet', tokenA), { DB }, {});
  const b = await app.fetch(request('/api/wallet', tokenB), { DB }, {});
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.deepEqual((await a.json()).wallets.map(row => row.asset), ['IDR']);
  assert.deepEqual((await b.json()).wallets.map(row => row.asset), ['USDT']);
});

test('A/B sessions receive only their own transaction and ledger history', async () => {
  const DB = new OwnershipD1();
  const a = await app.fetch(request('/api/transactions', tokenA), { DB }, {});
  const b = await app.fetch(request('/api/transactions', tokenB), { DB }, {});
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.deepEqual((await a.json()).transactions.map(row => row.id).sort(), ['ledger-a', 'position-a']);
  assert.deepEqual((await b.json()).transactions.map(row => row.id).sort(), ['ledger-b', 'position-b']);
});

test('A/B sessions receive only their own position history', async () => {
  const DB = new OwnershipD1();
  const a = await app.fetch(request('/api/trading/positions', tokenA), { DB }, {});
  const b = await app.fetch(request('/api/trading/positions', tokenB), { DB }, {});
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.deepEqual((await a.json()).positions.map(row => row.id), ['position-a']);
  assert.deepEqual((await b.json()).positions.map(row => row.id), ['position-b']);
});

test('profile mutation ignores a client-supplied foreign userId and updates only the session owner', async () => {
  const DB = new OwnershipD1();
  const response = await app.fetch(request('/api/profile', tokenA, 'PATCH', { name: 'A Updated', userId: userB.id }), { DB }, {});
  assert.equal(response.status, 200);
  assert.equal(DB.users.find(user => user.id === userA.id).display_name, 'A Updated');
  assert.equal(DB.users.find(user => user.id === userB.id).display_name, 'Gate0 User B');
});

test('MOU list is session-scoped and a foreign MOU identifier is rejected', async () => {
  const DB = new OwnershipD1();
  const list = await app.fetch(request('/api/mous', tokenA), { DB }, {});
  assert.equal(list.status, 200);
  assert.deepEqual((await list.json()).documents.map(row => row.id), [mouA]);

  const signatureDataUrl = 'data:image/png;base64,' + 'A'.repeat(120);
  const foreign = await app.fetch(request('/api/mous/' + mouB + '/sign', tokenA, 'POST', { signatureDataUrl }), { DB }, {});
  assert.equal(foreign.status, 404);
  assert.equal((await foreign.json()).error.code, 'MOU_NOT_FOUND');
  assert.equal(DB.mous.find(row => row.id === mouB).status, 'PENDING_SIGNATURE');
});
