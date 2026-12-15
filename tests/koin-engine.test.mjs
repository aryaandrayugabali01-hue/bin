import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { computeBatchQuota, formatKoin, parseKoinCents, secureRandomInt, toBasisPoints, validateRoundInput, MIN_ROUND_STAKE_CENTS, MAX_ROUND_STAKE_CENTS, MIN_WIN_PROFIT_PERCENT, MAX_WIN_PROFIT_PERCENT, randomWinProfitPercent, settleDueRounds } from '../src/koin-engine.js';

const migration = await readFile(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');
const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const legacyRetirement = await readFile(new URL('../migrations/0024_remove_legacy_trading_contracts.sql', import.meta.url), 'utf8');
const stakeLimitsMigration = await readFile(new URL('../migrations/0026_koin_round_stake_limits.sql', import.meta.url), 'utf8');
const payoutRangeMigration = await readFile(new URL('../migrations/0027_koin_payout_factor_range.sql', import.meta.url), 'utf8');

test('Koin decimal parsing uses cents and ROUND_UP on positive values', () => {
  const cases = [['0.001',1],['1.231',124],['1.230',123],['9.999',1000],['250.00',25000],['0.01',1]];
  for (const [input,expected] of cases) assert.equal(parseKoinCents(input),expected,input);
  for (const input of ['0','-1','-0.01','1e3','abc','1,23']) assert.throws(() => parseKoinCents(input),undefined,input);
  assert.equal(formatKoin(-1),'-0.01');
  assert.equal(formatKoin(-10),'-0.10');
  assert.equal(formatKoin(1001),'10.01');
});

test('Round stake limits are enforced after two-decimal ROUND_UP normalization', () => {
  assert.equal(MIN_ROUND_STAKE_CENTS, 10000);
  assert.equal(MAX_ROUND_STAKE_CENTS, 10000000);
  const base = { symbol: 'XAUUSD.vxc', direction: 'NAIK', durationSeconds: 15 };
  assert.equal(validateRoundInput({ ...base, stake: '100' }).stakeCents, 10000);
  assert.equal(validateRoundInput({ ...base, stake: '100000' }).stakeCents, 10000000);
  assert.equal(validateRoundInput({ ...base, stake: '99.999' }).stakeCents, 10000);
  assert.throws(() => validateRoundInput({ ...base, stake: '99.99' }), error => error.code === 'KOIN_STAKE_OUT_OF_RANGE');
  assert.throws(() => validateRoundInput({ ...base, stake: '100000.01' }), error => error.code === 'KOIN_STAKE_OUT_OF_RANGE');
  assert.match(stakeLimitsMigration, /koin_round_validate_stake_bounds/);
  assert.match(stakeLimitsMigration, /NEW\.stake_cents < 10000/);
  assert.match(stakeLimitsMigration, /NEW\.stake_cents > 10000000/);
});

test('Winrate accepts 0–100% in basis points and rejects out-of-range values', () => {
  assert.equal(toBasisPoints('0'),0);
  assert.equal(toBasisPoints('63.2'),6320);
  assert.equal(toBasisPoints('100'),10000);
  assert.throws(() => toBasisPoints('100.01'));
  assert.throws(() => toBasisPoints('-1'));
  assert.throws(() => toBasisPoints('60.123'));
});

test('BATCH_QUOTA rounds nearest quota and records its remainder and adjustment', () => {
  assert.deepEqual(computeBatchQuota(6000,10),{quotaWins:6,remainderNumerator:0,roundingAdjustment:0});
  assert.deepEqual(computeBatchQuota(6320,10),{quotaWins:6,remainderNumerator:3200,roundingAdjustment:-3200});
  assert.deepEqual(computeBatchQuota(6350,10),{quotaWins:6,remainderNumerator:3500,roundingAdjustment:-3500});
  assert.deepEqual(computeBatchQuota(9999,2),{quotaWins:2,remainderNumerator:9998,roundingAdjustment:2});
});

test('Outcome random source returns values only within the requested range', () => {
  for (const max of [1,2,7,10000]) {
    for (let i=0;i<100;i++) {
      const value=secureRandomInt(max);
      assert.ok(Number.isInteger(value));
      assert.ok(value>=0 && value<max);
    }
  }
});

test('Due-round settlement executes and persists the approved WIN factor and zero LOSS payout', async () => {
  async function runFor(outcome) {
    const updates = [];
    const DB = {
      prepare(sql) {
        const statement = {
          values: [],
          bind(...values) { this.values = values; return this; },
          async all() {
            return { results: [{ id: 'round-' + outcome, user_id: 'user-1', stake_cents: 10000, planned_outcome: outcome }] };
          },
          async run() {
            updates.push(this.values);
            return { meta: { changes: 1 } };
          }
        };
        if (sql.startsWith('SELECT id,user_id,stake_cents,planned_outcome')) return statement;
        if (sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) return statement;
        throw new Error('Unexpected settlement SQL: ' + sql);
      }
    };
    assert.equal(await settleDueRounds({ DB }), 1);
    assert.equal(updates.length, 1);
    return updates[0];
  }

  const win = await runFor('MENANG');
  assert.equal(win[0], 'MENANG');
  assert.ok(Number.isInteger(win[1]) && win[1] >= 85 && win[1] <= 95);
  assert.equal(win[2], Math.ceil(10000 * win[1] / 100));
  assert.equal(win[3], 10000 + win[2]);
  assert.equal(win[5], 'round-MENANG');

  const loss = await runFor('KALAH');
  assert.deepEqual(loss.slice(0, 4), ['KALAH', null, 0, 0]);
  assert.equal(loss[5], 'round-KALAH');
});

test('Winning profit component is randomized so total return is 1.85x–1.95x inclusive', () => {
  assert.equal(MIN_WIN_PROFIT_PERCENT, 85);
  assert.equal(MAX_WIN_PROFIT_PERCENT, 95);
  assert.equal(1 + MIN_WIN_PROFIT_PERCENT / 100, 1.85);
  assert.equal(1 + MAX_WIN_PROFIT_PERCENT / 100, 1.95);
  for (let i = 0; i < 5000; i++) {
    const factor = randomWinProfitPercent();
    assert.ok(Number.isInteger(factor));
    assert.ok(factor >= 85 && factor <= 95);
  }
  assert.match(payoutRangeMigration, /payout_factor_bp[\s\S]*?BETWEEN 85 AND 95/);
  assert.match(payoutRangeMigration, /INSERT INTO koin_rounds_rebuilt[\s\S]*?FROM koin_rounds/);
  assert.match(payoutRangeMigration, /DROP TABLE koin_rounds/);
  for (const object of ['idx_koin_rounds_batch_position','idx_koin_rounds_due','idx_koin_rounds_user_outcome_created','idx_koin_rounds_user_status_created',
    'koin_round_validate_stake_bounds','koin_round_validate_reservation','koin_round_reserve_stake','koin_round_validate_settlement','koin_round_apply_settlement']) {
    assert.match(payoutRangeMigration, new RegExp(object));
  }
});

test('Migration establishes isolated Koin accounts, immutable ledger, policy snapshots and round settlement', () => {
  for (const table of ['koin_accounts','koin_admin_operations','koin_ledger','koin_policy_versions','koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds']) {
    assert.match(migration,new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`));
  }
  for (const trigger of ['koin_round_reserve_stake','koin_round_apply_settlement','koin_ledger_no_update','koin_ledger_no_delete','koin_policy_audit_no_update','koin_policy_versions_no_update']) {
    assert.match(migration,new RegExp(`CREATE TRIGGER IF NOT EXISTS ${trigger}`));
  }
  assert.match(migration,/INSUFFICIENT_KOIN/);
  assert.match(migration,/KOIN_ROUND_SNAPSHOT_IMMUTABLE/);
  assert.match(migration,/ROUND_SETTLED_WIN/);
  assert.match(migration,/ROUND_SETTLED_LOSS/);
});

test('Koin backend exposes authenticated Member and Admin route handlers', () => {
  assert.match(engine,/export async function handleKoinRequest\(request, env, user\)/);
  assert.match(engine,/api\/admin\/koin/);
  assert.match(engine,/api\/koin\//);
  assert.match(engine,/KOIN_POLICY_PAUSED/);
  assert.match(engine,/KOIN_POLICY_NOT_CONFIGURED/);
});

test('Obsolete legacy trading position contracts are removed and Koin rounds remain separate', () => {
  assert.match(legacyRetirement,/DROP TABLE IF EXISTS positions/);
  assert.match(legacyRetirement,/DROP TABLE IF EXISTS trade_open_rate_limits/);
  assert.match(migration,/CREATE TABLE IF NOT EXISTS koin_rounds/);
  assert.doesNotMatch(legacyRetirement,/DROP TABLE IF EXISTS koin_rounds/);
});
