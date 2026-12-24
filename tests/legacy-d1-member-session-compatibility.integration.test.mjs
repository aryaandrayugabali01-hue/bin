import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import test from 'node:test';
import { startLockedLocalWorker, releaseLocalWorkerSocketLock } from './helpers/wrangler-worker-lock.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');

function runWrangler(args, cwd) {
  assert.ok(args.includes('--local'), 'D1 compatibility test must use local D1 only');
  assert.ok(!args.includes('--remote'), 'D1 compatibility test must never target remote D1');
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
}

async function prepareWorkspace(directory, migrationLimit = 28) {
  await mkdir(directory, { recursive: true });
  await copyFile(join(root, 'wrangler.jsonc'), join(directory, 'wrangler.jsonc'));
  await cp(join(root, 'src'), join(directory, 'src'), { recursive: true });
  const migrationsDirectory = join(directory, 'migrations');
  await mkdir(migrationsDirectory, { recursive: true });
  const migrations = (await readdir(join(root, 'migrations')))
    .filter(name => /^\d{4}_.+\.sql$/.test(name))
    .filter(name => Number(name.slice(0, 4)) <= migrationLimit)
    .sort();
  assert.ok(migrations.some(name => name.startsWith('0028_')), 'legacy fixture must include D1 0028');
  for (const filename of migrations) {
    await copyFile(join(root, 'migrations', filename), join(migrationsDirectory, filename));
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
  ], cwd);
  const parsed = parseWranglerJson(output);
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

async function startWorker(cwd, persistDir) {
  const port = await freePort();
  const base = 'http://127.0.0.1:' + port;
  const child = await startLockedLocalWorker(() => spawn(wrangler, [
    'dev', '--local', '--ip', '127.0.0.1', '--port', String(port),
    '--persist-to', persistDir, '--log-level', 'error'
  ], {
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
  }));
  let logs = '';
  child.stdout.on('data', chunk => { logs += chunk.toString(); });
  child.stderr.on('data', chunk => { logs += chunk.toString(); });
  try {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      if (child.exitCode !== null) {
        throw new Error('Local Worker exited before readiness:\n' + logs);
      }
      try {
        const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(1500) });
        if (response.status < 600) return { child, base, logs: () => logs };
      } catch {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    child.kill('SIGTERM');
    throw new Error('Local Worker did not become ready:\n' + logs);
  } catch (error) {
    await stopWorker(child);
    throw error;
  }
}

async function stopWorker(child) {
  if (!child) return;
  try {
    if (child.exitCode === null) {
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
  } finally {
    await releaseLocalWorkerSocketLock(child);
  }
}

function memberCookie(response) {
  const value = response.headers.get('set-cookie') || '';
  const match = /(?:^|,\s*)biner_session=([^;]+)/.exec(value);
  assert.ok(match, 'Member registration/login must issue the Member session cookie');
  return 'biner_session=' + decodeURIComponent(match[1]);
}

async function api(base, path, options = {}) {
  const headers = {
    'CF-Connecting-IP': '203.0.113.77',
    'Sec-Fetch-Site': 'same-origin',
    Origin: base
  };
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(base + path, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(10000)
  });
}

