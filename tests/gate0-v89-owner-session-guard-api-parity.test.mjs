import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import test from 'node:test';

const enabled = process.env.CI === 'true' || process.env.BINER_V89_OWNER_PARITY_INTEGRATION === '1';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');
const V89_DEPLOYED_SOURCE_COMMIT = '2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f';
const CURRENT_MAIN_COMMIT = '242fe22363af465aa926dbb27acfd1e89f68d711';

function runGit(args, cwd = root) {
  try {
    return execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } catch (error) {
    const details = [
      error.stdout?.toString(),
      error.stderr?.toString(),
      error.message
    ].filter(Boolean).join('\n');
    throw new Error('git ' + args.join(' ') + ' failed:\n' + details);
  }
}

function runWrangler(args, cwd, persistDir) {
  assert.ok(args.includes('--local'), 'every D1 command must explicitly target local D1');
  assert.ok(!args.includes('--remote'), 'production D1 must never be targeted by this test');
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
    throw new Error('wrangler ' + args.join(' ') + ' failed:\n' + details);
  }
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

function queryRows(cwd, persistDir, sql) {
  const output = runWrangler([
    'd1', 'execute', 'biner-db', '--local', '--persist-to', persistDir,
    '--command', sql, '--json'
  ], cwd, persistDir);
  const parsed = parseWranglerJson(output);
  return (Array.isArray(parsed) ? parsed : [parsed])
    .flatMap(item => item.results || item.result?.results || []);
}

async function executeSqlFile(cwd, persistDir, filename, sql) {
  const file = join(cwd, filename);
  await writeFile(file, sql);
  runWrangler([
    'd1', 'execute', 'biner-db', '--local', '--persist-to', persistDir,
    '--file', file
  ], cwd, persistDir);
}

function sqlLiteral(value) {
  return "'" + String(value).replaceAll("'", "''") + "'";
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

async function startWorker(cwd, persistDir) {
  const port = await freePort();
  const base = 'http://127.0.0.1:' + port;
  const args = [
    'dev', '--local', '--ip', '127.0.0.1', '--port', String(port),
    '--persist-to', persistDir, '--log-level', 'error'
  ];
  assert.ok(args.includes('--local'));
  const child = spawn(wrangler, args, {
    cwd,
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
  let logs = '';
  child.stdout.on('data', chunk => { logs += chunk.toString(); });
  child.stderr.on('data', chunk => { logs += chunk.toString(); });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error('Wrangler local Worker exited before readiness:\n' + logs);
    }
    try {
      const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(1500) });
      if (response.status < 600) return { child, base, logs: () => logs };
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  child.kill('SIGTERM');
  throw new Error('Wrangler local Worker did not become ready:\n' + logs);
}

async function stopWorker(child) {
  if (!child || child.exitCode !== null) return;
  await new Promise(resolve => {
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      resolve();
    }, 5000);
    timer.unref();
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    child.kill('SIGTERM');
  });
}

async function api(base, path, options = {}) {
  const headers = {};
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.origin) headers.Origin = options.origin;
  if (options.fetchSite) headers['Sec-Fetch-Site'] = options.fetchSite;
  return fetch(base + path, {
    method: options.method || 'GET',
    headers,
    signal: AbortSignal.timeout(10000)
  });
}

