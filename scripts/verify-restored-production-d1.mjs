import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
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

  const expectedMigrations = readdirSync(new URL('../migrations/', import.meta.url))
    .filter(name => /^\d{4}_.+\.sql$/.test(name))
    .sort();
  const appliedMigrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  assert.deepEqual(
    appliedMigrations.map(row => row.name),
    expectedMigrations,
    'restored local D1 must contain the exact current-main migration history'
  );
  assert.deepEqual(
    appliedMigrations.map(row => Number(row.id)),
    expectedMigrations.map((_, index) => index + 1),
    'restored local D1 migration IDs must be contiguous and canonical'
  );

  const userCount = Number(db.prepare('SELECT COUNT(*) AS count FROM users').get().count);
  assert.ok(userCount > 0, 'production snapshot must preserve user records');

  const globalPolicies = db.prepare(`SELECT id,target_winrate_bp,distribution_mode,batch_size,is_enabled,effective_at,expires_at
    FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC`).all();
  const invalidGlobalPolicies = globalPolicies.filter(row => {
    const target = Number(row.target_winrate_bp);
    const mode = String(row.distribution_mode || '');
    const size = row.batch_size == null ? null : Number(row.batch_size);
    return !Number.isInteger(target) || target < 0 || target > 10000 ||
      !['PROBABILITY','BATCH_QUOTA'].includes(mode) ||
      (mode === 'PROBABILITY' && size !== null) ||
      (mode === 'BATCH_QUOTA' && (!Number.isInteger(size) || size <= 0));
  });
  assert.equal(invalidGlobalPolicies.length, 0, 'Global policies must follow the active v1.1 winrate and distribution contract');

  // The active ZIP does not define an initial Global default. A system-inserted 50% seed is unauthorized;
  // an Admin may still explicitly configure 50% through a versioned policy.
  const seededDefault = globalPolicies.find(row => row.id === 'global-winrate-default-50-20261215');
  assert.equal(seededDefault, undefined, 'Active ZIP does not authorize an automatic initial Global Winrate default');

  const activeGlobal = db.prepare(`SELECT COUNT(*) AS count FROM koin_policy_versions
    WHERE scope='GLOBAL' AND target_user_id IS NULL AND is_enabled=1
      AND effective_at<=strftime('%Y-%m-%dT%H:%M:%fZ','now')
      AND (expires_at IS NULL OR expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now'))`).get();

  const policySchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_policy_versions'").get()?.sql || '';
  const roundSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'").get()?.sql || '';
  assert.ok(policySchema.includes('BATCH_QUOTA'), 'Global policy schema must support BATCH_QUOTA');
  assert.ok(roundSchema.includes('BATCH_QUOTA'), 'Round schema must support BATCH_QUOTA');
  for (const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) {
    assert.ok(roundSchema.includes(symbol), 'canonical Koin symbol missing from restored schema: ' + symbol);
  }

  const policyTriggers = db.prepare(`SELECT name,sql FROM sqlite_master
    WHERE type='trigger' AND tbl_name IN ('koin_policy_versions','koin_rounds')`).all();
  const batchBlockingTriggers = policyTriggers.filter(({sql}) =>
    /NEW\\.distribution_mode\\s*(?:IS\\s+NOT|<>|!=)\\s*'PROBABILITY'/i.test(sql));
  assert.equal(batchBlockingTriggers.length, 0, 'Koin policy/round triggers must not reject BATCH_QUOTA');

  assert.match(roundSchema, /win_profit_percent[\\s\\S]*?BETWEEN 89 AND 95/i,
    'new win-profit range must be 89–95%');
  assert.match(roundSchema, /total_multiplier_bp[\\s\\S]*?BETWEEN 18900 AND 19500/i,
    'new total multiplier range must be 1.89x–1.95x');
  const settlementTrigger = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_settlement'").get()?.sql || '';
  assert.match(settlementTrigger, /NEW\\.win_profit_percent\\s+NOT BETWEEN 89 AND 95/i,
    'settlement trigger must enforce 89–95% profit');
  assert.match(settlementTrigger, /NEW\\.total_multiplier_bp\\s+NOT BETWEEN 18900 AND 19500/i,
    'settlement trigger must enforce 1.89x–1.95x total multiplier');

  const activeAdminCount = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND status='ACTIVE'").get().count);
  const koinAccountCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_accounts').get().count);
  const ledgerCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').get().count);
  const roundCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_rounds').get().count);

  console.log('BACKUP_RESTORE_VERIFIED: PASS');
  console.log('RESTORED_LOCAL_MIGRATION_HISTORY: PASS');
  console.log('RESTORED_LOCAL_INTEGRITY_CHECK: PASS');
  console.log('RESTORED_LOCAL_FOREIGN_KEYS: PASS');
  console.log('CANONICAL_KOIN_SYMBOL_SCHEMA: PASS');
  console.log('GLOBAL_POLICY_ROWS: ' + globalPolicies.length);
  console.log('GLOBAL_POLICY_ACTIVE_ROWS: ' + Number(activeGlobal.count));
  console.log('GLOBAL_POLICY_STATUS: ' + (globalPolicies.length ? 'ADMIN_CONFIGURED' : 'UNCONFIGURED'));
  console.log('GLOBAL_POLICY_DEFAULT: NONE_REQUIRED_BY_ACTIVE_ZIP');
  console.log('BATCH_QUOTA_SCHEMA_AND_TRIGGERS: PASS');
  console.log('WIN_PAYOUT_89_95_AND_MULTIPLIER_1_89_1_95: PASS');
  console.log('USER_COUNT_PRESENT: ' + userCount);
  console.log('ACTIVE_ADMIN_COUNT: ' + activeAdminCount);
  console.log('KOIN_ACCOUNT_ROWS: ' + koinAccountCount);
  console.log('KOIN_LEDGER_ROWS: ' + ledgerCount);
  console.log('KOIN_ROUND_ROWS: ' + roundCount);
  console.log('NOTE: production D1 was exported read-only; restore and migrations ran only on isolated local D1.');
} finally {
  db.close();
}
