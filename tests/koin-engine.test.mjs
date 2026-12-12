import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { webcrypto } from 'node:crypto';
import {
  calculateWinProfitMinor,
  findEffectivePolicy,
  handleKoinApi,
  parseKoinAmountToMinor,
  parseKoinStakeToMinor,
  planBatchQuota,
  randomBelow,
  roundKoinMinor,
  refundKoinRound,
  runKoinSettlementSweep
} from '../src/koin-engine.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

test('Scheduled Koin settlement stays fail-closed while expiry resolver and house journal are incomplete', async () => {
  let databaseReads = 0;
  const env = {
    DB: {
      prepare() {
        databaseReads += 1;
        throw new Error('The legacy settlement query must not execute while Gate 0 is NO-GO');
      }
    }
  };
  const settled = await runKoinSettlementSweep(env, {
    cron: '* * * * *',
    scheduledTime: Date.parse('2026-12-12T00:00:00.000Z')
  });
  assert.equal(settled, 0);
  assert.equal(databaseReads, 0);
});

test('Expiry timestamp selects Global policy and Per User overrides only the target Winrate', async () => {
  const expiry = '2026-12-12T00:05:00.000Z';
  const globalPolicy = {
    id: 'global-v4', scope: 'GLOBAL', version: 4, enabled: 1, target_bps: 6200,
    distribution_mode: 'BATCH_QUOTA', batch_size: 25,
    effective_from: '2026-12-12T00:00:00.000Z', effective_until: null
  };
  const userPolicy = {
    id: 'user-a-v2', scope: 'PER_USER', target_user_id: 'member-a', version: 2,
    enabled: 1, target_bps: 8100, effective_from: '2026-12-12T00:04:00.000Z',
    effective_until: '2026-12-12T00:06:00.000Z',
    distribution_mode: null, batch_size: null
  };
  const calls = [];
  const env = {
    DB: {
      prepare(sql) {
        const global = sql.includes("scope='GLOBAL'");
        return {
          bind(...args) {
            calls.push({ global, args });
            return this;
          },
          async first() { return global ? globalPolicy : userPolicy; }
        };
      }
    }
  };
  const result = await findEffectivePolicy(env, 'member-a', expiry);
  assert.deepEqual(calls, [
    { global: true, args: [expiry] },
    { global: false, args: ['member-a', expiry] }
  ]);
  assert.equal(result.enabled, true);
  assert.equal(result.source, 'PER_USER');
  assert.equal(result.targetBps, 8100);
  assert.equal(result.mode, 'BATCH_QUOTA');
  assert.equal(result.batchSize, 25);
  assert.equal(result.globalPolicy.version, 4);
  assert.equal(result.userPolicy.version, 2);
});

test('Expired or not-yet-effective Per User policy falls back to Global at the supplied expiry time', async () => {
  const expiry = '2026-12-12T00:05:00.000Z';
  const globalPolicy = {
    id: 'global-v4', scope: 'GLOBAL', version: 4, enabled: 1, target_bps: 6200,
    distribution_mode: 'PROBABILITY', batch_size: null,
    effective_from: '2026-12-12T00:00:00.000Z', effective_until: null
  };
  const expiredOverride = {
    id: 'user-a-v1', scope: 'PER_USER', target_user_id: 'member-a', version: 1,
    enabled: 1, target_bps: 9000, effective_from: '2026-12-12T00:01:00.000Z',
    effective_until: '2026-12-12T00:04:59.999Z'
  };
  for (const override of [expiredOverride, null]) {
    let index = 0;
    const env = {
      DB: {
        prepare(sql) {
          const global = sql.includes("scope='GLOBAL'");
          return {
            bind() { return this; },
            async first() { return global ? globalPolicy : override; }
          };
        }
      }
    };
    const result = await findEffectivePolicy(env, 'member-a', expiry);
    assert.equal(result.enabled, true);
    assert.equal(result.source, 'GLOBAL');
    assert.equal(result.targetBps, 6200);
    assert.equal(result.mode, 'PROBABILITY');
    assert.equal(result.batchSize, null);
    index += 1;
  }
});

test('Inactive Global policy at expiry prevents a policy-based outcome', async () => {
  const expiry = '2026-12-12T00:05:00.000Z';
  const env = {
    DB: {
      prepare(sql) {
        return {
          bind() { return this; },
          async first() {
            return sql.includes("scope='GLOBAL'")
              ? { scope: 'GLOBAL', version: 5, enabled: 0, target_bps: 7000, effective_from: '2026-12-12T00:00:00.000Z' }
              : null;
          }
        };
      }
    }
  };
  const result = await findEffectivePolicy(env, 'member-a', expiry);
  assert.equal(result.enabled, false);
  assert.equal(result.reason, 'GLOBAL_POLICY_INACTIVE');
});

