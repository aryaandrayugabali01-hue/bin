import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
const verifier = await readFile(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url), 'utf8');

const globalPolicyMigration = await readFile(new URL('../migrations/0029_global_winrate_requires_explicit_admin_configuration.sql', import.meta.url), 'utf8');
const ownerSingletonMigration = await readFile(new URL('../migrations/0041_owner_singleton_constraint.sql', import.meta.url), 'utf8');

test('migration 0029 does not invent an initial numeric Global Winrate', () => {
  assert.match(globalPolicyMigration, /preserve migration slot 0029/i);
  assert.doesNotMatch(globalPolicyMigration, /\bINSERT\s+INTO\s+koin_policy_versions\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\bINSERT\s+INTO\s+koin_policy_audit\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\b5000\b|50(?:\.00)?%/i);
});


test('snapshot workflow uses a supported Semgrep scan command', () => {
  assert.ok(workflow.includes('semgrep scan --config p/security-audit --error --metrics=off .'));
  assert.equal(workflow.includes('semgrep scan --no-suppress-errors'), false);
});

test('snapshot workflow uses supported Cloudflare token fallback and exports production read-only', () => {
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN \|\| secrets\.CF_API_TOKEN \|\| secrets\.CLOUDFLARE_TOKEN/);
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /CLOUDFLARE_D1_BACKUP_TOKEN/);
});

test('snapshot restore and exact candidate migration history run local-only after production export', () => {
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /npm run db:local/);
  assert.match(workflow, /wrangler d1 export biner-db --local/);
  assert.match(workflow, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(workflow, /Remove production snapshot files from ephemeral runner/);
});

test('restored snapshot verifier requires the four-symbol schema, auth epoch, assignment, batch retirement and Owner singleton constraint', () => {
  assert.match(verifier, /PRAGMA integrity_check/);
  assert.match(verifier, /PRAGMA foreign_key_check/);
  assert.match(verifier, /0035_auth_session_generation\.sql/);
  assert.match(verifier, /0030_koin_canonical_market_reference_symbols\.sql/);
  assert.match(verifier, /0038_koin_market_master_v3_symbols\.sql/);
  assert.match(verifier, /effective_at<=/);
  assert.match(verifier, /global-winrate-default-50-20261218/);
  assert.match(verifier, /POLICY_ENABLED/);
  assert.match(verifier, /NEW\[\.\]stake_cents > 5000000/);
  for (const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc']) {
    assert.ok(verifier.includes(symbol), 'restore verifier must check approved or historical symbol ' + symbol);
  }
  assert.match(verifier, /BACKUP_RESTORE_VERIFIED: PASS/);
  assert.match(verifier, /ADMIN_MEMBER_ASSIGNMENT_SCHEMA: PASS/);
  assert.match(verifier, /0041_owner_singleton_constraint\.sql/);
  assert.match(verifier, /ux_users_single_owner_role/);
  assert.match(verifier, /OWNER_SINGLETON_CONSTRAINT: PASS/);
  assert.match(verifier, /owner_guard/);
  assert.match(verifier, /OWNER_GUARD_SINGLETON: PASS/);
});


const verifierPath = fileURLToPath(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url));

