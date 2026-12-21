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
    'users','sessions','owner_guard','d1_migrations','admin_user_assignments','audit_ip_retention_runs','koin_market_cache','koin_market_cache_legacy_4_symbol','koin_market_usage_daily','koin_accounts','koin_admin_operations','koin_ledger',
    'koin_policy_versions','koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds'
  ]) assert.ok(tables.has(table), 'restored D1 is missing required table: ' + table);

  const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map(row => row.name));
  const sessionColumns = new Set(db.prepare('PRAGMA table_info(sessions)').all().map(row => row.name));
  assert.ok(userColumns.has('auth_epoch'), 'restored users table is missing auth_epoch');
  assert.ok(sessionColumns.has('auth_epoch'), 'restored sessions table is missing auth_epoch');

  const migrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  assert.ok(migrations.length >= 39, 'restored local database must include the Revision 6 Market Master cache migration 0039');
  for (const name of [
    '0031_seed_global_winrate_50.sql',
    '0032_koin_max_stake_50000.sql',
    '0033_retire_batch_policy_writes.sql',
    '0035_auth_session_generation.sql',
    '0036_admin_user_assignment_and_koin_production.sql',
    '0037_audit_ip_retention_90_days.sql',
    '0038_koin_market_master_v3_symbols.sql',
    '0039_market_cache_master_v3_symbols.sql'
  ]) assert.ok(migrations.some(row => row.name === name), 'restored local D1 is missing required migration: ' + name);
  assert.equal(migrations.at(-1)?.name, '0039_market_cache_master_v3_symbols.sql',
    'Revision 6 Market cache migration 0039 must be the latest restored migration');

  for (const triggerName of ['audit_ip_retention_runs_no_update','audit_ip_retention_runs_no_delete','audit_logs_no_update']) {
    const triggerSql=db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name=?").get(triggerName)?.sql||'';
    assert.ok(triggerSql,'restored D1 is missing privacy retention trigger: '+triggerName);
  }

  const owners=db.prepare("SELECT id,status FROM users WHERE role='owner'").all();
  const ownerGuard=db.prepare('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1').get();
  if(owners.length===0&&!ownerGuard){
    // A pre-release production snapshot legitimately has no Owner until the new
    // Worker is deployed and the first secret-backed Owner login provisions it.
    console.log('OWNER_SINGLETON: PENDING_BOOTSTRAP');
  }else{
    assert.equal(owners.length,1,'restored snapshot must contain exactly one Owner identity');
    assert.equal(owners[0].status,'ACTIVE','the singleton Owner must be active');
    assert.ok(ownerGuard,'restored snapshot must contain Owner singleton guard');
    assert.equal(ownerGuard.owner_user_id,owners[0].id,'Owner guard must point to the sole active Owner');
    console.log('OWNER_SINGLETON: PASS');
  }

  const assignmentIndex=db.prepare("SELECT sql FROM sqlite_master WHERE type='index' AND name='ux_admin_user_one_active_assignment'").get()?.sql||'';
  assert.match(assignmentIndex,/WHERE status='ACTIVE'/);
  for(const triggerName of ['admin_user_assignment_validate_insert','admin_user_assignment_validate_release','admin_user_assignment_no_delete','koin_admin_operation_validate_user']){
    const triggerSql=db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name=?").get(triggerName)?.sql||'';
    assert.ok(triggerSql,'restored D1 is missing required trigger: '+triggerName);
    if(triggerName==='koin_admin_operation_validate_user')assert.match(triggerSql,/KOIN_TARGET_USER_NOT_ASSIGNED/);
  }
  const invalidAssignments=Number(db.prepare(`SELECT COUNT(*) AS count FROM admin_user_assignments a
    LEFT JOIN users admin_actor ON admin_actor.id=a.admin_id
    LEFT JOIN users member ON member.id=a.user_id
    WHERE a.status='ACTIVE' AND (admin_actor.role IS NOT 'admin' OR admin_actor.status IS NOT 'ACTIVE' OR member.role IS NOT 'user')`).get().count);
  assert.equal(invalidAssignments,0,'active assignments must have an active Admin and Member target');

  const balanceMismatches=Number(db.prepare(`SELECT COUNT(*) AS count FROM koin_accounts a
    WHERE a.available_cents<>COALESCE((SELECT SUM(l.delta_available_cents) FROM koin_ledger l WHERE l.user_id=a.user_id),0)
       OR a.reserved_cents<>COALESCE((SELECT SUM(l.delta_reserved_cents) FROM koin_ledger l WHERE l.user_id=a.user_id),0)`).get().count);
  assert.equal(balanceMismatches,0,'Koin balances must reconcile with append-only ledger');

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
  for (const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']) {
    assert.ok(roundSchema.includes(symbol), 'Market Master v3.0 symbol missing from restored schema: ' + symbol);
  }
  for (const historical of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc']) {
    assert.ok(roundSchema.includes(historical), 'historical round symbol must remain readable: ' + historical);
  }

  const marketCacheSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_market_cache'").get()?.sql || '';
  for (const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']) {
    assert.ok(marketCacheSchema.includes("'" + symbol + "'"), 'Market cache must accept canonical symbol: ' + symbol);
  }
  for (const legacy of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc']) {
    assert.ok(!marketCacheSchema.includes(legacy), 'New market cache must reject legacy symbol: ' + legacy);
  }
  const archivedCache = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='koin_market_cache_legacy_4_symbol'").get();
  assert.ok(archivedCache, 'legacy market cache must remain preserved for audit/history');

  const stakeTrigger = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'").get()?.sql || '';
  assert.match(stakeTrigger,/NEW[.]stake_cents\s*>\s*5000000/);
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
  console.log('RESTORED_LOCAL_MIGRATION_HISTORY: PASS');
  console.log('RESTORED_LOCAL_INTEGRITY_CHECK: PASS');
  console.log('RESTORED_LOCAL_FOREIGN_KEYS: PASS');
  console.log('CANONICAL_KOIN_SYMBOL_SCHEMA: PASS');
  console.log('MARKET_CACHE_MASTER_V3: PASS');
  console.log('KOIN_MAX_STAKE_50000: PASS');
  console.log('ADMIN_ASSIGNMENT_EXCLUSIVITY: PASS');
  console.log('KOIN_ASSIGNMENT_SCOPE: PASS');
  console.log('KOIN_LEDGER_RECONCILIATION: PASS');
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
