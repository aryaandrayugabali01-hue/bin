import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/biner-v89-artifact-rollback.yml', import.meta.url), 'utf8');
const deployWorkflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
const verifier = await readFile(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url), 'utf8');

const globalPolicyMigration = await readFile(new URL('../migrations/0029_global_winrate_requires_explicit_admin_configuration.sql', import.meta.url), 'utf8');
const rollbackWorkflow = workflow;
const retentionCapture = await readFile(new URL('../scripts/capture-d1-time-travel-retention.mjs', import.meta.url), 'utf8');
const { summarizeWorkerPlan } = await import('../scripts/capture-d1-time-travel-retention.mjs');
const productionSnapshotVerifierPath = fileURLToPath(new URL('../scripts/verify-production-0028-snapshot.mjs', import.meta.url));

function runProductionSnapshotVerifier(snapshotSql) {
  const directory = mkdtempSync(join(tmpdir(), 'biner-production-0028-snapshot-'));
  const snapshotPath = join(directory, 'production-0028.sql');
  writeFileSync(snapshotPath, snapshotSql);
  try {
    return spawnSync(process.execPath, [productionSnapshotVerifierPath], {
      encoding: 'utf8',
      env: { ...process.env, BINER_PRODUCTION_D1_SNAPSHOT_SQL: snapshotPath }
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('production 0028 snapshot verifier accepts preserved accounts when all historical actors are CLOSED', () => {
  const snapshot = [
    'PRAGMA foreign_keys=ON;',
    'CREATE TABLE d1_migrations(id INTEGER PRIMARY KEY,name TEXT NOT NULL,applied_at TEXT NOT NULL);',
    "INSERT INTO d1_migrations(id,name,applied_at) VALUES(28,'0028_winrate_multiplier_contract.sql','2026-12-01T00:00:00.000Z');",
    'CREATE TABLE users(id TEXT PRIMARY KEY,role TEXT NOT NULL,status TEXT NOT NULL);',
    "INSERT INTO users(id,role,status) VALUES('closed-admin','admin','CLOSED');",
    "INSERT INTO users(id,role,status) VALUES('closed-member','user','CLOSED');",
    'CREATE TABLE sessions(id TEXT PRIMARY KEY,user_id TEXT);',
    'CREATE TABLE owner_guard(singleton_id INTEGER PRIMARY KEY,owner_user_id TEXT);',
    'CREATE TABLE koin_accounts(user_id TEXT PRIMARY KEY);',
    'CREATE TABLE koin_ledger(id TEXT PRIMARY KEY,event_type TEXT);'
  ].join(String.fromCharCode(10));
  const result = runProductionSnapshotVerifier(snapshot);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /PRODUCTION_D1_READ_ONLY_SNAPSHOT: PASS/);
  assert.match(result.stdout, /PRODUCTION_ACTIVE_ADMIN_COUNT: 0/);
  assert.match(result.stdout, /PRODUCTION_ACTIVE_MEMBER_COUNT: 0/);
  assert.match(result.stdout, /PRODUCTION_CLOSED_ADMIN_COUNT: 1/);
  assert.match(result.stdout, /PRODUCTION_CLOSED_MEMBER_COUNT: 1/);
});

test('migration 0029 does not invent an initial numeric Global Winrate', () => {
  assert.match(globalPolicyMigration, /preserve migration slot 0029/i);
  assert.doesNotMatch(globalPolicyMigration, /\bINSERT\s+INTO\s+koin_policy_versions\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\bINSERT\s+INTO\s+koin_policy_audit\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\b5000\b|50(?:\.00)?%/i);
});


test('snapshot export and deployed Worker artifact use read-only Cloudflare API steps', async () => {
  const artifactFetcher = await readFile(new URL('../scripts/fetch-deployed-worker-v89-artifact.mjs', import.meta.url), 'utf8');
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN \|\| secrets\.CF_API_TOKEN \|\| secrets\.CLOUDFLARE_TOKEN/);
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.match(workflow, /node scripts\/fetch-deployed-worker-v89-artifact[.]mjs/);
  assert.match(artifactFetcher, /dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b/);
  assert.match(artifactFetcher, /da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7/);
  assert.match(artifactFetcher, /include=modules/);
  assert.match(artifactFetcher, /content_base64/);
  assert.match(artifactFetcher, /createHash\('sha256'\)/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});

test('D1 Time Travel bookmark and account backup-retention evidence are captured read-only', () => {
  assert.ok(rollbackWorkflow.includes('Capture D1 Time Travel and backup retention evidence (read-only)'));
  assert.ok(rollbackWorkflow.includes('node scripts/capture-d1-time-travel-retention.mjs'));
  assert.ok(rollbackWorkflow.includes('wrangler-d1-export.private.log'));
  assert.ok(rollbackWorkflow.includes('>"$EXPORT_DIAGNOSTICS" 2>&1'));
  assert.ok(rollbackWorkflow.includes('Verify live Owner authentication mode and singleton state (read-only)'));
  assert.ok(rollbackWorkflow.includes('node scripts/check-owner-secrets.mjs'));
  assert.ok(rollbackWorkflow.includes('continue-on-error: true'));
  assert.ok(rollbackWorkflow.includes('Record Owner authentication release blocker'));
  assert.ok(retentionCapture.includes('time_travel/bookmark'));
  assert.ok(retentionCapture.includes('/subscriptions'));
  assert.ok(retentionCapture.includes("method: 'GET'"));
  assert.ok(!retentionCapture.includes("method: 'POST'"));
  assert.ok(!retentionCapture.includes("method: 'PUT'"));
  assert.ok(!retentionCapture.includes("method: 'DELETE'"));
  assert.deepEqual(
    summarizeWorkerPlan([{ state:'Paid', rate_plan:{ id:'workers_paid', public_name:'Workers Paid' } }]),
    { plan:'Workers Paid', retentionDays:30, source:'CLOUDFLARE_ACCOUNT_SUBSCRIPTION' }
  );
  assert.deepEqual(
    summarizeWorkerPlan([{ state:'Paid', rate_plan:{ id:'workers_free', public_name:'Workers Free' } }]),
    { plan:'Workers Free', retentionDays:7, source:'CLOUDFLARE_ACCOUNT_SUBSCRIPTION' }
  );
  assert.equal(summarizeWorkerPlan([]).retentionDays, null);
});

test('snapshot restore and current migration history run local-only after production export', () => {
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /npm run db:local/);
  assert.match(workflow, /wrangler d1 export biner-db --local/);
  assert.match(workflow, /ref: \$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.sha \}\}/);
  assert.match(workflow, /Remove production snapshot and deployed-v89 artifact from ephemeral runner/);
});

