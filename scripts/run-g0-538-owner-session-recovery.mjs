import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { access, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const accountId = '67d2069a9ae076d3ce63a9aca629ea8b';
const databaseId = '9e9c1359-db5b-4837-a53e-bc63ef38a07a';
const databaseName = 'biner-qa-db';
const productionDatabaseId = '25ca82bc-ff0a-48ef-8a53-71cfa9832485';
const token = process.env.CLOUDFLARE_API_TOKEN;
const port = Number(process.env.BINER_QA_ACCEPTANCE_PORT || 8976);
const origin = 'http://127.0.0.1:' + port;
const configPath = join(root, '.wrangler-g0-538-qa.jsonc');
const varsPath = join(root, '.dev.vars');
const screenshotPath = join(root, 'artifacts', 'g0-538-admin-winrate-50-390x844.png');

assert.ok(token, 'CLOUDFLARE_API_TOKEN is required for the existing isolated QA D1 binding.');
assert.equal(databaseName, 'biner-qa-db');
assert.notEqual(databaseId, productionDatabaseId, 'Production D1 must never be used by this QA script.');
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
const ownerUsername = 'qa-owner-g0538-' + suffix;
const ownerPassword = randomBytes(36).toString('base64url');
const adminUsername = 'qa-admin-g0538-' + suffix;
const adminPassword = randomBytes(36).toString('base64url');
const bootstrapKey = randomBytes(32).toString('hex');
const config = {
  '$schema': 'node_modules/wrangler/config-schema.json',
  name: 'biner-g0-538-qa-rehearsal',
  main: 'src/index.js',
  compatibility_date: '2026-11-16',
  compatibility_flags: ['nodejs_compat'],
  workers_dev: true,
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
let browser;
let workerLogs = '';
let ownerCookie = '';
let ownerId = '';
let adminCookie = '';
let adminId = '';
let adminCreated = false;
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
    throw new Error('Expected JSON; HTTP ' + response.status);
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
    'CF-Connecting-IP': '198.51.100.58',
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
    'https://api.cloudflare.com/client/v4/accounts/' + accountId + '/d1/database/' + databaseId + '/query',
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
  assert.equal(response.status, 200, 'QA D1 read query must succeed.');
  assert.equal(body.success, true, 'QA D1 API must report success.');
  const result = body.result?.[0];
  assert.ok(result, 'QA D1 must return a query result.');
  assert.equal(Number(result.meta?.rows_written || 0), 0, 'Read query must not write rows.');
  return result.results || [];
}

async function d1Write(sql) {
  assert.equal(databaseId, '9e9c1359-db5b-4837-a53e-bc63ef38a07a', 'Write target must be the existing QA D1.');
  assert.notEqual(databaseId, productionDatabaseId, 'Refusing a production D1 write.');
  const response = await fetch(
    'https://api.cloudflare.com/client/v4/accounts/' + accountId + '/d1/database/' + databaseId + '/query',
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
  assert.equal(response.status, 200, 'QA D1 generation-rotation update must succeed.');
  assert.equal(body.success, true, 'QA D1 API must report successful update.');
  const result = body.result?.[0];
  assert.ok(result, 'QA D1 update must return metadata.');
  assert.equal(Number(result.meta?.rows_written || 0), 1, 'Exactly one QA Owner row must be updated.');
  assert.equal(Number(result.meta?.changes || 0), 1, 'Exactly one QA Owner generation must change.');
  return result.meta;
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

const readCounts = async () => {
  const rows = await d1Query(
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner' AND status='ACTIVE') AS active_owners," +
    " (SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE') AS active_admins," +
    " (SELECT COUNT(*) FROM owner_guard) AS owner_guard_rows," +
    " (SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL AND is_enabled=1) AS global_policy_rows," +
    " (SELECT COUNT(*) FROM koin_policy_audit WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_audit_rows," +
    " (SELECT COUNT(*) FROM koin_accounts) AS koin_accounts," +
    " (SELECT COUNT(*) FROM koin_ledger) AS koin_ledger_rows," +
    " (SELECT COUNT(*) FROM koin_rounds) AS koin_rounds," +
    " (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='admin_user_assignments') AS assignment_table"
  );
  return rows[0];
};

try {
  await mkdir(join(root, 'artifacts'), { recursive: true });
  await writeFile(varsPath,
    'OWNER_USERNAME=' + ownerUsername + '\n' +
    'OWNER_PASSWORD=' + ownerPassword + '\n' +
    'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\n',
    { flag: 'wx', mode: 0o600 }
  );
  await writeFile(configPath, JSON.stringify(config, null, 2) + '\n', { flag: 'wx', mode: 0o600 });

  const before = await readCounts();
  assert.equal(Number(before?.active_owners), 1, 'QA fixture must contain one active Owner.');
  assert.ok(Number(before?.active_admins) >= 1, 'QA fixture must retain at least one active Admin.');
  assert.equal(Number(before?.owner_guard_rows), 1, 'QA fixture must contain one Owner guard.');
  assert.equal(Number(before?.global_policy_rows), 1, 'QA fixture must contain the seeded Global policy.');
  assert.ok(Number(before?.global_audit_rows) >= 1, 'QA fixture must contain Global policy audit evidence.');
  assert.equal(Number(before?.koin_accounts), 0, 'No QA Koin account should be created by this acceptance.');
  assert.equal(Number(before?.koin_ledger_rows), 0, 'No QA Koin ledger row should be created by this acceptance.');
  assert.equal(Number(before?.koin_rounds), 0, 'No QA round should be created by this acceptance.');
  assert.equal(Number(before?.assignment_table), 1, 'QA fixture must contain the assignment schema.');

  const policyBefore = await d1Query(
    "SELECT target_winrate_bp,distribution_mode,is_enabled,actor_role,request_id " +
    "FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1"
  );
  assert.equal(policyBefore.length, 1);
  assert.equal(Number(policyBefore[0]?.target_winrate_bp), 5000);
  assert.equal(policyBefore[0]?.distribution_mode, 'PROBABILITY');
  assert.equal(Number(policyBefore[0]?.is_enabled), 1);
  assert.equal(policyBefore[0]?.actor_role, 'admin');
  assert.equal(policyBefore[0]?.request_id, 'system-default-global-winrate-50-20261218');

  const startWorker = () => {
    ready = false;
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
  };
  const waitForReady = async () => {
    for (let attempt = 0; attempt < 90; attempt += 1) {
      if (worker.exitCode !== null) throw new Error('Wrangler QA Worker exited before readiness.');
      try {
        const response = await fetch(origin + '/api/health', { signal: AbortSignal.timeout(2500) });
        if (response.ok) {
          const health = await jsonResponse(response);
          assert.equal(health.ok, true);
          assert.equal(health.database, true, 'Local Worker must reach only the existing QA D1 binding.');
          ready = true;
          break;
        }
      } catch {
        // Wait for Wrangler and its existing remote QA D1 binding.
      }
      await delay(1000);
    }
    assert.equal(ready, true, 'Local QA Worker did not become ready.');
  };

  startWorker();
  await waitForReady();

  const ownerLogin = await request('/api/owner/login', {
    method: 'POST',
    body: { username: ownerUsername, password: ownerPassword }
  });
  assert.equal(ownerLogin.response.status, 200, 'Direct Owner credential re-authentication must succeed.');
  assert.equal(ownerLogin.body.user?.role, 'owner');
  ownerId = String(ownerLogin.body.user?.id || '');
  assert.match(ownerId, /^[0-9a-f-]{36}$/i, 'Owner identity must be a UUID.');
  ownerCookie = sessionCookie(ownerLogin.response, 'biner_owner_session');

  const initialOwnerSession = await request('/api/owner/login', { cookie: ownerCookie });
  assert.equal(initialOwnerSession.response.status, 200, 'New Owner session must be accepted.');
  assert.equal(initialOwnerSession.body.user?.id, ownerId);

  await d1Write(
    "UPDATE users SET auth_epoch=auth_epoch+1 WHERE id='" + ownerId +
    "' AND role='owner' AND status='ACTIVE'"
  );
  const staleOwnerSession = await request('/api/owner/login', { cookie: ownerCookie });
  assert.equal(staleOwnerSession.response.status, 401,
    'The pre-rotation Owner session must be rejected after auth_epoch changes.');

  const recoveredOwnerLogin = await request('/api/owner/login', {
    method: 'POST',
    body: { username: ownerUsername, password: ownerPassword }
  });
  assert.equal(recoveredOwnerLogin.response.status, 200,
    'Owner must recover access by re-authenticating with the configured direct credential pair.');
  assert.equal(recoveredOwnerLogin.body.user?.id, ownerId,
    'Recovery must reuse the existing singleton Owner, not create another Owner.');
  ownerCookie = sessionCookie(recoveredOwnerLogin.response, 'biner_owner_session');
  const recoveredOwnerSession = await request('/api/owner/login', { cookie: ownerCookie });
  assert.equal(recoveredOwnerSession.response.status, 200, 'Recovered Owner session must be accepted.');
  assert.equal(recoveredOwnerSession.body.user?.id, ownerId);

  const ownerCounts = await readCounts();
  assert.equal(Number(ownerCounts?.active_owners), 1);
  assert.equal(Number(ownerCounts?.owner_guard_rows), 1);

  const recoveryAuditBeforeRows = await d1Query(
    "SELECT COUNT(*) AS count FROM audit_logs WHERE actor_user_id='" + ownerId +
    "' AND action='OWNER_SESSION_RECOVERED'"
  );
  const recoveryAuditBefore = Number(recoveryAuditBeforeRows[0]?.count || 0);
  await stopWorker();
  await writeFile(varsPath, 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\\n', { flag: 'w', mode: 0o600 });
  startWorker();
  await waitForReady();
  const bootstrapRecovery = await request('/api/owner/bootstrap', {
    method: 'POST',
    cookie: ownerCookie,
    body: { bootstrapKey }
  });
  assert.equal(bootstrapRecovery.response.status, 200,
    'Existing guarded Owner must recover a fresh session through the dedicated bootstrap recovery path.');
  assert.equal(bootstrapRecovery.body.role, 'owner');
  assert.match(String(bootstrapRecovery.body.message || ''), /dipulihkan/i);
  ownerCookie = sessionCookie(bootstrapRecovery.response, 'biner_owner_session');
  const bootstrapRecoveredSession = await request('/api/owner/login', { cookie: ownerCookie });
  assert.equal(bootstrapRecoveredSession.response.status, 200,
    'Owner session issued by bootstrap recovery must be accepted.');
  assert.equal(bootstrapRecoveredSession.body.user?.id, ownerId);
  const recoveryAuditAfterRows = await d1Query(
    "SELECT COUNT(*) AS count FROM audit_logs WHERE actor_user_id='" + ownerId +
    "' AND action='OWNER_SESSION_RECOVERED'"
  );
  assert.equal(Number(recoveryAuditAfterRows[0]?.count || 0), recoveryAuditBefore + 1,
    'Owner session recovery must append one attributed audit event.');

  const createdAdmin = await request('/api/owner/admins', {
    method: 'POST',
    cookie: ownerCookie,
    body: { username: adminUsername, password: adminPassword }
  });
  assert.equal(createdAdmin.response.status, 201, 'Recovered Owner must create a temporary QA Admin.');
  assert.equal(createdAdmin.body.ok, true);
  adminId = String(createdAdmin.body.admin?.id || '');
  assert.match(adminId, /^[0-9a-f-]{36}$/i, 'Temporary QA Admin identity must be a UUID.');
  adminCreated = true;

  const adminLogin = await request('/api/admin/login', {
    method: 'POST',
    body: { username: adminUsername, password: adminPassword }
  });
  assert.equal(adminLogin.response.status, 200, 'Temporary QA Admin must log in.');
  assert.equal(adminLogin.body.user?.role, 'admin');
  adminCookie = sessionCookie(adminLogin.response, 'biner_admin_session');

  const ownerDenied = await request('/api/admin/koin/overview', { cookie: ownerCookie });
  assert.equal(ownerDenied.response.status, 403, 'Owner must not enter Admin Koin controls.');
  const adminDenied = await request('/api/owner/admins', { cookie: adminCookie });
  assert.ok([401, 403].includes(adminDenied.response.status),
    'Admin must not enter Owner account-management APIs.');

  const overview = await request('/api/admin/koin/overview', { cookie: adminCookie });
  assert.equal(overview.response.status, 200);
  assert.equal(Number(overview.body.globalPolicy?.targetWinrate), 50,
    'Admin overview must return the seeded 50.00% Global Winrate.');
  assert.equal(overview.body.globalPolicy?.active, true);
  const policies = await request('/api/admin/koin/policies', { cookie: adminCookie });
  assert.equal(policies.response.status, 200);
  assert.equal(Number(policies.body.global?.[0]?.target_winrate_bp), 5000,
    'Admin policy history must return 5000 basis points.');
  assert.equal(policies.body.global?.[0]?.scope, 'GLOBAL');

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await page.goto(origin + '/admin/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('#control-form input[name="username"]').waitFor({ timeout: 15000 });
  await page.locator('#control-form input[name="username"]').fill(adminUsername);
  await page.locator('#control-form input[name="password"]').fill(adminPassword);
  await page.locator('#control-form button').click();
  await page.locator('.nx-admin-console').waitFor({ timeout: 20000 });
  await page.locator('[data-admin-tab="winrate"]').click();
  await page.waitForFunction(() => {
    const output = document.querySelector('[data-admin-winrate-value="global"]');
    return output && output.textContent.trim() === '50.00%';
  }, undefined, { timeout: 15000 });
  const sliderValue = await page.locator('[data-admin-winrate-slider="global"]').getAttribute('value');
  const sliderMin = await page.locator('[data-admin-winrate-slider="global"]').getAttribute('min');
  const sliderMax = await page.locator('[data-admin-winrate-slider="global"]').getAttribute('max');
  const sliderStep = await page.locator('[data-admin-winrate-slider="global"]').getAttribute('step');
  const globalOutput = (await page.locator('[data-admin-winrate-value="global"]').textContent()).trim();
  assert.equal(Number(sliderValue), 50);
  assert.equal(sliderMin, '0');
  assert.equal(sliderMax, '100');
  assert.equal(sliderStep, '0.01');
  assert.equal(globalOutput, '50.00%');
  assert.equal(await page.locator('[data-admin-panel="winrate"]').isVisible(), true);
  await page.screenshot({ path: screenshotPath, fullPage: true });
  await browser.close();
  browser = null;

  const closedAdmin = await request('/api/owner/admins/' + adminId, {
    method: 'DELETE',
    cookie: ownerCookie
  });
  assert.equal(closedAdmin.response.status, 200, 'Owner must cleanly close the temporary QA Admin.');
  adminCreated = false;
  const disabledAdminSession = await request('/api/admin/login', { cookie: adminCookie });
  assert.equal(disabledAdminSession.response.status, 401,
    'A closed Admin must not retain a valid session.');

  const after = await readCounts();
  assert.equal(Number(after?.active_owners), 1);
  assert.equal(Number(after?.owner_guard_rows), 1);
  assert.equal(Number(after?.active_admins), Number(before?.active_admins),
    'Temporary Admin cleanup must restore the active Admin count.');
  assert.equal(Number(after?.global_policy_rows), 1);
  assert.equal(Number(after?.global_audit_rows), Number(before?.global_audit_rows),
    'The seeded Global policy/audit must remain unchanged.');
  assert.equal(Number(after?.koin_accounts), 0);
  assert.equal(Number(after?.koin_ledger_rows), 0);
  assert.equal(Number(after?.koin_rounds), 0);

  console.log('G0-538_OWNER_SESSION_RECOVERY: PASS');
  console.log('G0-538_OWNER_BOOTSTRAP_RECOVERY_AUDIT: PASS (OWNER_SESSION_RECOVERED)');
  console.log('G0-538_STALE_OWNER_SESSION_REJECTED_AFTER_AUTH_EPOCH_ROTATION: PASS');
  console.log('G0-538_OWNER_REAUTHENTICATION_REUSED_SINGLETON_GUARD: PASS');
  console.log('G0-538_OWNER_ADMIN_ROLE_BOUNDARY: PASS');
  console.log('G0-538_GLOBAL_50_API_READBACK: PASS (50.00%, 5000 bp, PROBABILITY)');
  console.log('G0-538_GLOBAL_50_ADMIN_UI_READBACK: PASS (390x844, slider 0-100 step 0.01)');
  console.log('G0-538_TEMPORARY_ADMIN_CLEANUP: PASS');
  console.log('G0-538_KOIN_ACCOUNT_LEDGER_ROUND_COUNTS_UNCHANGED: PASS (all zero)');
  console.log('QA_TARGET: existing biner-qa-db only; no production D1 or Worker mutation.');
  console.log('SCREENSHOT: artifacts/g0-538-admin-winrate-50-390x844.png');
} finally {
  if (browser) await browser.close().catch(() => {});
  if (adminCreated && adminId && ownerCookie) {
    try {
      await request('/api/owner/admins/' + adminId, { method: 'DELETE', cookie: ownerCookie });
    } catch {
      // Preserve the original failure; the QA fixture remains isolated from production.
    }
  }
  await stopWorker();
  await Promise.all([
    rm(varsPath, { force: true }),
    rm(configPath, { force: true })
  ]);
  if (process.env.G0_538_VERBOSE_FAILURE === '1' && workerLogs) {
    process.stderr.write(workerLogs.split('\n').slice(-25).join('\n') + '\n');
  }
}