test('Gate 0: deployed v89 Owner-session and unsafe-method gaps reproduce against an isolated D1 0028 clone', {
  skip: !enabled,
  timeout: 360000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-v89-owner-parity-'));
  const v89Workspace = join(tempDir, 'v89');
  const mainWorkspace = join(tempDir, 'main');
  const persistDir = join(tempDir, 'd1-0028');
  const worktrees = [];
  let v89Worker = null;
  let mainWorker = null;

  try {
    runGit(['worktree', 'add', '--detach', v89Workspace, V89_DEPLOYED_SOURCE_COMMIT]);
    worktrees.push(v89Workspace);
    runGit(['worktree', 'add', '--detach', mainWorkspace, CURRENT_MAIN_COMMIT]);
    worktrees.push(mainWorkspace);

    const v89Migrations = (await readdir(join(v89Workspace, 'migrations')))
      .filter(name => /^\d{4}_.+\.sql$/.test(name))
      .sort();
    assert.equal(v89Migrations.length, 28, 'pinned v89 source must retain the exact 0028 migration baseline');
    assert.equal(v89Migrations.at(-1), '0028_winrate_multiplier_contract.sql');

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], v89Workspace, persistDir);

    const migrationState = queryRows(
      v89Workspace,
      persistDir,
      'SELECT COUNT(*) AS migration_count, MAX(id) AS latest_id FROM d1_migrations'
    )[0];
    const latestMigration = queryRows(
      v89Workspace,
      persistDir,
      'SELECT name FROM d1_migrations ORDER BY id DESC LIMIT 1'
    )[0];
    assert.equal(Number(migrationState?.migration_count), 28);
    assert.equal(Number(migrationState?.latest_id), 28);
    assert.equal(latestMigration?.name, '0028_winrate_multiplier_contract.sql');

    const ownerId = 'qa-owner-' + randomUUID();
    const ownerToken = 'qa-owner-session-' + randomUUID();
    const tokenHash = createHash('sha256').update(ownerToken).digest('base64');
    const now = new Date().toISOString();
    await executeSqlFile(v89Workspace, persistDir, 'gate0-seed-unguarded-owner.sql', [
      `INSERT INTO users(id,email,display_name,password_hash,role,status,created_at,updated_at)
       VALUES(${sqlLiteral(ownerId)},${sqlLiteral(ownerId + '@biner.test')},'QA Owner','fixture-only','owner','ACTIVE',${sqlLiteral(now)},${sqlLiteral(now)});`,
      `INSERT INTO sessions(token_hash,user_id,expires_at,created_at)
       VALUES(${sqlLiteral(tokenHash)},${sqlLiteral(ownerId)},'2099-01-01T00:00:00.000Z',${sqlLiteral(now)});`
    ].join('\n'));

    const guardCount = queryRows(
      v89Workspace,
      persistDir,
      'SELECT COUNT(*) AS count FROM owner_guard'
    )[0];
    assert.equal(Number(guardCount?.count), 0, 'fixture intentionally has an Owner role without the singleton guard');

    v89Worker = await startWorker(v89Workspace, persistDir);
    const ownerCookie = 'biner_owner_session=' + encodeURIComponent(ownerToken);
    const v89OwnerRead = await api(v89Worker.base, '/api/owner/audit', { cookie: ownerCookie });
    assert.equal(v89OwnerRead.status, 200, 'v89 accepts an active Owner session without owner_guard binding');

    const v89CrossSiteWrite = await api(v89Worker.base, '/api/owner/__gate0_probe', {
      method: 'POST',
      cookie: ownerCookie,
      origin: 'https://attacker.invalid',
      fetchSite: 'cross-site'
    });
    assert.equal(v89CrossSiteWrite.status, 404, 'v89 reaches route dispatch instead of rejecting the cross-origin request');
    await stopWorker(v89Worker.child);
    v89Worker = null;

    mainWorker = await startWorker(mainWorkspace, persistDir);
    const mainOwnerRead = await api(mainWorker.base, '/api/owner/audit', { cookie: ownerCookie });
    assert.equal(mainOwnerRead.status, 401, 'current main rejects an Owner session not bound to owner_guard');

    const mainCrossSiteWrite = await api(mainWorker.base, '/api/owner/__gate0_probe', {
      method: 'POST',
      cookie: ownerCookie,
      origin: 'https://attacker.invalid',
      fetchSite: 'cross-site'
    });
    assert.equal(mainCrossSiteWrite.status, 403, 'current main rejects cross-origin writes before route dispatch');
    const mainError = await mainCrossSiteWrite.json();
    assert.equal(mainError.error?.code, 'CROSS_ORIGIN_FORBIDDEN');

    const auditRows = queryRows(
      mainWorkspace,
      persistDir,
      'SELECT COUNT(*) AS count FROM audit_logs'
    )[0];
    assert.equal(Number(auditRows?.count), 0, 'the probes must not create audit or application records');
  } finally {
    if (v89Worker) await stopWorker(v89Worker.child);
    if (mainWorker) await stopWorker(mainWorker.child);
    for (const worktree of worktrees.reverse()) {
      try { runGit(['worktree', 'remove', '--force', worktree]); } catch {}
    }
    try { runGit(['worktree', 'prune']); } catch {}
    await rm(tempDir, { recursive: true, force: true });
  }
});