test('Batch quota carries rounding remainder only within the same policy stream', () => {
  const first = planBatchQuota(6300, 25, 0);
  assert.deepEqual(first, { winsPlanned: 15, lossesPlanned: 10, remainderIn: 0, remainderOut: 7500 });
  const second = planBatchQuota(6300, 25, first.remainderOut);
  assert.deepEqual(second, { winsPlanned: 16, lossesPlanned: 9, remainderIn: 7500, remainderOut: 5000 });
  const third = planBatchQuota(6300, 25, second.remainderOut);
  assert.deepEqual(third, { winsPlanned: 16, lossesPlanned: 9, remainderIn: 5000, remainderOut: 2500 });
  assert.equal(first.winsPlanned + second.winsPlanned + third.winsPlanned, 47);
  assert.deepEqual(planBatchQuota(0, 10), { winsPlanned: 0, lossesPlanned: 10, remainderIn: 0, remainderOut: 0 });
  assert.deepEqual(planBatchQuota(10000, 10), { winsPlanned: 10, lossesPlanned: 0, remainderIn: 0, remainderOut: 0 });
});

test('Batch quota rejects invalid target, size or remainder', () => {
  assert.throws(() => planBatchQuota(-1, 10), RangeError);
  assert.throws(() => planBatchQuota(10001, 10), RangeError);
  assert.throws(() => planBatchQuota(5000, 0), RangeError);
  assert.throws(() => planBatchQuota(5000, 10001), RangeError);
  assert.throws(() => planBatchQuota(5000, 10, 10000), RangeError);
});

test('Secure random sampler returns within range and has degenerate boundary handling', () => {
  for (const limit of [1, 2, 7, 100, 10000]) {
    const value = randomBelow(limit);
    assert.ok(Number.isInteger(value));
    assert.ok(value >= 0 && value < limit);
  }
  assert.throws(() => randomBelow(0), RangeError);
  assert.throws(() => randomBelow(0x100000001), RangeError);
});

test('Win payout uses integer ROUND_UP to 0.01 for all allowed factors', () => {
  assert.equal(calculateWinProfitMinor(1, 89), 1);
  assert.equal(calculateWinProfitMinor(1000, 90), 900);
  assert.equal(calculateWinProfitMinor(1000, 95), 950);
  for (let factor = 89; factor <= 95; factor += 1) {
    const profit = calculateWinProfitMinor(1001, factor);
    assert.equal(Number.isSafeInteger(profit), true);
    assert.equal(profit, Math.ceil(1001 * factor / 100));
  }
  assert.throws(() => calculateWinProfitMinor(1000, 88), RangeError);
});

test('Koin amount normalization rounds positive values upward to 0.01 without float arithmetic', () => {
  assert.equal(parseKoinAmountToMinor('0.001'), 1);
  assert.equal(parseKoinAmountToMinor('1.231'), 124);
  assert.equal(parseKoinAmountToMinor('1.230'), 123);
  assert.equal(parseKoinAmountToMinor('9.999'), 1000);
  assert.equal(parseKoinAmountToMinor('10'), 1000);
  assert.equal(parseKoinAmountToMinor('10.0000'), 1000);
  assert.equal(parseKoinAmountToMinor('10.0001'), 1001);
});

test('Koin amount normalization rejects zero, negative, exponent and malformed values', () => {
  for (const value of ['0', '0.000']) {
    assert.throws(() => parseKoinAmountToMinor(value), { code: 'KOIN_AMOUNT_OUT_OF_RANGE' });
  }
  for (const value of ['-1', '+1', '1e3', '01.00', '1,25', '']) {
    assert.throws(() => parseKoinAmountToMinor(value), { code: 'INVALID_KOIN_AMOUNT' });
  }
});

test('Koin amounts remain within JavaScript safe integer minor-unit precision', () => {
  assert.equal(roundKoinMinor(9007199254740991), 9007199254740991);
  assert.throws(() => roundKoinMinor(9007199254740992), RangeError);
  assert.throws(() => roundKoinMinor(-1), RangeError);
});

test('Round stake parser enforces the final inclusive 100.00–50,000.00 Koin range', () => {
  assert.equal(parseKoinStakeToMinor('100'), 10000);
  assert.equal(parseKoinStakeToMinor('50000'), 5000000);
  assert.equal(parseKoinStakeToMinor('99.999'), 10000);
  assert.equal(parseKoinStakeToMinor('100.001'), 10001);
  assert.throws(() => parseKoinStakeToMinor('99.99'), { code: 'STAKE_OUT_OF_RANGE' });
  assert.throws(() => parseKoinStakeToMinor('50000.001'), { code: 'STAKE_OUT_OF_RANGE' });
});

