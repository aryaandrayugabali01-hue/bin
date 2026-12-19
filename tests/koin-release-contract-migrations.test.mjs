import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const seedMigration = await readFile(new URL('../migrations/0031_seed_global_winrate_50.sql', import.meta.url), 'utf8');
const stakeMigration = await readFile(new URL('../migrations/0032_koin_max_stake_50000.sql', import.meta.url), 'utf8');
const batchRetirementMigration = await readFile(new URL('../migrations/0033_retire_batch_policy_writes.sql', import.meta.url), 'utf8');
const memberUi = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const koinEngine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const productAmendment = await readFile(new URL('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md', import.meta.url), 'utf8');

function policyDatabase({ admin = true, existingGlobal = false } = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE koin_policy_versions (
      id TEXT PRIMARY KEY,
      scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
      target_user_id TEXT REFERENCES users(id),
      version INTEGER NOT NULL,
      target_winrate_bp INTEGER NOT NULL,
      distribution_mode TEXT,
      batch_size INTEGER,
      is_enabled INTEGER NOT NULL,
      effective_at TEXT NOT NULL,
      expires_at TEXT,
      reason TEXT NOT NULL,
      actor_user_id TEXT NOT NULL REFERENCES users(id),
      actor_role TEXT NOT NULL,
      request_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(scope,target_user_id,version),
      UNIQUE(actor_user_id,request_id)
    );
    CREATE TABLE koin_policy_audit (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      actor_user_id TEXT NOT NULL REFERENCES users(id),
      actor_role TEXT NOT NULL,
      scope TEXT NOT NULL,
      target_user_id TEXT REFERENCES users(id),
      version_before INTEGER,
      version_after INTEGER,
      before_json TEXT NOT NULL,
      after_json TEXT NOT NULL,
      reason TEXT NOT NULL,
      effective_at TEXT,
      request_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(actor_user_id,request_id)
    );
  `);
  if (admin) {
    db.prepare('INSERT INTO users(id,role,status,created_at) VALUES(?,?,?,?)')
      .run('admin-qa','admin','ACTIVE','2026-12-18T00:00:00.000Z');
  }
  if (existingGlobal) {
    assert.equal(admin, true);
    db.prepare(`
      INSERT INTO koin_policy_versions(
        id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,
        is_enabled,effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      'global-existing','GLOBAL',null,1,6400,'PROBABILITY',null,1,
      '2026-12-17T00:00:00.000Z',null,'Existing approved policy','admin-qa','admin',
      'existing-policy-qa','2026-12-17T00:00:00.000Z'
    );
  }
  return db;
}

test('migration 0031 seeds the approved initial Global Winrate of 50% and preserves audit history', () => {
  const db = policyDatabase();
  try {
    db.exec(seedMigration);
    const policy = db.prepare(`
      SELECT id,scope,target_winrate_bp,distribution_mode,is_enabled,actor_user_id,actor_role,request_id
      FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL
    `).get();
    assert.ok(policy);
    assert.equal(policy.id,'global-winrate-default-50-20261218');
    assert.equal(policy.scope,'GLOBAL');
    assert.equal(Number(policy.target_winrate_bp),5000);
    assert.match(productAmendment,/initial default 50[.]00%/);
    assert.equal(policy.distribution_mode,'PROBABILITY');
    assert.equal(Number(policy.is_enabled),1);
    assert.equal(policy.actor_user_id,'admin-qa');
    assert.equal(policy.actor_role,'admin');
    assert.equal(policy.request_id,'system-default-global-winrate-50-20261218');

    const audit = db.prepare('SELECT * FROM koin_policy_audit WHERE id=?')
      .get('audit-global-winrate-default-50-20261218');
    assert.ok(audit);
    assert.equal(audit.event_type,'POLICY_ENABLED');
    assert.equal(audit.actor_user_id,'admin-qa');
    assert.equal(audit.scope,'GLOBAL');
    assert.equal(Number(audit.version_after),1);
    assert.equal(Number(JSON.parse(audit.after_json).targetWinrate),50);

    db.exec(seedMigration);
    assert.equal(Number(db.prepare("SELECT COUNT(*) AS n FROM koin_policy_versions WHERE scope='GLOBAL'").get().n),1);
    assert.equal(Number(db.prepare("SELECT COUNT(*) AS n FROM koin_policy_audit WHERE request_id='system-default-global-winrate-50-20261218'").get().n),1);
  } finally {
    db.close();
  }
});

test('migration 0031 preserves an existing Global policy and its target', () => {
  const db = policyDatabase({existingGlobal:true});
  try {
    db.exec(seedMigration);
    const rows = db.prepare("SELECT id,target_winrate_bp FROM koin_policy_versions WHERE scope='GLOBAL'").all();
    assert.equal(rows.length,1);
    assert.equal(rows[0].id,'global-existing');
    assert.equal(Number(rows[0].target_winrate_bp),6400);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_audit').get().n),0);
  } finally {
    db.close();
  }
});

