import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { access, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Gate 0 Owner acceptance uses a disposable local D1, never the shared QA or production database.

const root = process.cwd();
const databaseName = 'biner-g0-537-local';
const databaseId = '00000000-0000-0000-0000-000000000000';
const port = Number(process.env.BINER_QA_ACCEPTANCE_PORT || 8975);
const origin = 'http://127.0.0.1:' + port;
const configPath = join(root, '.wrangler-g0-537-qa.jsonc');
const varsPath = join(root, '.dev.vars');
const persistPath = join(root, '.wrangler-g0-537-state');
assert.ok(Number.isInteger(port) && port > 1024 && port < 65536, 'Invalid QA test port.');
await Promise.all([
  access(join(root, 'src/index.js')),
  access(join(root, 'node_modules/.bin/wrangler'))
]);
for (const path of [configPath, varsPath, persistPath]) {
  try {
    await access(path);
    throw new Error('Refusing to overwrite existing temporary QA file: ' + path);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}

const suffix = randomBytes(5).toString('hex');
const ownerUsername = 'qa-owner-g0537-' + suffix;
const ownerPassword = randomBytes(36).toString('base64url');
const adminUsername = 'qa-admin-g0537-' + suffix;
const adminPassword = randomBytes(36).toString('base64url');

const config = {
  '$schema': 'node_modules/wrangler/config-schema.json',
  name: 'biner-g0-537-qa-rehearsal',
  main: 'src/index.js',
  compatibility_date: '2026-11-16',
  compatibility_flags: ['nodejs_compat'],
  workers_dev: true,
  vars: { DIPAY_MODE: 'sandbox' },
  d1_databases: [{
    binding: 'DB',
    database_name: databaseName,
    database_id: databaseId,
    migrations_dir: 'migrations',
    remote: false
  }]
};

let worker;
let workerLogs = '';
let ready = false;

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function jsonResponse(response) {
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error('Expected JSON from QA Worker; HTTP ' + response.status);
  }
  return body;
}

function sessionCookie(response, name) {
  const values = typeof response.headers.getSetCookie === 'function'
    ? response.headers.getSetCookie()
    : [response.headers.get('set-cookie') || ''];
  const combined = values.join(', ');
  const match = combined.match(new RegExp('(?:^|,\\s*)' + name + '=([^;]+)'));
  assert.ok(match, 'Expected ' + name + ' session cookie.');
  return name + '=' + match[1];
}

async function request(path, options = {}) {
  const headers = {
    'CF-Connecting-IP': '198.51.100.57',
    'Sec-Fetch-Site': 'same-origin',
    ...(options.headers || {})
  };
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    headers.Origin = origin;
  }
  const response = await fetch(origin + path, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(15000)
  });
  return { response, body: await jsonResponse(response) };
}

