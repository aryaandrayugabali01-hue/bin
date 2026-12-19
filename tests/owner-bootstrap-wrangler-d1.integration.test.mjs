import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import test from 'node:test';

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
  const adminId = randomUUID();
  const rogueOwner = randomUUID();
  const memberTokenA = 'qa-member-a-' + randomUUID();
  const memberTokenB = 'qa-member-b-' + randomUUID();
  const adminToken = 'qa-admin-' + randomUUID();
  const rogueToken = 'qa-rogue-owner-' + randomUUID();
  const hash = token => createHash('sha256').update(token).digest('base64');
  const memberHashA = hash(memberTokenA);
  const memberHashB = hash(memberTokenB);
  const adminHash = hash(adminToken);
  const rogueHash = hash(rogueToken);
  const emailA = 'qa-owner-a-' + memberA + '@example.test';
  const emailB = 'qa-owner-b-' + memberB + '@example.test';
  const adminEmail = 'qa-admin-' + adminId + '@example.test';
  const rogueEmail = 'qa-rogue-owner-' + rogueOwner + '@example.test';
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const bootstrapKey = makeBootstrapKey();
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    await writeFile(join(workspace, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\nOWNER_USERNAME=qa-owner-control\nOWNER_PASSWORD=local-only-owner-secret-2026\n');

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    const seedSql = [
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberA,emailA,'QA Member A','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberB,emailB,'QA Member B','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [adminId,adminEmail,'QA Admin','local-only-hash','admin','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashA,memberA,expires].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashB,memberB,expires].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [adminHash,adminId,expires].map(sqlLiteral).join(',') + ');',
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
    const base = worker.base;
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

    // Seed separate synthetic Koin balances/ledger entries and exercise Member A/B
    // through a real Wrangler Worker backed by isolated local D1.
    const koinNow = new Date().toISOString();
    const koinFixtureSql = [
      'INSERT INTO koin_accounts (user_id,available_cents,reserved_cents,created_at,updated_at) VALUES (' +
        [memberA,100000,0,koinNow,koinNow].map(sqlLiteral).join(',') + ');',
      'INSERT INTO koin_accounts (user_id,available_cents,reserved_cents,created_at,updated_at) VALUES (' +
        [memberB,200000,0,koinNow,koinNow].map(sqlLiteral).join(',') + ');',
      'INSERT INTO koin_ledger (id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at) VALUES (' +
        [ 'qa-koin-ledger-a',memberA,'PROVISION',100000,0,100000,0,'QA_FIXTURE','qa-koin-provision-a',adminId,'qa-koin-provision-a','Synthetic Member A isolation fixture',koinNow ].map(sqlLiteral).join(',') + ');',
      'INSERT INTO koin_ledger (id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at) VALUES (' +
        [ 'qa-koin-ledger-b',memberB,'PROVISION',200000,0,200000,0,'QA_FIXTURE','qa-koin-provision-b',adminId,'qa-koin-provision-b','Synthetic Member B isolation fixture',koinNow ].map(sqlLiteral).join(',') + ');',
      'INSERT INTO koin_policy_versions (id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at) VALUES (' +
        [ 'qa-global-policy','GLOBAL' ].map(sqlLiteral).join(',') + ',NULL,1,5000,' +
        sqlLiteral('PROBABILITY') + ',NULL,1,' + sqlLiteral(koinNow) + ',NULL,' +
        sqlLiteral('QA fixture global policy') + ',' + sqlLiteral(adminId) + ',' +
        sqlLiteral('admin') + ',' + sqlLiteral('qa-global-policy-request') + ',' +
        sqlLiteral(koinNow) + ');'
    ].join('\n');
    await executeSqlFile(workspace, persistDir, 'seed-koin-member-ab.sql', koinFixtureSql);

    const startMemberRound = async (token, idempotencyKey, spoofedUserId) => fetch(base + '/api/koin/rounds', {
      method:'POST',
      headers:{
        Cookie:cookieHeader('biner_session', token),
        Origin:base,
        'Sec-Fetch-Site':'same-origin',
        'CF-Connecting-IP':'203.0.113.10',
        'Content-Type':'application/json',
        'Idempotency-Key':idempotencyKey
      },
      body:JSON.stringify({ symbol:'XAU/USD', direction:'NAIK', duration:300, stake:100, user_id:spoofedUserId, userId:spoofedUserId }),
      signal:AbortSignal.timeout(10000)
    });
    const memberARoundResponse = await startMemberRound(memberTokenA, 'qa-koin-member-a-round-0001', memberB);
    assert.equal(memberARoundResponse.status, 201, 'Member A must create a round against only Member A balance');
    const memberARound = (await memberARoundResponse.json()).round;
    const memberBRoundResponse = await startMemberRound(memberTokenB, 'qa-koin-member-b-round-0001', memberA);
    assert.equal(memberBRoundResponse.status, 201, 'Member B must create a round against only Member B balance');
    const memberBRound = (await memberBRoundResponse.json()).round;

    const memberAKoinAccount = await api(
      base, '/api/koin/account?user_id=' + encodeURIComponent(memberB), memberAAuth
    );
    const memberBKoinAccount = await api(
      base, '/api/koin/account?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth
    );
    const memberAKoinAccountBody = await memberAKoinAccount.json();
    const memberBKoinAccountBody = await memberBKoinAccount.json();
    assert.equal(memberAKoinAccount.status, 200);
    assert.equal(memberBKoinAccount.status, 200);
    assert.equal(memberAKoinAccountBody.account.availableCents, 90000);
    assert.equal(memberAKoinAccountBody.account.reservedCents, 10000);
    assert.equal(memberBKoinAccountBody.account.availableCents, 190000);
    assert.equal(memberBKoinAccountBody.account.reservedCents, 10000);

    const memberARounds = await api(
      base, '/api/koin/rounds?user_id=' + encodeURIComponent(memberB), memberAAuth
    );
    const memberBRounds = await api(
      base, '/api/koin/rounds?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth
    );
    assert.deepEqual((await memberARounds.json()).rounds.map(round => round.id), [memberARound.id]);
    assert.deepEqual((await memberBRounds.json()).rounds.map(round => round.id), [memberBRound.id]);

    const memberAReadsForeignRound = await api(
      base, '/api/koin/rounds/' + memberBRound.id, memberAAuth
    );
    const memberBReadsForeignRound = await api(
      base, '/api/koin/rounds/' + memberARound.id, memberBIsolationAuth
    );
    const memberAReadsOwnRound = await api(
      base, '/api/koin/rounds/' + memberARound.id, memberAAuth
    );
    const memberBReadsOwnRound = await api(
      base, '/api/koin/rounds/' + memberBRound.id, memberBIsolationAuth
    );
    assert.equal(memberAReadsForeignRound.status, 404);
    assert.equal(memberBReadsForeignRound.status, 404);
    assert.equal(memberAReadsOwnRound.status, 200);
    assert.equal(memberBReadsOwnRound.status, 200);

    const memberALedger = await api(
      base, '/api/koin/ledger?user_id=' + encodeURIComponent(memberB), memberAAuth
    );
    const memberBLedger = await api(
      base, '/api/koin/ledger?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth
    );
    const memberALedgerIds = (await memberALedger.json()).ledger.map(row => row.id);
    const memberBLedgerIds = (await memberBLedger.json()).ledger.map(row => row.id);
    assert.ok(memberALedgerIds.includes('qa-koin-ledger-a'));
    assert.ok(!memberALedgerIds.includes('qa-koin-ledger-b'));
    assert.ok(memberBLedgerIds.includes('qa-koin-ledger-b'));
    assert.ok(!memberBLedgerIds.includes('qa-koin-ledger-a'));

    const bootstrapped = await api(base, '/api/owner/bootstrap', {
      ...memberAAuth, method:'POST', body:{ bootstrapKey }
    });
    assert.equal(bootstrapped.status, 200, 'Member must be able to claim the singleton Owner account');
    const firstOwnerToken = ownerCookie(bootstrapped);
    const ownerRoute = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:firstOwnerToken
    });
    assert.equal(ownerRoute.status, 200, 'new Owner cookie must pass guard-bound Owner authorization');

    const memberKoinAccount = await api(base, '/api/koin/account', {
      cookieName:'biner_session', token:memberTokenB
    });
    assert.equal(memberKoinAccount.status, 200, 'Member session must reach the Member Koin read API');
    assert.equal((await memberKoinAccount.json()).ok, true);

    const ownerKoinOverview = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_owner_session', token:firstOwnerToken
    });
    assert.equal(ownerKoinOverview.status, 200, 'guard-bound Owner session must reach Admin Koin control API');
    assert.equal((await ownerKoinOverview.json()).ok, true);

    const adminKoinOverview = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:adminToken
    });
    assert.equal(adminKoinOverview.status, 200, 'Admin role must reach Admin Koin control API with its Admin session');

    const adminTokenInOwnerCookie = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_owner_session', token:adminToken
    });
    assert.equal(adminTokenInOwnerCookie.status, 403, 'Admin role must not authenticate through the Owner cookie namespace');

    const ownerTokenInAdminCookie = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:firstOwnerToken
    });
    assert.equal(ownerTokenInAdminCookie.status, 403, 'Owner role must not authenticate through the Admin cookie namespace');

    const memberTokenInOwnerCookie = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_owner_session', token:memberTokenB
    });
    assert.equal(memberTokenInOwnerCookie.status, 403, 'Member role must not authenticate through the Owner cookie namespace');

    const memberKoinAdminDenied = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_session', token:memberTokenB
    });
    assert.equal(memberKoinAdminDenied.status, 401, 'Member session must not access Admin Koin control API');

    const memberTokenInAdminCookie = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:memberTokenB
    });
    assert.equal(memberTokenInAdminCookie.status, 403, 'copying a Member token into the Admin cookie namespace must still fail role enforcement');

    const revokedMemberSession = await api(base, '/api/auth/me', {
      cookieName:'biner_session', token:memberTokenA
    });
    assert.equal(revokedMemberSession.status, 401, 'successful bootstrap must consume the former Member session');

    const recovered = await api(base, '/api/owner/bootstrap', {
      cookieName:'biner_owner_session',
      token:firstOwnerToken,
      origin:base,
      method:'POST',
      body:{ bootstrapKey },
      ip:'203.0.113.11'
    });
    assert.equal(recovered.status, 200, 'authenticated Owner cookie must reach the recovery branch');
    const recoveredOwnerToken = ownerCookie(recovered);
    assert.notEqual(recoveredOwnerToken, firstOwnerToken, 'recovery must issue a fresh Owner session token');

    for (const token of [firstOwnerToken,recoveredOwnerToken]) {
      const check = await api(base, '/api/owner/admins', {
        cookieName:'biner_owner_session', token
      });
      assert.equal(check.status, 200, 'recovery must not revoke an already valid Owner session');
    }

    const secondMemberAttempt = await api(base, '/api/owner/bootstrap', {
      cookieName:'biner_session',
      token:memberTokenB,
      origin:base,
      method:'POST',
      body:{ bootstrapKey },
      ip:'203.0.113.12'
    });
    assert.equal(secondMemberAttempt.status, 409, 'a second Member must not claim the singleton Owner');
    assert.equal((await secondMemberAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const memberBAuth = await api(base, '/api/auth/me', {
      cookieName:'biner_session', token:memberTokenB
    });
    assert.equal(memberBAuth.status, 200, 'rejected second bootstrap must preserve Member B');

    const crossOrigin = await api(base, '/api/profile', {
      cookieName:'biner_session',
      token:memberTokenB,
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
        Cookie:cookieHeader('biner_session', memberTokenB),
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

    // Cookie-authenticated mutations fail closed when Origin and Fetch Metadata are both missing.
    const noOriginMutation = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenB),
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
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_SESSION_RECOVERED') AS recovery_audit_count"
    )[0];
    assert.equal(Number(state.guard_count), 1);
    assert.equal(state.guard_owner_id, memberA);
    assert.equal(Number(state.owner_count), 2, 'one real test Owner plus one deliberately unguarded rogue fixture');
    assert.equal(Number(state.owner_session_count), 2);
    assert.equal(Number(state.member_b_session_count), 1);
    assert.equal(Number(state.old_member_session_count), 0);
    assert.equal(Number(state.bootstrap_audit_count), 1);
    assert.equal(Number(state.recovery_audit_count), 1);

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
    await writeFile(join(workspace, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\nOWNER_USERNAME=qa-owner-control\nOWNER_PASSWORD=local-only-owner-secret-2026\n');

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

test('Owner control login requires an already claimed singleton and never provisions or adopts Owner rows', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const ownerUsername = 'qa-owner-control';
  const ownerPassword = 'local-only-owner-secret-2026';
  const guardedOwnerId = randomUUID();
  const legacyOwnerId = randomUUID();
  const inactiveOwnerId = randomUUID();
  const scenarios = [
    { name:'uninitialized Owner login rejected', seedSql:'', status:409, code:'OWNER_NOT_INITIALIZED', ownerCount:0, guardCount:0 },
    {
      name:'legacy Owner without guard is not silently adopted',
      seedSql: [
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [legacyOwnerId,'legacy-owner@example.test','Legacy Owner','legacy-local-hash','owner','ACTIVE'].map(sqlLiteral).join(',') + ');'
      ].join('\n'),
      status:409, code:'OWNER_SINGLETON_CONFLICT', ownerCount:1, guardCount:0
    },
    {
      name:'guard-bound Owner login succeeds',
      seedSql: [
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [guardedOwnerId,'guarded-owner@example.test','Guarded Owner','local-hash','owner','ACTIVE'].map(sqlLiteral).join(',') + ');',
        'INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES (1,' + sqlLiteral(guardedOwnerId) + ');'
      ].join('\n'),
      status:200, ownerCount:1, guardCount:1, guarded:true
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
      name:'inactive guard-bound Owner rejected',
      seedSql: [
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [inactiveOwnerId,'inactive-owner@example.test','Inactive Owner','local-hash','owner','FROZEN'].map(sqlLiteral).join(',') + ');',
        'INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES (1,' + sqlLiteral(inactiveOwnerId) + ');'
      ].join('\n'),
      status:403, code:'CONTROL_ACCOUNT_DISABLED', ownerCount:1, guardCount:1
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
        if (scenario.guarded) {
          assert.equal(payload.user.id, guardedOwnerId, 'Owner login must return the identity already bound by owner_guard');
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
        if (scenario.guardCount === 0) {
          assert.equal(state.guard_owner_id, null, scenario.name + ': rejected login must not create a guard');
        } else {
          assert.equal(state.guard_owner_id, inactiveOwnerId, scenario.name + ': existing guard must remain unchanged');
        }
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
