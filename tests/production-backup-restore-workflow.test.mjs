import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
const verifier = await readFile(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url), 'utf8');

const globalPolicyMigration = await readFile(new URL('../migrations/0029_global_winrate_requires_explicit_admin_configuration.sql', import.meta.url), 'utf8');
const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter(name => /^\d{4}_.+\.sql$/.test(name))
  .sort();

test('migration 0029 does not invent an initial numeric Global Winrate', () => {
  assert.match(globalPolicyMigration, /preserve migration slot 0029/i);
  assert.doesNotMatch(globalPolicyMigration, /\bINSERT\s+INTO\s+koin_policy_versions\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\bINSERT\s+INTO\s+koin_policy_audit\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\b5000\b|50(?:\.00)?%/i);
});


test('snapshot workflow uses supported Cloudflare token fallback and exports production read-only', () => {
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN \|\| secrets\.CF_API_TOKEN \|\| secrets\.CLOUDFLARE_TOKEN/);
  assert.match(workflow, /node scripts\/export-production-d1-snapshot[.]mjs/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /CLOUDFLARE_D1_BACKUP_TOKEN/);
});

test('snapshot restore and current migration history run local-only after production export', () => {
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /npm run db:local/);
  assert.match(workflow, /wrangler d1 export biner-db --local/);
  assert.match(workflow, /ref: \$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.sha \}\}/);
  assert.match(workflow, /Remove production snapshot files from ephemeral runner/);
});

test('restored snapshot verifier requires the complete current migration chain, assignment schema, canonical symbols, seed, stake cap and batch retirement', () => {
  assert.match(verifier, /PRAGMA integrity_check/);
  assert.match(verifier, /PRAGMA foreign_key_check/);
  assert.match(verifier, /0035_auth_session_generation\.sql/);
  assert.match(verifier, /effective_at<=/);
  assert.match(verifier, /global-winrate-default-50-20261218/);
  assert.match(verifier, /role='admin' AND status='ACTIVE'/);
  assert.doesNotMatch(verifier, /role IN \('admin','owner'\)/);
  assert.match(verifier, /POLICY_ENABLED/);
  assert.match(verifier, /NEW\[\.\]stake_cents > 5000000/);
  assert.match(verifier, /BTCUSD/);
  assert.match(verifier, /XAGUSD/);
  assert.match(verifier, /LTCUSD/);
  assert.match(verifier, /BACKUP_RESTORE_VERIFIED: PASS/);
});


const verifierPath = fileURLToPath(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url));

function buildRestoreSnapshotSql(policyInsert = 'seed', actorRole = 'admin') {
  const migrations = migrationNames.map((name, index) =>
    "INSERT INTO d1_migrations(id,name,applied_at) VALUES(" + (index + 1) + ",'" +
    name.replaceAll("'", "''") + "','2026-12-18T00:00:00.000Z');"
  ).join('\n');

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
    'CREATE TABLE admin_user_assignments(id TEXT PRIMARY KEY,user_id TEXT,admin_id TEXT,status TEXT);',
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
    `CREATE TRIGGER koin_policy_distribution_probability_only BEFORE INSERT ON koin_policy_versions
      WHEN (NEW.scope='GLOBAL' AND (NEW.distribution_mode IS NOT 'PROBABILITY' OR NEW.batch_size IS NOT NULL))
        OR (NEW.scope='PER_USER' AND (NEW.distribution_mode IS NOT NULL OR NEW.batch_size IS NOT NULL))
      BEGIN SELECT RAISE(ABORT,'KOIN_POLICY_DISTRIBUTION_RETIRED'); END;`,
    `CREATE TRIGGER koin_policy_batches_retired_insert BEFORE INSERT ON koin_policy_batches
      BEGIN SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED'); END;`,
    `CREATE TRIGGER koin_policy_batches_retired_update BEFORE UPDATE ON koin_policy_batches
      BEGIN SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED'); END;`,
    "CREATE TABLE koin_rounds(id TEXT PRIMARY KEY, stake_cents INTEGER, symbol TEXT CHECK(symbol IN ('XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD')));",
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

test('restore verifier does not require a Global seed when only an active Owner exists', () => {
  const result = runRestoreVerifier('','owner');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_STATE: NOT_CONFIGURED/);
  assert.match(result.stdout, /GLOBAL_WINRATE_SEED_50: NO_ACTIVE_ADMIN_ACTOR/);
  assert.match(result.stdout, /ACTIVE_ADMIN_ACTOR_COUNT: 0/);
});

