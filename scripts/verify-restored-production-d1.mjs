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
    'users','sessions','d1_migrations','koin_accounts','koin_admin_operations','koin_ledger',
    'koin_policy_versions','koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds',
    'koin_market_cache','koin_market_usage_daily'
  ]) assert.ok(tables.has(table), 'restored D1 is missing required table: ' + table);

  const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map(row => row.name));
  const sessionColumns = new Set(db.prepare('PRAGMA table_info(sessions)').all().map(row => row.name));
  assert.ok(userColumns.has('auth_epoch'), 'restored users table is missing auth_epoch');
  assert.ok(sessionColumns.has('auth_epoch'), 'restored sessions table is missing auth_epoch');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM users WHERE auth_epoch<>0').get().count), 0,
    'existing users must retain the additive auth_epoch default');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM sessions WHERE auth_epoch<>0').get().count), 0,
    'existing sessions must retain the additive auth_epoch default');

  const marketCacheSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_market_cache'").get()?.sql || '';
  const marketUsageSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_market_usage_daily'").get()?.sql || '';
  for (const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) {
    assert.ok(marketCacheSchema.includes(symbol), 'visual market cache is missing canonical symbol: ' + symbol);
  }
  for (const interval of ['1min','5min','15min','30','1h']) {
    assert.ok(marketCacheSchema.includes(interval), 'visual market cache is missing interval: ' + interval);
  }
  assert.ok(marketUsageSchema.includes('credits'), 'visual market usage table is missing credit counter');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM koin_market_cache').get().count), 0,
    'new visual market cache must not invent production market records');
  assert.equal(Number(db.prepare('SELECT COUNT(*) AS count FROM koin_market_usage_daily').get().count), 0,
    'new visual market usage table must start empty');

  const migrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  assert.ok(migrations.length >= 35, 'restored local database must include migrations through 0035');
  for (const name of [
    '0031_seed_global_winrate_50.sql',
    '0032_koin_max_stake_50000.sql',
    '0033_retire_batch_policy_writes.sql',
    '0034_koin_market_shared_cache.sql',
    '0035_auth_session_generation.sql'
  ]) assert.ok(migrations.some(row => row.name === name), 'restored local D1 is missing required migration: ' + name);
  assert.equal(migrations.at(-1)?.name, '0035_auth_session_generation.sql',
    'current main auth migration 0035 must be applied to restored local clone');

  const userCount = Number(db.prepare('SELECT COUNT(*) AS count FROM users').get().count);
  assert.ok(userCount > 0, 'production snapshot must preserve user records');

  const activePrivilegedActorCount = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role IN ('admin','owner') AND status='ACTIVE'").get().count);
  const globalPolicies = db.prepare("SELECT id,target_winrate_bp,is_enabled FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC").all();
  const seedPolicy = globalPolicies.find(row => row.id === 'global-winrate-default-50-20261218');
  if (activePrivilegedActorCount > 0) {
    assert.ok(globalPolicies.length > 0, 'an active Admin/Owner with no prior Global policy must receive the approved 50% seed');
  }
  if (seedPolicy) {
    assert.equal(Number(seedPolicy.target_winrate_bp),5000,
      'the first Global Winrate seed must be 50.00%');
    const seedAudit = db.prepare('SELECT event_type,actor_user_id,request_id FROM koin_policy_audit WHERE request_id=?')
      .get('system-default-global-winrate-50-20261218');
    assert.ok(seedAudit, 'the initial Global Winrate must have an immutable audit event');
    assert.equal(seedAudit.event_type,'POLICY_ENABLED');
    const seedActor = db.prepare('SELECT actor_user_id FROM koin_policy_versions WHERE id=?')
      .get('global-winrate-default-50-20261218').actor_user_id;
    assert.equal(seedAudit.actor_user_id,seedActor);
  }
  const activeGlobal = db.prepare(`SELECT COUNT(*) AS count FROM koin_policy_versions
    WHERE scope='GLOBAL' AND target_user_id IS NULL AND is_enabled=1
      AND effective_at<=strftime('%Y-%m-%dT%H:%M:%fZ','now')
      AND (expires_at IS NULL OR expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now'))`).get();
  const globalPolicyState = Number(activeGlobal.count) > 0
    ? 'CONFIGURED'
    : (globalPolicies.length > 0 ? 'NO_EFFECTIVE_POLICY' : 'NOT_CONFIGURED');

  const roundSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'").get()?.sql || '';
  for (const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) {
    assert.ok(roundSchema.includes(symbol), 'canonical Koin symbol missing from restored schema: ' + symbol);
  }

  const stakeTrigger = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'").get()?.sql || '';
  assert.match(stakeTrigger,/NEW[.]stake_cents > 5000000/);
  const policyDistributionTrigger = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_policy_distribution_probability_only'").get()?.sql || '';
  assert.match(policyDistributionTrigger,/NEW[.]distribution_mode IS NOT 'PROBABILITY'/);
  const retiredBatchInsert = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_policy_batches_retired_insert'").get()?.sql || '';
  const retiredBatchUpdate = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_policy_batches_retired_update'").get()?.sql || '';
  assert.match(retiredBatchInsert,/KOIN_POLICY_BATCHES_RETIRED/);
  assert.match(retiredBatchUpdate,/KOIN_POLICY_BATCHES_RETIRED/);
  const koinAccountCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_accounts').get().count);
  const ledgerCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').get().count);
  const roundCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_rounds').get().count);

  console.log('BACKUP_RESTORE_VERIFIED: PASS');
  console.log('MARKET_CACHE_SCHEMA: PASS');
  console.log('AUTH_SESSION_GENERATION: PASS');
  console.log('RESTORED_LOCAL_MIGRATION_HISTORY: PASS');
  console.log('RESTORED_LOCAL_INTEGRITY_CHECK: PASS');
  console.log('RESTORED_LOCAL_FOREIGN_KEYS: PASS');
  console.log('CANONICAL_KOIN_SYMBOL_SCHEMA: PASS');
  console.log('KOIN_MAX_STAKE_50000: PASS');
  console.log('BATCH_POLICY_RETIREMENT: PASS');
  console.log('GLOBAL_WINRATE_SEED_50: ' + (seedPolicy ? 'PASS' : (globalPolicies.length > 0 ? 'EXISTING_POLICY_PRESERVED' : 'NO_ACTIVE_PRIVILEGED_ACTOR')));
  console.log('GLOBAL_POLICY_STATE: ' + globalPolicyState);
  console.log('GLOBAL_POLICY_ROWS: ' + globalPolicies.length);
  console.log('ACTIVE_GLOBAL_POLICY_ROWS: ' + Number(activeGlobal.count));
  console.log('USER_COUNT_PRESENT: ' + userCount);
  console.log('ACTIVE_PRIVILEGED_ACTOR_COUNT: ' + activePrivilegedActorCount);
  console.log('KOIN_ACCOUNT_ROWS: ' + koinAccountCount);
  console.log('KOIN_LEDGER_ROWS: ' + ledgerCount);
  console.log('KOIN_ROUND_ROWS: ' + roundCount);
  console.log('NOTE: production D1 was exported read-only; restore and migrations ran only on isolated local D1.');
} finally {
  db.close();
}