test('Round creation fails closed after validating the authorized durations and stake', async () => {
  const actor = { id: 'member-a', role: 'user', status: 'ACTIVE' };
  const noDb = { prepare() { throw new Error('No reservation or balance query must run before Gate 0 is complete'); } };
  const makeRequest = (durationSeconds, stakeKoin = '100.00') => new Request('https://biner.test/api/koin/rounds', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'round-terms-0001' },
    body: JSON.stringify({ symbol: 'BTC/USDT', direction: 'NAIK', durationSeconds, stakeKoin })
  });
  for (const durationSeconds of [15, 30, 45, 60, 300]) {
    const response = await handleKoinApi(makeRequest(durationSeconds), { DB: noDb }, actor);
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'ROUND_ENGINE_NOT_READY');
  }
  const tooSmall = await handleKoinApi(makeRequest(60, '99.99'), { DB: noDb }, actor);
  assert.equal(tooSmall.status, 400);
  assert.equal((await tooSmall.json()).error.code, 'STAKE_OUT_OF_RANGE');
  const tooLarge = await handleKoinApi(makeRequest(60, '50000.01'), { DB: noDb }, actor);
  assert.equal(tooLarge.status, 400);
  assert.equal((await tooLarge.json()).error.code, 'STAKE_OUT_OF_RANGE');
});

class PolicyDb {
  constructor(globalPolicy, userPolicy) {
    this.globalPolicy = globalPolicy;
    this.userPolicy = userPolicy;
    this.calls = [];
  }
  prepare(sql) {
    const db = this;
    return {
      args: [],
      bind(...args) { this.args = args; return this; },
      async first() {
        db.calls.push({ sql, args: this.args });
        if (sql.includes("scope='GLOBAL'")) return db.globalPolicy;
        if (sql.includes("scope='PER_USER'")) return db.userPolicy;
        throw new Error('Unexpected policy query: ' + sql);
      }
    };
  }
}

const globalPolicy = overrides => ({
  id: 'global-v1', scope: 'GLOBAL', target_user_id: null, version: 1,
  target_bps: 6000, distribution_mode: 'BATCH_QUOTA', batch_size: 25,
  enabled: 1, effective_from: '2026-12-11T00:00:00.000Z',
  effective_until: null, ...overrides
});
const userPolicy = overrides => ({
  id: 'user-v3', scope: 'PER_USER', target_user_id: 'member-a', version: 3,
  target_bps: 7500, distribution_mode: null, batch_size: null,
  enabled: 1, effective_from: '2026-12-11T00:00:00.000Z',
  effective_until: null, ...overrides
});

test('Per User overrides only target winrate and inherits mode and batch size from Global', async () => {
  const db = new PolicyDb(globalPolicy(), userPolicy());
  const result = await findEffectivePolicy({ DB: db }, 'member-a', '2026-12-11T12:00:00.000Z');
  assert.equal(result.enabled, true);
  assert.equal(result.source, 'PER_USER');
  assert.equal(result.targetBps, 7500);
  assert.equal(result.mode, 'BATCH_QUOTA');
  assert.equal(result.batchSize, 25);
  assert.equal(db.calls.length, 2);
});

test('Global pause blocks round policy resolution even when Per User override is enabled', async () => {
  const db = new PolicyDb(globalPolicy({ enabled: 0 }), userPolicy());
  const result = await findEffectivePolicy({ DB: db }, 'member-a', '2026-12-11T12:00:00.000Z');
  assert.equal(result.enabled, false);
  assert.equal(result.reason, 'GLOBAL_POLICY_INACTIVE');
  assert.equal(db.calls.length, 1);
});

test('Disabled or expired Per User override falls back to the active Global target', async () => {
  for (const override of [
    userPolicy({ enabled: 0 }),
    userPolicy({ effective_until: '2026-12-11T11:00:00.000Z' })
  ]) {
    const result = await findEffectivePolicy(
      { DB: new PolicyDb(globalPolicy(), override) },
      'member-a',
      '2026-12-11T12:00:00.000Z'
    );
    assert.equal(result.enabled, true);
    assert.equal(result.source, 'GLOBAL');
    assert.equal(result.targetBps, 6000);
    assert.equal(result.mode, 'BATCH_QUOTA');
    assert.equal(result.batchSize, 25);
  }
});

test('Expired latest Global policy blocks older versions instead of resurrecting them', async () => {
  const db = new PolicyDb(globalPolicy({ version: 2, effective_until: '2026-12-11T11:00:00.000Z' }), userPolicy());
  const result = await findEffectivePolicy({ DB: db }, 'member-a', '2026-12-11T12:00:00.000Z');
  assert.equal(result.enabled, false);
  assert.equal(db.calls.length, 1);
});

