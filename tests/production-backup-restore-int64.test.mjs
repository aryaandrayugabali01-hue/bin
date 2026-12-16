import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const requiredTables = [
  'users', 'd1_migrations', 'owner_guard', 'wallets', 'koin_accounts',
  'koin_admin_operations', 'koin_ledger', 'koin_policy_versions',
  'koin_policy_control', 'koin_policy_audit', 'koin_policy_batches', 'koin_rounds'
];

function snapshot(amount) {
  const tables = requiredTables.map(name =>
    'CREATE TABLE "' + name + '" (id TEXT PRIMARY KEY);'
  );
  tables.push('CREATE TABLE int64_probe (id INTEGER PRIMARY KEY, amount INTEGER NOT NULL);');
  tables.push('INSERT INTO int64_probe(id, amount) VALUES (1, ' + amount + ');');
  return tables.join('\n');
}

async function runVerifier(sourceSql, restoredSql) {
  const directory = await mkdtemp(join(tmpdir(), 'biner-restore-int64-'));
  try {
    const sourcePath = join(directory, 'source.sql');
    const restoredPath = join(directory, 'restored.sql');
    await writeFile(sourcePath, sourceSql);
    await writeFile(restoredPath, restoredSql);
    return spawnSync(process.execPath, [resolve('scripts/verify-restored-production-d1.mjs')], {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: {
        ...process.env,
        BINER_PRODUCTION_D1_SQL: sourcePath,
        BINER_RESTORED_D1_SQL: restoredPath
      }
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test('D1 restore verifier compares identical signed 64-bit integer values exactly', async () => {
  const sql = snapshot('9007199254740993');
  const result = await runVerifier(sql, sql);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /SCHEMA_AND_TABLE_CONTENT_HASHES: PASS/);
});

test('D1 restore verifier detects a one-unit difference above Number.MAX_SAFE_INTEGER', async () => {
  const source = snapshot('9007199254740992');
  const restored = snapshot('9007199254740993');
  const result = await runVerifier(source, restored);
  assert.notEqual(result.status, 0, 'different int64 table contents must fail restore verification');
  assert.match(result.stderr + result.stdout, /restored table content hashes differ/);
});
