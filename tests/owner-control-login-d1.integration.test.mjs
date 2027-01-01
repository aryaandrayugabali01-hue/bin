import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import test from 'node:test';
import { randomBytes } from 'node:crypto';

const enabled = process.env.CI === 'true' || process.env.BINER_OWNER_LOGIN_D1_INTEGRATION === '1';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');

function runWrangler(args, cwd) {
  assert.ok(args.includes('--local'), 'Owner login integration must use local D1 only');
  assert.ok(!args.includes('--remote'), 'Owner login integration must never target production D1');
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

async function prepareWorkspace(directory, migrationLimit = null) {
  await mkdir(directory, { recursive: true });
  await copyFile(join(root, 'wrangler.jsonc'), join(directory, 'wrangler.jsonc'));
  await cp(join(root, 'src'), join(directory, 'src'), { recursive: true });
  const migrationsDirectory = join(directory, 'migrations');
  await mkdir(migrationsDirectory, { recursive: true });
  const migrations = (await readdir(join(root, 'migrations')))
    .filter(name => /^\d{4}_.+\.sql$/.test(name))
    .filter(name => migrationLimit === null || Number(name.slice(0, 4)) <= migrationLimit)
    .sort();
  for (const filename of migrations) {
    await copyFile(join(root, 'migrations', filename), join(migrationsDirectory, filename));
  }
  return migrations;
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
  const child = spawn(wrangler, [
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
  });
  let logs = '';
  child.stdout.on('data', chunk => { logs += chunk.toString(); });
  child.stderr.on('data', chunk => { logs += chunk.toString(); });
  for (let attempt = 0; attempt < 100; attempt += 1) {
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

async function api(base, path, { method = 'GET', body, cookie } = {}) {
  const headers = { 'CF-Connecting-IP': '203.0.113.88' };
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    headers.Origin = base;
    headers['Sec-Fetch-Site'] = 'same-origin';
  }
  return fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000)
  });
}

function ownerCookie(response) {
  const value = response.headers.get('set-cookie') || '';
  const match = value.match(/(?:^|,\s*)biner_owner_session=([^;]+)/);
  assert.ok(match, 'Owner login must issue the role-specific HttpOnly cookie');
  return 'biner_owner_session=' + decodeURIComponent(match[1]);
}

function adminCookie(response) {
  const value = response.headers.get('set-cookie') || '';
  const match = value.match(/(?:^|,\s*)biner_admin_session=([^;]+)/);
  assert.ok(match, 'Admin login must issue the role-specific HttpOnly cookie');
  return 'biner_admin_session=' + decodeURIComponent(match[1]);
}
test('configured Owner credentials create one guarded Owner and support logout/re-login on local D1', {
  skip: !enabled,
  timeout: 240000
}, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'biner-owner-control-login-'));
  const workspace = join(temp, 'workspace');
  const persist = join(temp, 'd1');
  const username = 'qa-owner-control';
  const password = 'QA-Owner-Only-2026!';
  let worker;
  t.after(async () => {
    await stopWorker(worker?.child);
    await rm(temp, { recursive: true, force: true });
  });

  await prepareWorkspace(workspace);
  await mkdir(persist, { recursive: true });
  await writeFile(join(workspace, '.dev.vars'),
    'OWNER_USERNAME=' + username + '\nOWNER_PASSWORD=' + password + '\n');
  runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persist], workspace);
  worker = await startWorker(workspace, persist);

  const first = await api(worker.base, '/api/owner/login', {
    method: 'POST',
    body: { username, password }
  });
  assert.equal(first.status, 200, await first.text());
  const firstCookie = ownerCookie(first);
  const firstSession = await api(worker.base, '/api/owner/login', { cookie: firstCookie });
  assert.equal(firstSession.status, 200);
  const firstUser = (await firstSession.json()).user;
  assert.equal(firstUser.role, 'owner');

  const firstState = queryRows(workspace, persist,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    " (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guards," +
    " (SELECT COUNT(*) FROM sessions WHERE user_id=(SELECT owner_user_id FROM owner_guard WHERE singleton_id=1)) AS sessions," +
    " (SELECT COUNT(*) FROM audit_logs WHERE action='OWNER_LOGIN') AS login_audits"
  )[0];
  assert.equal(Number(firstState.owners), 1);
  assert.equal(Number(firstState.guards), 1);
  assert.equal(Number(firstState.sessions), 1);
  assert.equal(Number(firstState.login_audits), 1);

  const logout = await api(worker.base, '/api/owner/logout', {
    method: 'POST',
    cookie: firstCookie,
    body: {}
  });
  assert.equal(logout.status, 200);
  const second = await api(worker.base, '/api/owner/login', {
    method: 'POST',
    body: { username, password }
  });
  assert.equal(second.status, 200, await second.text());
  const secondSession = await api(worker.base, '/api/owner/login', {
    cookie: ownerCookie(second)
  });
  assert.equal(secondSession.status, 200);
  assert.equal((await secondSession.json()).user.id, firstUser.id);

  const finalState = queryRows(workspace, persist,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    " (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guards"
  )[0];
  assert.equal(Number(finalState.owners), 1, 're-login must not create a second Owner');
  assert.equal(Number(finalState.guards), 1, 're-login must preserve the singleton owner_guard');
});

