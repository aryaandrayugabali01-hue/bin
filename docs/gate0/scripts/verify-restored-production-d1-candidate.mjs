import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const snapshotPath = process.env.BINER_RESTORED_D1_SQL;
assert.ok(snapshotPath, 'BINER_RESTORED_D1_SQL must point to the restored local D1 export');

const db = new DatabaseSync(':memory:');
try {
  db.exec(readFileSync(snapshotPath, 'utf8'));
  db.exec('PRAGMA foreign_keys = ON');

  assert.equal(db.prepare('PRAGMA integrity_check').get()?.integrity_check, 'ok');
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0);

  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row => row.name));
  for (const table of [
    'users', 'sessions', 'owner_guard', 'admin_user_assignments',
    'koin_accounts', 'koin_ledger', 'koin_rounds',
    'koin_policy_versions', 'koin_policy_control', 'koin_policy_audit',
    'koin_policy_batches', 'koin_admin_operations'
  ]) assert.ok(tables.has(table), 'restored candidate D1 missing table: ' + table);

  const migrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  const requiredMigrations = [
    '0031_seed_global_winrate_50.sql',
    '0032_koin_max_stake_50000.sql',
    '0033_retire_batch_policy_writes.sql',
    '0035_auth_session_generation.sql',
    '0039_admin_user_assignments.sql',
    '0040_retire_batch_quota_write_paths.sql'
  ];
  for (const name of requiredMigrations) {
    assert.ok(migrations.some(row => row.name === name), 'missing required candidate migration: ' + name);
  }
  assert.equal(migrations.at(-1)?.name, '0040_retire_batch_quota_write_paths.sql',
    'candidate restore must stop at migration 0040; QRIS Top Up migration 0041 is not approved');

  const columns = table => new Set(db.prepare('PRAGMA table_info(' + table + ')').all().map(row => row.name));
  assert.ok(columns('users').has('auth_epoch'));
  assert.ok(columns('sessions').has('auth_epoch'));

  const assignmentTriggers = db.prepare(
    "SELECT COUNT(*) AS count FROM sqlite_master WHERE type='trigger' AND name IN (" +
    "'admin_user_assignment_validate_insert','admin_user_assignment_validate_release'," +
    "'admin_user_assignment_no_delete','koin_policy_version_admin_assignment_guard'," +
    "'koin_policy_audit_admin_assignment_guard')"
  ).get();
  assert.equal(Number(assignmentTriggers.count), 5, 'Owner/assignment enforcement triggers must exist');

  const users = db.prepare("SELECT role,status,COUNT(*) AS count FROM users GROUP BY role,status").all();
  const count = (role,status) => Number(users.find(row => row.role === role && row.status === status)?.count || 0);
  assert.equal(count('owner','ACTIVE'), 0, 'restore must not provision an Owner');
  assert.equal(count('admin','ACTIVE'), 1, 'production Admin account count must be preserved');
  assert.equal(count('user','ACTIVE'), 11, 'production Member account count must be preserved');

  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM owner_guard').get().count), 0,
    'restore must not create owner_guard or provision Owner');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM admin_user_assignments').get().count), 0,
    'restore/migrations must not auto-assign Members');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM koin_accounts').get().count), 0,
    'restore must not seed Koin accounts');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').get().count), 0,
    'restore must not seed Koin ledger rows');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM koin_rounds').get().count), 0,
    'restore must not create rounds');

  const global = db.prepare(
    "SELECT id,target_winrate_bp,is_enabled,distribution_mode FROM koin_policy_versions " +
    "WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1"
  ).get();
  assert.ok(global, 'migration 0031 must seed Global Winrate for the existing active Admin');
  assert.equal(Number(global.target_winrate_bp), 5000);
  assert.equal(Number(global.is_enabled), 1);
  assert.equal(global.distribution_mode, 'PROBABILITY');

  const seedAudit = db.prepare(
    "SELECT event_type,actor_user_id FROM koin_policy_audit WHERE request_id=?"
  ).get('system-default-global-winrate-50-20261218');
  assert.ok(seedAudit, 'Global 50% seed must have its audit event');
  assert.equal(seedAudit.event_type, 'POLICY_ENABLED');

  const roundsSql = db.prepare(
    "SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'"
  ).get()?.sql || '';
  for (const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) {
    assert.ok(roundsSql.includes(symbol), 'canonical visual symbol missing: ' + symbol);
  }
  assert.match(roundsSql,/stake_cents/);

  const stakeTrigger = db.prepare(
    "SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'"
  ).get()?.sql || '';
  assert.match(stakeTrigger,/NEW[.]stake_cents > 5000000/);

  for (const trigger of [
    'koin_policy_versions_probability_only_insert',
    'koin_policy_versions_probability_only_update',
    'koin_rounds_probability_only_insert',
    'koin_rounds_probability_only_update',
    'koin_policy_batches_retired_insert',
    'koin_policy_batches_retired_update',
    'koin_policy_batches_retired_delete',
    'koin_policy_versions_legacy_batch_immutable'
  ]) {
    const found = db.prepare("SELECT COUNT(*) AS count FROM sqlite_master WHERE type='trigger' AND name=?").get(trigger);
    assert.equal(Number(found.count), 1, 'missing BATCH_QUOTA retirement trigger: ' + trigger);
  }

  const forbiddenTopupTables = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND (name LIKE '%koin_topup%' OR name LIKE '%dipay_invoice%')"
  ).all();
  assert.equal(forbiddenTopupTables.length, 0, 'candidate restore must not introduce QRIS/Dipay Top Up tables');

  console.log('CANDIDATE_PRODUCTION_SNAPSHOT_RESTORE: PASS');
  console.log('SQLITE_INTEGRITY_AND_FOREIGN_KEYS: PASS');
  console.log('MIGRATIONS_THROUGH_0040: PASS');
  console.log('AUTH_EPOCH_AND_ASSIGNMENT_SCHEMA: PASS');
  console.log('OWNER_BOOTSTRAP_NOT_PROVISIONED: PASS');
  console.log('ADMIN_MEMBER_ACCOUNT_COUNTS_PRESERVED: PASS');
  console.log('NO_AUTO_ASSIGNMENT_OR_KOIN_SEED: PASS');
  console.log('GLOBAL_WINRATE_50_AND_AUDIT: PASS');
  console.log('CANONICAL_FOUR_SYMBOLS_AND_50000_CAP: PASS');
  console.log('PROBABILITY_ONLY_AND_BATCH_RETIREMENT: PASS');
  console.log('NO_QRIS_TOPUP_MIGRATION_OR_TABLES: PASS');
  console.log('NOTE: production D1 was exported read-only; restore and migrations ran only on isolated local D1.');
} finally {
  db.close();
}
