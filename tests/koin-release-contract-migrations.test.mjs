import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const seedMigration = await readFile(new URL('../migrations/0031_seed_global_winrate_50.sql', import.meta.url), 'utf8');
const stakeMigration = await readFile(new URL('../migrations/0032_koin_max_stake_50000.sql', import.meta.url), 'utf8');
const batchRetirementMigration = await readFile(new URL('../migrations/0033_retire_batch_policy_writes.sql', import.meta.url), 'utf8');
const koinEngine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');

test('Gate 0 diagnostic: migration 0031 inserts an unapproved 50% Global default', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(\`
      CREATE TABLE users(id TEXT PRIMARY KEY,role TEXT,status TEXT,created_at TEXT);
      CREATE TABLE koin_policy_versions(
        id TEXT PRIMARY KEY,scope TEXT,target_user_id TEXT,version INTEGER,target_winrate_bp INTEGER,
        distribution_mode TEXT,batch_size INTEGER,is_enabled INTEGER,effective_at TEXT,expires_at TEXT,
        reason TEXT,actor_user_id TEXT,actor_role TEXT,request_id TEXT,created_at TEXT
      );
      CREATE TABLE koin_policy_audit(
        id TEXT PRIMARY KEY,event_type TEXT,actor_user_id TEXT,actor_role TEXT,scope TEXT,
        target_user_id TEXT,version_before INTEGER,version_after INTEGER,before_json TEXT,after_json TEXT,
        reason TEXT,effective_at TEXT,request_id TEXT,created_at TEXT
      );
      INSERT INTO users VALUES('admin-qa','admin','ACTIVE','2026-12-18T00:00:00Z');
    \`);
    db.exec(seedMigration);
    const policy = db.prepare("SELECT target_winrate_bp FROM koin_policy_versions WHERE scope='GLOBAL'").get();
    assert.equal(Number(policy.target_winrate_bp),5000);
    assert.match(seedMigration,/target_winrate_bp[^;]*5000/s);
    // The authoritative ZIP does not set a numeric initial Global Winrate.
    // Therefore this migration must not be deployed until a separate explicit product decision exists.
  } finally {
    db.close();
  }
});

test('Gate 0 diagnostic: migration 0032 narrows the existing 100,000 Koin cap to an unstated 50,000', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(\`
      CREATE TABLE koin_rounds(id TEXT PRIMARY KEY,stake_cents INTEGER NOT NULL);
      CREATE TRIGGER koin_round_validate_stake_bounds
      BEFORE INSERT ON koin_rounds
      BEGIN
        SELECT CASE WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 10000000
          THEN RAISE(ABORT,'KOIN_STAKE_OUT_OF_RANGE') END;
      END;
      INSERT INTO koin_rounds(id,stake_cents) VALUES('existing-bound',10000000);
    \`);
    db.exec(stakeMigration);
    assert.equal(Number(db.prepare("SELECT stake_cents FROM koin_rounds WHERE id='existing-bound'").get().stake_cents),10000000);
    assert.doesNotThrow(() =>
      db.prepare('INSERT INTO koin_rounds(id,stake_cents) VALUES(?,?)').run('under-new-cap',5000000)
    );
    assert.throws(
      () => db.prepare('INSERT INTO koin_rounds(id,stake_cents) VALUES(?,?)').run('above-new-cap',5000001),
      /KOIN_STAKE_OUT_OF_RANGE/
    );
    assert.match(stakeMigration,/5000000/);
    // The ZIP defers the numeric minimum/maximum to the existing implementation audit.
  } finally {
    db.close();
  }
});

test('Gate 0 diagnostic: migration 0033 retires BATCH_QUOTA required by the authoritative ZIP', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(\`
      CREATE TABLE koin_policy_versions(scope TEXT,distribution_mode TEXT,batch_size INTEGER);
      CREATE TABLE koin_policy_batches(id TEXT PRIMARY KEY,policy_scope TEXT,target_user_id TEXT);
      INSERT INTO koin_policy_batches VALUES('legacy-batch','PER_USER','member-a');
    \`);
    db.exec(batchRetirementMigration);
    assert.throws(
      () => db.prepare('INSERT INTO koin_policy_versions(scope,distribution_mode,batch_size) VALUES(?,?,?)')
        .run('GLOBAL','BATCH_QUOTA',100),
      /KOIN_POLICY_DISTRIBUTION_RETIRED/
    );
    assert.throws(
      () => db.prepare('INSERT INTO koin_policy_batches(id,policy_scope,target_user_id) VALUES(?,?,?)')
        .run('new-batch','PER_USER','member-b'),
      /KOIN_POLICY_BATCHES_RETIRED/
    );
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_batches').get().n),1);
  } finally {
    db.close();
  }
});

test('Gate 0 diagnostic: current engine hardcodes PROBABILITY and has no batch quota allocator', () => {
  assert.match(koinEngine,/distributionMode:\\s*'PROBABILITY'/);
  assert.doesNotMatch(koinEngine,/quota_remainder_numerator|wins_allocated|koin_policy_batches/);
});

test('Gate 0 diagnostic: current engine payout floor is 85%, not the ZIP minimum 89%', () => {
  assert.match(koinEngine,/const MIN_WIN_PROFIT_PERCENT = 85;/);
  assert.match(koinEngine,/const MIN_TOTAL_MULTIPLIER_BP = 18500;/);
  assert.doesNotMatch(koinEngine,/const MIN_WIN_PROFIT_PERCENT = 89;/);
  // ZIP formula: total prize = stake + stake × r, with 0.89 <= r <= 0.95.
  assert.equal(10000 + (89 * 100),18900);
});