test('Admin and Owner credential login fail closed on D1 0028 before privileged account writes', {
  skip: !enabled,
  timeout: 240000
}, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'biner-owner-login-0028-'));
  const workspace = join(temp, 'workspace');
  const persist = join(temp, 'd1');
  let worker;
  t.after(async () => {
    await stopWorker(worker?.child);
    await rm(temp, { recursive: true, force: true });
  });

  const migrations = await prepareWorkspace(workspace, 28);
  assert.ok(migrations.some(name => name.startsWith('0028_')));
  await mkdir(persist, { recursive: true });
  await writeFile(join(workspace, '.dev.vars'),
    'ADMIN_USERNAME=qa-admin-0028\nADMIN_PASSWORD=QA-Admin-Only-2026!\n' +
    'OWNER_USERNAME=qa-owner-0028\nOWNER_PASSWORD=QA-Owner-Only-2026!\n');
  runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persist], workspace);
  worker = await startWorker(workspace, persist);

  for (const [path, credentials] of [
    ['/api/admin/login', { username: 'qa-admin-0028', password: 'QA-Admin-Only-2026!' }],
    ['/api/owner/login', { username: 'qa-owner-0028', password: 'QA-Owner-Only-2026!' }]
  ]) {
    const response = await api(worker.base, path, { method: 'POST', body: credentials });
    assert.equal(response.status, 503);
    const payload = await response.json();
    assert.equal(payload.error.code, 'AUTH_SCHEMA_UPGRADE_REQUIRED');
  }

  const state = queryRows(workspace, persist,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    " (SELECT COUNT(*) FROM users WHERE role='admin' AND email LIKE '%@internal.biner.invalid') AS managed_admins," +
    " (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guards," +
    " (SELECT COUNT(*) FROM auth_attempts) AS auth_attempts"
  )[0];
  assert.equal(Number(state.owners), 0);
  assert.equal(Number(state.managed_admins), 0);
  assert.equal(Number(state.guards), 0);
  assert.equal(Number(state.auth_attempts), 0, 'Admin/Owner schema preflight must run before rate-limit or account mutation');

  const memberCredentials = { phone:'081234567893', password:'QA-Member-Only-2026!', displayName:'QA Member 0028' };
  const registration = await api(worker.base, '/api/auth/register', { method:'POST', body:memberCredentials });
  assert.equal(registration.status, 201, 'Member registration must remain available on D1 0028 during Worker-first rollout');
  const registeredCookie = String(registration.headers.get('set-cookie') || '').split(';')[0];
  assert.match(registeredCookie, /^biner_session=/);
  const registeredMe = await api(worker.base, '/api/auth/me', { cookie:registeredCookie });
  assert.equal(registeredMe.status, 200, 'Member session lookup must remain available on D1 0028');

  const memberLogin = await api(worker.base, '/api/auth/login', { method:'POST', body:memberCredentials });
  assert.equal(memberLogin.status, 200, 'Member login must remain available on D1 0028 during Worker-first rollout');
  const memberCookie = String(memberLogin.headers.get('set-cookie') || '').split(';')[0];
  assert.match(memberCookie, /^biner_session=/);
  const memberMe = await api(worker.base, '/api/auth/me', { cookie:memberCookie });
  assert.equal(memberMe.status, 200, 'new Member session must be recognized by the legacy-schema compatibility path');
});


