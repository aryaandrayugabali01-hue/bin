import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import test from 'node:test';
import { startLockedLocalWorker, releaseLocalWorkerSocketLock } from './helpers/wrangler-worker-lock.mjs';

const enabled = process.env.CI === 'true' || process.env.BINER_OWNER_D1_INTEGRATION === '1';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');

function sqlLiteral(value) {
  return "'" + String(value).replaceAll("'", "''") + "'";
}

function runWrangler(args, cwd) {
  if (args[0] !== 'dev') {
    assert.ok(args.includes('--local'), 'every D1 command must explicitly target local D1');
    assert.ok(!args.includes('--remote'), 'production D1 must never be targeted by this test');
  }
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

async function prepareWorkspace(directory) {
  await mkdir(directory, { recursive: true });
  await copyFile(join(root, 'wrangler.jsonc'), join(directory, 'wrangler.jsonc'));
  await cp(join(root, 'migrations'), join(directory, 'migrations'), { recursive: true });
  await cp(join(root, 'src'), join(directory, 'src'), { recursive: true });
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

async function executeSqlFile(cwd, persistDir, filename, sql) {
  const file = join(cwd, filename);
  await writeFile(file, sql);
  runWrangler([
    'd1', 'execute', 'biner-db', '--local', '--persist-to', persistDir,
    '--file', file
  ], cwd);
}

function makeBootstrapKey() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const bytes = randomBytes(32);
    const values = Array.from(bytes);
    const deltas = new Map();
    for (let index = 1; index < values.length; index += 1) {
      const delta = (values[index] - values[index - 1] + 256) % 256;
      deltas.set(delta, (deltas.get(delta) || 0) + 1);
    }
    const repeatingBlock = Array.from({ length: 16 }, (_, index) => index + 1)
      .some(size => values.every((value, index) => value === values[index % size]));
    if (new Set(values).size >= 24 && Math.max(...deltas.values()) < 23 && !repeatingBlock) {
      return bytes.toString('hex');
    }
  }
  throw new Error('Unable to create a valid synthetic bootstrap key.');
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

function cookieHeader(name, token) {
  return name + '=' + encodeURIComponent(token);
}

async function api(base, path, options = {}) {
  const headers = {
    'CF-Connecting-IP': options.ip || '203.0.113.10',
    'Sec-Fetch-Site': options.fetchSite || 'same-origin'
  };
  if (options.cookieName && options.token) {
    headers.Cookie = cookieHeader(options.cookieName, options.token);
  }
  if (options.origin !== undefined) headers.Origin = options.origin;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.headers && typeof options.headers === 'object') Object.assign(headers, options.headers);
  return fetch(base + path, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(10000)
  });
}

function ownerCookie(response) {
  const value = response.headers.get('set-cookie') || '';
  const match = value.match(/(?:^|,\s*)biner_owner_session=([^;]+)/);
  assert.ok(match, 'successful Owner bootstrap/recovery must issue biner_owner_session');
  return decodeURIComponent(match[1]);
}

function adminCookie(response) {
  const value = response.headers.get('set-cookie') || '';
  const match = value.match(/(?:^|,\s*)biner_admin_session=([^;]+)/);
  assert.ok(match, 'successful Admin login must issue biner_admin_session');
  return decodeURIComponent(match[1]);
}

async function assertAllMigrationsApplied(workspace, persistDir) {
  const migrationFiles = (await readdir(join(workspace, 'migrations')))
    .filter(name => /^\d+_.+\.sql$/.test(name));
  const migrations = queryRows(
    workspace,
    persistDir,
    'SELECT COUNT(*) AS count FROM d1_migrations'
  );
  assert.equal(
    Number(migrations[0]?.count),
    migrationFiles.length,
    `all ${migrationFiles.length} current migrations must be applied to isolated local D1`
  );
}

