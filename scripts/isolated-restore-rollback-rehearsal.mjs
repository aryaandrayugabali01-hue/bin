// Isolated restore/rollback rehearsal (Gate 0 G0-4/G0-9/G0-10 local evidence).
//
// No production access. Builds a synthetic D1 0028 snapshot in a temp directory,
// exports it, restores it into a fresh isolated D1, applies the full candidate
// migration chain through 0041, verifies the restored schema, and then proves the
// retired production Worker v89 source can still serve the restored database
// (schema-aware rollback) without claiming deploy permission.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');
const HISTORIC_WORKER_COMMIT = '2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f';
const HISTORIC_INDEX_SHA256 = '364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e';
const HISTORIC_KOIN_SHA256 = '9b95404287d9ee2d05014cb500f4bd05b1ac3044670bd1320c84ed85c7caeca6';

const cleanEnv = {
  ...process.env,
  CI: 'true',
  NO_COLOR: '1',
  WRANGLER_SEND_METRICS: 'false',
  CLOUDFLARE_API_TOKEN: '',
  CF_API_TOKEN: '',
  CLOUDFLARE_TOKEN: ''
};

function runWrangler(args, cwd) {
  assert.ok(args.includes('--local'), 'rehearsal must only touch local D1');
  assert.ok(!args.includes('--remote'), 'rehearsal must never target remote D1');
  return execFileSync(wrangler, args, {
    cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: cleanEnv,
    stdio: ['ignore', 'pipe', 'pipe']
  });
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

function queryRows(cwd, sql) {
  const parsed = parseWranglerJson(runWrangler([
    'd1', 'execute', 'biner-db', '--local',
    '--command', sql, '--json'
  ], cwd));
  return (Array.isArray(parsed) ? parsed : [parsed])
    .flatMap(item => item.results || item.result?.results || []);
}

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function startWorker(cwd) {
  const port = await freePort();
  const base = 'http://127.0.0.1:' + port;
  const child = spawn(wrangler, [
    'dev', '--local', '--ip', '127.0.0.1', '--port', String(port),
    '--log-level', 'error'
  ], { cwd, env: cleanEnv, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = '';
  child.stdout.on('data', chunk => { logs += chunk.toString(); });
  child.stderr.on('data', chunk => { logs += chunk.toString(); });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (child.exitCode !== null) throw new Error('Local Worker exited before readiness:\n' + logs);
    try {
      const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(1500) });
      if (response.status < 600) return { child, base, logs: () => logs };
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  child.kill('SIGTERM');
  throw new Error('Local Worker did not become ready:\n' + logs);
}

async function stopWorker(child) {
  if (!child || child.exitCode !== null) return;
  await new Promise(resolve => {
    const timer = setTimeout(() => { child.kill('SIGKILL'); resolve(); }, 5000);
    timer.unref();
    child.once('exit', () => { clearTimeout(timer); resolve(); });
    child.kill('SIGTERM');
  });
}

async function prepareWorkspace(directory, { source = 'candidate', migrationLimit = null } = {}) {
  await mkdir(directory, { recursive: true });
  await copyFile(join(root, 'wrangler.jsonc'), join(directory, 'wrangler.jsonc'));
  const migrationDirectory = join(directory, 'migrations');
  await mkdir(migrationDirectory, { recursive: true });
  const migrations = (await readdir(join(root, 'migrations')))
    .filter(name => /^\d{4}_.+\.sql$/.test(name))
    .filter(name => migrationLimit === null || Number(name.slice(0, 4)) <= migrationLimit)
    .sort();
  for (const filename of migrations) {
    await copyFile(join(root, 'migrations', filename), join(migrationDirectory, filename));
  }
  if (source === 'candidate') {
    await cp(join(root, 'src'), join(directory, 'src'), { recursive: true });
  } else {
    const archive = execFileSync('git', ['archive', '--format=tar', HISTORIC_WORKER_COMMIT, 'src'],
      { cwd: root, maxBuffer: 64 * 1024 * 1024 });
    const archivePath = join(directory, 'historic-source.tar');
    await writeFile(archivePath, archive);
    execFileSync('tar', ['-xf', archivePath, '-C', directory], { cwd: root });
    await rm(archivePath, { force: true });
    assert.equal(createHash('sha256').update(await readFile(join(directory, 'src/index.js'), 'utf8')).digest('hex'),
      HISTORIC_INDEX_SHA256, 'rollback rehearsal must execute the exact production v89 index.js');
    assert.equal(createHash('sha256').update(await readFile(join(directory, 'src/koin-engine.js'), 'utf8')).digest('hex'),
      HISTORIC_KOIN_SHA256, 'rollback rehearsal must execute the exact production v89 koin-engine.js');
  }
  return migrations;
}

async function rehearse() {
  const temp = await mkdtemp(join(tmpdir(), 'biner-isolated-rehearsal-'));
  let worker = null;
  try {
    // 1) Synthetic D1 0028 "production snapshot": only migrations through 0028.
    const snapshotWorkspace = join(temp, 'snapshot-workspace');
    await prepareWorkspace(snapshotWorkspace, { migrationLimit: 28 });
    runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local'], snapshotWorkspace);
    const snapshotSql = join(temp, 'biner-synthetic-0028.sql');
    runWrangler(['d1', 'export', 'biner-db', '--local', '--output=' + snapshotSql], snapshotWorkspace);
    assert.ok((await readFile(snapshotSql, 'utf8')).length > 0, '0028 snapshot export must not be empty');
    const snapshotSha = createHash('sha256').update(await readFile(snapshotSql)).digest('hex');
    console.log('ISOLATED_REHEARSAL_SNAPSHOT_0028_SHA256: ' + snapshotSha);

    // 2) Restore into a fresh isolated D1 and apply the full candidate chain through 0041.
    const candidateWorkspace = join(temp, 'candidate-workspace');
    const allMigrations = await prepareWorkspace(candidateWorkspace);
    runWrangler(['d1', 'execute', 'biner-db', '--local', '--file', snapshotSql], candidateWorkspace);
    runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local'], candidateWorkspace);

    const applied = queryRows(candidateWorkspace,
      'SELECT name FROM d1_migrations ORDER BY id').map(row => row.name);
    assert.deepEqual(applied, allMigrations, 'restored D1 must contain the complete candidate migration chain');
    assert.equal(applied.at(-1), '0041_koin_topup_qris.sql');
    const tables = new Set(queryRows(candidateWorkspace,
      "SELECT name FROM sqlite_master WHERE type='table'").map(row => row.name));
    for (const table of ['koin_topup_orders', 'admin_user_assignments', 'koin_ledger',
      'koin_accounts', 'koin_rounds']) {
      assert.ok(tables.has(table), 'restored candidate D1 is missing ' + table);
    }
    const roundSchema = queryRows(candidateWorkspace,
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'")[0].sql;
    for (const symbol of ['XAGUSD', 'XAUUSD', 'BTCUSD', 'ETHUSD', 'LTCUSD']) {
      assert.ok(roundSchema.includes(symbol), 'restored round schema missing ' + symbol);
    }
    const stakeTrigger = queryRows(candidateWorkspace,
      "SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'")[0].sql;
    assert.match(stakeTrigger, /NEW[.]stake_cents > 5000000/);
    console.log('ISOLATED_REHEARSAL_RESTORE_MIGRATIONS: PASS (' + applied.length + ' migrations, head 0041)');

    // 3) Candidate Worker serves the restored D1 and reports the v1.1 contract.
    await writeFile(join(candidateWorkspace, '.dev.vars'), '');
    worker = await startWorker(candidateWorkspace);
    const config = await (await fetch(worker.base + '/api/config')).json();
    assert.deepEqual(config.rounds.durationsSeconds, [15, 30, 45, 60]);
    assert.equal(config.koin.topUp.enabled, true);
    assert.equal(config.koin.closedLoop, true);
    const ready = await (await fetch(worker.base + '/api/ready')).json();
    assert.equal(ready.checks.koin_tables, true);
    assert.equal(ready.checks.topup_schema, true);
    assert.equal(ready.checks.admin_assignment_schema, true);
    assert.equal(ready.checks.auth_epoch_schema, true);
    console.log('ISOLATED_REHEARSAL_CANDIDATE_RUNTIME: PASS');
    await stopWorker(worker.child);
    worker = null;

    // 4) Schema-aware rollback: the retired v89 Worker source must fail closed, not crash.
    const v89Workspace = join(temp, 'v89-workspace');
    await prepareWorkspace(v89Workspace, { source: 'historic' });
    runWrangler(['d1', 'execute', 'biner-db', '--local', '--file', snapshotSql], v89Workspace);
    runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local'], v89Workspace);
    await writeFile(join(v89Workspace, '.dev.vars'), '');
    worker = await startWorker(v89Workspace);
    const health = await fetch(worker.base + '/api/health');
    assert.equal(health.status, 200, 'v89 Worker must still answer health on a 0041 database');
    const v89Config = await fetch(worker.base + '/api/config');
    assert.ok([200, 503].includes(v89Config.status), 'v89 Worker may not crash on a 0041 database');
    const privileged = await fetch(worker.base + '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: worker.base, 'Sec-Fetch-Site': 'same-origin' },
      body: JSON.stringify({ username: 'rollback-probe', password: 'not-a-real-password' })
    });
    assert.ok(privileged.status >= 400, 'v89 privileged login must fail closed after migration');
    console.log('ISOLATED_REHEARSAL_V89_SCHEMA_AWARE_ROLLBACK: PASS (health 200, privileged fail-closed)');
    await stopWorker(worker.child);
    worker = null;

    console.log('ISOLATED_RESTORE_ROLLBACK_REHEARSAL: PASS');
  } finally {
    await stopWorker(worker?.child);
    await rm(temp, { recursive: true, force: true });
  }
}

await rehearse();