test('Owner bootstrap fails closed on D1 0028 before rate-limit or account writes', {
  skip: !enabled,
  timeout: 240000
}, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'biner-owner-bootstrap-0028-'));
  const workspace = join(temp, 'workspace');
  const persist = join(temp, 'd1');
  const bootstrapKey = randomBytes(32).toString('hex');
  let worker;
  t.after(async () => {
    await stopWorker(worker?.child);
    await rm(temp, { recursive: true, force: true });
  });

  const migrations = await prepareWorkspace(workspace, 28);
  assert.ok(migrations.some(name => name.startsWith('0028_')));
  await mkdir(persist, { recursive: true });
  await writeFile(join(workspace, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\\n');
  runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persist], workspace);
  worker = await startWorker(workspace, persist);

  const memberCredentials = {
    phone: '081234567894',
    password: 'QA-Member-Only-2026!',
    displayName: 'QA Bootstrap Member 0028'
  };
  const registration = await api(worker.base, '/api/auth/register', {
    method: 'POST',
    body: memberCredentials
  });
  assert.equal(registration.status, 201, await registration.text());
  const memberCookie = String(registration.headers.get('set-cookie') || '').split(';')[0];
  assert.match(memberCookie, /^biner_session=/);

  const bootstrap = await api(worker.base, '/api/owner/bootstrap', {
    method: 'POST',
    cookie: memberCookie,
    body: { bootstrapKey }
  });
  assert.equal(bootstrap.status, 503);
  const payload = await bootstrap.json();
  assert.equal(payload?.ok, false, 'bootstrap must fail closed on D1 0028');
  assert.equal(
    payload?.error?.code ?? payload?.code ?? payload?.errorCode,
    'AUTH_SCHEMA_UPGRADE_REQUIRED',
    'Unexpected bootstrap response: ' + JSON.stringify(payload)
  );

  const state = queryRows(workspace, persist,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    " (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guards," +
    " (SELECT COUNT(*) FROM auth_attempts WHERE key LIKE 'owner-bootstrap:%') AS owner_bootstrap_attempts," +
    " (SELECT COUNT(*) FROM sessions WHERE user_id=(SELECT id FROM users WHERE display_name='QA Bootstrap Member 0028')) AS member_sessions"
  )[0];
  assert.equal(Number(state.owners), 0);
  assert.equal(Number(state.guards), 0);
  assert.equal(Number(state.owner_bootstrap_attempts), 0, 'schema preflight must run before Owner bootstrap rate-limit writes; registration uses a separate limiter key');
  assert.equal(Number(state.member_sessions), 1, 'failed preflight must preserve the Member session');
});