function buildRestoreSnapshotSql(policyInsert = 'seed', actorRole = 'admin') {
  const migrationIds = [...Array.from({ length: 33 }, (_, index) => index + 1), 35, 38, 39, 40, 41];
  const migrations = migrationIds.map(id => {
    const names = {
      30:'0030_koin_canonical_market_reference_symbols.sql',
      31:'0031_seed_global_winrate_50.sql',
      32:'0032_koin_max_stake_50000.sql',
      33:'0033_retire_batch_policy_writes.sql',
      35:'0035_auth_session_generation.sql',
      38:'0038_koin_market_master_v3_symbols.sql',
      39:'0039_admin_user_assignments.sql',
      40:'0040_retire_batch_quota_write_paths.sql',
      41:'0041_owner_singleton_constraint.sql'
    };
    const name = names[id] || 'migration_' + String(id).padStart(4, '0') + '.sql';
    return "INSERT INTO d1_migrations(id,name,applied_at) VALUES(" + id + ",'" + name + "','2026-12-18T00:00:00.000Z');";
  }).join('\n');

  const seed = policyInsert === 'seed'
    ? `
      INSERT INTO koin_policy_versions(
        id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,
        effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
      ) VALUES(
        'global-winrate-default-50-20261218','GLOBAL',NULL,1,5000,'PROBABILITY',NULL,1,
        '2026-12-18T00:00:00.000Z',NULL,'Initial Global 50 percent','qa-admin','${actorRole}',
        'system-default-global-winrate-50-20261218','2026-12-18T00:00:00.000Z'
      );
      INSERT INTO koin_policy_audit(
        id,event_type,actor_user_id,actor_role,scope,target_user_id,version_before,version_after,
        before_json,after_json,reason,effective_at,request_id,created_at
      ) VALUES(
        'audit-global-winrate-default-50-20261218','POLICY_ENABLED','qa-admin','${actorRole}','GLOBAL',NULL,NULL,1,
        '{}','{"targetWinrate":50}','Initial Global 50 percent','2026-12-18T00:00:00.000Z',
        'system-default-global-winrate-50-20261218','2026-12-18T00:00:00.000Z'
      );
    `
    : policyInsert;

  return [
    'PRAGMA foreign_keys=ON;',
    'CREATE TABLE users(id TEXT PRIMARY KEY, role TEXT, status TEXT, auth_epoch INTEGER NOT NULL DEFAULT 0);',
    ownerSingletonMigration,
    'CREATE TABLE owner_guard(singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1), owner_user_id TEXT NOT NULL REFERENCES users(id));',
    'CREATE TABLE sessions(id TEXT PRIMARY KEY, user_id TEXT, auth_epoch INTEGER NOT NULL DEFAULT 0);',
    'CREATE TABLE d1_migrations(id INTEGER PRIMARY KEY, name TEXT, applied_at TEXT);',
    'CREATE TABLE koin_accounts(user_id TEXT);',
    'CREATE TABLE koin_admin_operations(id TEXT);',
    'CREATE TABLE koin_ledger(id TEXT);',
    `CREATE TABLE koin_policy_versions(
      id TEXT PRIMARY KEY, scope TEXT, target_user_id TEXT, version INTEGER, target_winrate_bp INTEGER,
      distribution_mode TEXT,batch_size INTEGER,is_enabled INTEGER,effective_at TEXT,expires_at TEXT,
      reason TEXT,actor_user_id TEXT,actor_role TEXT,request_id TEXT,created_at TEXT
    );`,
    'CREATE TABLE koin_policy_control(singleton_id INTEGER);',
    `CREATE TABLE koin_policy_audit(
      id TEXT, event_type TEXT,actor_user_id TEXT,actor_role TEXT,scope TEXT,target_user_id TEXT,
      version_before INTEGER,version_after INTEGER,before_json TEXT,after_json TEXT,reason TEXT,
      effective_at TEXT,request_id TEXT,created_at TEXT
    );`,
    'CREATE TABLE koin_policy_batches(id TEXT);',
    'CREATE TABLE admin_user_assignments(id TEXT PRIMARY KEY,user_id TEXT,admin_id TEXT,status TEXT,assigned_at TEXT,assigned_by_id TEXT,released_at TEXT,release_reason TEXT,released_by_role TEXT,released_by_id TEXT);',
    "CREATE UNIQUE INDEX ux_admin_user_one_active_assignment ON admin_user_assignments(user_id) WHERE status='ACTIVE';",
    `CREATE TRIGGER koin_policy_distribution_probability_only BEFORE INSERT ON koin_policy_versions
      WHEN (NEW.scope='GLOBAL' AND (NEW.distribution_mode IS NOT 'PROBABILITY' OR NEW.batch_size IS NOT NULL))
        OR (NEW.scope='PER_USER' AND (NEW.distribution_mode IS NOT NULL OR NEW.batch_size IS NOT NULL))
      BEGIN SELECT RAISE(ABORT,'KOIN_POLICY_DISTRIBUTION_RETIRED'); END;`,
    `CREATE TRIGGER koin_policy_batches_retired_insert BEFORE INSERT ON koin_policy_batches
      BEGIN SELECT RAISE(ABORT,'KOIN_POLICY_BATCHES_RETIRED'); END;`,
    `CREATE TRIGGER koin_policy_batches_retired_update BEFORE UPDATE ON koin_policy_batches
      BEGIN SELECT RAISE(ABORT,'KOIN_POLICY_BATCHES_RETIRED'); END;`,
    `CREATE TRIGGER koin_policy_versions_probability_only_insert BEFORE INSERT ON koin_policy_versions
      WHEN (NEW.scope='GLOBAL' AND (COALESCE(NEW.distribution_mode,'')<>'PROBABILITY' OR NEW.batch_size IS NOT NULL))
        OR (NEW.scope='PER_USER' AND (NEW.distribution_mode IS NOT NULL OR NEW.batch_size IS NOT NULL))
      BEGIN SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED'); END;`,
    "CREATE TABLE koin_rounds(id TEXT PRIMARY KEY, stake_cents INTEGER, symbol TEXT CHECK(symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc')),distribution_mode TEXT,batch_id TEXT,batch_position INTEGER);",
    "CREATE TRIGGER koin_round_canonical_symbols_only_insert BEFORE INSERT ON koin_rounds WHEN NEW.symbol NOT IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD') BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_SYMBOL_NOT_ALLOWED'); END;",
    `CREATE TRIGGER koin_rounds_probability_only_insert BEFORE INSERT ON koin_rounds
      WHEN NEW.distribution_mode<>'PROBABILITY' OR NEW.batch_id IS NOT NULL OR NEW.batch_position IS NOT NULL
      BEGIN SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED'); END;`,
    `CREATE TRIGGER koin_round_validate_stake_bounds BEFORE INSERT ON koin_rounds BEGIN
      SELECT CASE WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 5000000
        THEN RAISE(ABORT,'KOIN_STAKE_OUT_OF_RANGE') END;
    END;`,
    "INSERT INTO users(id,role,status) VALUES('qa-admin','" + actorRole + "','ACTIVE');",
    "INSERT INTO users(id,role,status) VALUES('qa-member','user','ACTIVE');",
    migrations,
    seed
  ].filter(Boolean).join('\n');
}

