import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const seedMigration = await readFile(new URL('../migrations/0031_seed_global_winrate_50.sql', import.meta.url), 'utf8');
const stakeMigration = await readFile(new URL('../migrations/0032_koin_max_stake_50000.sql', import.meta.url), 'utf8');
const restoreMigration = await readFile(new URL('../migrations/0034_restore_zip_batch_and_payout_contract.sql', import.meta.url), 'utf8');
const memberUi = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const koinEngine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

test('ZIP does not prescribe a numeric initial Global Winrate seed', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('CREATE TABLE koin_policy_versions(id TEXT PRIMARY KEY,scope TEXT,target_winrate_bp INTEGER);');
    db.exec(seedMigration);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_versions').get().n),0);
    assert.doesNotMatch(seedMigration,/INSERT\s+INTO\s+koin_policy_versions/i);
  } finally { db.close(); }
});

test('ZIP does not prescribe fixed stake minimum or maximum', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('CREATE TABLE koin_rounds(id TEXT PRIMARY KEY,stake_cents INTEGER NOT NULL);');
    db.exec('CREATE TRIGGER koin_round_validate_stake_bounds BEFORE INSERT ON koin_rounds BEGIN SELECT CASE WHEN NEW.stake_cents<10000 OR NEW.stake_cents>10000000 THEN RAISE(ABORT,\'OLD_CAP\') END; END;');
    db.exec('INSERT INTO koin_rounds VALUES(\'historical\',8000000);');
    db.exec(stakeMigration);
    assert.equal(db.prepare("SELECT stake_cents FROM koin_rounds WHERE id='historical'").get().stake_cents,8000000);
    assert.ok(db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'").get(),'0032 is historical/no-op; 0034 removes the legacy bound');
    assert.match(restoreMigration,/DROP TRIGGER IF EXISTS koin_round_validate_stake_bounds/);
    db.exec(restoreMigration);
    assert.equal(db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'").get(),undefined);
    assert.doesNotThrow(()=>db.prepare('INSERT INTO koin_rounds VALUES(?,?)').run('small-positive',1));
    assert.doesNotThrow(()=>db.prepare('INSERT INTO koin_rounds VALUES(?,?)').run('large-positive',9000000000));
  } finally { db.close(); }
});

test('Member, engine and public config do not invent fixed stake bounds', () => {
  assert.doesNotMatch(memberUi,/min="100"|max="50000"|amount<100|amount>50000|100\.00–50,000\.00 Koin/);
  assert.match(memberUi,/amount<=0/);
  assert.match(koinEngine,/MIN_ROUND_STAKE_CENTS = null/);
  assert.match(koinEngine,/MAX_ROUND_STAKE_CENTS = null/);
  assert.doesNotMatch(worker,/minimumPerRound:\s*100|maximumPerRound:\s*50000/);
  assert.match(worker,/stakeLimit: 'POSITIVE_AND_AVAILABLE_BALANCE'/);
});

test('Active payout contract is profit factor 0.89–0.95 and total 1.89x–1.95x', () => {
  assert.match(koinEngine,/MIN_WIN_PROFIT_PERCENT = 89/);
  assert.match(koinEngine,/MAX_WIN_PROFIT_PERCENT = 95/);
  assert.match(koinEngine,/MIN_TOTAL_MULTIPLIER_BP = 18900/);
  assert.match(koinEngine,/MAX_TOTAL_MULTIPLIER_BP = 19500/);
  assert.match(restoreMigration,/min_profit_percent.*89/);
  assert.match(restoreMigration,/max_profit_percent.*95/);
  assert.match(restoreMigration,/min_total_multiplier_bp.*18900/);
  assert.match(restoreMigration,/max_total_multiplier_bp.*19500/);
});
