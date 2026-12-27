import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { access, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const accountId = '67d2069a9ae076d3ce63a9aca629ea8b';
const databaseId = '9e9c1359-db5b-4837-a53e-bc63ef38a07a';
const databaseName = 'biner-qa-db';
const token = process.env.CLOUDFLARE_API_TOKEN;
const port = Number(process.env.BINER_QA_ACCEPTANCE_PORT || 8975);
const origin = 'http://127.0.0.1:' + port;
const configPath = join(root, '.wrangler-g0-537-qa.jsonc');
const varsPath = join(root, '.dev.vars');

assert.ok(token, 'CLOUDFLARE_API_TOKEN is required for the remote D1 QA binding.');
assert.ok(Number.isInteger(port) && port > 1024 && port < 65536, 'Invalid QA test port.');
await Promise.all([
  access(join(root, 'src/index.js')),
  access(join(root, 'node_modules/.bin/wrangler'))
]);
for (const path of [configPath, varsPath]) {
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
    remote: true
  }],
  account_id: accountId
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

async function d1Query(sql) {
  const response = await fetch(
    'https://api.cloudflare.com/client/v4/accounts/' + accountId +
      '/d1/database/' + databaseId + '/query',
    {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sql }),
      signal: AbortSignal.timeout(15000)
    }
  );
  const body = await jsonResponse(response);
  assert.equal(response.status, 200, 'D1 QA read query must succeed.');
  assert.equal(body.success, true, 'D1 QA API must report success.');
  const result = body.result?.[0];
  assert.ok(result, 'D1 QA API must return a query result.');
  assert.equal(Number(result.meta?.rows_written || 0), 0, 'Acceptance verification SQL must remain read-only.');
  return result.results || [];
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

// Validate the exact repository migration manifest before accepting an existing
// Owner/Admin fixture. This prevents stale QA databases from bypassing schema checks.
const candidateMigrationNames = (await readdir(join(root, 'migrations')))
  .filter(name => /^\d+_.+\.sql$/.test(name))
  .sort();
assert.equal(candidateMigrationNames.at(-1), '0040_retire_batch_quota_write_paths.sql',
  'Candidate migration head must remain the approved 0040 contract.');
const appliedMigrationRows = await d1Query('SELECT name FROM d1_migrations ORDER BY id');
const appliedMigrationNames = appliedMigrationRows.map(row => String(row.name || ''));
assert.deepEqual(appliedMigrationNames, candidateMigrationNames,
  'QA D1 migration history must exactly match the current candidate repository; stale or extra migrations are not accepted.');
const topupSchema = await d1Query(
  "SELECT COUNT(*) AS table_count FROM sqlite_master WHERE type='table' AND name='koin_topup_orders'"
);
assert.equal(Number(topupSchema[0]?.table_count), 0,
  'QA D1 must not contain the out-of-scope Top Up schema.');