test('Owner bootstrap and recovery use real Wrangler Worker + isolated local D1 batch semantics', {
  skip: !enabled,
  timeout: 240000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-wrangler-d1-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const memberA = randomUUID();
  const memberB = randomUUID();
  const memberC = randomUUID();
  const rogueOwner = randomUUID();
  const memberTokenA = 'qa-member-a-' + randomUUID();
  const memberTokenB = 'qa-member-b-' + randomUUID();
  const rogueToken = 'qa-rogue-owner-' + randomUUID();
  const hash = token => createHash('sha256').update(token).digest('base64');
  const memberHashA = hash(memberTokenA);
  const memberHashB = hash(memberTokenB);
  const rogueHash = hash(rogueToken);
  const emailA = 'qa-owner-a-' + memberA + '@example.test';
  const emailB = 'qa-owner-b-' + memberB + '@example.test';
  const emailC = 'qa-owner-c-' + memberC + '@example.test';
  const rogueEmail = 'qa-rogue-owner-' + rogueOwner + '@example.test';
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const bootstrapKey = makeBootstrapKey();
  const directOwnerUsername = 'qa-owner-direct-' + memberA.slice(0,8);
  const directOwnerPassword = 'QaOwner!2026-DirectCredential';
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    // Bootstrap is a one-time Member claim and is intentionally tested before
    // direct Owner credentials are configured. The production release requires
    // direct credentials after the singleton has been initialized.
    await writeFile(join(workspace, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + String.fromCharCode(10));

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    const seedSql = [
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberA,emailA,'QA Member A','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberB,emailB,'QA Member B','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberC,emailC,'QA Member C','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashA,memberA,expires].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashB,memberB,expires].map(sqlLiteral).join(',') + ');',
      'INSERT INTO user_notifications (id,user_id,title,body,type,dedupe_key) VALUES (' +
        ['qa-notification-a',memberA,'QA A notification','Member A only','info','qa-notification-a'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO user_notifications (id,user_id,title,body,type,dedupe_key) VALUES (' +
        ['qa-notification-b',memberB,'QA B notification','Member B only','info','qa-notification-b'].map(sqlLiteral).join(',') + ');'
    ].join('\n');
    await executeSqlFile(workspace, persistDir, 'seed-members.sql', seedSql);

    await assertAllMigrationsApplied(workspace, persistDir);

    await executeSqlFile(
      workspace,
      persistDir,
      'fail-owner-audit.sql',
      "CREATE TRIGGER qa_fail_owner_bootstrap_audit BEFORE INSERT ON audit_logs " +
      "WHEN NEW.action='OWNER_BOOTSTRAPPED' BEGIN SELECT RAISE(ABORT,'synthetic audit failure'); END;"
    );

    worker = await startWorker(workspace, persistDir);
    let base = worker.base;
    const memberAAuth = { cookieName:'biner_session', token:memberTokenA, origin:base, ip:'203.0.113.10' };
    const memberBIsolationAuth = { cookieName:'biner_session', token:memberTokenB, origin:base, ip:'203.0.113.12' };

    // Every Member-scoped read/write must derive ownership from the authenticated session,
    // not a client-supplied user_id or another Member's resource identifier.
    const memberAIdentity = await api(base, '/api/auth/me?user_id=' + encodeURIComponent(memberB), memberAAuth);
    assert.equal(memberAIdentity.status, 200);
    assert.equal((await memberAIdentity.json()).user.id, memberA);

    const memberANotifications = await api(base, '/api/notifications?user_id=' + encodeURIComponent(memberB), memberAAuth);
    assert.equal(memberANotifications.status, 200);
    assert.deepEqual((await memberANotifications.json()).items.map(item => item.id), ['qa-notification-a']);

    const memberBNotifications = await api(base, '/api/notifications?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth);
    assert.equal(memberBNotifications.status, 200);
    assert.deepEqual((await memberBNotifications.json()).items.map(item => item.id), ['qa-notification-b']);

    const tamperedNotificationRead = await api(base, '/api/notifications', {
      ...memberAAuth, method:'POST', body:{ notificationId:'qa-notification-b', user_id:memberB }
    });
    assert.equal(tamperedNotificationRead.status, 404, 'Member A must not mark Member B notification as read');
    assert.equal((await (await api(base, '/api/notifications', memberBIsolationAuth)).json()).items[0].is_read, false);

    const tamperedProfileUpdate = await api(base, '/api/profile', {
      ...memberAAuth, method:'PATCH', body:{ user_id:memberB, name:'QA Member A Updated' }
    });
    assert.equal(tamperedProfileUpdate.status, 200);
    const memberAProfile = await api(base, '/api/auth/me?user_id=' + encodeURIComponent(memberB), memberAAuth);
    const memberBProfile = await api(base, '/api/auth/me?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth);
    assert.equal((await memberAProfile.json()).user.display_name, 'QA Member A Updated');
    assert.equal((await memberBProfile.json()).user.display_name, 'QA Member B');

    const failedBootstrap = await api(base, '/api/owner/bootstrap', {
      ...memberAAuth, method:'POST', body:{ bootstrapKey }
    });
    assert.equal(failedBootstrap.status, 500, 'audit failure must abort the complete Owner bootstrap D1 batch');

    const memberAfterFailure = await api(base, '/api/auth/me', {
      cookieName:'biner_session', token:memberTokenA
    });
    assert.equal(memberAfterFailure.status, 200, 'failed bootstrap must preserve the original Member session');
    assert.equal((await memberAfterFailure.json()).user.role, 'user');
    let state = queryRows(workspace, persistDir,
      'SELECT (SELECT COUNT(*) FROM owner_guard) AS guard_count,' +
      " (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count," +
      ' (SELECT COUNT(*) FROM sessions WHERE token_hash=' + sqlLiteral(memberHashA) + ') AS member_session_count,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE action='OWNER_BOOTSTRAPPED') AS bootstrap_audit_count"
    )[0];
    assert.equal(Number(state.guard_count), 0);
    assert.equal(Number(state.owner_count), 0);
    assert.equal(Number(state.member_session_count), 1);
    assert.equal(Number(state.bootstrap_audit_count), 0);

    await executeSqlFile(
      workspace,
      persistDir,
      'drop-fail-owner-audit.sql',
      'DROP TRIGGER qa_fail_owner_bootstrap_audit;'
    );

    const bootstrapped = await api(base, '/api/owner/bootstrap', {
      ...memberAAuth, method:'POST', body:{ bootstrapKey }
    });
    assert.equal(bootstrapped.status, 200, 'Member must be able to claim the singleton Owner account');
    const firstOwnerToken = ownerCookie(bootstrapped);

    // Restart the isolated Worker with direct credentials only after the
    // singleton Owner has been bootstrapped successfully.
    await stopWorker(worker.child);
    worker = null;
    await writeFile(join(workspace, '.dev.vars'), [
      'BINER_BOOTSTRAP_KEY=' + bootstrapKey,
      'OWNER_USERNAME=' + directOwnerUsername,
      'OWNER_PASSWORD=' + directOwnerPassword
    ].join(String.fromCharCode(10)) + String.fromCharCode(10));
    worker = await startWorker(workspace, persistDir);
    base = worker.base;

    const directOwnerLogin = await api(base, '/api/owner/login', {
      origin:base, method:'POST',
      body:{username:directOwnerUsername,password:directOwnerPassword}
    });
    const directOwnerBody = await directOwnerLogin.json();
    assert.equal(directOwnerLogin.status, 200, JSON.stringify(directOwnerBody));
    assert.equal(directOwnerBody.user.id, memberA,
      'direct OWNER_USERNAME/OWNER_PASSWORD login must resolve to the bootstrapped singleton Owner');
    const directOwnerToken = ownerCookie(directOwnerLogin);
    const directOwnerState = queryRows(workspace,persistDir,
      'SELECT (SELECT COUNT(*) FROM users WHERE role=\'owner\') AS owner_count,' +
      ' (SELECT COUNT(*) FROM owner_guard WHERE owner_user_id=' + sqlLiteral(memberA) + ') AS guard_count'
    )[0];
    assert.equal(Number(directOwnerState.owner_count), 1);
    assert.equal(Number(directOwnerState.guard_count), 1);
    const ownerRoute = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:directOwnerToken
    });
    assert.equal(ownerRoute.status, 200, 'direct-credential Owner cookie must pass singleton guard authorization');
    console.log('OWNER_BOOTSTRAP_AND_DIRECT_CREDENTIAL_LOGIN: PASS');

    const adminAUsername = 'qa-admin-a-' + memberA.slice(0,8);
    const adminBUsername = 'qa-admin-b-' + memberB.slice(0,8);
    const adminAPassword = 'QaAdminA!2026-Strong';
    const adminBPassword = 'QaAdminB!2026-Strong';
    const createdAdminA = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:directOwnerToken, origin:base, method:'POST',
      body:{username:adminAUsername,password:adminAPassword}
    });
    const createdAdminB = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:directOwnerToken, origin:base, method:'POST',
      body:{username:adminBUsername,password:adminBPassword}
    });
    assert.equal(createdAdminA.status, 201);
    assert.equal(createdAdminB.status, 201);
    const adminAId = (await createdAdminA.json()).admin.id;
    const adminALogin = await api(base, '/api/admin/login', {
      origin:base, method:'POST', body:{username:adminAUsername,password:adminAPassword}
    });
    const adminBLogin = await api(base, '/api/admin/login', {
      origin:base, method:'POST', body:{username:adminBUsername,password:adminBPassword}
    });
    assert.equal(adminALogin.status, 200);
    assert.equal(adminBLogin.status, 200);
    const adminAToken = adminCookie(adminALogin);
    const adminBToken = adminCookie(adminBLogin);
    const adminAAuth = {cookieName:'biner_admin_session',token:adminAToken,origin:base};
    const adminBAuth = {cookieName:'biner_admin_session',token:adminBToken,origin:base};

    const initialGlobalRows = queryRows(workspace,persistDir,
      "SELECT COUNT(*) AS count FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL"
    );
    assert.equal(Number(initialGlobalRows[0]?.count), 0,
      'Migration 0031 must leave Global unseeded when the production baseline has no active Admin actor.');

    const globalWinrateRequestId = 'qa-admin-a-global-winrate-' + memberA;
    const initialGlobalWinrate = await api(base, '/api/admin/koin/policies/global', {
      ...adminAAuth,
      method:'POST',
      body:{
        targetWinrate:'50.00',
        enabled:true,
        reason:'Initial Global Winrate 50.00% after Owner provisions Admin'
      },
      headers:{'Idempotency-Key':globalWinrateRequestId}
    });
    const initialGlobalWinrateBody = await initialGlobalWinrate.json();
    assert.equal(initialGlobalWinrate.status, 201, JSON.stringify(initialGlobalWinrateBody));
    assert.equal(Number(initialGlobalWinrateBody.policy.targetWinrate), 50);
    assert.equal(initialGlobalWinrateBody.policy.scope, 'GLOBAL');
    assert.equal(initialGlobalWinrateBody.policy.actorUserId, adminAId);

    const globalPolicyRows = queryRows(workspace,persistDir,
      "SELECT scope,target_user_id,target_winrate_bp,is_enabled,distribution_mode,actor_user_id,actor_role,request_id " +
      "FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1"
    );
    assert.equal(globalPolicyRows.length, 1);
    assert.equal(Number(globalPolicyRows[0].target_winrate_bp), 5000);
    assert.equal(Number(globalPolicyRows[0].is_enabled), 1);
    assert.equal(globalPolicyRows[0].distribution_mode, 'PROBABILITY');
    assert.equal(globalPolicyRows[0].actor_user_id, adminAId);
    assert.equal(globalPolicyRows[0].actor_role, 'admin');
    assert.equal(globalPolicyRows[0].request_id, globalWinrateRequestId);

    const globalAuditRows = queryRows(workspace,persistDir,
      "SELECT event_type,actor_user_id,actor_role,scope,version_after,request_id " +
      "FROM koin_policy_audit WHERE request_id=" + sqlLiteral(globalWinrateRequestId)
    );
    assert.equal(globalAuditRows.length, 1, 'Initial Global Winrate must have one immutable audit record.');
    assert.equal(globalAuditRows[0].event_type, 'POLICY_ENABLED');
    assert.equal(globalAuditRows[0].actor_role, 'admin');
    assert.equal(globalAuditRows[0].actor_user_id, globalPolicyRows[0].actor_user_id);
    assert.equal(globalAuditRows[0].scope, 'GLOBAL');
    assert.equal(Number(globalAuditRows[0].version_after), 1);
    assert.equal(globalAuditRows[0].request_id, globalWinrateRequestId);
    console.log('OWNER_BOOTSTRAP_ADMIN_PROVISION_GLOBAL_50: PASS');

    const adminAInitial = await api(base, '/api/admin/users', adminAAuth);
    const adminBInitial = await api(base, '/api/admin/users', adminBAuth);
    const adminAInitialBody = await adminAInitial.json();
    const adminBInitialBody = await adminBInitial.json();
    assert.ok(adminAInitialBody.unassigned.some(row=>row.id===memberB));
    assert.ok(adminAInitialBody.unassigned.some(row=>row.id===memberC));
    assert.equal(adminAInitialBody.users.some(row=>row.id===memberB), false);
    assert.equal(adminBInitialBody.users.some(row=>row.id===memberB), false);

    const claimA = await api(base, '/api/admin/users/'+memberB+'/claim', {
      ...adminAAuth,method:'POST',body:{}
    });
    assert.equal(claimA.status, 201);
    const claimB = await api(base, '/api/admin/users/'+memberB+'/claim', {
      ...adminBAuth,method:'POST',body:{}
    });
    assert.equal(claimB.status, 404, 'Admin B must not claim a Member assigned to Admin A');

    const adminAUsers = await api(base, '/api/admin/users', adminAAuth);
    const adminBUsers = await api(base, '/api/admin/users', adminBAuth);
    const adminAUsersBody = await adminAUsers.json();
    const adminBUsersBody = await adminBUsers.json();
    assert.ok(adminAUsersBody.users.some(row=>row.id===memberB));
    assert.equal(adminAUsersBody.unassigned.some(row=>row.id===memberB), false);
    assert.equal(adminBUsersBody.users.some(row=>row.id===memberB), false);
    assert.equal(adminBUsersBody.unassigned.some(row=>row.id===memberB), false);

    const provisionA = await api(base, '/api/admin/koin/accounts/'+memberB+'/provision', {
      ...adminAAuth,method:'POST',body:{amountKoin:'100.00',reason:'QA assignment provision'},
      headers:{'Idempotency-Key':'qa-admin-a-provision-'+memberB}
    });
    const provisionABody = await provisionA.clone().json().catch(() => ({}));
    const provisionOperationSnapshot = queryRows(workspace,persistDir,
      'SELECT operation_type,target_user_id,amount_cents,actor_user_id,actor_role,idempotency_key FROM koin_admin_operations WHERE actor_user_id=' + sqlLiteral(adminAId) + ' AND idempotency_key=' + sqlLiteral('qa-admin-a-provision-'+memberB)
    );
    const provisionAccountSnapshot = queryRows(workspace,persistDir,
      'SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=' + sqlLiteral(memberB)
    );
    const provisionLedgerSnapshot = queryRows(workspace,persistDir,
      "SELECT l.event_type,l.delta_available_cents,l.reference_type,l.reference_id FROM koin_ledger l JOIN koin_admin_operations o ON l.reference_type='ADMIN_OPERATION' AND l.reference_id=o.id WHERE o.actor_user_id=" + sqlLiteral(adminAId) + " AND o.idempotency_key=" + sqlLiteral('qa-admin-a-provision-'+memberB)
    );
    assert.equal(provisionA.status, 201, JSON.stringify({body:provisionABody,provisionOperationSnapshot,provisionAccountSnapshot,provisionLedgerSnapshot}));
    assert.equal(provisionOperationSnapshot.length, 1, 'Provisioning must persist exactly one Admin operation.');
    assert.equal(provisionAccountSnapshot[0]?.available_cents, 10000, 'Provisioning trigger must create exactly 100.00 Koin available.');
    assert.equal(provisionAccountSnapshot[0]?.reserved_cents, 0, 'Provisioning must not reserve Koin.');
    assert.equal(provisionLedgerSnapshot.length, 1, 'Provisioning trigger must append exactly one Koin ledger event.');
    const provisionB = await api(base, '/api/admin/koin/accounts/'+memberB+'/provision', {
      ...adminBAuth,method:'POST',body:{amountKoin:'100.00',reason:'Cross Admin attempt'},
      headers:{'Idempotency-Key':'qa-admin-b-provision-'+memberB}
    });
    assert.equal(provisionB.status, 404, 'Admin B must not provision a Member assigned to Admin A');

    const accountA = await api(base, '/api/admin/koin/accounts/'+memberB, adminAAuth);
    const accountB = await api(base, '/api/admin/koin/accounts/'+memberB, adminBAuth);
    assert.equal(accountA.status, 200);
    assert.equal(accountB.status, 404, 'Admin B must not read a Member Koin account assigned to Admin A');

    const freezeA = await api(base, '/api/admin/users/'+memberB+'/status', {
      ...adminAAuth,method:'POST',body:{status:'FROZEN'}
    });
    const freezeB = await api(base, '/api/admin/users/'+memberB+'/status', {
      ...adminBAuth,method:'POST',body:{status:'FROZEN'}
    });
    assert.equal(freezeA.status, 200);
    assert.equal(freezeB.status, 404, 'Admin B must not change a Member assigned to Admin A');

    const adminBAuditBeforeRelease = await api(base, '/api/admin/audit', adminBAuth);
    const adminBAuditBeforeReleaseBody = await adminBAuditBeforeRelease.json();
    assert.equal((adminBAuditBeforeReleaseBody.logs||[]).some(row=>row.entity_id===memberB), false);

    const disableAdminA = await api(base, '/api/owner/admins/'+adminAId, {
      cookieName:'biner_owner_session',token:directOwnerToken,origin:base,method:'DELETE'
    });
    assert.equal(disableAdminA.status, 200);
    const disabledAdminSession = await api(base, '/api/admin/users', adminAAuth);
    assert.equal(disabledAdminSession.status, 401, 'Owner disable must revoke the Admin session');

    const adminBAfterRelease = await api(base, '/api/admin/users', adminBAuth);
    const adminBAfterReleaseBody = await adminBAfterRelease.json();
    assert.ok(adminBAfterReleaseBody.unassigned.some(row=>row.id===memberB));
    const reclaimedByB = await api(base, '/api/admin/users/'+memberB+'/claim', {
      ...adminBAuth,method:'POST',body:{}
    });
    assert.equal(reclaimedByB.status, 201, 'another Admin may claim only after Owner releases the old assignment');
    const unfreezeB = await api(base, '/api/admin/users/'+memberB+'/status', {
      ...adminBAuth,method:'POST',body:{status:'ACTIVE'}
    });
    assert.equal(unfreezeB.status, 200);
    const provisionAfterRelease = await api(base, '/api/admin/koin/accounts/'+memberB+'/provision', {
      ...adminBAuth,method:'POST',body:{amountKoin:'50.00',reason:'QA reassignment provision'},
      headers:{'Idempotency-Key':'qa-admin-b-reprovision-'+memberB}
    });
    assert.equal(provisionAfterRelease.status, 201);
    const ownerAudit = await api(base, '/api/owner/audit', {
      cookieName:'biner_owner_session',token:firstOwnerToken
    });
    const ownerAuditBody = await ownerAudit.json();
    assert.ok((ownerAuditBody.logs||[]).some(row=>row.action==='ADMIN_MEMBER_ASSIGNMENT_RELEASED'&&row.entity_id===memberB));

    const staleMemberKoinAccount = await api(base, '/api/koin/account', {
      cookieName:'biner_session', token:memberTokenB
    });
    assert.equal(staleMemberKoinAccount.status, 401, 'freeze/unfreeze must revoke the pre-change Member session');
    const memberTokenBActive = 'qa-member-b-active-' + randomUUID();
    const memberHashBActive = hash(memberTokenBActive);
    await executeSqlFile(workspace,persistDir,'refresh-member-b-session.sql',
      'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) SELECT ' +
      sqlLiteral(memberHashBActive) + ',id,' + sqlLiteral(expires) + ',auth_epoch FROM users WHERE id=' +
      sqlLiteral(memberB) + " AND role='user' AND status='ACTIVE';"
    );
    const refreshedSessionCount = queryRows(workspace,persistDir,
      'SELECT COUNT(*) AS count FROM sessions WHERE token_hash=' + sqlLiteral(memberHashBActive) +
      ' AND auth_epoch=(SELECT auth_epoch FROM users WHERE id=' + sqlLiteral(memberB) + ')'
    )[0]?.count;
    assert.equal(Number(refreshedSessionCount), 1, 'refreshed Member session must use the current auth epoch');
    memberBIsolationAuth.token = memberTokenBActive;

    const memberKoinAccount = await api(base, '/api/koin/account', {
      cookieName:'biner_session', token:memberTokenBActive
    });
    assert.equal(memberKoinAccount.status, 200, 'Member session must reach the Member Koin read API');
    assert.equal((await memberKoinAccount.json()).ok, true);

    const ownerKoinOverview = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_owner_session', token:firstOwnerToken
    });
    assert.equal(ownerKoinOverview.status, 403, 'Owner must not use Admin Koin provisioning or Winrate operations');
    assert.equal((await ownerKoinOverview.json()).error.code, 'OWNER_ADMIN_OPERATIONS_FORBIDDEN');

    const memberKoinAdminDenied = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_session', token:memberTokenBActive
    });
    assert.equal(memberKoinAdminDenied.status, 401, 'Member session must not access Admin Koin control API');

    const memberTokenInAdminCookie = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:memberTokenBActive
    });
    assert.equal(memberTokenInAdminCookie.status, 401, 'a Member token in the Admin cookie namespace must not authenticate as Admin');

    const revokedMemberSession = await api(base, '/api/auth/me', {
      cookieName:'biner_session', token:memberTokenA
    });
    assert.equal(revokedMemberSession.status, 401, 'successful bootstrap must consume the former Member session');

    const recovered = await api(base, '/api/owner/login', {
      origin:base,
      method:'POST',
      body:{ username:directOwnerUsername, password:directOwnerPassword }
    });
    assert.equal(recovered.status, 200, 'direct Owner credentials must recover access after bootstrap');
    const recoveredOwnerToken = ownerCookie(recovered);
    assert.notEqual(recoveredOwnerToken, directOwnerToken, 'direct login must issue a fresh Owner session token');

    for (const token of [firstOwnerToken,directOwnerToken,recoveredOwnerToken]) {
      const check = await api(base, '/api/owner/admins', {
        cookieName:'biner_owner_session', token
      });
      assert.equal(check.status, 200, 'direct credential recovery must not revoke already valid Owner sessions');
    }

    const secondMemberAttempt = await api(base, '/api/owner/bootstrap', {
      cookieName:'biner_session',
      token:memberTokenBActive,
      origin:base,
      method:'POST',
      body:{ bootstrapKey },
      ip:'203.0.113.12'
    });
    assert.equal(secondMemberAttempt.status, 403, 'bootstrap must be closed once direct Owner credentials are configured');
    assert.equal((await secondMemberAttempt.json()).error.code, 'OWNER_LOGIN_SEPARATE');
    const memberBAuth = await api(base, '/api/auth/me', {
      cookieName:'biner_session', token:memberTokenBActive
    });
    assert.equal(memberBAuth.status, 200, 'rejected second bootstrap must preserve Member B');

    const crossOrigin = await api(base, '/api/profile', {
      cookieName:'biner_session',
      token:memberTokenBActive,
      method:'PATCH',
      origin:'https://attacker.example',
      fetchSite:'cross-site',
      body:{ displayName:'Unauthorized Change' }
    });
    assert.equal(crossOrigin.status, 403);
    assert.equal((await crossOrigin.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');

    // Reproduce the original same-site sibling-origin CSRF case with a simple text/plain body.
    const sameSiteSiblingOrigin = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenBActive),
        Origin:'https://sibling.biner.my.id',
        'Sec-Fetch-Site':'same-site',
        'Content-Type':'text/plain'
      },
      body:JSON.stringify({ name:'Blocked same-site mutation' }),
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(sameSiteSiblingOrigin.status, 403);
    assert.equal((await sameSiteSiblingOrigin.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
    const memberBAfterSibling = await api(base, '/api/auth/me', memberBIsolationAuth);
    assert.equal((await memberBAfterSibling.json()).user.display_name, 'QA Member B');

    // Cookie-authenticated mutations without same-origin Origin or Fetch Metadata are rejected for CSRF protection.
    const noOriginMutation = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenBActive),
        'Content-Type':'application/json'
      },
      body:JSON.stringify({ name:'QA Member B Server Updated' }),
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(noOriginMutation.status, 403);
    assert.equal((await noOriginMutation.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
    const memberBAfterNoOrigin = await api(base, '/api/auth/me', memberBIsolationAuth);
    assert.equal((await memberBAfterNoOrigin.json()).user.display_name, 'QA Member B');

    const rogueSeed = [
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [rogueOwner,rogueEmail,'QA Rogue Owner','local-only-hash','owner','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [rogueHash,rogueOwner,expires].map(sqlLiteral).join(',') + ');'
    ].join('\n');
    await executeSqlFile(workspace, persistDir, 'seed-rogue-owner.sql', rogueSeed);
    const rogueSession = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:rogueToken
    });
    assert.equal(rogueSession.status, 401, 'an Owner session without matching singleton owner_guard must be rejected');

    state = queryRows(workspace, persistDir,
      'SELECT (SELECT COUNT(*) FROM owner_guard) AS guard_count,' +
      ' (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner_id,' +
      " (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count," +
      ' (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberA) + ') AS owner_session_count,' +
      ' (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberB) + ') AS member_b_session_count,' +
      ' (SELECT COUNT(*) FROM sessions WHERE token_hash=' + sqlLiteral(memberHashA) + ') AS old_member_session_count,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audit_count," +
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_LOGIN') AS owner_login_audit_count"
    )[0];
    assert.equal(Number(state.guard_count), 1);
    assert.equal(state.guard_owner_id, memberA);
    assert.equal(Number(state.owner_count), 2, 'one real test Owner plus one deliberately unguarded rogue fixture');
    assert.equal(Number(state.owner_session_count), 3,
      'bootstrap session and two direct-credential logins must remain independently valid');
    assert.equal(Number(state.member_b_session_count), 1);
    assert.equal(Number(state.old_member_session_count), 0);
    assert.equal(Number(state.bootstrap_audit_count), 1);
    assert.equal(Number(state.owner_login_audit_count), 2,
      'the initial direct-credential login and recovery login must both be audited');

    assert.ok(workspace.startsWith(tempDir));
    assert.ok(persistDir.startsWith(tempDir));
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});