class CreditDb {
  constructor({ targetRole = 'user', available = 10000, reserved = 500 } = {}) {
    this.target = { id: 'member-1', role: targetRole, status: 'ACTIVE' };
    this.account = { available_minor: available, reserved_minor: reserved };
    this.idempotency = new Map();
    this.ledger = [];
    this.houseLedger = [];
    this.audit = [];
    this.assertions = new Set();
    this.failAudit = false;
  }
  prepare(sql) {
    const db = this;
    return {
      sql, args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }
  async first(sql, args) {
    if (sql.includes('SELECT id,role,status FROM users')) return this.target?.id === args[0] ? this.target : null;
    if (sql.includes('SELECT available_minor,reserved_minor FROM coin_accounts')) return { ...this.account };
    if (sql.includes('SELECT request_hash,status,response_json,created_at FROM idempotency_requests')) {
      return this.idempotency.get([args[0], args[1], args[2]].join('|')) || null;
    }
    throw new Error('Unexpected D1 first query: ' + sql);
  }
  async run(sql, args) {
    if (sql.includes('INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status)')) {
      const key = [args[0], args[1], args[2]].join('|');
      if (this.idempotency.has(key)) throw new Error('UNIQUE constraint failed: idempotency_requests');
      this.idempotency.set(key, {
        request_hash: args[3], status: 'PROCESSING',
        response_json: null, created_at: new Date().toISOString()
      });
      return { meta: { changes: 1 } };
    }
    if (sql.includes('DELETE FROM idempotency_requests')) {
      const key = [args[0], args[1], args[2]].join('|');
      const row = this.idempotency.get(key);
      if (row?.status === 'PROCESSING') this.idempotency.delete(key);
      return { meta: { changes: row?.status === 'PROCESSING' ? 1 : 0 } };
    }
    throw new Error('Unexpected D1 run query: ' + sql);
  }
  async batch(statements) {
    const snapshot = {
      account: { ...this.account },
      ledger: [...this.ledger],
      houseLedger: [...this.houseLedger],
      audit: [...this.audit],
      idempotency: new Map(this.idempotency),
      assertions: new Set(this.assertions)
    };
    try {
      const results = [];
      let changed = 0;
      let lastChanges = 0;
      for (const statement of statements) {
        const { sql, args } = statement;
        if (sql.includes('INSERT INTO coin_txn_assertions(id,changed) VALUES(?,changes())')) {
          if (lastChanges !== 1) throw new Error('CHECK constraint failed: changed=1');
          this.assertions.add(args[0]);
          changed = 1;
        } else if (sql.includes('DELETE FROM coin_txn_assertions WHERE id IN')) {
          changed = args.filter(id => this.assertions.delete(id)).length;
        } else if (sql.includes('UPDATE coin_accounts SET available_minor=available_minor+?')) {
          const valid = this.target?.id === args[2] &&
            this.target.role === 'user' && this.target.status === 'ACTIVE' &&
            this.account.available_minor === args[5] &&
            this.account.reserved_minor === args[6] &&
            this.account.available_minor + args[0] + this.account.reserved_minor <= args[4] &&
            this.idempotency.get([args[8], args[9], args[10]].join('|'))?.status === 'PROCESSING';
          if (valid) {
            this.account.available_minor += args[0];
            changed = 1;
          } else changed = 0;
        } else if (sql.includes("INSERT INTO coin_ledger(id,user_id,event_type")) {
          if (changed === 1) {
            this.ledger.push({
              id: args[0], user_id: args[1], event_type: 'ADMIN_CREDIT',
              available_delta_minor: args[2], available_after_minor: this.account.available_minor,
              reserved_after_minor: this.account.reserved_minor,
              reference_id: args[3], actor_user_id: args[4], reason: args[5], idempotency_key: args[6]
            });
            changed = 1;
          } else changed = 0;
        } else if (sql.includes("INSERT INTO coin_house_ledger")) {
          if (this.ledger.some(item => item.id === args[8])) {
            this.houseLedger.push({
              id: args[0], event_type: 'ADMIN_CREDIT_ISSUANCE',
              member_user_id: args[1], member_ledger_id: args[2],
              reference_id: args[3], house_delta_minor: args[4],
              actor_user_id: args[5], reason: args[6], idempotency_key: args[7]
            });
            changed = 1;
          } else changed = 0;
        } else if (sql.includes("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT")) {
          if (this.failAudit) throw new Error('Simulated audit persistence failure');
          if (this.ledger.some(item => item.id === args[4]) && this.houseLedger.some(item => item.id === args[5])) {
            this.audit.push({ id: args[0], actor_user_id: args[1], action: 'KOIN_ADMIN_CREDIT', entity_id: args[2] });
            changed = 1;
          } else changed = 0;
        } else if (sql.includes("UPDATE idempotency_requests SET status='COMPLETED'")) {
          const key = [args[2], args[3], args[4]].join('|');
          const row = this.idempotency.get(key);
          const ledgerExists = this.ledger.some(item => item.id === args[5]);
          const houseLedgerExists = this.houseLedger.some(item => item.id === args[6]);
          const auditExists = this.audit.some(item => item.entity_id === args[7]);
          if (row && ledgerExists && houseLedgerExists && auditExists) {
            row.status = 'COMPLETED';
            row.response_json = args[0];
            this.idempotency.set(key, row);
            changed = 1;
          } else changed = 0;
        } else {
          throw new Error('Unexpected batch statement: ' + sql);
        }
        lastChanges = changed;
        results.push({ meta: { changes: changed } });
      }
      return results;
    } catch (error) {
      this.account = snapshot.account;
      this.ledger = snapshot.ledger;
      this.houseLedger = snapshot.houseLedger;
      this.audit = snapshot.audit;
      this.idempotency = snapshot.idempotency;
      this.assertions = snapshot.assertions;
      throw error;
    }
  }
}

function creditRequest({ amountKoin = '10.123', targetUserId = 'member-1', reason = 'Operational Koin grant', key = 'credit-op-0001' } = {}) {
  return new Request('https://biner.test/api/admin/koin/credit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ amountKoin, targetUserId, reason })
  });
}

