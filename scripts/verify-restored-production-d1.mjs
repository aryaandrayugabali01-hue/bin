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
    'users','sessions','d1_migrations','audit_logs','audit_log_request_context',
    'koin_accounts','koin_admin_operations','koin_ledger','koin_policy_versions','koin_policy_control',
    'koin_policy_audit','koin_policy_batches','koin_rounds','koin_market_instruments',
    'admin_user_assignments','owner_guard'
  ]) assert.ok(tables.has(table), 'restored D1 is missing required table: ' + table);

  const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map(row => row.name));
  const sessionColumns = new Set(db.prepare('PRAGMA table_info(sessions)').all().map(row => row.name));
  assert.ok(userColumns.has('auth_epoch'), 'restored users table is missing auth_epoch');
  assert.ok(sessionColumns.has('auth_epoch'), 'restored sessions table is missing auth_epoch');

  const auditLogsType = db.prepare("SELECT type FROM sqlite_master WHERE name='audit_logs'").get()?.type;
  assert.equal(auditLogsType,'table','audit_logs must remain a physical table for D1 batch and export semantics');
  const migrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  assert.ok(migrations.length >= 40, 'restored local database must include twelve-symbol, audit-retention, auth, assignment, batch-retirement and Owner singleton migrations');
  for (const name of [
    '0031_seed_global_winrate_50.sql',
    '0032_koin_max_stake_50000.sql',
    '0030_koin_canonical_market_reference_symbols.sql',
    '0033_retire_batch_policy_writes.sql',
    '0035_auth_session_generation.sql',
    '0038_koin_market_master_v3_symbols.sql',
    '0039_admin_user_assignments.sql',
    '0040_retire_batch_quota_write_paths.sql',
    '0041_owner_singleton_constraint.sql',
    '0042_audit_request_context_retention.sql',
    '0043_expand_koin_market_symbol_master_to_12.sql'
  ]) assert.ok(migrations.some(row => row.name === name), 'restored local D1 is missing required migration: ' + name);
  assert.equal(migrations.at(-1)?.name, '0043_expand_koin_market_symbol_master_to_12.sql',
    'integrated local schema must include the final canonical twelve-symbol migration');

  const userCount = Number(db.prepare('SELECT COUNT(*) AS count FROM users').get().count);
  assert.ok(userCount > 0, 'production snapshot must preserve user records');

  const ownerUniqueIndex = db.prepare("SELECT sql FROM sqlite_master WHERE type='index' AND name='ux_users_single_owner_role'").get()?.sql || '';
  assert.match(ownerUniqueIndex, /CREATE UNIQUE INDEX/i, 'restored D1 must enforce a unique Owner role index');
  assert.match(ownerUniqueIndex, /WHERE role = 'owner'/i, 'Owner uniqueness must be scoped only to Owner rows');
  const ownerCount = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='owner'").get().count);
  assert.ok(ownerCount <= 1, 'restored D1 must contain at most one Owner identity');
  const ownerGuardSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='owner_guard'").get()?.sql || '';
  assert.match(ownerGuardSchema, /singleton_id INTEGER PRIMARY KEY/i, 'owner_guard must retain its singleton primary key');
  assert.match(ownerGuardSchema, /CHECK\s*\(\s*singleton_id\s*=\s*1\s*\)/i, 'owner_guard must constrain singleton_id to 1');
  const ownerGuardCount = Number(db.prepare('SELECT COUNT(*) AS count FROM owner_guard').get().count);
  assert.ok(ownerGuardCount <= 1, 'restored D1 must contain at most one owner_guard row');
  if (ownerGuardCount === 1) {
    const guardedOwnerCount = Number(db.prepare("SELECT COUNT(*) AS count FROM owner_guard g JOIN users u ON u.id=g.owner_user_id WHERE g.singleton_id=1 AND u.role='owner'").get().count);
    assert.equal(guardedOwnerCount, 1, 'owner_guard must identify the single Owner identity');
  }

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
  const approvedSymbols = ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];
  const historicalSymbols = ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc'];
  for (const symbol of [...approvedSymbols,...historicalSymbols]) {
    assert.ok(roundSchema.includes("'" + symbol + "'"), 'canonical or historical symbol missing from restored schema: ' + symbol);
  }
  const canonicalSymbolInsert = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_canonical_symbols_only_insert'").get()?.sql || '';
  assert.match(canonicalSymbolInsert,/KOIN_ROUND_SYMBOL_NOT_ALLOWED/);
  for (const symbol of approvedSymbols) assert.ok(canonicalSymbolInsert.includes("'" + symbol + "'"));
  for (const symbol of historicalSymbols) assert.equal(canonicalSymbolInsert.includes("'" + symbol + "'"),false);

  const marketRows = db.prepare('SELECT symbol,category,provider_name,provider_symbol,provider_mapping_status,pip_size,max_spread_pips,availability_status,resolution_5m_enabled,is_catalog_fixed,sort_order FROM koin_market_instruments ORDER BY sort_order').all();
  assert.deepEqual(marketRows.map(row=>row.symbol),approvedSymbols,'restored market master must contain exact twelve-symbol order');
  assert.equal(marketRows.filter(row=>row.category==='METALS').length,2);
  assert.equal(marketRows.filter(row=>row.category==='FOREX').length,4);
  assert.equal(marketRows.filter(row=>row.category==='CRYPTO').length,6);
  assert.ok(marketRows.filter(row=>row.symbol!=='BTCEUR').every(row=>row.provider_mapping_status==='UNVERIFIED'&&row.availability_status==='UNAVAILABLE'));
  assert.equal(marketRows.find(row=>row.symbol==='BTCEUR').provider_mapping_status,'PENDING_VERIFICATION');
  assert.equal(marketRows.find(row=>row.symbol==='BTCEUR').availability_status,'UNAVAILABLE');
  assert.ok(marketRows.filter(row=>['AUDUSD','EURUSD','GBPUSD','NZDUSD'].includes(row.symbol)).every(row=>row.pip_size==='0.0001'&&row.max_spread_pips===null));
  assert.ok(marketRows.filter(row=>!['AUDUSD','EURUSD','GBPUSD','NZDUSD'].includes(row.symbol)).every(row=>row.pip_size===null&&row.max_spread_pips===null));
  assert.ok(marketRows.every(row=>row.resolution_5m_enabled===0&&row.is_catalog_fixed===1));
  const btcEur = marketRows.find(row=>row.symbol==='BTCEUR');
  assert.equal(btcEur.provider_name,'KRAKEN');
  assert.equal(btcEur.provider_symbol,null);

  const stakeTrigger = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'").get()?.sql || '';
  assert.match(stakeTrigger,/NEW[.]stake_cents > 5000000/);
  const policyDistributionTrigger = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_policy_distribution_probability_only'").get()?.sql || '';
  assert.match(policyDistributionTrigger,/NEW[.]distribution_mode IS NOT 'PROBABILITY'/);
  const probabilityOnlyInsert = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_policy_versions_probability_only_insert'").get()?.sql || '';
  assert.match(probabilityOnlyInsert,/BATCH_QUOTA_RETIRED/);
  const roundProbabilityOnlyInsert = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_rounds_probability_only_insert'").get()?.sql || '';
  assert.match(roundProbabilityOnlyInsert,/BATCH_QUOTA_RETIRED/);
  const retiredBatchInsert = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_policy_batches_retired_insert'").get()?.sql || '';
  const retiredBatchUpdate = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_policy_batches_retired_update'").get()?.sql || '';
  assert.match(retiredBatchInsert,/KOIN_POLICY_BATCHES_RETIRED/);
  assert.match(retiredBatchUpdate,/KOIN_POLICY_BATCHES_RETIRED/);
  const assignmentIndex = db.prepare("SELECT sql FROM sqlite_master WHERE type='index' AND name='ux_admin_user_one_active_assignment'").get()?.sql || '';
  assert.match(assignmentIndex,/WHERE status='ACTIVE'/);
  const assignmentCount = Number(db.prepare('SELECT COUNT(*) AS count FROM admin_user_assignments').get().count);
  const koinAccountCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_accounts').get().count);
  const ledgerCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').get().count);
  const roundCount = Number(db.prepare('SELECT COUNT(*) AS count FROM koin_rounds').get().count);

  console.log('BACKUP_RESTORE_VERIFIED: PASS');
  console.log('RESTORED_LOCAL_MIGRATION_HISTORY: PASS');
  console.log('RESTORED_LOCAL_INTEGRITY_CHECK: PASS');
  console.log('RESTORED_LOCAL_FOREIGN_KEYS: PASS');
  console.log('TWELVE_SYMBOL_KOIN_SCHEMA: PASS');
  console.log('TWELVE_SYMBOL_MARKET_MASTER: PASS');
  console.log('MARKET_FEEDS_UNVERIFIED_AND_DISABLED: PASS');
  console.log('AUDIT_LOGS_PHYSICAL_TABLE: PASS');
  console.log('KOIN_MAX_STAKE_50000: PASS');
  console.log('BATCH_POLICY_RETIREMENT: PASS');
  console.log('PROBABILITY_ONLY_WRITE_GUARDS: PASS');
  console.log('ADMIN_MEMBER_ASSIGNMENT_SCHEMA: PASS');
  console.log('OWNER_SINGLETON_CONSTRAINT: PASS');
  console.log('OWNER_GUARD_SINGLETON: PASS');
  console.log('OWNER_GUARD_ROWS: ' + ownerGuardCount);
  console.log('OWNER_IDENTITY_ROWS: ' + ownerCount);
  console.log('ADMIN_MEMBER_ASSIGNMENT_ROWS: ' + assignmentCount);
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
