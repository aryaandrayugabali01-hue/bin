import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const seedMigration = await readFile(new URL('../migrations/0031_seed_global_winrate_50.sql', import.meta.url), 'utf8');
const stakeMigration = await readFile(new URL('../migrations/0032_koin_max_stake_50000.sql', import.meta.url), 'utf8');
const memberUi = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const koinEngine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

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

test('migration 0031 creates one audited Global 50% policy when an active Admin exists', () => {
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

test('migration 0032 preserves historical rounds and caps new stakes at 50,000 Koin', () => {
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

test('Public config advertises the same 50,000 Koin cap as server and database', () => {
  assert.match(worker,/maximumPerRound: 50000/);
});

test('Member Arena, browser readiness and server validation all use the 50,000 Koin cap', () => {
  assert.match(memberUi,/max="50000"/);
  assert.ok(memberUi.includes('amount>50000'));
  assert.ok(memberUi.includes('Modal 100,00–50.000,00 Koin.'));
  assert.match(koinEngine,/const MAX_ROUND_STAKE_CENTS = 50000 \* 100;/);
  assert.ok(koinEngine.includes('Modal ronde harus antara 100,00 dan 50.000,00 Koin.'));
});


test('Migration 0038 installs the final twelve Market Master symbols and preserves legacy rows without allowing legacy inserts', async()=>{
 const migration=await readFile(new URL('../migrations/0038_koin_market_master_v3_symbols.sql',import.meta.url),'utf8');
 const expected=['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];
 const historical=['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc'];
 for(const symbol of expected)assert.ok(migration.includes("'"+symbol+"'"));
 for(const symbol of historical)assert.ok(migration.includes("'"+symbol+"'"));
 const canonicalGuard=migration.slice(migration.indexOf('CREATE TRIGGER koin_round_canonical_symbols_only_insert'));
 for(const symbol of expected)assert.ok(canonicalGuard.includes("'"+symbol+"'"));
 for(const symbol of historical)assert.ok(!canonicalGuard.includes("'"+symbol+"'"));
 assert.match(migration,/INSERT INTO koin_rounds_replacement/);
 assert.match(migration,/FROM koin_rounds;/);
 assert.match(migration,/DROP TABLE koin_rounds/);
 assert.match(migration,/NEW[.]stake_cents > 5000000/);
});