function koinAdminWriteEnv(env) {
  return { ...env, KOIN_ADMIN_WRITE_READY: 'enabled' };
}


test('Admin Koin credit, policy and pause mutations fail closed before Gate 0 readiness', async () => {
  const noDb = { prepare() { throw new Error('D1 must not be reached before KOIN_ADMIN_WRITE_READY'); } };
  const admin = { id: 'admin-1', role: 'admin', status: 'ACTIVE' };
  const requests = [
    creditRequest(),
    new Request('https://biner.test/api/admin/koin/winrate', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scope: 'GLOBAL', targetWinrate: 50, distributionMode: 'PROBABILITY', reason: 'QA readiness gate' }) }),
    new Request('https://biner.test/api/admin/koin/winrate/pause', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paused: true, reason: 'QA readiness gate' }) })
  ];
  for (const request of requests) {
    const response = await handleKoinApi(request, { DB: noDb }, admin);
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'KOIN_ADMIN_WRITE_NOT_READY');
  }
});

test('Admin manual credit atomically updates Koin balance, immutable ledger and audit reference', async () => {
  const db = new CreditDb();
  const response = await handleKoinApi(creditRequest(), koinAdminWriteEnv({ DB: db }), { id: 'admin-1', role: 'admin', status: 'ACTIVE' });
  assert.equal(response.status, 201);
  const payload = await response.json();
  assert.equal(payload.credit.amountKoin, '10.13');
  assert.equal(payload.credit.houseLedgerId, db.houseLedger[0].id);
  assert.equal(payload.credit.houseDeltaKoin, '-10.13');
  assert.equal(payload.credit.availableAfter, '110.13');
  assert.equal(payload.credit.reservedAfter, '5.00');
  assert.equal(payload.credit.totalAfter, '115.13');
  assert.equal(db.account.available_minor, 11013);
  assert.equal(db.account.reserved_minor, 500);
  assert.equal(db.ledger.length, 1);
  assert.equal(db.ledger[0].actor_user_id, 'admin-1');
  assert.equal(db.ledger[0].reason, 'Operational Koin grant');
  assert.equal(db.houseLedger.length, 1);
  assert.equal(db.houseLedger[0].event_type, 'ADMIN_CREDIT_ISSUANCE');
  assert.equal(db.houseLedger[0].member_ledger_id, db.ledger[0].id);
  assert.equal(db.houseLedger[0].house_delta_minor, -1013);
  assert.equal(db.houseLedger[0].actor_user_id, 'admin-1');
  assert.equal(db.audit.length, 1);
  assert.equal(db.audit[0].action, 'KOIN_ADMIN_CREDIT');
});

test('Admin manual credit replays an identical idempotency key without a second ledger event', async () => {
  const db = new CreditDb();
  const actor = { id: 'admin-1', role: 'admin', status: 'ACTIVE' };
  const first = await handleKoinApi(creditRequest(), koinAdminWriteEnv({ DB: db }), actor);
  const firstBody = await first.json();
  const second = await handleKoinApi(creditRequest(), koinAdminWriteEnv({ DB: db }), actor);
  const secondBody = await second.json();
  assert.equal(second.status, 201);
  assert.deepEqual(secondBody, firstBody);
  assert.equal(db.ledger.length, 1);
  assert.equal(db.houseLedger.length, 1);
  assert.equal(db.account.available_minor, 11013);
});

test('Admin manual credit rejects idempotency-key reuse with a different payload', async () => {
  const db = new CreditDb();
  const actor = { id: 'admin-1', role: 'admin', status: 'ACTIVE' };
  await handleKoinApi(creditRequest(), koinAdminWriteEnv({ DB: db }), actor);
  const response = await handleKoinApi(creditRequest({ amountKoin: '10.14' }), koinAdminWriteEnv({ DB: db }), actor);
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'IDEMPOTENCY_KEY_REUSED');
  assert.equal(db.ledger.length, 1);
  assert.equal(db.houseLedger.length, 1);
});