test('Concurrent Member Owner bootstrap claims exactly one singleton on isolated local D1', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-bootstrap-concurrency-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const memberIds = Array.from({ length: 4 }, () => randomUUID());
  const memberTokens = memberIds.map((_, index) => 'qa-concurrent-member-' + index + '-' + randomUUID());
  const memberHashes = memberTokens.map(token => createHash('sha256').update(token).digest('base64'));
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const bootstrapKey = makeBootstrapKey();
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    // Current main uses bootstrap-key-only mode before the Owner singleton exists.
    // The test intentionally does not configure direct Owner login credentials.
    await writeFile(join(workspace, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\n');

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    const seedSql = memberIds.map((id, index) => [
      "INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (" +
        [id,'qa-concurrent-' + index + '-' + id + '@example.test','QA Concurrent Member ' + index,'local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ");",
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashes[index],id,expires].map(sqlLiteral).join(',') + ');'
    ].join('\n')).join('\n');
    await executeSqlFile(workspace, persistDir, 'seed-concurrent-members.sql', seedSql);
    await assertAllMigrationsApplied(workspace, persistDir);

    worker = await startWorker(workspace, persistDir);
    const base = worker.base;
    const responses = await Promise.all(memberIds.map((id, index) =>
      api(base, '/api/owner/bootstrap', {
        cookieName:'biner_session',
        token:memberTokens[index],
        origin:base,
        method:'POST',
        body:{ bootstrapKey },
        ip:'203.0.113.' + (40 + index)
      })
    ));

    const winners = responses.map((response, index) => ({ response, index }))
      .filter(item => item.response.status === 200);
    assert.equal(winners.length, 1, 'exactly one concurrent Member may claim the Owner singleton');
    const winnerIndex = winners[0].index;
    const ownerToken = ownerCookie(winners[0].response);
    const winnerId = memberIds[winnerIndex];

    for (let index = 0; index < responses.length; index += 1) {
      if (index === winnerIndex) continue;
      assert.equal(responses[index].status, 409, 'losing concurrent bootstrap must return conflict');
      assert.equal((await responses[index].json()).error.code, 'OWNER_ALREADY_INITIALIZED');
      const memberSession = await api(base, '/api/auth/me', {
        cookieName:'biner_session', token:memberTokens[index]
      });
      assert.equal(memberSession.status, 200, 'losing Member session must remain valid');
      const memberBody = await memberSession.json();
      assert.equal(memberBody.user.id, memberIds[index]);
      assert.equal(memberBody.user.role, 'user');
    }

    const state = queryRows(workspace, persistDir,
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count," +
      ' (SELECT COUNT(*) FROM owner_guard) AS guard_count,' +
      ' (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner_id,' +
      ' (SELECT COUNT(*) FROM users WHERE role=\'owner\' AND status=\'ACTIVE\') AS active_owner_count,' +
      ' (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(winnerId) + ') AS owner_session_count,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE action='OWNER_BOOTSTRAPPED') AS bootstrap_audit_count," +
      ' (SELECT COUNT(*) FROM sessions WHERE token_hash IN (' + memberHashes.map(sqlLiteral).join(',') + ')) AS member_session_count'
    )[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(Number(state.active_owner_count), 1);
    assert.equal(Number(state.guard_count), 1);
    assert.equal(state.guard_owner_id, winnerId, 'Owner guard must reference the only promoted Member');
    assert.equal(Number(state.owner_session_count), 1);
    assert.equal(Number(state.bootstrap_audit_count), 1, 'only the winning bootstrap may write an audit event');
    assert.equal(Number(state.member_session_count), memberIds.length - 1,
      'the winner session is consumed while every losing Member session is preserved');

    const ownerRoute = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:ownerToken
    });
    assert.equal(ownerRoute.status, 200, 'the sole winner receives a valid guard-bound Owner session');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('Owner control login provisions or adopts exactly one guard-bound Owner on isolated local D1', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const ownerUsername = 'qa-owner-control';
  const ownerPassword = 'local-only-owner-secret-2026';
  const scenarios = [
    { name:'new Owner creation', seedSql:'', status:200, ownerCount:1, guardCount:1 },
    {
      name:'legacy single active Owner adoption',
      seedSql: [
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [randomUUID(),'legacy-owner@example.test','Legacy Owner','legacy-local-hash','owner','ACTIVE'].map(sqlLiteral).join(',') + ');'
      ].join('\n'),
      status:200, ownerCount:1, guardCount:1, legacy:true
    },
    {
      name:'multiple Owner rows rejected',
      seedSql: [
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [randomUUID(),'owner-one@example.test','Owner One','local-hash','owner','ACTIVE'].map(sqlLiteral).join(',') + ');',
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [randomUUID(),'owner-two@example.test','Owner Two','local-hash','owner','ACTIVE'].map(sqlLiteral).join(',') + ');'
      ].join('\n'),
      status:409, code:'OWNER_SINGLETON_CONFLICT', ownerCount:2, guardCount:0
    },
    {
      name:'inactive legacy Owner rejected',
      seedSql: [
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [randomUUID(),'inactive-owner@example.test','Inactive Owner','local-hash','owner','FROZEN'].map(sqlLiteral).join(',') + ');'
      ].join('\n'),
      status:403, code:'CONTROL_ACCOUNT_DISABLED', ownerCount:1, guardCount:0
    }
  ];

  for (const [index, scenario] of scenarios.entries()) {
    const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
    const workspace = join(tempDir, 'workspace');
    const persistDir = join(tempDir, 'd1-state');
    let worker;

    try {
      await prepareWorkspace(workspace);
      await mkdir(persistDir, { recursive: true });
      await writeFile(
        join(workspace, '.dev.vars'),
        'OWNER_USERNAME=' + ownerUsername + '\nOWNER_PASSWORD=' + ownerPassword + '\n'
      );

      runWrangler([
        'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
      ], workspace);

      if (scenario.seedSql) {
        await executeSqlFile(workspace, persistDir, 'seed-owner-scenario.sql', scenario.seedSql);
      }

      await assertAllMigrationsApplied(workspace, persistDir);

      worker = await startWorker(workspace, persistDir);
      const base = worker.base;
      const login = await api(base, '/api/owner/login', {
        method:'POST',
        origin:base,
        ip:'203.0.113.' + String(40 + index),
        body:{ username:ownerUsername, password:ownerPassword }
      });
      assert.equal(login.status, scenario.status, scenario.name + ': unexpected Owner login status');

      if (scenario.status === 200) {
        const payload = await login.json();
        assert.equal(payload.user.role, 'owner');
        const token = ownerCookie(login);
        const ownerSession = await api(base, '/api/owner/login', {
          cookieName:'biner_owner_session', token, origin:base
        });
        assert.equal(ownerSession.status, 200, scenario.name + ': issued Owner cookie must pass guard-bound session lookup');
        const ownerRoute = await api(base, '/api/owner/admins', {
          cookieName:'biner_owner_session', token, origin:base
        });
        assert.equal(ownerRoute.status, 200, scenario.name + ': Owner-only route must accept the new session');
        if (scenario.legacy) {
          const legacyId = queryRows(workspace, persistDir,
            "SELECT id FROM users WHERE email='legacy-owner@example.test' LIMIT 1"
          )[0]?.id;
          assert.equal(payload.user.id, legacyId, 'legacy adoption must preserve the existing Owner account ID');
        }
      } else {
        const payload = await login.json();
        assert.equal(payload.error.code, scenario.code, scenario.name + ': error code must be stable');
      }

      const state = queryRows(workspace, persistDir,
        'SELECT (SELECT COUNT(*) FROM users WHERE role=\'owner\') AS owner_count,' +
        ' (SELECT COUNT(*) FROM owner_guard) AS guard_count,' +
        ' (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner_id,' +
        ' (SELECT COUNT(*) FROM sessions) AS session_count'
      )[0];
      assert.equal(Number(state.owner_count), scenario.ownerCount, scenario.name + ': Owner row count');
      assert.equal(Number(state.guard_count), scenario.guardCount, scenario.name + ': guard row count');

      if (scenario.status === 200) {
        assert.ok(state.guard_owner_id, scenario.name + ': singleton guard must identify the Owner');
        assert.equal(Number(state.session_count), 1, scenario.name + ': one Owner session must be issued');
      } else {
        assert.equal(state.guard_owner_id, null, scenario.name + ': rejected login must not create a guard');
        assert.equal(Number(state.session_count), 0, scenario.name + ': rejected login must not issue a session');
      }
    } finally {
      await stopWorker(worker?.child);
      await rm(tempDir, { recursive: true, force: true });
    }
  }
});