test('Admin accounts require manual Owner provisioning; legacy Admin secrets cannot create an account', {
  skip: !enabled,
  timeout: 240000
}, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'biner-manual-admin-provisioning-'));
  const workspace = join(temp, 'workspace');
  const persist = join(temp, 'd1');
  const ownerUsername = 'qa-owner-manual-admin';
  const ownerPassword = 'QA-Owner-Only-2026!';
  const legacyAdminUsername = 'qa-legacy-admin';
  const legacyAdminPassword = 'QA-Legacy-Admin-2026!';
  const managedAdminUsername = 'qa-managed-admin';
  const managedAdminPassword = 'QA-Managed-Admin-2026!';
  let worker;
  t.after(async () => {
    await stopWorker(worker?.child);
    await rm(temp, { recursive: true, force: true });
  });

  await prepareWorkspace(workspace);
  await mkdir(persist, { recursive: true });
  await writeFile(join(workspace, '.dev.vars'), [
    'OWNER_USERNAME=' + ownerUsername,
    'OWNER_PASSWORD=' + ownerPassword,
    'ADMIN_USERNAME=' + legacyAdminUsername,
    'ADMIN_PASSWORD=' + legacyAdminPassword,
    'ADMIN_USERNAME2=qa-legacy-admin-two',
    'ADMIN_PASSWORD2=QA-Legacy-Admin-Two-2026!'
  ].join('\n') + '\n');
  runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persist], workspace);
  worker = await startWorker(workspace, persist);

  const before = queryRows(workspace, persist,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='admin') AS admins," +
    " (SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policies"
  )[0];
  assert.equal(Number(before.admins), 0);
  assert.equal(Number(before.global_policies), 0,
    'migration 0031 must leave Global unseeded until an active Admin exists');

  const legacyLogin = await api(worker.base, '/api/admin/login', {
    method: 'POST',
    body: { username: legacyAdminUsername, password: legacyAdminPassword }
  });
  assert.equal(legacyLogin.status, 401, 'legacy Admin secret credentials must not bootstrap an Admin account');
  assert.equal((await legacyLogin.json()).error.code, 'INVALID_CREDENTIALS');
  const afterLegacyLogin = queryRows(workspace, persist,
    "SELECT COUNT(*) AS admins FROM users WHERE role='admin'"
  )[0];
  assert.equal(Number(afterLegacyLogin.admins), 0, 'failed legacy login must not create an Admin row');

  const ownerLogin = await api(worker.base, '/api/owner/login', {
    method: 'POST',
    body: { username: ownerUsername, password: ownerPassword }
  });
  assert.equal(ownerLogin.status, 200, await ownerLogin.text());
  const ownerToken = ownerCookie(ownerLogin);

  const createAdmin = await api(worker.base, '/api/owner/admins', {
    method: 'POST',
    cookie: ownerToken,
    body: { username: managedAdminUsername, password: managedAdminPassword }
  });
  assert.equal(createAdmin.status, 201, await createAdmin.text());

  const managedLogin = await api(worker.base, '/api/admin/login', {
    method: 'POST',
    body: { username: managedAdminUsername, password: managedAdminPassword }
  });
  assert.equal(managedLogin.status, 200, await managedLogin.text());
  const adminToken = adminCookie(managedLogin);
  const adminUsers = await api(worker.base, '/api/admin/users', { cookie: adminToken });
  assert.equal(adminUsers.status, 200, 'Owner-provisioned Admin must be able to use the Admin portal');

  const finalState = queryRows(workspace, persist,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    " (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guards," +
    " (SELECT COUNT(*) FROM users WHERE role='admin') AS admins," +
    " (SELECT COUNT(*) FROM users WHERE role='admin' AND email LIKE 'managed-admin-%@internal.biner.invalid') AS managed_admins," +
    " (SELECT COUNT(*) FROM users WHERE role='admin' AND email LIKE 'admin-%@internal.biner.invalid') AS legacy_secret_admins," +
    " (SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL AND target_winrate_bp=5000 AND distribution_mode='PROBABILITY' AND is_enabled=1) AS global_50," +
    " (SELECT COUNT(*) FROM koin_policy_audit WHERE event_type='POLICY_ENABLED' AND scope='GLOBAL') AS global_audits," +
    " (SELECT actor_role FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version ASC LIMIT 1) AS global_actor_role"
  )[0];
  assert.equal(Number(finalState.owners), 1);
  assert.equal(Number(finalState.guards), 1);
  assert.equal(Number(finalState.admins), 1);
  assert.equal(Number(finalState.managed_admins), 1);
  assert.equal(Number(finalState.legacy_secret_admins), 0);
  assert.equal(Number(finalState.global_50), 1, 'Owner Admin creation must re-seed Global 50.00% after migration 0031 ran without an Admin');
  assert.equal(Number(finalState.global_audits), 1, 'Global seed must write one immutable audit event');
  assert.equal(finalState.global_actor_role, 'admin', 'Global default actor must be the active Admin');
});