test('Admin manual credit rolls back Member and house postings, balance and audit when a later write fails', async () => {
  const db = new CreditDb();
  db.failAudit = true;
  const response = await handleKoinApi(
    creditRequest({ key: 'credit-rollback-0001' }),
    koinAdminWriteEnv({ DB: db }),
    { id: 'admin-1', role: 'admin', status: 'ACTIVE' }
  );
  assert.equal(response.status, 500);
  assert.equal(db.account.available_minor, 10000);
  assert.equal(db.account.reserved_minor, 500);
  assert.equal(db.ledger.length, 0);
  assert.equal(db.houseLedger.length, 0);
  assert.equal(db.audit.length, 0);
  assert.equal(db.assertions.size, 0);
  assert.equal(db.idempotency.size, 0);
});

test('Admin manual credit rejects an Admin or Owner as the target account', async () => {
  const db = new CreditDb({ targetRole: 'admin' });
  const response = await handleKoinApi(creditRequest(), koinAdminWriteEnv({ DB: db }), { id: 'admin-1', role: 'admin', status: 'ACTIVE' });
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, 'MEMBER_NOT_FOUND');
  assert.equal(db.ledger.length, 0);
});

test('Member and Admin Koin APIs enforce their own portal roles', async () => {
  const noDb = { prepare() { throw new Error('DB must not be reached after role rejection'); } };
  const memberPath = new Request('https://biner.test/api/koin/summary');
  const adminPath = new Request('https://biner.test/api/admin/koin/winrate');
  const memberDenied = await handleKoinApi(memberPath, { DB: noDb }, { id: 'admin-1', role: 'admin', status: 'ACTIVE' });
  const adminDenied = await handleKoinApi(adminPath, { DB: noDb }, { id: 'member-1', role: 'user', status: 'ACTIVE' });
  assert.equal(memberDenied.status, 403);
  assert.equal(adminDenied.status, 403);
});