test('restore verifier rejects a missing Global policy when an active Admin exists', () => {
  const result = runRestoreVerifier('','admin');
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

test('audit and clean-main QA sentinels trigger only the isolated restore workflow', () => {
  assert.match(workflow, /on:\s*\n\s*workflow_dispatch:\s*\n\s*push:\s*\n\s*branches:\s*\n\s*-\s*audit\/gate0-v11\s*\n\s*-\s*qa\/gate0-owner-auth-clean-main-20261224-run468/);
  assert.match(workflow, /paths:\s*\n\s*-\s*docs\/gate0\/evidence\/run331-restore-rehearsal\.trigger\s*\n\s*-\s*docs\/gate0\/evidence\/run468-restore-rehearsal\.trigger/);
  assert.match(workflow, /node scripts\/export-production-d1-snapshot[.]mjs/);
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});

test('restore rehearsal PR trigger is limited to one audit sentinel branch', () => {
  // One-file sentinel is never merged; the workflow checks out the exact triggering candidate for local restore.
  assert.match(workflow, /pull_request:\s*\n\s*branches:\s*\n\s*-\s*main\s*\n\s*paths:\s*\n\s*-\s*docs\/gate0\/evidence\/run331-restore-rehearsal\.trigger/);
  assert.match(workflow, /github\.head_ref == 'audit\/restore-trigger-run331'/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});

test('clean-main Owner/auth candidate can run an isolated production-snapshot restore rehearsal on push', () => {
  assert.match(workflow, /qa\/gate0-owner-auth-clean-main-20261224-run468/);
  assert.match(workflow, /run468-restore-rehearsal\.trigger/);
  assert.match(workflow, /github\.event\.pull_request\.head\.sha \|\| github\.sha/);
  assert.match(workflow, /node scripts\/export-production-d1-snapshot[.]mjs/);
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
});


test('production backup is verified as exact D1 0028 before restore and candidate migrations', async () => {
  const workflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
  const baseline = await readFile(new URL('../scripts/verify-production-0028-snapshot.mjs', import.meta.url), 'utf8');
  assert.match(workflow,/Verify exported production snapshot is exactly D1 0028 before migration/);
  assert.match(workflow,/node scripts\/verify-production-0028-snapshot\.mjs/);
  assert.ok(workflow.indexOf('Verify exported production snapshot is exactly D1 0028 before migration') <
    workflow.indexOf('Restore snapshot and apply exact candidate migrations'));
  assert.match(baseline,/0028_winrate_multiplier_contract\.sql/);
  assert.match(baseline,/PRODUCTION_D1_SNAPSHOT_BASELINE_0028: PASS/);
  assert.match(baseline,/users[.]auth_epoch/);
  assert.match(baseline,/sessions[.]auth_epoch/);
  assert.match(baseline,/admin_user_assignments/);
  assert.match(baseline,/owner_guard/);
  assert.match(baseline,/foreign_key_check/);
  assert.match(baseline,/integrity_check/);
});


test('production D1 export uses Cloudflare read-only polling API with bounded retries and signed URL download', async () => {
  const workflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
  const exporter = await readFile(new URL('../scripts/export-production-d1-snapshot.mjs', import.meta.url), 'utf8');
  assert.match(workflow,/node scripts\/export-production-d1-snapshot\.mjs/);
  assert.doesNotMatch(workflow,/wrangler d1 export biner-db --remote/);
  assert.match(exporter,/\/d1\/database\/' \+ database[.]database_id \+ '\/export/);
  assert.match(exporter,/output_format: 'polling'/);
  assert.match(exporter,/current_bookmark: bookmark/);
  assert.match(exporter,/result[.]result[?][.]signed_url/);
  assert.match(exporter,/PRODUCTION_D1_EXPORT_SHA256/);
  assert.match(exporter,/attempt <= 3/);
  assert.match(exporter,/poll <= 300/);
  assert.match(exporter,/compatibility: 'd1'/);
});


test('production restore checkout retains full Git history for the pinned v89 rollback source', async () => {
  const workflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
  assert.match(workflow,/Checkout exact triggering candidate commit and v89 history/);
  assert.match(workflow,/fetch-depth: 0/);
  const rollback = await readFile(new URL('./historic-worker-v89-rollback-compatibility.test.mjs', import.meta.url), 'utf8');
  assert.match(rollback,/HISTORIC_WORKER_COMMIT/);
  assert.match(rollback,/execFileSync\('git',\s*\[\s*'archive'/);
});

test('production Cloudflare export credential is scoped only to the read-only export step', () => {
  const jobStart = workflow.indexOf('  restore-and-acceptance:');
  const stepsStart = workflow.indexOf('    steps:', jobStart);
  assert.ok(jobStart >= 0 && stepsStart > jobStart, 'restore workflow job and steps must exist');
  const jobScope = workflow.slice(jobStart, stepsStart);
  assert.doesNotMatch(jobScope, /CLOUDFLARE_API_TOKEN|CF_API_TOKEN|CLOUDFLARE_TOKEN/);

  const steps = workflow.slice(stepsStart);
  function step(name) {
    const start = steps.indexOf('      - name: ' + name);
    assert.ok(start >= 0, 'missing workflow step: ' + name);
    const next = steps.indexOf('\n      - name:', start + 1);
    return steps.slice(start, next < 0 ? undefined : next);
  }

  const installStep = step('Install exact candidate dependencies');
  assert.doesNotMatch(installStep, /CLOUDFLARE_API_TOKEN|CF_API_TOKEN|CLOUDFLARE_TOKEN/);
  const exportStep = step('Export production D1 snapshot (read-only)');
  assert.ok(exportStep.includes('CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN || secrets.CF_API_TOKEN || secrets.CLOUDFLARE_TOKEN }}'));
});



test('Owner/Admin QA workflow checks out the exact triggering commit rather than a moving branch tip', async () => {
  const ownerQaWorkflow = await readFile(new URL('../.github/workflows/g0-537-qa-acceptance.yml', import.meta.url), 'utf8');
  assert.match(ownerQaWorkflow, /ref:\s*\$\{\{\s*github\.event\.pull_request\.head\.sha\s*\|\|\s*github\.sha\s*\}\}/);
  assert.doesNotMatch(ownerQaWorkflow, /ref:\s*qa\/gate0-owner-auth-clean-main-20261224-run468/);
});