test('migration 0031 remains executable without a privileged actor and does not invent one', () => {
  const db = policyDatabase({admin:false});
  try {
    db.exec(seedMigration);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM users').get().n),0);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_versions').get().n),0);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_audit').get().n),0);
  } finally {
    db.close();
  }
});

test('migration 0032 enforces the approved 100–50,000 Koin stake range for new rounds', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`
      CREATE TABLE koin_rounds(id TEXT PRIMARY KEY,stake_cents INTEGER NOT NULL);
      CREATE TRIGGER koin_round_validate_stake_bounds
      BEFORE INSERT ON koin_rounds
      BEGIN
        SELECT CASE WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 10000000
          THEN RAISE(ABORT,'KOIN_STAKE_OUT_OF_RANGE') END;
      END;
      INSERT INTO koin_rounds(id,stake_cents) VALUES('historical-over-cap',8000000);
    `);
    db.exec(stakeMigration);

    assert.equal(db.prepare('SELECT stake_cents FROM koin_rounds WHERE id=?').get('historical-over-cap').stake_cents,8000000);
    assert.match(productAmendment,/Stake per round: 100[.]00–50,000[.]00 Koin inclusive/);
    assert.doesNotThrow(() => db.prepare('INSERT INTO koin_rounds(id,stake_cents) VALUES(?,?)').run('new-at-cap',5000000));
    assert.throws(
      () => db.prepare('INSERT INTO koin_rounds(id,stake_cents) VALUES(?,?)').run('new-over-cap',5000001),
      /KOIN_STAKE_OUT_OF_RANGE/
    );
    assert.match(
      db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'").get().sql,
      /NEW[.]stake_cents > 5000000/
    );
  } finally {
    db.close();
  }
});

test('Public config advertises the product-approved 50,000 Koin per-round cap', () => {
  assert.match(worker,/maximumPerRound:\\s*50000/);
});

test('Current Member Arena and server use the product-approved 100–50,000 Koin stake range', () => {
  assert.match(memberUi,/max="50000"/);
  assert.ok(memberUi.includes('amount>50000'));
  assert.ok(memberUi.includes('Nominal 100.00–50,000.00 Koin.'));
  assert.match(koinEngine,/const MAX_ROUND_STAKE_CENTS = 50000 \* 100;/);
  assert.ok(koinEngine.includes('Modal ronde harus antara 100,00 dan 50.000,00 Koin.'));
    assert.match(productAmendment,/Stake per round: 100[.]00–50,000[.]00 Koin inclusive/);
});


test('migration 0033 retires new batch policy/batch writes while preserving historical batches', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(\`
      CREATE TABLE koin_policy_versions (
        scope TEXT NOT NULL,
        distribution_mode TEXT,
        batch_size INTEGER
      );
      CREATE TABLE koin_policy_batches (
        id TEXT PRIMARY KEY,
        policy_scope TEXT NOT NULL,
        target_user_id TEXT
      );
      INSERT INTO koin_policy_batches(id,policy_scope,target_user_id)
      VALUES('legacy-per-user-batch','PER_USER','legacy-member');
    \`);
    db.exec(batchRetirementMigration);

    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_batches').get().n),1);
    assert.doesNotThrow(() =>
      db.prepare('INSERT INTO koin_policy_versions(scope,distribution_mode,batch_size) VALUES(?,?,?)')
        .run('GLOBAL','PROBABILITY',null)
    );
    assert.doesNotThrow(() =>
      db.prepare('INSERT INTO koin_policy_versions(scope,distribution_mode,batch_size) VALUES(?,?,?)')
        .run('PER_USER',null,null)
    );
    assert.throws(
      () => db.prepare('INSERT INTO koin_policy_versions(scope,distribution_mode,batch_size) VALUES(?,?,?)')
        .run('GLOBAL','BATCH_QUOTA',100),
      /KOIN_POLICY_DISTRIBUTION_RETIRED/
    );
    assert.throws(
      () => db.prepare('INSERT INTO koin_policy_batches(id,policy_scope,target_user_id) VALUES(?,?,?)')
        .run('new-batch','PER_USER','member-a'),
      /KOIN_POLICY_BATCHES_RETIRED/
    );
    assert.throws(
      () => db.prepare('UPDATE koin_policy_batches SET target_user_id=? WHERE id=?')
        .run('member-b','legacy-per-user-batch'),
      /KOIN_POLICY_BATCHES_RETIRED/
    );
    assert.equal(
      db.prepare('SELECT target_user_id FROM koin_policy_batches WHERE id=?')
        .get('legacy-per-user-batch').target_user_id,
      'legacy-member'
    );
  } finally {
    db.close();
  }
});
