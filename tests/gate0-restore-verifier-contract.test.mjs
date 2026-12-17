import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const verifier = new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url);

function snapshotSql({ seedDefault = false, adminPolicy = false, batchBlocking = false, payoutMin = 89, multiplierMin = 18900, migrationMismatch = false } = {}) {
  const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
    .filter(name => /^\\d{4}_.+\\.sql$/.test(name)).sort();
  if (migrationMismatch) migrationNames[5] = '0006_unexpected_migration.sql';
  const migrations = migrationNames.map((name, i) =>
    `INSERT INTO d1_migrations(id,name) VALUES(${i + 1},'${name}');`).join('\n');
  const policyRows = [];
  if (seedDefault) policyRows.push(`INSERT INTO koin_policy_versions
    (id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,effective_at,expires_at)
    VALUES('global-winrate-default-50-20261215','GLOBAL',NULL,1,5000,'PROBABILITY',NULL,1,'2026-12-15T00:00:00.000Z',NULL);
    INSERT INTO koin_policy_audit(id,request_id,event_type)
    VALUES('seed-audit','system-default-global-winrate-50-20261215','POLICY_ENABLED');`);
  if (adminPolicy) policyRows.push(`INSERT INTO koin_policy_versions
    (id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,effective_at,expires_at)
    VALUES('admin-configured-50','GLOBAL',NULL,1,5000,'BATCH_QUOTA',10,1,'2026-12-15T00:00:00.000Z',NULL);`);
  const batchTrigger = batchBlocking ? `CREATE TRIGGER koin_round_probability_only
    BEFORE INSERT ON koin_rounds BEGIN
      SELECT CASE WHEN NEW.distribution_mode <> 'PROBABILITY' OR NEW.batch_id IS NOT NULL
        THEN RAISE(ABORT,'KOIN_ROUND_DISTRIBUTION_MODE_INVALID') END;
    END;` : '';
  return `
    CREATE TABLE users(id TEXT PRIMARY KEY,role TEXT NOT NULL,status TEXT NOT NULL);
    INSERT INTO users VALUES('qa-user','admin','ACTIVE');
    CREATE TABLE d1_migrations(id INTEGER PRIMARY KEY,name TEXT NOT NULL);
    ${migrations}
    CREATE TABLE koin_accounts(user_id TEXT PRIMARY KEY);
    CREATE TABLE koin_admin_operations(id TEXT PRIMARY KEY);
    CREATE TABLE koin_ledger(id TEXT PRIMARY KEY);
    CREATE TABLE koin_policy_control(singleton_id INTEGER PRIMARY KEY);
    CREATE TABLE koin_policy_audit(id TEXT PRIMARY KEY,request_id TEXT,event_type TEXT);
    CREATE TABLE koin_policy_batches(id TEXT PRIMARY KEY);
    CREATE TABLE koin_policy_versions(
      id TEXT PRIMARY KEY,scope TEXT NOT NULL,target_user_id TEXT,version INTEGER NOT NULL,
      target_winrate_bp INTEGER NOT NULL,distribution_mode TEXT CHECK(distribution_mode IS NULL OR distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),batch_size INTEGER,
      is_enabled INTEGER NOT NULL,effective_at TEXT NOT NULL,expires_at TEXT
    );
    CREATE TABLE koin_rounds(
      id TEXT PRIMARY KEY,
      symbol TEXT NOT NULL CHECK(symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD')),
      distribution_mode TEXT NOT NULL CHECK(distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
      batch_id TEXT,
      payout_factor_bp INTEGER CHECK(payout_factor_bp IS NULL OR payout_factor_bp BETWEEN 85 AND 95),
      win_profit_percent INTEGER CHECK(win_profit_percent IS NULL OR win_profit_percent BETWEEN ${payoutMin} AND 95),
      total_multiplier_bp INTEGER CHECK(total_multiplier_bp IS NULL OR total_multiplier_bp BETWEEN ${multiplierMin} AND 19500)
    );
    CREATE TRIGGER koin_round_validate_settlement BEFORE UPDATE ON koin_rounds BEGIN
      SELECT CASE WHEN NEW.win_profit_percent NOT BETWEEN ${payoutMin} AND 95
        OR NEW.total_multiplier_bp NOT BETWEEN ${multiplierMin} AND 19500
        THEN RAISE(ABORT,'KOIN_WIN_PAYOUT_INVALID') END;
    END;
    ${batchTrigger}
    ${policyRows.join('\n')}
  `;
}

function runVerifier(sql) {
  const directory = mkdtempSync(join(tmpdir(), 'biner-restore-verifier-'));
  const snapshot = join(directory, 'snapshot.sql');
  writeFileSync(snapshot, sql, 'utf8');
  try {
    return spawnSync(process.execPath, [verifier.pathname], {
      encoding: 'utf8',
      env: { ...process.env, BINER_RESTORED_D1_SQL: snapshot }
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('restore verifier accepts an unconfigured Global policy with a v1.1-compliant local schema', () => {
  const result = runVerifier(snapshotSql());
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_ROWS: 0/);
  assert.match(result.stdout, /GLOBAL_POLICY_STATUS: UNCONFIGURED/);
  assert.match(result.stdout, /BATCH_QUOTA_SCHEMA_AND_TRIGGERS: PASS/);
});

test('restore verifier permits an Admin-configured 50% BATCH_QUOTA policy', () => {
  const result = runVerifier(snapshotSql({ adminPolicy: true }));
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.match(result.stdout, /GLOBAL_POLICY_ROWS: 1/);
  assert.match(result.stdout, /GLOBAL_POLICY_STATUS: ADMIN_CONFIGURED/);
});

test('restore verifier rejects the unauthorized automatic 50% Global seed', () => {
  const result = runVerifier(snapshotSql({ seedDefault: true }));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /does not authorize an automatic initial Global Winrate default/);
});

test('restore verifier rejects a Probability-only trigger that blocks BATCH_QUOTA', () => {
  const result = runVerifier(snapshotSql({ batchBlocking: true }));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /triggers must not reject BATCH_QUOTA/);
});


test('restore verifier rejects a noncanonical migration history even when migration 0030 is present', () => {
  const result = runVerifier(snapshotSql({ migrationMismatch: true }));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /exact current-main migration history/);
});

test('restore verifier rejects the legacy 85% payout floor', () => {
  const result = runVerifier(snapshotSql({ payoutMin: 85, multiplierMin: 18500 }));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /new win-profit range must be 89–95%/);
});
