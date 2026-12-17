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

test('migration 0029 does not invent an initial numeric Global Winrate', () => {
  assert.match(globalPolicyMigration, /preserve migration slot 0029/i);
  assert.doesNotMatch(globalPolicyMigration, /\\bINSERT\\s+INTO\\s+koin_policy_versions\\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\\bINSERT\\s+INTO\\s+koin_policy_audit\\b/i);
  assert.doesNotMatch(globalPolicyMigration, /\\b5000\\b|50(?:\\.00)?%/i);
});


test('snapshot workflow uses supported Cloudflare token fallback and exports production read-only', () => {
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN \|\| secrets\.CF_API_TOKEN \|\| secrets\.CLOUDFLARE_TOKEN/);
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /CLOUDFLARE_D1_BACKUP_TOKEN/);
});

test('snapshot restore and current migration history run local-only after production export', () => {
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /npm run db:local/);
  assert.match(workflow, /wrangler d1 export biner-db --local/);
  assert.match(workflow, /ref: main/);
  assert.match(workflow, /Remove production snapshot files from ephemeral runner/);
});

test('restored snapshot verifies integrity, foreign keys, migration 0030 and canonical symbols', () => {
  assert.match(verifier, /PRAGMA integrity_check/);
  assert.match(verifier, /PRAGMA foreign_key_check/);
  assert.match(verifier, /0030_koin_canonical_market_reference_symbols\.sql/);
  assert.match(verifier, /effective_at<=/);
  assert.match(verifier, /UNSPECIFIED_GLOBAL_POLICY_SEED/);
  assert.doesNotMatch(verifier, /initial Global Winrate seed must be 50\.00%/);
  assert.doesNotMatch(verifier, /assert\.ok\(Number\(activeGlobal\.count\) > 0/);
  assert.match(verifier, /BTC\/USDT/);
  assert.match(verifier, /XAU\/USD/);
  assert.match(verifier, /BACKUP_RESTORE_VERIFIED: PASS/);
});


const verifierPath = fileURLToPath(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url));

function buildRestoreSnapshotSql(policyInsert = '') {
  const migrations = Array.from({ length: 30 }, (_, index) => {
    const id = index + 1;
    const name = id === 30
      ? '0030_koin_canonical_market_reference_symbols.sql'
      : 'migration_' + String(id).padStart(4, '0') + '.sql';
    return "INSERT INTO d1_migrations(id,name,applied_at) VALUES(" + id + ",'" + name + "','2026-12-18T00:00:00.000Z');";
  }).join('\n');

  return [
    'CREATE TABLE users(id TEXT PRIMARY KEY, role TEXT, status TEXT);',
    'CREATE TABLE d1_migrations(id INTEGER PRIMARY KEY, name TEXT, applied_at TEXT);',
    'CREATE TABLE koin_accounts(user_id TEXT);',
    'CREATE TABLE koin_admin_operations(id TEXT);',
    'CREATE TABLE koin_ledger(id TEXT);',
    'CREATE TABLE koin_policy_versions(id TEXT PRIMARY KEY, scope TEXT, target_user_id TEXT, version INTEGER, target_winrate_bp INTEGER, is_enabled INTEGER, effective_at TEXT, expires_at TEXT);',
    'CREATE TABLE koin_policy_control(singleton_id INTEGER);',
    'CREATE TABLE koin_policy_audit(id TEXT, request_id TEXT, event_type TEXT);',
    'CREATE TABLE koin_policy_batches(id TEXT);',
    "CREATE TABLE koin_rounds(symbol TEXT CHECK(symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD')));",
    "INSERT INTO users(id,role,status) VALUES('qa-admin','admin','ACTIVE');",
    migrations,
    policyInsert
  ].filter(Boolean).join('\n');
}

function runRestoreVerifier(policyInsert = '') {
  const directory = mkdtempSync(join(tmpdir(), 'biner-restore-verifier-'));
  const snapshotPath = join(directory, 'snapshot.sql');
  writeFileSync(snapshotPath, buildRestoreSnapshotSql(policyInsert));
  try {
    return spawnSync(process.execPath, [verifierPath], {
      encoding: 'utf8',
      env: { ...process.env, BINER_RESTORED_D1_SQL: snapshotPath }
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('restore verifier accepts an unconfigured Global policy without inventing a default winrate', () => {
  const result = runRestoreVerifier();
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_STATE: NOT_CONFIGURED/);
});

test('restore verifier accepts an explicitly configured Global policy at a non-hardcoded target', () => {
  const insert = "INSERT INTO koin_policy_versions(id,scope,target_user_id,version,target_winrate_bp,is_enabled,effective_at,expires_at) VALUES('admin-global-policy-qa','GLOBAL',NULL,1,6500,1,'2000-01-01T00:00:00.000Z',NULL);";
  const result = runRestoreVerifier(insert);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_STATE: CONFIGURED/);
});

test('restore verifier rejects the unspecified 50 percent seed from migration 0029', () => {
  const insert = "INSERT INTO koin_policy_versions(id,scope,target_user_id,version,target_winrate_bp,is_enabled,effective_at,expires_at) VALUES('global-winrate-default-50-20261215','GLOBAL',NULL,1,5000,1,'2000-01-01T00:00:00.000Z',NULL);";
  const result = runRestoreVerifier(insert);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /UNSPECIFIED_GLOBAL_POLICY_SEED/);
});
