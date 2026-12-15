import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const snapshotPath = process.env.BINER_RESTORED_D1_SQL;
assert.ok(snapshotPath, 'BINER_RESTORED_D1_SQL must point to the restored local D1 export');

const db = new DatabaseSync(':memory:');
try {
  db.exec(readFileSync(snapshotPath, 'utf8'));
  db.exec('PRAGMA foreign_keys = ON');

  const integrity = db.prepare('PRAGMA integrity_check').get()?.integrity_check;
  assert.equal(integrity, 'ok', 'restored snapshot must pass SQLite integrity_check');
  const foreignKeyViolations = db.prepare('PRAGMA foreign_key_check').all();
  assert.equal(foreignKeyViolations.length, 0, 'restored snapshot must pass foreign_key_check');

  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row => row.name));
  for (const table of [
    'users','d1_migrations','koin_accounts','koin_admin_operations','koin_ledger',
    'koin_policy_versions','koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds'
  ]) assert.ok(tables.has(table), 'restored D1 is missing required table: ' + table);

  const migrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  assert.ok(migrations.length >= 30, 'restored local database must include migrations through 0030');
  assert.equal(migrations.at(-1)?.name, '0030_koin_canonical_market_reference_symbols.sql',
    'current main migration 0030 must be applied to restored local clone');

  const userCount = Number(db.prepare('SELECT COUNT(*) AS count FROM users').get().count);
  assert.ok(userCount > 0, 'production snapshot must preserve user records');

  const globalPolicies = db.prepare("SELECT id,target_winrate_bp,is_enabled FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC").all();
  assert.ok(globalPolicies.length > 0, 'Global Winrate must exist after current migrations are applied');
  const activeGlobal = db.prepare(`SELECT COUNT(*) AS count FROM koin_policy_versions
    WHERE scope='GLOBAL' AND target_user_id IS NULL AND is_enabled=1
      AND effective_at<=strftime('%Y-%m-%dT%H:%M:%fZ','now')
      AND (expires_at IS NULL OR expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now'))`).get();
  assert.ok(Number(activeGlobal.count) > 0, 'restored local D1 must have an effective enabled Global Winrate policy');

  const seededDefault = globalPolicies.find(row => row.id === 'global-winrate-default-50-20261215');
  if (seededDefault) {
    assert.equal(Number(seededDefault.target_winrate_bp), 5000, 'initial Global Winrate seed must be 50.00%');
    assert.equal(Number(seededDefault.is_enabled), 1, 'initial Global Winrate seed must be enabled');
    const audit = db.prepare("SELECT COUNT(*) AS count FROM koin_policy_audit WHERE request_id='system-default-global-winrate-50-20261215' AND event_type='POLICY_ENABLED'").get();
    assert.equal(Number(audit.count), 1, 'default Global Winrate seed must have one immutable audit event');
  }

  const roundSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'").get()?.sql || '';
  for (const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) {
    assert.ok(roundSchema.includes(symbol), 'canonical Koin symbol missing from restored schema: ' + symbol);
  }

  const activeAdminCount = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND status='ACTIVE'").get().count);
  const koinAccountCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_accounts').get().count);
  const ledgerCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').get().count);
  const roundCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_rounds').get().count);

  console.log('BACKUP_RESTORE_VERIFIED: PASS');
  console.log('RESTORED_LOCAL_MIGRATION_HISTORY: PASS');
  console.log('RESTORED_LOCAL_INTEGRITY_CHECK: PASS');
  console.log('RESTORED_LOCAL_FOREIGN_KEYS: PASS');
  console.log('CANONICAL_KOIN_SYMBOL_SCHEMA: PASS');
  console.log('GLOBAL_POLICY_AFTER_MIGRATION: ' + (seededDefault ? 'SEEDED_50_PERCENT' : 'EXISTING_POLICY_PRESERVED'));
  console.log('USER_COUNT_PRESENT: ' + userCount);
  console.log('ACTIVE_ADMIN_COUNT: ' + activeAdminCount);
  console.log('KOIN_ACCOUNT_ROWS: ' + koinAccountCount);
  console.log('KOIN_LEDGER_ROWS: ' + ledgerCount);
  console.log('KOIN_ROUND_ROWS: ' + roundCount);
  console.log('NOTE: production D1 was exported read-only; restore and migrations ran only on isolated local D1.');
} finally {
  db.close();
}