test('Owner control login atomically rate limits concurrent guesses by IP and username', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-login-rate-limit-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const ownerUsername = 'qa-owner-control';
  const ownerPassword = 'local-only-owner-secret-2026';
  const ip = '203.0.113.88';
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    await writeFile(
      join(workspace, '.dev.vars'),
      'OWNER_USERNAME=' + ownerUsername + '\nOWNER_PASSWORD=' + ownerPassword + '\n'
    );

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    worker = await startWorker(workspace, persistDir);
    const responses = await Promise.all(Array.from({ length: 24 }, (_, index) =>
      api(worker.base, '/api/owner/login', {
        method: 'POST',
        origin: worker.base,
        ip,
        body: { username: ownerUsername, password: 'wrong-owner-password-' + index }
      })
    ));
    const counts = responses.reduce((result, response) => {
      result[response.status] = (result[response.status] || 0) + 1;
      return result;
    }, {});
    assert.equal(counts[401] || 0, 8, 'exactly eight concurrent guesses may reach credential verification');
    assert.equal(counts[429] || 0, 16, 'remaining concurrent guesses must be rejected by the limiter');

    const ipKey = 'control-login:owner:ip:' + ip;
    const userKey = 'control-login:owner:user:' + ownerUsername.toLowerCase();
    const limits = queryRows(
      workspace,
      persistDir,
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
        [ipKey, userKey].map(sqlLiteral).join(',') + ') ORDER BY key'
    );
    assert.equal(limits.length, 2, 'both limiter scopes must be recorded');
    for (const row of limits) {
      assert.equal(Number(row.attempts), 8, 'each limiter scope must stop at eight attempts');
      assert.ok(Number(row.blocked_until) > Math.floor(Date.now() / 1000), 'both scopes must be blocked for the window');
    }

    const rotatedIp = await api(worker.base, '/api/owner/login', {
      method: 'POST',
      origin: worker.base,
      ip: '203.0.113.89',
      body: { username: ownerUsername, password: 'wrong-after-ip-rotation' }
    });
    assert.equal(rotatedIp.status, 429, 'username scope must stop IP rotation');

    const rotatedUsername = await api(worker.base, '/api/owner/login', {
      method: 'POST',
      origin: worker.base,
      ip,
      body: { username: 'different-username', password: 'wrong-after-username-rotation' }
    });
    assert.equal(rotatedUsername.status, 429, 'IP scope must stop username rotation');

    const owners = queryRows(workspace, persistDir,
      "SELECT COUNT(*) AS count FROM users WHERE role='owner'"
    );
    assert.equal(Number(owners[0]?.count), 0, 'failed login attempts must never provision an Owner');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('Member password login atomically rate limits concurrent guesses by IP and identifier', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-member-login-rate-limit-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const ip = '203.0.113.76';
  const phone = '081234567890';
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    worker = await startWorker(workspace, persistDir);
    const registration = await api(worker.base, '/api/auth/register', {
      method: 'POST',
      origin: worker.base,
      ip,
      body: { phone, password: 'MemberPass!2026' }
    });
    assert.equal(registration.status, 201, 'synthetic Member must register in isolated local D1');

    const responses = await Promise.all(Array.from({ length: 24 }, (_, index) =>
      api(worker.base, '/api/auth/login', {
        method: 'POST',
        origin: worker.base,
        ip,
        body: { phone, password: 'wrong-member-password-' + index }
      })
    ));
    const counts = responses.reduce((result, response) => {
      result[response.status] = (result[response.status] || 0) + 1;
      return result;
    }, {});
    assert.equal(counts[401] || 0, 8, 'exactly eight concurrent guesses may reach credential verification');
    assert.equal(counts[429] || 0, 16, 'remaining concurrent guesses must be rejected by the limiter');

    const ipKey = 'member-login:ip:' + ip;
    const identifierKey = 'member-login:identifier:' + phone;
    const limits = queryRows(
      workspace,
      persistDir,
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
        [ipKey, identifierKey].map(sqlLiteral).join(',') + ') ORDER BY key'
    );
    assert.equal(limits.length, 2, 'both Member login limiter scopes must be recorded');
    for (const row of limits) {
      assert.equal(Number(row.attempts), 8, 'each limiter scope must stop at eight attempts');
      assert.ok(Number(row.blocked_until) > Math.floor(Date.now() / 1000), 'both scopes must be blocked for the window');
    }

    const rotatedIp = await api(worker.base, '/api/auth/login', {
      method: 'POST',
      origin: worker.base,
      ip: '203.0.113.77',
      body: { phone, password: 'wrong-after-ip-rotation' }
    });
    assert.equal(rotatedIp.status, 429, 'identifier scope must stop IP rotation');

    const rotatedIdentifier = await api(worker.base, '/api/auth/login', {
      method: 'POST',
      origin: worker.base,
      ip,
      body: { phone: '081234567891', password: 'wrong-after-identifier-rotation' }
    });
    assert.equal(rotatedIdentifier.status, 429, 'IP scope must stop identifier rotation');

    const state = queryRows(
      workspace,
      persistDir,
      'SELECT (SELECT COUNT(*) FROM users) AS users,' +
        ' (SELECT COUNT(*) FROM sessions) AS sessions'
    )[0];
    assert.equal(Number(state.users), 1, 'failed login attempts must not create additional users');
    assert.equal(Number(state.sessions), 1, 'failed login attempts must not issue additional sessions');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('Member registration atomically rate limits concurrent attempts by IP', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-registration-rate-limit-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const ip = '203.0.113.94';
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    worker = await startWorker(workspace, persistDir);
    const responses = await Promise.all(Array.from({ length: 24 }, (_, index) =>
      api(worker.base, '/api/auth/register', {
        method: 'POST',
        origin: worker.base,
        ip,
        body: { phone: 'invalid-phone-' + index, password: 'invalid' }
      })
    ));
    const responseCounts = responses.reduce((counts, response) => {
      counts[response.status] = (counts[response.status] || 0) + 1;
      return counts;
    }, {});
    assert.equal(responseCounts[400] || 0, 8, 'exactly eight concurrent registration attempts may reach validation');
    assert.equal(responseCounts[429] || 0, 16, 'remaining concurrent registration attempts must be rate limited');

    const limiterKey = 'register:' + ip;
    const limits = queryRows(
      workspace,
      persistDir,
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key=' + sqlLiteral(limiterKey)
    );
    assert.equal(limits.length, 1, 'registration IP limiter must be recorded once');
    assert.equal(Number(limits[0].attempts), 8, 'registration limiter must stop at eight attempts');
    assert.ok(Number(limits[0].blocked_until) > Math.floor(Date.now() / 1000), 'registration IP must be blocked for the 15-minute window');

    const rejectedState = queryRows(
      workspace,
      persistDir,
      'SELECT (SELECT COUNT(*) FROM users) AS users,' +
        ' (SELECT COUNT(*) FROM sessions) AS sessions'
    )[0];
    assert.equal(Number(rejectedState.users), 0, 'invalid registration attempts must not create users');
    assert.equal(Number(rejectedState.sessions), 0, 'invalid registration attempts must not issue sessions');

    const successIp = '203.0.113.95';
    const successfulRegistration = await api(worker.base, '/api/auth/register', {
      method: 'POST',
      origin: worker.base,
      ip: successIp,
      body: { phone: '081234567890', password: 'MemberPass!2026', displayName: 'QA Member' }
    });
    assert.equal(successfulRegistration.status, 201, 'valid synthetic registration must succeed in local D1');

    const successLimiter = queryRows(
      workspace,
      persistDir,
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('register:' + successIp)
    )[0];
    assert.equal(Number(successLimiter.count), 1, 'successful registration must retain the per-IP rate-limit counter');

    const successfulState = queryRows(
      workspace,
      persistDir,
      'SELECT (SELECT COUNT(*) FROM users) AS users,' +
        ' (SELECT COUNT(*) FROM sessions) AS sessions'
    )[0];
    assert.equal(Number(successfulState.users), 1);
    assert.equal(Number(successfulState.sessions), 1);
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});
