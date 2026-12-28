import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const enabled = process.env.CI === 'true' || process.env.BINER_D1_RESTORE_INTEGRATION === '1';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');

function sqlLiteral(value) {
  return "'" + String(value).replaceAll("'", "''") + "'";
}

function parseWranglerJson(output) {
  const candidates = [output.trim()];
  const arrayStart = output.indexOf('[');
  const objectStart = output.indexOf('{');
  if (arrayStart >= 0) candidates.push(output.slice(arrayStart).trim());
  if (objectStart >= 0) candidates.push(output.slice(objectStart).trim());
  for (const candidate of candidates) {
    try { return JSON.parse(candidate); } catch {}
  }
  throw new Error('Wrangler did not return parseable JSON.');
}

function runWrangler(args, cwd) {
  assert.ok(args.includes('--local'), 'D1 backup/restore test must explicitly target local D1');
  assert.ok(!args.includes('--remote'), 'D1 backup/restore test must never target remote D1');
  try {
    return execFileSync(wrangler, args, {
      cwd,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
      env: {
        ...process.env,
        CI: 'true',
        NO_COLOR: '1',
        WRANGLER_SEND_METRICS: 'false',
        CLOUDFLARE_API_TOKEN: '',
        CF_API_TOKEN: '',
        CLOUDFLARE_TOKEN: ''
      },
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } catch (error) {
    const details = [
      error.stdout?.toString(),
      error.stderr?.toString(),
      error.message
    ].filter(Boolean).join('\n');
    throw new Error(`wrangler ${args.join(' ')} failed:\n${details}`);
  }
}

async function prepareWorkspace(directory) {
  await mkdir(directory, { recursive: true });
  await copyFile(join(root, 'wrangler.jsonc'), join(directory, 'wrangler.jsonc'));
  await cp(join(root, 'migrations'), join(directory, 'migrations'), { recursive: true });
  await cp(join(root, 'src'), join(directory, 'src'), { recursive: true });
}

function queryRows(cwd, sql) {
  const output = runWrangler([
    'd1', 'execute', 'biner-db', '--local', '--command', sql, '--json'
  ], cwd);
  const parsed = parseWranglerJson(output);
  return (Array.isArray(parsed) ? parsed : [parsed])
    .flatMap(item => item.results || item.result?.results || []);
}

function snapshot(cwd, userId, ledgerId) {
  const sql = `SELECT
    (SELECT COUNT(*) FROM users WHERE id=${sqlLiteral(userId)}) AS user_count,
    (SELECT COUNT(*) FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='KOIN') AS wallet_count,
    (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='KOIN') AS available_units,
    (SELECT locked_units FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='KOIN') AS locked_units,
    (SELECT COUNT(*) FROM ledger WHERE id=${sqlLiteral(ledgerId)}) AS ledger_count,
    (SELECT available_delta FROM ledger WHERE id=${sqlLiteral(ledgerId)}) AS available_delta,
    (SELECT locked_delta FROM ledger WHERE id=${sqlLiteral(ledgerId)}) AS locked_delta,
    (SELECT COUNT(*) FROM d1_migrations) AS migration_count,
    (SELECT group_concat(id || ':' || name || ':' || applied_at, char(10))
       FROM (SELECT id, name, applied_at FROM d1_migrations ORDER BY id)) AS migration_signature,
    (SELECT group_concat(type || ':' || name || ':' || COALESCE(sql, ''), char(10))
       FROM (
         SELECT type, name, sql FROM sqlite_master
         WHERE name NOT GLOB 'sqlite_*' AND name NOT GLOB '_cf_*'
         ORDER BY type, name
       )) AS schema_signature,
    (SELECT COUNT(*) FROM sqlite_master WHERE type='trigger' AND name NOT GLOB 'sqlite_*') AS trigger_count,
    (SELECT COUNT(*) FROM pragma_foreign_key_check) AS foreign_key_violations`;
  const rows = queryRows(cwd, sql);
  assert.equal(rows.length, 1, 'snapshot query must return exactly one row');
  return rows[0];
}

test('D1 local SQL export restores schema, migration ledger, synthetic rows and immutable triggers', {
  skip: !enabled,
  timeout: 180000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-d1-export-restore-'));
  const sourceDir = join(tempDir, 'source-workspace');
  const restoreDir = join(tempDir, 'restore-workspace');
  const backupFile = join(tempDir, 'biner-local-backup.sql');
  const userId = randomUUID();
  const ledgerId = randomUUID();
  const email = `qa-d1-restore-${userId}@example.test`;

  try {
    await prepareWorkspace(sourceDir);
    await prepareWorkspace(restoreDir);

    // Build a source D1 only in source-workspace/.wrangler/state.

    runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local'], sourceDir);

    // Re-run migration 0029 with an active Admin present. The active v1.1 ZIP
    // leaves the numeric Global target unspecified; only an Admin policy write
    // may create the first Global policy.
    const adminId = randomUUID();
    const adminEmail = `qa-d1-restore-admin-${adminId}@example.test`;
    runWrangler([
      'd1', 'execute', 'biner-db', '--local', '--command',
      `INSERT INTO users (id,email,display_name,password_hash,role,status)
       VALUES (${sqlLiteral(adminId)},${sqlLiteral(adminEmail)},'QA Restore Admin','local-only-hash','admin','ACTIVE')`
    ], sourceDir);
    const globalPolicyMigration = join(root, 'migrations', '0029_global_winrate_requires_explicit_admin_configuration.sql');
    runWrangler(['d1', 'execute', 'biner-db', '--local', '--file', globalPolicyMigration], sourceDir);
    const globalPoliciesAfterMigration = queryRows(
      sourceDir,
      "SELECT COUNT(*) AS count FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL"
    );
    assert.equal(Number(globalPoliciesAfterMigration[0]?.count), 0,
      'migration 0029 must not invent a Global target even when an active Admin exists');


    const seedSql = `
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES (${sqlLiteral(userId)},${sqlLiteral(email)},'QA D1 Restore','local-only-hash','user','ACTIVE');
      INSERT INTO wallets (user_id,asset,available_units,locked_units)
      VALUES (${sqlLiteral(userId)},'KOIN',12345,678);
      INSERT INTO ledger (
        id,user_id,asset,event_type,available_delta,locked_delta,
        reference_type,reference_id,idempotency_key,note
      ) VALUES (
        ${sqlLiteral(ledgerId)},${sqlLiteral(userId)},'KOIN','QA_BACKUP_RESTORE',
        12345,678,'QA_BACKUP',${sqlLiteral(ledgerId)},${sqlLiteral('qa-restore:' + ledgerId)},
        'synthetic local-only backup/restore fixture'
      );
    `;
    const seedFile = join(tempDir, 'seed.sql');
    await (await import('node:fs/promises')).writeFile(seedFile, seedSql);
    runWrangler(['d1', 'execute', 'biner-db', '--local', '--file', seedFile], sourceDir);

    const before = snapshot(sourceDir, userId, ledgerId);
    assert.equal(Number(before.user_count), 1);
    assert.equal(Number(before.wallet_count), 1);
    assert.equal(Number(before.available_units), 12345);
    assert.equal(Number(before.locked_units), 678);
    assert.equal(Number(before.ledger_count), 1);
    assert.equal(Number(before.available_delta), 12345);
    assert.equal(Number(before.locked_delta), 678);
    assert.ok(Number(before.migration_count) > 0, 'source must include the applied migration ledger');
    assert.ok(Number(before.trigger_count) > 0, 'source must include database immutability triggers');
    assert.ok(before.migration_signature, 'source must preserve the exact applied migration ledger');
    assert.ok(before.schema_signature, 'source must preserve the complete schema object definition');
    assert.equal(Number(before.foreign_key_violations), 0, 'source database must have no foreign-key violations');

    // Verify the full migration chain rebuilt the Koin table in local D1.
    const roundSchemaRows = queryRows(
      sourceDir,
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'"
    );
    assert.equal(roundSchemaRows.length, 1, 'Koin rounds table must survive the payout-range migration');
    assert.match(roundSchemaRows[0].sql, /payout_factor_bp[\s\S]*?BETWEEN 85 AND 95/);
    const roundObjects = queryRows(
      sourceDir,
      "SELECT type,name FROM sqlite_master WHERE tbl_name='koin_rounds' AND type IN ('index','trigger')"
    );
    const requiredRoundObjects = [
      'idx_koin_rounds_user_status_created',
      'idx_koin_rounds_due',
      'idx_koin_rounds_user_outcome_created',
      'idx_koin_rounds_batch_position',
      'koin_round_validate_stake_bounds',
      'koin_round_validate_reservation',
      'koin_round_reserve_stake',
      'koin_round_validate_settlement',
      'koin_round_apply_settlement'
    ];
    for (const name of requiredRoundObjects) {
      assert.ok(roundObjects.some(row => row.name === name), 'round migration object missing: ' + name);
    }

    // Export from the isolated source workspace, then import into a separate empty local D1.
    runWrangler([
      'd1', 'export', 'biner-db', '--local', `--output=${backupFile}`
    ], sourceDir);
    assert.ok((await stat(backupFile)).size > 0, 'SQL backup must be non-empty');
    const backupSql = await readFile(backupFile, 'utf8');
    assert.match(backupSql, /CREATE TABLE/i);
    assert.match(backupSql, /qa-d1-restore-/i);

    runWrangler([
      'd1', 'execute', 'biner-db', '--local', '--file', backupFile
    ], restoreDir);

    const after = snapshot(restoreDir, userId, ledgerId);
    assert.deepEqual(after, before, 'restored schema/data invariants must match the source snapshot');

    // Confirm the immutable-ledger trigger survived export/import.
    assert.throws(
      () => runWrangler([
        'd1', 'execute', 'biner-db', '--local',
        '--command', `UPDATE ledger SET note='tampered' WHERE id=${sqlLiteral(ledgerId)}`
      ], restoreDir),
      /ledger rows are immutable/i
    );
    const afterRejectedWrite = queryRows(
      restoreDir,
      `SELECT note FROM ledger WHERE id=${sqlLiteral(ledgerId)}`
    );
    assert.equal(afterRejectedWrite[0]?.note, 'synthetic local-only backup/restore fixture');

    // This test used only two disposable local persistence roots and synthetic data.
    assert.ok(sourceDir.includes(tempDir));
    assert.ok(restoreDir.includes(tempDir));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