test('restored snapshot verifier requires auth, Market Master, assignment, retirement and Dipay Top Up 0041', () => {
  assert.match(verifier, /PRAGMA integrity_check/);
  assert.match(verifier, /PRAGMA foreign_key_check/);
  assert.match(verifier, /0035_auth_session_generation\.sql/);
  assert.match(verifier, /0038_koin_market_master_v3_symbols\.sql/);
  assert.match(verifier, /0041_koin_topup_qris\.sql/);
  assert.match(verifier, /TOPUP_CREDIT/);
  assert.match(verifier, /effective_at<=/);
  assert.match(verifier, /global-winrate-default-50-20261218/);
  assert.match(verifier, /POLICY_ENABLED/);
  assert.match(verifier, /NEW\[\.\]stake_cents > 5000000/);
  for (const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']) {
    assert.ok(verifier.includes(symbol), 'restore verifier must check canonical symbol ' + symbol);
  }
  assert.match(verifier, /BACKUP_RESTORE_VERIFIED: PASS/);
  assert.match(verifier, /ADMIN_MEMBER_ASSIGNMENT_SCHEMA: PASS/);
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
      41:'0041_koin_topup_qris.sql'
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
    'CREATE TABLE sessions(id TEXT PRIMARY KEY, user_id TEXT, auth_epoch INTEGER NOT NULL DEFAULT 0);',
    'CREATE TABLE d1_migrations(id INTEGER PRIMARY KEY, name TEXT, applied_at TEXT);',
    'CREATE TABLE koin_accounts(user_id TEXT);',
    'CREATE TABLE koin_admin_operations(id TEXT);',
    "CREATE TABLE koin_ledger(id TEXT,event_type TEXT CHECK(event_type IN ('PROVISION','TOPUP_CREDIT','ROUND_RESERVED','ROUND_SETTLED_WIN','ROUND_SETTLED_LOSS')));",
    'CREATE TABLE koin_topup_orders(id TEXT PRIMARY KEY,provider_ref TEXT,provider_status TEXT);',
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
    "CREATE TABLE koin_rounds(id TEXT PRIMARY KEY, stake_cents INTEGER, symbol TEXT CHECK(symbol IN ('XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD','BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc')),distribution_mode TEXT,batch_id TEXT,batch_position INTEGER);",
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

test('restore verifier does not seed Global Winrate when only an active Owner exists', () => {
  const result = runRestoreVerifier('','owner');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_STATE: NOT_CONFIGURED/);
  assert.match(result.stdout, /GLOBAL_WINRATE_SEED_50: NO_ACTIVE_ADMIN_ACTOR/);
  assert.match(result.stdout, /ACTIVE_ADMIN_ACTOR_COUNT: 0/);
});

test('restore verifier rejects a Global 50 percent seed attributed to Owner', () => {
  const result = runRestoreVerifier('seed','owner');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /first Global Winrate seed must be attributed to an Admin, never Owner/);
});