test('Member round API discloses accepted policy snapshot but hides outcome until settlement', async () => {
  const rows = [
    {
      id: 'round-active-0001', user_id: 'member-a', symbol: 'BTC/USDT', direction: 'NAIK',
      stake_minor: 10000, duration_seconds: 15, accepted_at: '2026-12-12T00:00:00.000Z',
      settle_at: '2026-12-12T00:00:15.000Z', technical_status: 'ACTIVE', outcome: null,
      accepted_outcome: 'MENANG', policy_scope: 'GLOBAL', effective_winrate_bps: 6400,
      policy_version: 4, global_policy_version: 4, user_policy_version: null,
      distribution_mode: 'PROBABILITY', batch_id: null, profit_minor: 0, total_return_minor: 0
    },
    {
      id: 'round-pending-0001', user_id: 'member-a', symbol: 'ETH/USDT', direction: 'TURUN',
      stake_minor: 10000, duration_seconds: 30, accepted_at: '2026-12-12T00:01:00.000Z',
      settle_at: '2026-12-12T00:01:30.000Z', technical_status: 'PENDING_SETTLEMENT', outcome: null,
      accepted_outcome: 'KALAH', policy_scope: 'PER_USER', effective_winrate_bps: 7200,
      policy_version: 2, global_policy_version: 4, user_policy_version: 2,
      distribution_mode: 'BATCH_QUOTA', batch_id: 'batch-member-a-01',
      profit_minor: 0, total_return_minor: 0
    },
    {
      id: 'round-settled-0001', user_id: 'member-a', symbol: 'BTC/USDT', direction: 'NAIK',
      stake_minor: 10000, duration_seconds: 60, accepted_at: '2026-12-12T00:02:00.000Z',
      settle_at: '2026-12-12T00:03:00.000Z', technical_status: 'SETTLED', outcome: 'MENANG',
      accepted_outcome: 'MENANG', policy_scope: 'PER_USER', effective_winrate_bps: 7000,
      policy_version: 2, global_policy_version: 4, user_policy_version: 2,
      distribution_mode: 'PROBABILITY', batch_id: null, win_factor_hundredths: 90,
      profit_minor: 9000, total_return_minor: 19000, settled_at: '2026-12-12T00:03:00.100Z'
    },
    {
      id: 'round-void-0001', user_id: 'member-a', symbol: 'BTC/USDT', direction: 'TURUN',
      stake_minor: 10000, duration_seconds: 300, accepted_at: '2026-12-12T00:04:00.000Z',
      settle_at: '2026-12-12T00:09:00.000Z', technical_status: 'VOID_REFUNDED', outcome: null,
      accepted_outcome: 'MENANG', policy_scope: 'GLOBAL', effective_winrate_bps: 6400,
      policy_version: 4, global_policy_version: 4, user_policy_version: null,
      distribution_mode: 'PROBABILITY', batch_id: null,
      profit_minor: 0, total_return_minor: 0,
      resolver_reason: 'TECHNICAL_RECONCILIATION_REFUND',
      settled_at: '2026-12-12T00:09:00.100Z'
    }
  ];
  const db = {
    prepare(sql) {
      assert.match(sql, /SELECT \* FROM coin_rounds WHERE user_id=\?/);
      return {
        bind(userId, limit) {
          assert.equal(userId, 'member-a');
          assert.equal(limit, 30);
          return this;
        },
        async all() { return { results: rows }; }
      };
    }
  };
  const response = await handleKoinApi(
    new Request('https://biner.test/api/koin/rounds?limit=30'),
    { DB: db },
    { id: 'member-a', role: 'user', status: 'ACTIVE' }
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  const active = body.rounds.find(round => round.id === 'round-active-0001');
  const pending = body.rounds.find(round => round.id === 'round-pending-0001');
  const settled = body.rounds.find(round => round.id === 'round-settled-0001');
  const voided = body.rounds.find(round => round.id === 'round-void-0001');

  assert.equal(active.policyScope, 'GLOBAL');
  assert.equal(active.effectiveWinrate, '64');
  assert.equal(active.distributionMode, 'PROBABILITY');
  assert.equal(active.globalPolicyVersion, 4);
  assert.equal(active.outcome, undefined);
  assert.equal(pending.policyScope, 'PER_USER');
  assert.equal(pending.effectiveWinrate, '72');
  assert.equal(pending.userPolicyVersion, 2);
  assert.equal(pending.distributionMode, 'BATCH_QUOTA');
  assert.equal(pending.outcome, undefined);
  assert.equal(settled.policyScope, 'PER_USER');
  assert.equal(settled.effectiveWinrate, '70');
  assert.equal(settled.outcome, 'MENANG');
  assert.equal(settled.winFactor, '0.90');
  assert.equal(settled.totalReturnKoin, '190.00');
  assert.equal(voided.technicalStatus, 'VOID_REFUNDED');
  assert.equal(voided.outcome, undefined);
  assert.equal(voided.refundedKoin, '100.00');
  assert.equal(voided.resolverReason, 'TECHNICAL_RECONCILIATION_REFUND');
});
test('Member summary uses only the authenticated account and integer minor units', async () => {
  const db = {
    prepare(sql) {
      return {
        bind(id) {
          assert.equal(id, 'member-a');
          return this;
        },
        async first() {
          assert.match(sql, /FROM coin_accounts WHERE user_id=\?/);
          return { available_minor: 12622500, reserved_minor: 75000, updated_at: '2026-12-11T12:00:00.000Z' };
        }
      };
    }
  };
  const response = await handleKoinApi(
    new Request('https://biner.test/api/koin/summary'),
    { DB: db },
    { id: 'member-a', role: 'user', status: 'ACTIVE' }
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.coin, {
    available: '126225.00', reserved: '750.00', total: '126975.00',
    updatedAt: '2026-12-11T12:00:00.000Z'
  });
});

test('D1 schema and runtime share the acceptance snapshot contract', async () => {
  const [migration, source] = await Promise.all([
    readFile(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8'),
    readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8')
  ]);
  assert.match(migration, /accepted_outcome TEXT NOT NULL CHECK \(accepted_outcome IN \('MENANG','KALAH'\)\)/);
  assert.match(migration, /decision_mode TEXT NOT NULL CHECK \(decision_mode = 'ADMIN_WINRATE'\)/);
  assert.match(migration, /BEFORE UPDATE OF user_id, symbol, direction, stake_minor, duration_seconds,[\s\S]*accepted_outcome/);
  assert.match(source, /INSERT INTO coin_rounds\([\s\S]*accepted_outcome[\s\S]*decision_mode,policy_context_at_open/);
  assert.match(source, /'ACTIVE',NULL,[\s\S]*'ADMIN_WINRATE',\?/);
  assert.match(source, /UPDATE coin_rounds SET technical_status='PENDING_SETTLEMENT'/);
  assert.match(source, /INSERT INTO coin_house_ledger/);
  assert.match(source, /UPDATE coin_rounds SET technical_status='SETTLED',outcome=accepted_outcome/);
});


test('Technical round refund restores the full reservation and writes no house movement', async () => {
  const statements = [];
  const round = {
    id: 'refund-round-01',
    user_id: 'member-refund',
    stake_minor: 10000,
    reserve_ledger_id: 'reserve-ledger-01',
    technical_status: 'ACTIVE',
    accepted_outcome: 'MENANG'
  };
  const account = { available_minor: 25000, reserved_minor: 10000 };
  const DB = {
    prepare(sql) {
      const statement = {
        sql,
        values: [],
        bind(...values) { this.values = values; return this; },
        async first() {
          if (this.sql.includes('SELECT * FROM coin_rounds')) return round;
          if (this.sql.includes('SELECT available_minor,reserved_minor')) return account;
          if (this.sql.includes('SELECT id,available_delta_minor,reserved_delta_minor')) {
            return { id: 'reserve-ledger-01', available_delta_minor: -10000, reserved_delta_minor: 10000 };
          }
          return { technical_status: 'VOID_REFUNDED' };
        }
      };
      return statement;
    },
    async batch(items) {
      statements.push(...items);
      return items.map(() => ({ meta: { changes: 1 } }));
    }
  };

  const result = await refundKoinRound(
    { DB }, 'refund-round-01', 'ACCEPTED_OUTCOME_SNAPSHOT_INVALID', '2026-12-13T00:00:00.000Z'
  );
  assert.equal(result.refunded, true);
  assert.equal(result.status, 'VOID_REFUNDED');
  assert.equal(result.refundedKoin, '100.00');

  const sql = statements.map(item => item.sql || '');
  assert.match(sql[0], /CASE WHEN technical_status='ACTIVE' THEN 'PENDING_SETTLEMENT'/);
  assert.match(sql[2], /available_minor=available_minor\+\?,reserved_minor=reserved_minor-\?/);
  assert.match(sql[4], /ROUND_TECHNICAL_REFUND/);
  assert.match(sql[6], /technical_status='VOID_REFUNDED'/);
  assert.match(sql[6], /outcome=NULL/);
  assert.match(sql[8], /KOIN_ROUND_TECHNICAL_REFUND/);
  assert.doesNotMatch(sql.join('\n'), /coin_house_ledger/);
  assert.deepEqual(statements[4].values.slice(2, 4), [10000, -10000]);
  assert.equal(statements[4].values[6], 'round-refund:refund-round-01');
});

test('Technical refund is blocked and moved to reconciliation when the reservation is missing', async () => {
  const statements = [];
  const round = {
    id: 'refund-round-02',
    user_id: 'member-refund',
    stake_minor: 10000,
    technical_status: 'PENDING_SETTLEMENT'
  };
  const DB = {
    prepare(sql) {
      return {
        sql,
        values: [],
        bind(...values) { this.values = values; return this; },
        async first() {
          if (this.sql.includes('SELECT * FROM coin_rounds')) return round;
          if (this.sql.includes('SELECT available_minor,reserved_minor')) {
            return { available_minor: 25000, reserved_minor: 9999 };
          }
          return { technical_status: 'RECONCILIATION_REQUIRED' };
        }
      };
    },
    async batch(items) {
      statements.push(...items);
      return items.map(() => ({ meta: { changes: 1 } }));
    }
  };
  const result = await refundKoinRound(
    { DB }, 'refund-round-02', 'RESERVATION_MISMATCH', '2026-12-13T00:00:01.000Z'
  );
  assert.equal(result.refunded, false);
  assert.equal(result.status, 'RECONCILIATION_REQUIRED');
  assert.equal(statements.some(item => (item.sql || '').includes('ROUND_TECHNICAL_REFUND')), false);
  assert.ok(statements.some(item => (item.sql || '').includes("technical_status='RECONCILIATION_REQUIRED'")));
});

test('Settlement invariant failures are quarantined for reconciliation without automatic refund', () => {
  const source = readFileSync(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
  const start = source.indexOf('async function settleRound(env, roundId');
  const end = source.indexOf('export async function runKoinRoundSettlement', start);
  assert.ok(start >= 0 && end > start);
  const settlement = source.slice(start, end);
  assert.doesNotMatch(settlement, /refundKoinRound/);
  assert.match(settlement, /markRoundReconciliation/);
});

test('Admin Koin write readiness requires the exact enabled sentinel', async () => {
  const noDb = { prepare() { throw new Error('D1 must not be reached for a non-enabled readiness value'); } };
  const admin = { id: 'admin-1', role: 'admin', status: 'ACTIVE' };
  const invalidValues = ['true', '1', 'Enabled', 'enabled '];
  for (const readiness of invalidValues) {
    const env = { DB: noDb, KOIN_ADMIN_WRITE_READY: readiness };
    const requests = [
      creditRequest({ key: 'strict-credit-' + readiness.trim().toLowerCase() }),
      new Request('https://biner.test/api/admin/koin/winrate', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'GLOBAL', targetWinrate: 50, distributionMode: 'PROBABILITY', reason: 'Strict readiness gate' })
      }),
      new Request('https://biner.test/api/admin/koin/winrate/pause', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paused: true, reason: 'Strict readiness gate' })
      })
    ];
    for (const request of requests) {
      const response = await handleKoinApi(request, env, admin);
      assert.equal(response.status, 503, 'readiness value must remain closed: ' + readiness);
      assert.equal((await response.json()).error.code, 'KOIN_ADMIN_WRITE_NOT_READY');
    }
  }
});
