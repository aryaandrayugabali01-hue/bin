import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { formatKoin, parseKoinCents, secureRandomInt, toBasisPoints, validateRoundInput, MIN_ROUND_STAKE_CENTS, MAX_ROUND_STAKE_CENTS, MIN_PAYOUT_MULTIPLIER_PERCENT, MAX_PAYOUT_MULTIPLIER_PERCENT, randomPayoutMultiplierPercent, randomOutcomeForWinrate, settleDueRounds } from '../src/koin-engine.js';

const migration = await readFile(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');
const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const legacyRetirement = await readFile(new URL('../migrations/0024_remove_legacy_trading_contracts.sql', import.meta.url), 'utf8');
const stakeLimitsMigration = await readFile(new URL('../migrations/0026_koin_round_stake_limits.sql', import.meta.url), 'utf8');
const payoutRangeMigration = await readFile(new URL('../migrations/0027_koin_payout_factor_range.sql', import.meta.url), 'utf8');
const payoutContractMigration = await readFile(new URL('../migrations/0028_koin_winrate_and_total_multiplier_contract.sql', import.meta.url), 'utf8');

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
  assert.equal(validateRoundInput({ ...base, direction: 'UP', stake: '100' }).direction, 'NAIK');
  assert.equal(validateRoundInput({ ...base, direction: 'DOWN', stake: '100' }).direction, 'TURUN');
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

test('Round outcome depends only on the effective Winrate, never on UP/DOWN direction', () => {
  assert.equal(randomOutcomeForWinrate(0), 'KALAH');
  assert.equal(randomOutcomeForWinrate(10000), 'MENANG');
  assert.throws(() => randomOutcomeForWinrate(-1));
  assert.throws(() => randomOutcomeForWinrate(10001));
  assert.equal(randomOutcomeForWinrate.length, 1);
  assert.doesNotMatch(engine, /BATCH_QUOTA/);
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

test('Due-round settlement persists the total 1.85x–1.95x multiplier and returns stake plus profit', async () => {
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
  assert.ok(Number.isInteger(win[1]) && win[1] >= 185 && win[1] <= 195);
  assert.equal(win[2], Math.ceil(10000 * (win[1] - 100) / 100));
  assert.equal(win[3], 10000 + win[2]);
  assert.equal(win[5], 'round-MENANG');

  const loss = await runFor('KALAH');
  assert.deepEqual(loss.slice(0, 4), ['KALAH', null, 0, 0]);
  assert.equal(loss[5], 'round-KALAH');
});

test('Winning total multiplier is uniformly selected from inclusive 1.85x–1.95x range', () => {
  assert.equal(MIN_PAYOUT_MULTIPLIER_PERCENT, 185);
  assert.equal(MAX_PAYOUT_MULTIPLIER_PERCENT, 195);
  for (let i = 0; i < 5000; i++) {
    const multiplier = randomPayoutMultiplierPercent();
    assert.ok(Number.isInteger(multiplier));
    assert.ok(multiplier >= 185 && multiplier <= 195);
  }
  assert.match(payoutRangeMigration, /payout_factor_bp INTEGER[\s\S]*?BETWEEN 85 AND 95/);
  assert.match(payoutContractMigration, /payout_multiplier_pct INTEGER[\s\S]*?BETWEEN 185 AND 195/);
  assert.match(payoutContractMigration, /CASE WHEN payout_factor_bp IS NULL THEN NULL ELSE payout_factor_bp \+ 100 END/);
  assert.match(payoutContractMigration, /payout_multiplier_pct - 100/);
  assert.match(payoutContractMigration, /KOIN_POLICY_WINRATE_ONLY/);
  assert.match(payoutContractMigration, /KOIN_ROUND_OUTCOME_MODE_FIXED/);
  assert.match(payoutContractMigration, /INSERT INTO koin_rounds_rebuilt[\s\S]*?FROM koin_rounds/);
  assert.match(payoutContractMigration, /DROP TABLE koin_rounds/);
  for (const object of ['idx_koin_rounds_batch_position','idx_koin_rounds_due','idx_koin_rounds_user_outcome_created','idx_koin_rounds_user_status_created',
    'koin_round_validate_stake_bounds','koin_round_validate_reservation','koin_round_reserve_stake','koin_round_validate_settlement','koin_round_apply_settlement']) {
    assert.match(payoutContractMigration, new RegExp(object));
  }
});

test('Two concurrent recovery workers can settle each due round only once', async () => {
  let committed = false;
  const updateAttempts = [];
  const DB = {
    prepare(sql) {
      const statement = {
        values: [],
        bind(...values) { this.values = values; return this; },
        async all() {
          return { results: [{ id: 'one-round', user_id: 'user-1', stake_cents: 10000, planned_outcome: 'MENANG' }] };
        },
        async run() {
          updateAttempts.push(this.values);
          if (committed) return { meta: { changes: 0 } };
          committed = true;
          return { meta: { changes: 1 } };
        }
      };
      if (sql.startsWith('SELECT id,user_id,stake_cents,planned_outcome')) return statement;
      if (sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) return statement;
      throw new Error('Unexpected settlement SQL: ' + sql);
    }
  };
  const results = await Promise.all([settleDueRounds({DB}),settleDueRounds({DB})]);
  assert.deepEqual(results.reduce((sum,value)=>sum+value,0),1);
  assert.equal(committed,true);
  assert.equal(updateAttempts.length,2);
});


test('Round idempotency and per-member ownership are enforced at the query and schema boundary', () => {
  assert.match(engine,/SELECT \* FROM koin_rounds WHERE user_id=\? AND idempotency_key=\? LIMIT 1/);
  assert.match(engine,/IDEMPOTENCY_KEY_REUSED/);
  assert.match(engine,/SELECT \* FROM koin_rounds WHERE id=\? AND user_id=\? LIMIT 1/);
  assert.match(engine,/FROM koin_rounds WHERE user_id=\?/);
  assert.match(migration,/UNIQUE\(user_id, idempotency_key\)/);
  assert.match(migration,/koin_admin_operations[\s\S]*?UNIQUE\(actor_user_id, idempotency_key\)/);
  assert.match(migration,/koin_admin_operation_apply/);
  assert.match(engine,/WHERE u\.role='user' ORDER BY u\.created_at DESC/);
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
  assert.match(engine,/api\\/admin\\/koin\\/accounts/);
  assert.match(engine,/ADMIN_WINRATE_ONLY/);
  assert.doesNotMatch(engine,/BATCH_QUOTA|payout_factor_bp|payoutFactor:/);
});

test('Obsolete legacy trading position contracts are removed and Koin rounds remain separate', () => {
  assert.match(legacyRetirement,/DROP TABLE IF EXISTS positions/);
  assert.match(legacyRetirement,/DROP TABLE IF EXISTS trade_open_rate_limits/);
  assert.match(migration,/CREATE TABLE IF NOT EXISTS koin_rounds/);
  assert.doesNotMatch(legacyRetirement,/DROP TABLE IF EXISTS koin_rounds/);
});