function runWrangler(args) {
  return execFileSync('node_modules/.bin/wrangler', args, {
    cwd: root,
    encoding: 'utf8',
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

async function d1Query(sql) {
  const output = runWrangler([
    'd1', 'execute', databaseName,
    '--local', '--persist-to', persistPath,
    '--config', configPath, '--json', '--command', sql
  ]);
  let decoded;
  try {
    decoded = JSON.parse(output);
  } catch {
    throw new Error('Wrangler local D1 JSON output could not be parsed: ' + output.slice(-1200));
  }
  const result = Array.isArray(decoded) ? decoded[0] : (decoded?.result?.[0] || decoded);
  assert.equal(result?.success, true, 'Local D1 query must succeed.');
  assert.equal(Number(result?.meta?.rows_written || 0), 0,
    'Acceptance verification SQL must remain read-only.');
  return result?.results || [];
}

async function stopWorker() {
  if (!worker || worker.exitCode !== null) return;
  await new Promise(resolve => {
    const timer = setTimeout(() => {
      worker.kill('SIGKILL');
      resolve();
    }, 5000);
    timer.unref();
    worker.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    worker.kill('SIGTERM');
  });
}

try {
  await writeFile(varsPath,
    'OWNER_USERNAME=' + ownerUsername + '\n' +
    'OWNER_PASSWORD=' + ownerPassword + '\n',
    { flag: 'wx', mode: 0o600 }
  );
  await writeFile(configPath, JSON.stringify(config, null, 2) + '\n', { flag: 'wx', mode: 0o600 });

  // All Owner/Admin acceptance runs against a disposable local D1 state.
  // No Cloudflare API token, remote D1 binding, or deployed Worker is used.
  runWrangler([
    'd1', 'migrations', 'apply', databaseName,
    '--local', '--persist-to', persistPath,
    '--config', configPath, '--force'
  ]);
  const candidateMigrationNames = (await readdir(join(root, 'migrations')))
    .filter(name => /^\d+_.+\.sql$/.test(name))
    .sort();
  assert.equal(candidateMigrationNames.at(-1), '0041_koin_topup_qris.sql',
    'Candidate migration head must remain the approved 0041 contract (v1.1 Top Up QRIS Dipay).');
  const appliedMigrationRows = await d1Query('SELECT name FROM d1_migrations ORDER BY id');
  const appliedMigrationNames = appliedMigrationRows.map(row => String(row.name || ''));
  assert.deepEqual(appliedMigrationNames, candidateMigrationNames,
    'Isolated local D1 migration history must exactly match the candidate repository.');
  const topupSchema = await d1Query(
    "SELECT COUNT(*) AS table_count FROM sqlite_master WHERE type='table' AND name='koin_topup_orders'"
  );
  assert.equal(Number(topupSchema[0]?.table_count), 1,
    'Local D1 must contain the active Top Up QRIS schema (migration 0041).');

  // This runs the branch's Worker and D1 locally in a disposable persistence directory.
  // It does not contact or mutate any Cloudflare resource.
  worker = spawn('node_modules/.bin/wrangler', [
    'dev',
    '--config', configPath,
    '--ip', '127.0.0.1',
    '--port', String(port),
    '--persist-to', persistPath,
    '--log-level', 'error'
  ], {
    cwd: root,
    env: { ...process.env },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  worker.stdout.on('data', chunk => { workerLogs += chunk.toString(); });
  worker.stderr.on('data', chunk => { workerLogs += chunk.toString(); });

  for (let attempt = 0; attempt < 90; attempt += 1) {
    if (worker.exitCode !== null) {
      throw new Error('Wrangler QA Worker exited before readiness.');
    }
    try {
      const response = await fetch(origin + '/api/health', { signal: AbortSignal.timeout(2500) });
      if (response.ok) {
        const health = await jsonResponse(response);
        assert.equal(health.ok, true, 'QA Worker health must be ok.');
        assert.equal(health.database, true, 'QA Worker must reach its disposable local D1 binding.');
        ready = true;
        break;
      }
    } catch {
      // Continue polling until Wrangler has bound the local port and local D1.
    }
    await delay(1000);
  }
  assert.equal(ready, true, 'Wrangler QA Worker did not become ready.');

  const before = await d1Query(
    "SELECT (SELECT COUNT(*) FROM users) AS users," +
    " (SELECT COUNT(*) FROM owner_guard) AS owner_guard," +
    " (SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policies," +
    " (SELECT COUNT(*) FROM koin_policy_audit WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_audits"
  );
  assert.equal(Number(before[0]?.users), 0, 'QA D1 must be empty of users before this rehearsal.');
  assert.equal(Number(before[0]?.owner_guard), 0, 'QA D1 must have no Owner before this rehearsal.');
  assert.equal(Number(before[0]?.global_policies), 0, 'QA D1 must have no prior Global policy.');
  assert.equal(Number(before[0]?.global_audits), 0, 'QA D1 must have no prior Global policy audit.');

  const ownerLogin = await request('/api/owner/login', {
    method: 'POST',
    body: { username: ownerUsername, password: ownerPassword }
  });
  assert.equal(ownerLogin.response.status, 200, 'Direct Owner credential login must succeed without bootstrap key.');
  assert.equal(ownerLogin.body.ok, true);
  assert.equal(ownerLogin.body.user?.role, 'owner');
  const ownerId = ownerLogin.body.user.id;
  const ownerCookie = sessionCookie(ownerLogin.response, 'biner_owner_session');

  const ownerState = await request('/api/owner/admins', { cookie: ownerCookie });
  assert.equal(ownerState.response.status, 200, 'Direct Owner session must access Owner Admin management.');
  assert.deepEqual(ownerState.body.admins, [], 'The QA rehearsal must begin with no Admin accounts.');

  const createdAdmin = await request('/api/owner/admins', {
    method: 'POST',
    cookie: ownerCookie,
    body: { username: adminUsername, password: adminPassword }
  });
  assert.equal(createdAdmin.response.status, 201, 'Owner must create one active Admin.');
  assert.equal(createdAdmin.body.ok, true);
  assert.equal(createdAdmin.body.admin?.username, adminUsername);
  const adminId = createdAdmin.body.admin.id;

  const adminLogin = await request('/api/admin/login', {
    method: 'POST',
    body: { username: adminUsername, password: adminPassword }
  });
  assert.equal(adminLogin.response.status, 200, 'The newly created managed Admin must log in with its ID/password.');
  assert.equal(adminLogin.body.user?.role, 'admin');
  const adminCookie = sessionCookie(adminLogin.response, 'biner_admin_session');

  const adminKoin = await request('/api/admin/koin/overview', { cookie: adminCookie });
  assert.equal(adminKoin.response.status, 200, 'The new Admin must reach the Admin Koin API.');
  const ownerKoinDenied = await request('/api/admin/koin/overview', { cookie: ownerCookie });
  assert.equal(ownerKoinDenied.response.status, 403, 'Owner must remain excluded from Admin Koin controls.');
  const adminOwnerDenied = await request('/api/owner/admins', { cookie: adminCookie });
  assert.ok([401, 403].includes(adminOwnerDenied.response.status),
    'Admin must not enter the Owner account-management API.');

  const totals = await d1Query(
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner' AND status='ACTIVE') AS active_owners," +
    " (SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE') AS active_admins," +
    " (SELECT COUNT(*) FROM owner_guard) AS owner_guard_rows"
  );
  assert.equal(Number(totals[0]?.active_owners), 1, 'Exactly one active Owner must exist.');
  assert.equal(Number(totals[0]?.active_admins), 1, 'Exactly one active Admin must exist.');
  assert.equal(Number(totals[0]?.owner_guard_rows), 1, 'Exactly one Owner guard row must exist.');

  const ownerGuard = await d1Query(
    "SELECT guard.owner_user_id,user.role,user.status FROM owner_guard AS guard" +
    " JOIN users AS user ON user.id=guard.owner_user_id WHERE guard.singleton_id=1"
  );
  assert.equal(ownerGuard.length, 1);
  assert.equal(ownerGuard[0]?.owner_user_id, ownerId);
  assert.equal(ownerGuard[0]?.role, 'owner');
  assert.equal(ownerGuard[0]?.status, 'ACTIVE');

  const policies = await d1Query(
    "SELECT id,scope,target_winrate_bp,distribution_mode,actor_user_id,actor_role,request_id,is_enabled" +
    " FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC"
  );
  assert.equal(policies.length, 1, 'First Admin creation must create exactly one initial Global policy.');
  assert.equal(Number(policies[0]?.target_winrate_bp), 5000, 'Initial Global Winrate must be 50.00%.');
  assert.equal(policies[0]?.distribution_mode, 'PROBABILITY');
  assert.equal(policies[0]?.actor_user_id, adminId, 'The policy actor must be the created Admin, not Owner.');
  assert.equal(policies[0]?.actor_role, 'admin');
  assert.equal(policies[0]?.is_enabled, 1);
  assert.equal(policies[0]?.request_id, 'system-default-global-winrate-50-20261218');

  const audits = await d1Query(
    "SELECT event_type,actor_user_id,actor_role,request_id FROM koin_policy_audit" +
    " WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY created_at DESC"
  );
  assert.equal(audits.length, 1, 'Initial Global Winrate must have one immutable audit event.');
  assert.equal(audits[0]?.event_type, 'POLICY_ENABLED');
  assert.equal(audits[0]?.actor_user_id, adminId);
  assert.equal(audits[0]?.actor_role, 'admin');
  assert.equal(audits[0]?.request_id, 'system-default-global-winrate-50-20261218');

  console.log('G0-537-OWNER-DIRECT-CREDENTIAL-AND-GLOBAL-50-DEFAULT-QA-ACCEPTANCE: PASS');
  console.log('QA_TARGET: isolated local D1 (' + databaseName + ')');
  console.log('QA_MIGRATION_HEAD: ' + candidateMigrationNames.at(-1) + ' (' + candidateMigrationNames.length + ' migrations)');
  console.log('DIRECT_OWNER_CREDENTIAL_LOGIN: PASS (bootstrap key not used)');
  console.log('OWNER_GUARD_SINGLETON: PASS (' + ownerId + ')');
  console.log('OWNER_CREATE_ADMIN: PASS (' + adminUsername + ', ' + adminId + ')');
  console.log('ADMIN_DIRECT_LOGIN_AND_ROLE_BOUNDARY: PASS');
  console.log('GLOBAL_WINRATE_INITIAL: 50.00% (5000 bp), PROBABILITY, enabled');
  console.log('GLOBAL_POLICY_ACTOR: admin ' + adminId + ' (Owner excluded)');
  console.log('GLOBAL_POLICY_AUDIT: PASS');
  console.log('DEPLOYMENT_BOUNDARY: local Worker + local D1 only; no Cloudflare API, remote D1, or deployment.');
  console.log('QA_TEST_FIXTURES: one Owner, one Admin, one Global policy; disposable local D1 removed at exit.');
} finally {
  await stopWorker();
  await Promise.all([
    rm(varsPath, { force: true }),
    rm(configPath, { force: true }),
    rm(persistPath, { recursive: true, force: true })
  ]);
  if (process.env.G0_537_VERBOSE_FAILURE === '1' && workerLogs) {
    const safe = workerLogs.split('\n').slice(-25).join('\n');
    process.stderr.write(safe + '\n');
  }
}