test('restore verifier rejects a missing Global policy when an active Admin exists', () => {
  const result = runRestoreVerifier('');
  assert.notEqual(result.status, 0);
  assert.ok(result.stderr.includes('an active Admin with no prior Global policy must receive the approved 50% seed'));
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

test('audit and unified candidate sentinels trigger the isolated exact-head restore workflow', () => {
  assert.match(workflow, /on:\s*\n\s*workflow_dispatch:\s*\n\s*push:/);
  assert.match(workflow, /audit\/gate0-v11/);
  assert.match(workflow, /qa\/biner-v11-12-symbols-qris-sync-20261224/);
  assert.match(workflow, /run331-restore-rehearsal\.trigger/);
  assert.match(workflow, /run166-v89-artifact-rollback\.trigger/);
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.match(workflow, /node scripts\/fetch-deployed-worker-v89-artifact[.]mjs/);
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});

test('restore rehearsal PR trigger is limited to one audit sentinel branch', () => {
  // The one-file sentinel is never merged; the workflow checks out the exact triggering candidate commit.
  assert.match(workflow, /pull_request:\s*\n\s*branches:\s*\n\s*-\s*main\s*\n\s*paths:\s*\n\s*-\s*docs\/gate0\/evidence\/run331-restore-rehearsal\.trigger/);
  assert.match(workflow, /github\.head_ref == 'audit\/restore-trigger-run331'/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});

test('production rollback rehearsal uses the exact active v89 module bytes and restored D1 snapshot', async () => {
  const artifactFetcher = await readFile(new URL('../scripts/fetch-deployed-worker-v89-artifact.mjs', import.meta.url), 'utf8');
  assert.match(workflow, /Fetch exact active production Worker v89 artifact \(read-only\)/);
  assert.match(workflow, /BINER_V89_ARTIFACT_PATH/);
  assert.match(workflow, /BINER_V89_ARTIFACT_METADATA_PATH/);
  assert.match(workflow, /BINER_PRODUCTION_D1_SNAPSHOT_SQL/);
  assert.match(workflow, /Run exact-head candidate and deployed-v89 rollback regression suite/);
  assert.match(workflow, /Remove production snapshot and deployed-v89 artifact from ephemeral runner/);
  assert.match(artifactFetcher, /dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b/);
  assert.match(artifactFetcher, /da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7/);
});

test('Cloudflare token is scoped only to read-only snapshot, Time Travel, Owner preflight and Worker fetch steps', () => {
  const jobStart = workflow.indexOf('  restore-and-acceptance:');
  const stepsStart = workflow.indexOf('    steps:', jobStart);
  assert.ok(jobStart >= 0 && stepsStart > jobStart);
  assert.doesNotMatch(workflow.slice(jobStart, stepsStart), /CLOUDFLARE_API_TOKEN|CF_API_TOKEN|CLOUDFLARE_TOKEN/);
  const steps = workflow.slice(stepsStart);
  function step(name) {
    const start = steps.indexOf('      - name: ' + name);
    assert.ok(start >= 0, 'missing workflow step: ' + name);
    const next = steps.indexOf('\n      - name:', start + 1);
    return steps.slice(start, next < 0 ? undefined : next);
  }
  const namedSteps = [...steps.matchAll(/^      - name: (.+)$/gm)];
  const tokenStepNames = namedSteps.filter((match, index) => {
    const end = namedSteps[index + 1]?.index ?? steps.length;
    return /CLOUDFLARE_API_TOKEN:\s*\$\{\{\s*secrets\./.test(steps.slice(match.index, end));
  }).map(match => match[1]);
  assert.deepEqual(tokenStepNames, [
    'Export production D1 snapshot (read-only)',
    'Capture D1 Time Travel and backup retention evidence (read-only)',
    'Verify live Owner authentication mode and singleton state (read-only)',
    'Fetch exact active production Worker v89 artifact (read-only)'
  ]);
  assert.match(step('Export production D1 snapshot (read-only)'), /CLOUDFLARE_API_TOKEN/);
  assert.match(step('Fetch exact active production Worker v89 artifact (read-only)'), /CLOUDFLARE_API_TOKEN/);
  const installStep = step('Install exact candidate dependencies');
  assert.match(installStep, /CLOUDFLARE_API_TOKEN:\s*''/);
  assert.match(installStep, /CF_API_TOKEN:\s*''/);
  assert.match(installStep, /CLOUDFLARE_TOKEN:\s*''/);
  const regressionStep = step('Run exact-head candidate and deployed-v89 rollback regression suite');
  assert.doesNotMatch(regressionStep, /secrets\./);
  assert.match(regressionStep, /CLOUDFLARE_API_TOKEN:\s*''/);
  assert.match(regressionStep, /CF_API_TOKEN:\s*''/);
  assert.match(regressionStep, /CLOUDFLARE_TOKEN:\s*''/);
});

test('production deployment uses a least-privilege token and deploys schema-aware Worker before remote D1 migrations', () => {
  const jobStart = deployWorkflow.indexOf('  deploy-production:');
  const stepsStart = deployWorkflow.indexOf('    steps:', jobStart);
  assert.ok(jobStart >= 0 && stepsStart > jobStart,
    'manual production deployment job and its steps must exist');
  assert.doesNotMatch(deployWorkflow.slice(jobStart, stepsStart),
    /CLOUDFLARE_API_TOKEN|CF_API_TOKEN|CLOUDFLARE_TOKEN/,
    'Cloudflare credentials must not be available at production job scope');

  const steps = deployWorkflow.slice(stepsStart);
  function step(name) {
    const start = steps.indexOf('      - name: ' + name);
    assert.ok(start >= 0, 'missing production deployment step: ' + name);
    const next = steps.indexOf('\n      - name:', start + 1);
    return steps.slice(start, next < 0 ? undefined : next);
  }

  const credential = step('Detect Cloudflare deployment credential');
  const ownerPreflight = step('Verify Owner authentication mode and singleton state before production deployment');
  const install = step('Install dependencies');
  const workerDeploy = step('Deploy schema-aware Worker before production D1 migrations');
  const d1Migrations = step('Apply pending D1 production migrations after Worker deployment');
  assert.match(credential, /secrets\.CLOUDFLARE_API_TOKEN \|\| secrets\.CF_API_TOKEN \|\| secrets\.CLOUDFLARE_TOKEN/);
  assert.match(ownerPreflight, /CLOUDFLARE_API_TOKEN/);
  assert.match(workerDeploy, /CLOUDFLARE_API_TOKEN/);
  assert.match(d1Migrations, /CLOUDFLARE_API_TOKEN/);
  assert.doesNotMatch(install, /CLOUDFLARE_API_TOKEN|CF_API_TOKEN|CLOUDFLARE_TOKEN/,
    'dependency installation must not inherit the Cloudflare production token');
  assert.match(workerDeploy, /steps\.cloudflare-token\.outputs\.available == 'true'/);
  assert.match(d1Migrations, /steps\.cloudflare-token\.outputs\.available == 'true'/);
  assert.ok(steps.indexOf('Deploy schema-aware Worker before production D1 migrations') <
    steps.indexOf('Apply pending D1 production migrations after Worker deployment'),
    'schema-aware Worker must be deployed before remote D1 migrations');

  assert.match(deployWorkflow, /inputs\.release_authorized == 'YES'/);
  assert.match(deployWorkflow, /inputs\.approve_d1_migrations == 'YES'/);
  assert.match(deployWorkflow, /inputs\.approve_worker_deploy == 'YES'/);
});