test('managed Admin login binds the session to the current auth_epoch after Owner freeze/reactivate', {
  skip: !enabled,
  timeout: 240000
}, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'biner-managed-admin-epoch-'));
  const workspace = join(temp, 'workspace');
  const persist = join(temp, 'd1');
  const ownerUsername = 'qa-owner-epoch';
  const ownerPassword = 'QA-Owner-Epoch-2026!';
  const primaryAdminUsername = 'qa-managed-admin-epoch';
  const primaryAdminPassword = 'QA-Managed-Admin-Epoch-2026!';
  const secondAdminUsername = 'qa-managed-admin-second';
  const secondAdminPassword = 'QA-Managed-Admin-Second-2026!';
  let worker;
  t.after(async () => {
    await stopWorker(worker?.child);
    await rm(temp, { recursive: true, force: true });
  });

  await prepareWorkspace(workspace);
  await mkdir(persist, { recursive: true });
  await writeFile(join(workspace, '.dev.vars'),
    'OWNER_USERNAME=' + ownerUsername + '\nOWNER_PASSWORD=' + ownerPassword + '\n');
  runWrangler(['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persist], workspace);
  worker = await startWorker(workspace, persist);

  const ownerLogin = await api(worker.base, '/api/owner/login', {
    method: 'POST',
    body: { username: ownerUsername, password: ownerPassword }
  });
  assert.equal(ownerLogin.status, 200, await ownerLogin.text());
  const ownerToken = ownerCookie(ownerLogin);

  const second = await api(worker.base, '/api/owner/admins', {
    method: 'POST', cookie: ownerToken,
    body: { username: secondAdminUsername, password: secondAdminPassword }
  });
  assert.equal(second.status, 201, await second.text());

  const created = await api(worker.base, '/api/owner/admins', {
    method: 'POST', cookie: ownerToken,
    body: { username: primaryAdminUsername, password: primaryAdminPassword }
  });
  const createdText = await created.text();
  assert.equal(created.status, 201, createdText);
  const adminId = JSON.parse(createdText).admin.id;

  assert.equal(Number(queryRows(workspace, persist,
    "SELECT auth_epoch FROM users WHERE id='" + adminId + "'")[0].auth_epoch), 0);

  // A second active Admin exists, so Owner may freeze and reactivate the primary one.
  const freeze = await api(worker.base, '/api/owner/admins/' + adminId + '/status', {
    method: 'POST', cookie: ownerToken, body: { status: 'FROZEN' }
  });
  assert.equal(freeze.status, 200, await freeze.text());
  const reactivate = await api(worker.base, '/api/owner/admins/' + adminId + '/status', {
    method: 'POST', cookie: ownerToken, body: { status: 'ACTIVE' }
  });
  assert.equal(reactivate.status, 200, await reactivate.text());
  const epochAfter = Number(queryRows(workspace, persist,
    "SELECT auth_epoch FROM users WHERE id='" + adminId + "'")[0].auth_epoch);
  assert.ok(epochAfter >= 1, 'freeze/reactivate must advance the Admin auth_epoch');

  const relogin = await api(worker.base, '/api/admin/login', {
    method: 'POST',
    body: { username: primaryAdminUsername, password: primaryAdminPassword }
  });
  assert.equal(relogin.status, 200, await relogin.text());
  const adminToken = adminCookie(relogin);
  assert.equal(Number(queryRows(workspace, persist,
    "SELECT auth_epoch FROM sessions WHERE user_id='" + adminId + "' ORDER BY created_at DESC LIMIT 1")[0].auth_epoch),
    epochAfter, 'new Admin session must carry the current auth_epoch');
  const adminUsers = await api(worker.base, '/api/admin/users', { cookie: adminToken });
  assert.equal(adminUsers.status, 200,
    'reactivated managed Admin must be able to use the Admin portal on the current auth_epoch');
});
