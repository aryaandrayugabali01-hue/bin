import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  parseKoinMinor,
  formatKoinMinor,
  calculateKoinWinMinor,
  buildKoinQuotaSlots,
  getKoinPublicConfig
} from '../src/koin-engine.js';

test('Koin amount parsing applies ROUND_UP to positive values at two decimals', () => {
  assert.equal(parseKoinMinor('0.001'), 1);
  assert.equal(parseKoinMinor('1.231'), 124);
  assert.equal(parseKoinMinor('1.230'), 123);
  assert.equal(parseKoinMinor('9.999'), 1000);
  assert.equal(parseKoinMinor('126225.00'), 12622500);
  assert.equal(parseKoinMinor('1.0000'), 100);
  assert.equal(parseKoinMinor('-1.00'), null);
  assert.equal(parseKoinMinor('NaN'), null);
  assert.equal(parseKoinMinor(''), null);
});

test('Koin formatting and MENANG calculation use integer minor units', () => {
  assert.equal(formatKoinMinor(12622500), '126,225.00');
  assert.equal(formatKoinMinor(1), '0.01');
  assert.equal(calculateKoinWinMinor(1000, 9000), 900);
  assert.equal(calculateKoinWinMinor(1000, 9500), 950);
  assert.equal(calculateKoinWinMinor(1001, 8900), 891);
});

test('payout multiplier range is the final 0.89 to 0.95 interval in 0.01 steps', async () => {
  const source = await readFile(new URL('../src/koin-engine-core.js', import.meta.url), 'utf8');
  const rounds = await readFile(new URL('../src/koin-engine-rounds.js', import.meta.url), 'utf8');
  const migration = await readFile(new URL('../migrations/0023_koin_game_engine.sql', import.meta.url), 'utf8');
  assert.match(source, /FACTOR_MIN_BP\s*=\s*8900/);
  assert.match(source, /FACTOR_MAX_BP\s*=\s*9500/);
  assert.match(rounds, /secureRandomInt\(FACTOR_MIN_BP \/ 100,\s*FACTOR_MAX_BP \/ 100\)\s*\*\s*100/);
  assert.match(migration, /planned_factor_bp INTEGER CHECK \(planned_factor_bp BETWEEN 8900 AND 9500 AND planned_factor_bp % 100 = 0\)/);
});

test('BATCH_QUOTA allocation uses isolated planned outcomes and correct integer target quota', () => {
  for (const [size, rate, expected] of [[100,6500,65],[10,0,0],[10,10000,10],[7,5000,4]]) {
    const batch = buildKoinQuotaSlots(size, rate);
    assert.equal(batch.slots.length, size);
    assert.equal(batch.wins, expected);
    assert.equal(batch.slots.filter(value => value === 'MENANG').length, expected);
    assert.equal(batch.slots.filter(value => value === 'KALAH').length, size-expected);
    assert.equal(batch.roundingRemainder, size * rate - expected * 10000);
  }
});

test('public Koin config keeps cash execution disabled and Top Up outside the engine', () => {
  const configured = getKoinPublicConfig({
    is_active: 1,
    is_paused: 0,
    distribution_mode: 'PROBABILITY',
    batch_size: 100
  });
  assert.equal(configured.engine, 'READY');
  assert.equal(configured.rounds.enabled, true);
  assert.deepEqual(configured.payoutFactor, { minimum: '0.89', maximum: '0.95', step: '0.01' });
  assert.deepEqual(configured.rounds.durationsSeconds, [60]);
  assert.equal(Object.hasOwn(configured,'minimumPerRound'), false);
  assert.equal(Object.hasOwn(configured,'maximumPerRound'), false);
  const paused = getKoinPublicConfig({is_active:1,is_paused:1});
  assert.equal(paused.rounds.enabled, false);
  const absent = getKoinPublicConfig(null);
  assert.equal(absent.initialProvisioning, 0);
  assert.equal(absent.rounds.enabled, false);
});

test('Koin migration is additive and immutable ledgers/policies/batches are enforced', async () => {
  const migration = await readFile(new URL('../migrations/0023_koin_game_engine.sql', import.meta.url), 'utf8');
  for (const name of ['koin_accounts','koin_policies','koin_policy_batches','koin_rounds','koin_ledger','koin_recovery_events']) {
    assert.match(migration, new RegExp('CREATE TABLE IF NOT EXISTS ' + name));
  }
  assert.match(migration, /koin_ledger_no_update/);
  assert.match(migration, /koin_ledger_no_delete/);
  assert.match(migration, /koin_policies_no_update/);
  assert.match(migration, /koin_policies_no_delete/);
  assert.match(migration, /koin_batches_no_update/);
  assert.match(migration, /koin_batches_no_delete/);
  assert.match(migration, /INSERT OR IGNORE INTO koin_accounts\(user_id, available_minor, reserved_minor\)\s*SELECT id, 0, 0/);
  assert.doesNotMatch(migration, /INSERT INTO koin_accounts\(user_id, available_minor, reserved_minor\)\s*SELECT id, 125000/);
});