const existingState = await d1Query(
  "SELECT (SELECT COUNT(*) FROM users) AS total_users," +
  " (SELECT COUNT(*) FROM users WHERE role='owner' AND status='ACTIVE') AS active_owners," +
  " (SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE') AS active_admins," +
  " (SELECT COUNT(*) FROM owner_guard) AS owner_guard_rows," +
  " (SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policies," +
  " (SELECT COUNT(*) FROM koin_policy_audit WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_audits"
);
const prior = existingState[0];
const priorCounts = prior && [
  Number(prior.total_users), Number(prior.active_owners), Number(prior.active_admins),
  Number(prior.owner_guard_rows), Number(prior.global_policies), Number(prior.global_audits)
];
if (priorCounts?.some(value => value > 0)) {
  assert.deepEqual(priorCounts, [2, 1, 1, 1, 1, 1],
    'QA D1 contains a partial or unexpected fixture; stop for manual review instead of recreating identities.');
  const guard = await d1Query(
    "SELECT guard.owner_user_id,user.role,user.status FROM owner_guard AS guard" +
    " JOIN users AS user ON user.id=guard.owner_user_id WHERE guard.singleton_id=1"
  );
  assert.equal(guard.length, 1);
  assert.equal(guard[0]?.role, 'owner');
  assert.equal(guard[0]?.status, 'ACTIVE');
  const policy = await d1Query(
    "SELECT policy.target_winrate_bp,policy.distribution_mode,policy.actor_user_id,policy.actor_role," +
    " policy.request_id,policy.is_enabled,actor.role AS actor_current_role,actor.status AS actor_status" +
    " FROM koin_policy_versions AS policy JOIN users AS actor ON actor.id=policy.actor_user_id" +
    " WHERE policy.scope='GLOBAL' AND policy.target_user_id IS NULL"
  );
  assert.equal(policy.length, 1);
  assert.equal(Number(policy[0]?.target_winrate_bp), 5000);
  assert.equal(policy[0]?.distribution_mode, 'PROBABILITY');
  assert.equal(policy[0]?.actor_role, 'admin');
  assert.equal(policy[0]?.actor_current_role, 'admin');
  assert.equal(policy[0]?.actor_status, 'ACTIVE');
  assert.equal(policy[0]?.is_enabled, 1);
  assert.equal(policy[0]?.request_id, 'system-default-global-winrate-50-20261218');
  const audit = await d1Query(
    "SELECT event_type,actor_user_id,actor_role,request_id FROM koin_policy_audit" +
    " WHERE scope='GLOBAL' AND target_user_id IS NULL"
  );
  assert.equal(audit.length, 1);
  assert.equal(audit[0]?.event_type, 'POLICY_ENABLED');
  assert.equal(audit[0]?.actor_user_id, policy[0]?.actor_user_id);
  assert.equal(audit[0]?.actor_role, 'admin');
  assert.equal(audit[0]?.request_id, policy[0]?.request_id);
  console.log('G0-537_QA_ACCEPTANCE_ALREADY_VERIFIED: PASS');
  console.log('QA_TARGET: ' + databaseName + ' (' + databaseId + ')');
  console.log('QA_FIXTURE: one active Owner, one active Admin, one owner_guard row.');
  console.log('GLOBAL_WINRATE: 50.00% / 5000 bp / PROBABILITY / enabled.');
  console.log('GLOBAL_POLICY_ACTOR: active Admin; Owner is excluded.');
  console.log('GLOBAL_POLICY_AUDIT: PASS.');
  process.exit(0);
}

try {
  await writeFile(varsPath,
    'OWNER_USERNAME=' + ownerUsername + '\n' +
    'OWNER_PASSWORD=' + ownerPassword + '\n',
    { flag: 'wx', mode: 0o600 }
  );
  await writeFile(configPath, JSON.stringify(config, null, 2) + '\n', { flag: 'wx', mode: 0o600 });

  // This runs the branch's Worker locally while only the D1 binding is remote.
  // It does not deploy or mutate the deployed Worker, its secrets, or production D1.
  worker = spawn('node_modules/.bin/wrangler', [
    'dev',
    '--config', configPath,
    '--ip', '127.0.0.1',
    '--port', String(port),
    '--log-level', 'error'
  ], {
    cwd: root,
    env: { ...process.env, CLOUDFLARE_API_TOKEN: token },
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
        assert.equal(health.database, true, 'QA Worker must reach the remote QA D1 binding.');
        ready = true;
        break;
      }
    } catch {
      // Continue polling until Wrangler has bound the local port and remote D1.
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
  console.log('QA_TARGET: ' + databaseName + ' (' + databaseId + ')');
  console.log('QA_MIGRATION_HEAD: ' + candidateMigrationNames.at(-1) + ' (' + candidateMigrationNames.length + ' migrations)');
  console.log('DIRECT_OWNER_CREDENTIAL_LOGIN: PASS (bootstrap key not used)');
  console.log('OWNER_GUARD_SINGLETON: PASS (' + ownerId + ')');
  console.log('OWNER_CREATE_ADMIN: PASS (' + adminUsername + ', ' + adminId + ')');
  console.log('ADMIN_DIRECT_LOGIN_AND_ROLE_BOUNDARY: PASS');
  console.log('GLOBAL_WINRATE_INITIAL: 50.00% (5000 bp), PROBABILITY, enabled');
  console.log('GLOBAL_POLICY_ACTOR: admin ' + adminId + ' (Owner excluded)');
  console.log('GLOBAL_POLICY_AUDIT: PASS');
  console.log('DEPLOYMENT_BOUNDARY: no Worker deploy; local Worker code used remote D1 QA binding only.');
  console.log('QA_TEST_FIXTURES: one Owner, one Admin, one Global policy retained in QA D1.');
} finally {
  await stopWorker();
  await Promise.all([
    rm(varsPath, { force: true }),
    rm(configPath, { force: true })
  ]);
  if (process.env.G0_537_VERBOSE_FAILURE === '1' && workerLogs) {
    const safe = workerLogs.split('\n').slice(-25).join('\n');
    process.stderr.write(safe + '\n');
  }
}