function runRestoreVerifier(policyInsert = 'seed', actorRole = 'admin') {
  const directory = mkdtempSync(join(tmpdir(), 'biner-restore-verifier-'));
  const snapshotPath = join(directory, 'snapshot.sql');
  writeFileSync(snapshotPath, buildRestoreSnapshotSql(policyInsert, actorRole));
  try {
    return spawnSync(process.execPath, [verifierPath], {
      encoding: 'utf8',
      env: { ...process.env, BINER_RESTORED_D1_SQL: snapshotPath }
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('restore verifier accepts the audited Global 50 percent seed after migration 0031', () => {
  const result = runRestoreVerifier();
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_STATE: CONFIGURED/);
  assert.match(result.stdout, /GLOBAL_WINRATE_SEED_50: PASS/);
  assert.match(result.stdout, /KOIN_MAX_STAKE_50000: PASS/);
});

test('restore verifier preserves an explicitly configured Global policy at a non-hardcoded target', () => {
  const insert = `
    INSERT INTO koin_policy_versions(
      id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,
      effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
    ) VALUES(
      'admin-global-policy-qa','GLOBAL',NULL,1,6500,'PROBABILITY',NULL,1,
      '2000-01-01T00:00:00.000Z',NULL,'Existing approved policy','qa-admin','admin',
      'existing-policy-qa','2026-12-18T00:00:00.000Z'
    );
  `;
  const result = runRestoreVerifier(insert);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_STATE: CONFIGURED/);
  assert.match(result.stdout, /GLOBAL_WINRATE_SEED_50: EXISTING_POLICY_PRESERVED/);
});

test('restore verifier seeds and accepts the audited Global policy when only an active Owner exists', () => {
  const result = runRestoreVerifier('seed','owner');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_STATE: CONFIGURED/);
  assert.match(result.stdout, /GLOBAL_WINRATE_SEED_50: PASS/);
  assert.match(result.stdout, /ACTIVE_PRIVILEGED_ACTOR_COUNT: 1/);
});

test('restore verifier rejects a missing Global policy when an active privileged actor exists', () => {
  const result = runRestoreVerifier('');
  assert.notEqual(result.status, 0);
  assert.ok(result.stderr.includes('active Admin/Owner with no prior Global policy must receive the approved 50% seed'));
});

test('restore verifier rejects the 50 percent seed without its immutable audit event', () => {
  const insert = `
    INSERT INTO koin_policy_versions(
      id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,
      effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
    ) VALUES(
      'global-winrate-default-50-20261218','GLOBAL',NULL,1,5000,'PROBABILITY',NULL,1,
      '2000-01-01T00:00:00.000Z',NULL,'Initial Global 50 percent','qa-admin','admin',
      'system-default-global-winrate-50-20261218','2026-12-18T00:00:00.000Z'
    );
  `;
  const result = runRestoreVerifier(insert);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /initial Global Winrate must have an immutable audit event/);
});

test('audit-branch sentinel triggers only the isolated restore workflow', () => {
  assert.match(workflow, /push:\s*\n\s*branches:\s*\n\s*-\s*audit\/gate0-v11\s*\n\s*-\s*audit\/gate0-v11-run292-restore\s*\n\s*paths:/);
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});

test('restore rehearsal PR trigger is limited to one audit sentinel branch', () => {
  // One-file sentinel is never merged; the workflow checks out current main for local restore.
  assert.match(workflow, /pull_request:\s*\n\s*branches:\s*\n\s*-\s*main\s*\n\s*paths:\s*\n\s*-\s*docs\/gate0\/evidence\/run331-restore-rehearsal\.trigger/);
  assert.match(workflow, /github\.head_ref == 'audit\/restore-trigger-run331'/);
  assert.ok(workflow.includes("github.head_ref == 'audit/gate0-v11-run293-restore'"));
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});