test('D1 0028 preserves Member register/login while Owner, Admin, Koin and Dipay fail closed until schema upgrade', {
  timeout: 300000
}, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'biner-legacy-d1-member-compat-'));
  const workspace = join(temp, 'workspace');
  const persist = join(temp, 'd1');
  let worker;
  t.after(async () => {
    await stopWorker(worker?.child);
    await rm(temp, { recursive: true, force: true });
  });

  await prepareWorkspace(workspace, 28);
  await mkdir(persist, { recursive: true });
  await writeFile(join(workspace, '.dev.vars'),
    'ADMIN_USERNAME=qa-admin-legacy\nADMIN_PASSWORD=QA-Admin-Legacy-2026!\n' +
    'OWNER_USERNAME=qa-owner-legacy\nOWNER_PASSWORD=QA-Owner-Legacy-2026!\n');
  runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persist], workspace);
  worker = await startWorker(workspace, persist);

  const history = queryRows(workspace, persist,
    "SELECT name FROM d1_migrations WHERE name='0028_winrate_multiplier_contract.sql'"
  );
  assert.equal(history.length, 1, 'legacy fixture must stop exactly at migration 0028');
  const columns = queryRows(workspace, persist,
    "SELECT name FROM pragma_table_info('users') WHERE name='auth_epoch'"
  );
  assert.equal(columns.length, 0, 'D1 0028 must not have users.auth_epoch');

  const registration = await api(worker.base, '/api/auth/register', {
    method: 'POST',
    body: {
      email: 'member-legacy@biner.test',
      phone: '081234567890',
      password: 'Member-Legacy-2026!',
      displayName: 'Legacy Member'
    }
  });
  const registrationBody = await registration.json();
  assert.equal(registration.status, 201, JSON.stringify(registrationBody));
  assert.equal(registrationBody.user.role, 'user');
  const firstCookie = memberCookie(registration);

  const memberMe = await api(worker.base, '/api/auth/me', { cookie: firstCookie });
  const memberMeBody = await memberMe.json();
  assert.equal(memberMe.status, 200, JSON.stringify(memberMeBody));
  assert.equal(memberMeBody.user.role, 'user');

  const login = await api(worker.base, '/api/auth/login', {
    method: 'POST',
    body: { identifier: 'member-legacy@biner.test', password: 'Member-Legacy-2026!' }
  });
  const loginBody = await login.json();
  assert.equal(login.status, 200, JSON.stringify(loginBody));
  assert.equal(loginBody.user.role, 'user');
  const loginCookie = memberCookie(login);

  const secondMe = await api(worker.base, '/api/auth/me', { cookie: loginCookie });
  assert.equal(secondMe.status, 200, await secondMe.text());

  const attemptsBefore = Number(queryRows(workspace, persist,
    'SELECT COUNT(*) AS n FROM auth_attempts'
  )[0].n);

  for (const [path, body] of [
    ['/api/admin/login', { username: 'qa-admin-legacy', password: 'QA-Admin-Legacy-2026!' }],
    ['/api/owner/login', { username: 'qa-owner-legacy', password: 'QA-Owner-Legacy-2026!' }]
  ]) {
    const response = await api(worker.base, path, { method: 'POST', body });
    const payload = await response.json();
    assert.equal(response.status, 503, JSON.stringify(payload));
    assert.equal(payload.error.code, 'AUTH_SCHEMA_UPGRADE_REQUIRED');
  }

  const ownerBootstrap = await api(worker.base, '/api/owner/bootstrap', {
    method: 'POST',
    cookie: loginCookie,
    body: { bootstrapKey: 'a'.repeat(64) }
  });
  const ownerBootstrapBody = await ownerBootstrap.json();
  assert.equal(ownerBootstrap.status, 503, JSON.stringify(ownerBootstrapBody));
  assert.equal(ownerBootstrapBody.error.code, 'AUTH_SCHEMA_UPGRADE_REQUIRED');

  const koin = await api(worker.base, '/api/koin/account', { cookie: loginCookie });
  const koinBody = await koin.json();
  assert.equal(koin.status, 503, JSON.stringify(koinBody));
  assert.equal(koinBody.error.code, 'KOIN_SCHEMA_UPGRADE_REQUIRED');

  const topup = await api(worker.base, '/api/dipay/callback', {
    method: 'POST',
    body: { event: 'invoice.paid', sandbox: false }
  });
  const topupBody = await topup.json();
  assert.equal(topup.status, 503, JSON.stringify(topupBody));
  assert.equal(topupBody.error.code, 'TOPUP_SCHEMA_UPGRADE_REQUIRED');

  const password = await api(worker.base, '/api/profile/password', {
    method: 'POST',
    cookie: loginCookie,
    body: { currentPassword: 'Member-Legacy-2026!', newPassword: 'Member-Legacy-2027!' }
  });
  const passwordBody = await password.json();
  assert.equal(password.status, 503, JSON.stringify(passwordBody));
  assert.equal(passwordBody.error.code, 'AUTH_SCHEMA_UPGRADE_REQUIRED');

  const state = queryRows(workspace, persist,
    "SELECT " +
    "(SELECT COUNT(*) FROM users WHERE role='user') AS members," +
    "(SELECT COUNT(*) FROM users WHERE role='admin' AND email LIKE '%@internal.biner.invalid') AS managed_admins," +
    "(SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    "(SELECT COUNT(*) FROM owner_guard) AS owner_guards," +
    "(SELECT COUNT(*) FROM auth_attempts) AS auth_attempts"
  )[0];
  assert.equal(Number(state.members), 1);
  assert.equal(Number(state.managed_admins), 0);
  assert.equal(Number(state.owners), 0);
  assert.equal(Number(state.owner_guards), 0);
  assert.equal(Number(state.auth_attempts), attemptsBefore,
    'failed privileged operations must be rejected before account/rate-limit writes');
});
