import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token = 'biner-admin-settlement-session';
const tokenHash = createHash('sha256').update(token).digest('base64');
const admin = {
  id: 'settlement-admin-1',
  email: 'admin@biner.test',
  phone: null,
  display_name: 'Settlement Admin',
  role: 'admin',
  status: 'ACTIVE',
  created_at: '2026-11-19T00:00:00.000Z',
  bank: null, account_number: null, account_name: null, is_verified: 0
};
const initialPosition = () => ({
  id: 'a1b2c3d4-1111-4222-8333-abcdef123456',
  user_id: 'settlement-user-1',
  symbol: 'BTCUSDT',
  side: 'LONG',
  margin_units: 100000000,
  leverage: 5,
  multiplier_x: 5,
  hands_units: 100000000,
  quantity_units: 1000000,
  entry_price: 90000,
  exit_price: null,
  pnl_units: 0,
  fee_units: 0,
  status: 'OPEN',
  opened_at: '2026-11-19T00:00:00.000Z',
  closed_at: null,
  settlement_note: null,
  settled_by: null,
  settled_at: null
});

class SettlementD1 {
  constructor({ role = 'admin', lockedUnits = 100000000, hasPosition = true } = {}) {
    this.user = { ...admin, role };
    this.position = hasPosition ? initialPosition() : null;
    this.wallet = { user_id: 'settlement-user-1', asset: 'USDT', available_units: 250000000, locked_units: lockedUnits };
    this.idempotency = new Map();
    this.ledger = [];
    this.notifications = [];
    this.audit = [];
    this.batches = 0;
  }
  idemKey(userId, operation, key) { return [userId, operation, key].join('|'); }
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
      return this.user;
    }
    if (sql.includes('SELECT request_hash,status,response_json FROM idempotency_requests')) {
      return this.idempotency.get(this.idemKey(args[0], args[1], args[2])) || null;
    }
    if (sql.includes('SELECT * FROM positions WHERE id=? AND status=\'OPEN\' LIMIT 1')) {
      return this.position && this.position.id === args[0] && this.position.status === 'OPEN'
        ? { ...this.position }
        : null;
    }
    if (sql.includes("SELECT available_units,locked_units FROM wallets WHERE user_id=? AND asset='USDT' LIMIT 1")) {
      return this.wallet.user_id === args[0] ? { available_units: this.wallet.available_units, locked_units: this.wallet.locked_units } : null;
    }
    throw new Error('Unexpected first query: ' + sql);
  }
  async all(sql) {
    if (sql.includes('FROM positions p JOIN users u')) {
      return { results: this.position?.status === 'OPEN'
        ? [{ ...this.position, phone: '081234567890', display_name: 'Settlement User' }]
        : [] };
    }
    throw new Error('Unexpected all query: ' + sql);
  }
  async run(sql, args) {
    if (sql.includes('INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status)')) {
      const key = this.idemKey(args[0], args[1], args[2]);
      if (this.idempotency.has(key)) throw new Error('UNIQUE constraint failed: idempotency_requests.user_id');
      this.idempotency.set(key, { request_hash: args[3], status: 'PROCESSING', response_json: null });
      return { meta: { changes: 1 } };
    }
    if (sql.includes('DELETE FROM idempotency_requests')) {
      const key = this.idemKey(args[0], args[1], args[2]);
      const row = this.idempotency.get(key);
      if (row?.status === 'PROCESSING') this.idempotency.delete(key);
      return { meta: { changes: row?.status === 'PROCESSING' ? 1 : 0 } };
    }
    throw new Error('Unexpected run query: ' + sql);
  }
  async batch(statements) {
    this.batches += 1;
    let lastChanges = 0;
    const results = [];
    for (const statement of statements) {
      const { sql, args } = statement;
      if (sql.includes("UPDATE positions SET status='CLOSED'")) {
        const ticket = this.idempotency.get(this.idemKey(args[8], 'trade-settlement', args[9]));
        const valid = this.position?.id === args[6] && this.position.status === 'OPEN'
          && this.wallet.locked_units >= this.position.margin_units
          && this.wallet.available_units + args[7] >= 0 && ticket?.status === 'PROCESSING';
        if (valid) {
          this.position.status = 'CLOSED';
          this.position.exit_price = args[0];
          this.position.pnl_units = args[1];
          this.position.closed_at = args[2];
          this.position.settlement_note = args[3];
          this.position.settled_by = args[4];
          this.position.settled_at = args[5];
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.includes('UPDATE wallets SET locked_units=locked_units-?')) {
        if (lastChanges === 1 && this.wallet.user_id === args[3] && this.wallet.locked_units >= args[0]) {
          this.wallet.locked_units -= args[0];
          this.wallet.available_units += args[1];
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.includes("INSERT INTO ledger(id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note)")) {
        if (lastChanges === 1) {
          this.ledger.push({ id: args[0], user_id: args[1], available_delta: args[2], locked_delta: args[3], reference_id: args[4], idempotency_key: args[5], note: args[6] });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.includes('INSERT OR IGNORE INTO user_notifications')) {
        if (this.ledger.some(row => row.idempotency_key === args[8])) {
          this.notifications.push({ id: args[0], user_id: args[1], title: args[2], reference_id: args[6], dedupe_key: args[7] });
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.includes("UPDATE idempotency_requests SET status='COMPLETED'")) {
        const row = this.idempotency.get(this.idemKey(args[2], 'trade-settlement', args[3]));
        if (row && this.ledger.some(item => item.idempotency_key === args[4])) {
          row.status = 'COMPLETED';
          row.response_json = args[0];
          lastChanges = 1;
        } else lastChanges = 0;
      } else if (sql.includes("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT")) {
        if (this.ledger.some(row => row.idempotency_key === args[4])) {
          this.audit.push({ actor_user_id: args[1], entity_id: args[2], metadata_json: args[3] });
          lastChanges = 1;
        } else lastChanges = 0;
      } else {
        throw new Error('Unexpected batch query: ' + sql);
      }
      results.push({ meta: { changes: lastChanges } });
    }
    return results;
  }
}

function adminRequest(path, body, idempotencyKey = 'settlement-key-00000001') {
  return new Request('https://biner.web.id' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Cookie: 'biner_admin_session=' + token,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey })
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test('Admin settlement queue returns every OPEN position with margin and quantity', async () => {
  const db = new SettlementD1();
  const response = await app.fetch(adminRequest('/api/admin/trades'), { DB: db, BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.trades.length, 1);
  assert.equal(body.trades[0].id, 'a1b2c3d4-1111-4222-8333-abcdef123456');
  assert.equal(body.trades[0].margin, 1);
  assert.equal(body.trades[0].quantity, 0.01);
});

test('Admin settlement closes position and synchronizes wallet, ledger, notification, idempotency, and audit', async () => {
  const db = new SettlementD1();
  const response = await app.fetch(adminRequest('/api/admin/trades/a1b2c3d4-1111-4222-8333-abcdef123456/settle', {
    profitLoss: '0.05', note: 'Hasil pemeriksaan Admin'
  }), { DB: db, BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'CLOSED');
  assert.equal(body.margin, 1);
  assert.equal(body.profitLoss, 0.05);
  assert.equal(body.returnedBalance, 1.05);
  assert.equal(db.position.status, 'CLOSED');
  assert.equal(db.wallet.locked_units, 0);
  assert.equal(db.wallet.available_units, 355000000);
  assert.equal(db.ledger.length, 1);
  assert.equal(db.ledger[0].available_delta, 105000000);
  assert.equal(db.ledger[0].locked_delta, -100000000);
  assert.equal(db.notifications.length, 1);
  assert.equal(db.idempotency.values().next().value.status, 'COMPLETED');
  assert.equal(db.audit.length, 1);
});

test('Retry after a committed settlement replays the stored result without settling twice', async () => {
  const db = new SettlementD1();
  const request = () => adminRequest('/api/admin/trades/a1b2c3d4-1111-4222-8333-abcdef123456/settle', {
    profitLoss: '0.05', note: 'Retry safe'
  }, 'settlement-retry-key-000001');
  const first = await app.fetch(request(), { DB: db, BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(first.status, 200);
  const second = await app.fetch(request(), { DB: db, BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(second.status, 200);
  const body = await second.json();
  assert.equal(body.replayed, true);
  assert.equal(db.ledger.length, 1);
  assert.equal(db.notifications.length, 1);
  assert.equal(db.batches, 1);
  assert.equal(db.wallet.available_units, 355000000);
});

test('Admin settlement accepts losses above locked margin without a system maximum', async () => {
  const db = new SettlementD1();
  const response = await app.fetch(adminRequest('/api/admin/trades/a1b2c3d4-1111-4222-8333-abcdef123456/settle', {
    profitLoss: '-1.01', note: 'Loss without system cap'
  }, 'settlement-loss-key-000001'), { DB: db, BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'CLOSED');
  assert.equal(body.profitLoss, -1.01);
  assert.equal(body.returnedBalance, -0.01);
  assert.equal(db.position.status, 'CLOSED');
  assert.equal(db.wallet.locked_units, 0);
  assert.equal(db.wallet.available_units, 249000000);
  assert.equal(db.ledger.length, 1);
  assert.equal(db.ledger[0].available_delta, -1000000);
  assert.equal(db.idempotency.values().next().value.status, 'COMPLETED');
});

test('Settlement is blocked when the User locked margin is inconsistent', async () => {
  const db = new SettlementD1({ lockedUnits: 99999999 });
  const response = await app.fetch(adminRequest('/api/admin/trades/a1b2c3d4-1111-4222-8333-abcdef123456/settle', {
    profitLoss: '0', note: 'Check wallet'
  }, 'settlement-wallet-key-000001'), { DB: db, BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 409);
  assert.equal(db.position.status, 'OPEN');
  assert.equal(db.wallet.locked_units, 99999999);
  assert.equal(db.ledger.length, 0);
  assert.equal(db.idempotency.size, 0);
});

test('non-Admin control account cannot read or settle the Admin queue', async () => {
  const db = new SettlementD1({ role: 'user' });
  const response = await app.fetch(adminRequest('/api/admin/trades'), { DB: db, BINER_LEGACY_FEATURES: 'enabled' }, {});
  assert.equal(response.status, 403);
  assert.equal(db.position.status, 'OPEN');
  assert.equal(db.ledger.length, 0);
});
