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
  if (options.cookieHeader) {
    headers.Cookie = options.cookieHeader;
  } else if (options.cookieName && options.token) {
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
  const memberC = randomUUID();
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
  const emailC = 'qa-owner-c-' + memberC + '@example.test';
  const rogueEmail = 'qa-rogue-owner-' + rogueOwner + '@example.test';
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const bootstrapKey = makeBootstrapKey();
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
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
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [adminId,'qa-admin-' + adminId + '@example.test','QA Admin','local-only-hash','admin','ACTIVE'].map(sqlLiteral).join(',') + ');',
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

    const bootstrapped = await api(base, '/api/owner/bootstrap', {
      ...memberAAuth, method:'POST', body:{ bootstrapKey }
    });
    assert.equal(bootstrapped.status, 200, 'Member must be able to claim the singleton Owner account');
    const firstOwnerToken = ownerCookie(bootstrapped);
    const ownerRoute = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:firstOwnerToken
    });
    assert.equal(ownerRoute.status, 200, 'new Owner cookie must pass guard-bound Owner authorization');

    // The three portal cookies are role-bound. Copying another role's valid token
    // into a different portal namespace must never authenticate that portal.
    const adminPortal = await api(base, '/api/admin/login', {
      cookieName:'biner_admin_session', token:adminToken
    });
    assert.equal(adminPortal.status, 200, 'Admin session must authenticate the Admin portal');
    const adminMemberClaim = await api(base, '/api/admin/users/'+memberB+'/claim', {
      cookieName:'biner_admin_session', token:adminToken, origin:base, method:'POST', body:{}
    });
    assert.equal(adminMemberClaim.status, 201, 'Admin must explicitly claim an unassigned Member before it appears in the assigned list');
    assert.equal((await adminMemberClaim.json()).assignment.userId, memberB);
    const adminMemberList = await api(base, '/api/admin/users', {
      cookieName:'biner_admin_session', token:adminToken
    });
    assert.equal(adminMemberList.status, 200);
    const adminMemberListBody = await adminMemberList.json();
    assert.deepEqual(adminMemberListBody.users.map(item => item.id), [memberB],
      'Admin API must return Member rows only, never Admin or Owner account records');
    const ownerPortal = await api(base, '/api/owner/login', {
      cookieName:'biner_owner_session', token:firstOwnerToken
    });
    assert.equal(ownerPortal.status, 200, 'Owner session must authenticate the Owner portal');

    const crossRolePortalCases = [
      ['/api/auth/me', 'biner_session', adminToken, 'Admin token in Member cookie'],
      ['/api/auth/me', 'biner_session', firstOwnerToken, 'Owner token in Member cookie'],
      ['/api/admin/login', 'biner_admin_session', memberTokenB, 'Member token in Admin cookie'],
      ['/api/admin/login', 'biner_admin_session', firstOwnerToken, 'Owner token in Admin cookie'],
      ['/api/owner/login', 'biner_owner_session', memberTokenB, 'Member token in Owner cookie'],
      ['/api/owner/login', 'biner_owner_session', adminToken, 'Admin token in Owner cookie']
    ];
    for (const [path, cookieName, token, description] of crossRolePortalCases) {
      const response = await api(base, path, { cookieName, token });
      assert.equal(response.status, 401, description + ' must be rejected');
    }

    const adminKoinOverview = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:adminToken
    });
    assert.equal(adminKoinOverview.status, 200, 'Admin role must reach the Admin Koin API');
    const ownerKoinOverviewBeforeMemberChecks = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_owner_session', token:firstOwnerToken
    });
    assert.equal(ownerKoinOverviewBeforeMemberChecks.status, 403, 'Owner role must not access the Admin Koin API');
    const ownerTokenInAdminNamespace = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:firstOwnerToken
    });
    assert.equal(ownerTokenInAdminNamespace.status, 401, 'Owner token must not bypass Admin cookie role binding');
    const adminTokenInOwnerNamespace = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:adminToken
    });
    assert.equal(adminTokenInOwnerNamespace.status, 401, 'Admin role must not reach Owner-only account management');

    const memberKoinAccount = await api(base, '/api/koin/account', {
      cookieName:'biner_session', token:memberTokenB
    });
    assert.equal(memberKoinAccount.status, 200, 'Member session must reach the Member Koin read API');
    assert.equal((await memberKoinAccount.json()).ok, true);

    const ownerKoinOverview = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_owner_session', token:firstOwnerToken
    });
    assert.equal(ownerKoinOverview.status, 403, 'guard-bound Owner session must not access Admin Koin control API');

    const memberKoinAdminDenied = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_session', token:memberTokenB
    });
    assert.equal(memberKoinAdminDenied.status, 401, 'Member session must not access Admin Koin control API');

    const memberTokenInAdminCookie = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:memberTokenB
    });
    assert.equal(memberTokenInAdminCookie.status, 401, 'copying a Member token into the Admin cookie namespace must fail authentication');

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

    // Cookie-authenticated mutations without same-origin request context fail closed.
    const noOriginMutation = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenB),
        'Content-Type':'application/json'
      },
      body:JSON.stringify({ name:'Blocked no-origin mutation' }),
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(noOriginMutation.status, 403);
    assert.equal((await noOriginMutation.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
    const memberBAfterNoOrigin = await api(base, '/api/auth/me', memberBIsolationAuth);
    assert.equal((await memberBAfterNoOrigin.json()).user.display_name, 'QA Member B');

    // Explicit same-origin browser context remains accepted.
    const sameOriginMutation = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenB),
        Origin:base,
        'Sec-Fetch-Site':'same-origin',
        'Content-Type':'application/json'
      },
      body:JSON.stringify({ name:'QA Member B Same Origin Updated' }),
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(sameOriginMutation.status, 200);
    const memberBAfterSameOrigin = await api(base, '/api/auth/me', memberBIsolationAuth);
    assert.equal((await memberBAfterSameOrigin.json()).user.display_name, 'QA Member B Same Origin Updated');

    // Apply the same cookie-authenticated CSRF matrix to Admin and Owner sessions.
    // Invalid business payloads below ensure a bypass cannot create or change accounts.
    const adminCookieForCsrf = cookieHeader('biner_admin_session', adminToken);
    const ownerCookieForCsrf = cookieHeader('biner_owner_session', recoveredOwnerToken);
    const controlCountsBeforeCsrf = queryRows(workspace, persistDir,
      "SELECT (SELECT COUNT(*) FROM users WHERE role='admin') AS admins," +
      " (SELECT COUNT(*) FROM users WHERE role='owner') AS owners"
    )[0];
    const roleCsrfCases = [
      {
        label:'Admin same-site sibling origin',
        path:'/api/admin/invites',
        cookie:adminCookieForCsrf,
        context:{Origin:'https://sibling.biner.my.id','Sec-Fetch-Site':'same-site'}
      },
      {
        label:'Admin missing request context',
        path:'/api/admin/invites',
        cookie:adminCookieForCsrf,
        context:{}
      },
      {
        label:'Owner same-site sibling origin',
        path:'/api/owner/admins',
        cookie:ownerCookieForCsrf,
        context:{Origin:'https://sibling.biner.my.id','Sec-Fetch-Site':'same-site'}
      },
      {
        label:'Owner missing request context',
        path:'/api/owner/admins',
        cookie:ownerCookieForCsrf,
        context:{}
      }
    ];
    for (const item of roleCsrfCases) {
      const blocked = await fetch(base + item.path, {
        method:'POST',
        headers:{
          Cookie:item.cookie,
          'Content-Type':'application/json',
          'CF-Connecting-IP':'203.0.113.13',
          ...item.context
        },
        body:'{}',
        signal:AbortSignal.timeout(10000)
      });
      assert.equal(blocked.status, 403, item.label + ' must be blocked before the role handler');
      assert.equal((await blocked.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
    }

    // Same-origin Admin and Owner requests pass the context guard and reach
    // their existing validation/locked handlers without mutating control users.
    const adminSameOriginContext = await fetch(base + '/api/admin/invites', {
      method:'POST',
      headers:{
        Cookie:adminCookieForCsrf,
        Origin:base,
        'Sec-Fetch-Site':'same-origin',
        'Content-Type':'application/json'
      },
      body:'{}',
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(adminSameOriginContext.status, 403);
    assert.equal((await adminSameOriginContext.json()).error.code, 'INVITATION_WHITELIST_LOCKED');

    const ownerSameOriginContext = await fetch(base + '/api/owner/admins', {
      method:'POST',
      headers:{
        Cookie:ownerCookieForCsrf,
        Origin:base,
        'Sec-Fetch-Site':'same-origin',
        'Content-Type':'application/json'
      },
      body:'{}',
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(ownerSameOriginContext.status, 400);
    assert.equal((await ownerSameOriginContext.json()).error.code, 'INVALID_ADMIN_ID');

    const controlCountsAfterCsrf = queryRows(workspace, persistDir,
      "SELECT (SELECT COUNT(*) FROM users WHERE role='admin') AS admins," +
      " (SELECT COUNT(*) FROM users WHERE role='owner') AS owners"
    )[0];
    assert.equal(Number(controlCountsAfterCsrf.admins), Number(controlCountsBeforeCsrf.admins));
    assert.equal(Number(controlCountsAfterCsrf.owners), Number(controlCountsBeforeCsrf.owners));

    // Owner may freeze/reactivate Admin accounts, but has no Admin-status
    // control over Member accounts. Admin itself cannot manage another Admin.
    const ownerHeaders = { cookieName:'biner_owner_session', token:recoveredOwnerToken, origin:base };

    // Admin account creation and its immutable audit record must commit or roll back together.
    const failedCreateUsername = 'qa-audit-failure-' + randomUUID().slice(0,8);
    const failedCreateFingerprint = createHash('sha256').update('managed-admin:' + failedCreateUsername.toLowerCase())
      .digest('base64').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0,24);
    const failedCreateEmail = 'managed-admin-' + failedCreateFingerprint + '@internal.biner.invalid';
    await executeSqlFile(workspace, persistDir, 'create-fail-admin-create-audit.sql',
      "CREATE TRIGGER qa_fail_admin_create_audit BEFORE INSERT ON audit_logs WHEN NEW.action='ADMIN_CREATED' BEGIN SELECT RAISE(ABORT,'qa forced Admin create audit failure'); END;"
    );
    const failedAdminCreate = await api(base, '/api/owner/admins', {
      ...ownerHeaders,
      method:'POST',
      body:{ username:failedCreateUsername, password:'qa-admin-password-2026' }
    });
    assert.equal(failedAdminCreate.status, 500, 'failed Admin creation audit must abort the complete account-creation batch');
    const failedAdminCreateState = queryRows(workspace, persistDir,
      'SELECT (SELECT COUNT(*) FROM users WHERE email=' + sqlLiteral(failedCreateEmail) + ') AS account_count,' +
      ' (SELECT COUNT(*) FROM audit_logs WHERE action=' + sqlLiteral('ADMIN_CREATED') +
      ' AND metadata_json LIKE ' + sqlLiteral('%' + failedCreateUsername + '%') + ') AS audit_count'
    )[0];
    assert.equal(Number(failedAdminCreateState.account_count), 0, 'failed audit must roll back the newly inserted Admin account');
    assert.equal(Number(failedAdminCreateState.audit_count), 0, 'failed audit must not leave a partial ADMIN_CREATED record');
    await executeSqlFile(workspace, persistDir, 'drop-fail-admin-create-audit.sql', 'DROP TRIGGER qa_fail_admin_create_audit;');

    const secondAdminResponse = await api(base, '/api/owner/admins', {
      ...ownerHeaders,
      method:'POST',
      body:{ username:'qa-freeze-' + randomUUID().slice(0,8), password:'qa-admin-password-2026' }
    });
    assert.equal(secondAdminResponse.status, 201, 'Owner must be able to create a second Admin for the active-admin safety test');
    const secondAdminId = (await secondAdminResponse.json()).admin.id;
    const secondAdminAudit = queryRows(workspace, persistDir,
      "SELECT COUNT(*) AS count FROM audit_logs WHERE action='ADMIN_CREATED' AND entity_id=" + sqlLiteral(secondAdminId)
    )[0];
    assert.equal(Number(secondAdminAudit.count), 1, 'successful Admin creation must write exactly one immutable audit record');

    const ownerCannotFreezeMember = await api(base, '/api/owner/admins/' + memberB + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'FROZEN' }
    });
    assert.equal(ownerCannotFreezeMember.status, 404, 'Owner status endpoint must only resolve role=admin targets');
    assert.equal((await ownerCannotFreezeMember.json()).error.code, 'ADMIN_NOT_FOUND');

    const adminCannotManageAdmin = await api(base, '/api/admin/users/' + adminId + '/status', {
      cookieName:'biner_admin_session', token:adminToken, origin:base,
      method:'POST', body:{ status:'FROZEN' }
    });
    assert.equal(adminCannotManageAdmin.status, 404, 'Admin Member-management endpoint hides non-Member or unassigned targets');
    assert.equal((await adminCannotManageAdmin.json()).error.code, 'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');

    const adminCannotUseOwnerFreeze = await api(base, '/api/owner/admins/' + adminId + '/status', {
      cookieName:'biner_admin_session', token:adminToken, origin:base,
      method:'POST', body:{ status:'FROZEN' }
    });
    assert.equal(adminCannotUseOwnerFreeze.status, 401, 'Admin session must not enter Owner Admin-management endpoint');

    await executeSqlFile(workspace, persistDir, 'create-fail-admin-freeze-audit.sql',
      "CREATE TRIGGER qa_fail_admin_freeze_audit BEFORE INSERT ON audit_logs WHEN NEW.action='ADMIN_FROZEN' BEGIN SELECT RAISE(ABORT,'qa forced Admin freeze audit failure'); END;"
    );
    const failedAuditFreeze = await api(base, '/api/owner/admins/' + adminId + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'FROZEN' }
    });
    assert.equal(failedAuditFreeze.status, 500, 'failed audit insert must abort the complete Admin freeze batch');
    const adminAfterAuditFailure = queryRows(workspace, persistDir,
      'SELECT status,auth_epoch,(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(adminId) + ') AS sessions FROM users WHERE id=' + sqlLiteral(adminId)
    )[0];
    assert.equal(adminAfterAuditFailure.status, 'ACTIVE', 'failed audit must roll back the Admin status change');
    assert.equal(Number(adminAfterAuditFailure.auth_epoch), 0, 'failed audit must roll back the auth generation increment');
    assert.ok(Number(adminAfterAuditFailure.sessions)>0, 'failed audit must preserve the Admin sessions');
    await executeSqlFile(workspace, persistDir, 'drop-fail-admin-freeze-audit.sql', 'DROP TRIGGER qa_fail_admin_freeze_audit;');

    const freezeFirstAdmin = await api(base, '/api/owner/admins/' + adminId + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'FROZEN' }
    });
    assert.equal(freezeFirstAdmin.status, 200, 'Owner must be able to freeze an Admin account');
    assert.equal((await freezeFirstAdmin.json()).admin.status, 'FROZEN');
    const frozenAdminState = queryRows(workspace, persistDir,
      'SELECT status,auth_epoch,(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(adminId) + ') AS sessions FROM users WHERE id=' + sqlLiteral(adminId)
    )[0];
    assert.equal(frozenAdminState.status, 'FROZEN');
    assert.equal(Number(frozenAdminState.auth_epoch), 1, 'freezing Admin must advance the auth generation');
    assert.equal(Number(frozenAdminState.sessions), 0, 'freezing Admin must revoke all existing sessions');
    const frozenAdminPortal = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:adminToken
    });
    assert.equal(frozenAdminPortal.status, 401, 'frozen Admin session must no longer authenticate');

    const lastAdminToken = 'qa-last-active-admin-' + randomUUID();
    const lastAdminTokenHash = hash(lastAdminToken);
    await executeSqlFile(workspace, persistDir, 'seed-last-active-admin-session.sql',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [lastAdminTokenHash,secondAdminId,expires].map(sqlLiteral).join(',') + ');'
    );
    const lastAdminBefore = queryRows(workspace, persistDir,
      'SELECT status,(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(secondAdminId) + ') AS sessions,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE entity_id=" + sqlLiteral(secondAdminId) + " AND action='ADMIN_FROZEN') AS frozen_audits FROM users WHERE id=" + sqlLiteral(secondAdminId)
    )[0];
    assert.equal(lastAdminBefore.status, 'ACTIVE');
    assert.equal(Number(lastAdminBefore.sessions), 1);

    const blockLastActiveAdmin = await api(base, '/api/owner/admins/' + secondAdminId + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'FROZEN' }
    });
    assert.equal(blockLastActiveAdmin.status, 409, 'Owner must not freeze the last active Admin');
    assert.equal((await blockLastActiveAdmin.json()).error.code, 'LAST_ACTIVE_ADMIN');
    const lastAdminAfter = queryRows(workspace, persistDir,
      'SELECT status,(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(secondAdminId) + ') AS sessions,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE entity_id=" + sqlLiteral(secondAdminId) + " AND action='ADMIN_FROZEN') AS frozen_audits FROM users WHERE id=" + sqlLiteral(secondAdminId)
    )[0];
    assert.equal(lastAdminAfter.status, 'ACTIVE', 'rejected last-Admin freeze must preserve the Admin status');
    assert.equal(Number(lastAdminAfter.sessions), Number(lastAdminBefore.sessions), 'rejected last-Admin freeze must preserve all Admin sessions');
    assert.equal(Number(lastAdminAfter.frozen_audits), Number(lastAdminBefore.frozen_audits), 'rejected last-Admin freeze must not write a false ADMIN_FROZEN audit event');
    const lastAdminSessionStillWorks = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:lastAdminToken
    });
    assert.equal(lastAdminSessionStillWorks.status, 200, 'the last active Admin session must remain valid after a rejected freeze');

    // A rejected permanent disable of the last active Admin must not release
    // that Admin's Member assignments or write a release audit.
    const lastAdminMemberClaim = await api(base, '/api/admin/users/' + memberC + '/claim', {
      cookieName:'biner_admin_session', token:lastAdminToken, origin:base, method:'POST', body:{}
    });
    assert.equal(lastAdminMemberClaim.status, 201, 'the final active Admin can claim an unassigned Member');
    const blockedLastAdminDisable = await api(base, '/api/owner/admins/' + secondAdminId, {
      ...ownerHeaders, method:'DELETE'
    });
    assert.equal(blockedLastAdminDisable.status, 409, 'Owner must not permanently disable the last active Admin');
    assert.equal((await blockedLastAdminDisable.json()).error.code, 'LAST_ACTIVE_ADMIN');
    const preservedLastAdminAssignment = queryRows(workspace, persistDir,
      'SELECT status,admin_id,(SELECT COUNT(*) FROM audit_logs WHERE entity_id=' + sqlLiteral(memberC) +
      " AND action='ADMIN_MEMBER_ASSIGNMENT_RELEASED') AS release_audits FROM admin_user_assignments WHERE user_id=" +
      sqlLiteral(memberC) + " ORDER BY assigned_at DESC LIMIT 1"
    )[0];
    assert.equal(preservedLastAdminAssignment.status, 'ACTIVE', 'rejected last-Admin disable must preserve its Member assignment');
    assert.equal(preservedLastAdminAssignment.admin_id, secondAdminId, 'the assignment must remain with the active Admin');
    assert.equal(Number(preservedLastAdminAssignment.release_audits), 0, 'rejected last-Admin disable must not write an assignment-release audit');
    const finalAdminAfterRejectedDisable = queryRows(workspace, persistDir,
      'SELECT status,(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(secondAdminId) + ') AS sessions FROM users WHERE id=' + sqlLiteral(secondAdminId)
    )[0];
    assert.equal(finalAdminAfterRejectedDisable.status, 'ACTIVE', 'the final Admin must remain active');
    assert.equal(Number(finalAdminAfterRejectedDisable.sessions), 1, 'the rejected disable must preserve the final Admin session');

    // Simulate an Admin login that passed its ACTIVE check before freeze,
    // but inserted its session after the freeze batch had already revoked sessions.
    const lateAdminToken = 'qa-late-admin-session-' + randomUUID();
    const lateAdminTokenHash = hash(lateAdminToken);
    await executeSqlFile(workspace, persistDir, 'seed-late-admin-session-after-freeze.sql',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [lateAdminTokenHash,adminId,expires].map(sqlLiteral).join(',') + ');'
    );
    const lateSessionBeforeReactivate = queryRows(workspace, persistDir,
      'SELECT COUNT(*) AS sessions FROM sessions WHERE user_id=' + sqlLiteral(adminId)
    )[0];
    assert.equal(Number(lateSessionBeforeReactivate.sessions), 1, 'synthetic late login session must exist while Admin is frozen');

    const unfreezeFirstAdmin = await api(base, '/api/owner/admins/' + adminId + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'ACTIVE' }
    });
    assert.equal(unfreezeFirstAdmin.status, 200, 'Owner must be able to reactivate a frozen Admin');
    assert.equal((await unfreezeFirstAdmin.json()).admin.status, 'ACTIVE');
    const lateSessionAfterReactivate = queryRows(workspace, persistDir,
      'SELECT (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(adminId) + ') AS sessions,(SELECT auth_epoch FROM users WHERE id=' + sqlLiteral(adminId) + ') AS auth_epoch'
    )[0];
    assert.equal(Number(lateSessionAfterReactivate.sessions), 0, 'reactivation must revoke a session inserted after freeze by a racing login');
    assert.equal(Number(lateSessionAfterReactivate.auth_epoch), 2, 'reactivation must advance the auth generation again');
    const lateAdminPortal = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:lateAdminToken
    });
    assert.equal(lateAdminPortal.status, 401, 'late login session must not become valid after reactivation');
    // Reproduce the exact sessionForUser INSERT after reactivation with a login
    // that captured auth_epoch=0 before the freeze/reactivation transition.
    const staleLoginToken = 'qa-stale-login-after-reactivate-' + randomUUID();
    const staleLoginTokenHash = hash(staleLoginToken);
    await executeSqlFile(workspace, persistDir, 'seed-stale-login-after-reactivate.sql',
      'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) ' +
      'SELECT ' + sqlLiteral(staleLoginTokenHash) + ',u.id,' + sqlLiteral(expires) + ',u.auth_epoch ' +
      'FROM users u WHERE u.id=' + sqlLiteral(adminId) + " AND u.status='ACTIVE' AND u.auth_epoch=0;"
    );
    const staleLoginSessionCount = queryRows(workspace, persistDir,
      'SELECT COUNT(*) AS sessions FROM sessions WHERE token_hash=' + sqlLiteral(staleLoginTokenHash)
    )[0];
    assert.equal(Number(staleLoginSessionCount.sessions), 0, 'sessionForUser must reject a pre-freeze auth epoch after reactivation');
    const staleLoginPortal = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:staleLoginToken
    });
    assert.equal(staleLoginPortal.status, 401, 'a login that captured a stale auth generation must not authenticate after reactivation');

    const staleAfterReactivateToken = 'qa-stale-after-reactivate-' + randomUUID();
    await executeSqlFile(workspace, persistDir, 'seed-stale-after-reactivate-session.sql',
      'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) VALUES (' +
        [hash(staleAfterReactivateToken),adminId,expires,0].map(sqlLiteral).join(',') + ');'
    );
    const staleAfterReactivatePortal = await api(base, '/api/admin/koin/overview', {
      cookieName:'biner_admin_session', token:staleAfterReactivateToken
    });
    assert.equal(staleAfterReactivatePortal.status, 401, 'a pre-freeze auth generation inserted after reactivation must remain unauthorized');

    const freezeSecondAdmin = await api(base, '/api/owner/admins/' + secondAdminId + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'FROZEN' }
    });
    assert.equal(freezeSecondAdmin.status, 200, 'Owner may freeze another Admin while one active Admin remains');
    const unfreezeSecondAdmin = await api(base, '/api/owner/admins/' + secondAdminId + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'ACTIVE' }
    });
    assert.equal(unfreezeSecondAdmin.status, 200, 'Owner may reactivate the frozen Admin');
    const invalidAdminStatus = await api(base, '/api/owner/admins/' + secondAdminId + '/status', {
      ...ownerHeaders, method:'POST', body:{ status:'CLOSED' }
    });
    assert.equal(invalidAdminStatus.status, 400, 'temporary freeze endpoint must not silently become permanent disable');

    // Concurrent permanent-disable requests must never remove the final active Admin.
    const concurrentAdminToken = 'qa-concurrent-disable-admin-' + randomUUID();
    const concurrentAdminTokenHash = hash(concurrentAdminToken);
    const concurrentSecondAdminToken = 'qa-concurrent-disable-second-admin-' + randomUUID();
    const concurrentSecondAdminTokenHash = hash(concurrentSecondAdminToken);
    await executeSqlFile(workspace, persistDir, 'seed-concurrent-disable-admin-sessions.sql', [
      'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) SELECT ' +
        [concurrentAdminTokenHash,adminId,expires].map(sqlLiteral).join(',') + ',auth_epoch FROM users WHERE id=' + sqlLiteral(adminId) + ';',
      'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) SELECT ' +
        [concurrentSecondAdminTokenHash,secondAdminId,expires].map(sqlLiteral).join(',') + ',auth_epoch FROM users WHERE id=' + sqlLiteral(secondAdminId) + ';'
    ].join('\n'));
    const adminSessionsBeforeConcurrentDisable=queryRows(workspace,persistDir,
      'SELECT id,(SELECT COUNT(*) FROM sessions s WHERE s.user_id=users.id) AS sessions FROM users WHERE role=\'admin\' ORDER BY id'
    );
    const [disableFirstAdmin,disableSecondAdmin] = await Promise.all([
      api(base, '/api/owner/admins/' + adminId, { ...ownerHeaders, method:'DELETE' }),
      api(base, '/api/owner/admins/' + secondAdminId, { ...ownerHeaders, method:'DELETE' })
    ]);
    const disableStatuses=[disableFirstAdmin.status,disableSecondAdmin.status].sort((a,b)=>a-b);
    assert.deepEqual(disableStatuses,[200,409], 'exactly one concurrent Admin disable may succeed');
    const adminStates=queryRows(workspace,persistDir,
      "SELECT id,status,(SELECT COUNT(*) FROM sessions s WHERE s.user_id=users.id) AS sessions," +
      " (SELECT COUNT(*) FROM audit_logs a WHERE a.entity_id=users.id AND a.action='ADMIN_DISABLED') AS disabled_audits FROM users WHERE role='admin' ORDER BY id"
    );
    const activeAdminStates=adminStates.filter(row=>row.status==='ACTIVE');
    const closedAdminStates=adminStates.filter(row=>row.status==='CLOSED');
    assert.equal(activeAdminStates.length,1,'one active Admin must remain after concurrent permanent-disable requests');
    assert.equal(closedAdminStates.length,1,'exactly one Admin must be permanently disabled');
    assert.equal(Number(closedAdminStates[0].sessions),0,'the successfully disabled Admin sessions must be revoked');
    assert.equal(Number(closedAdminStates[0].disabled_audits),1,'the successfully disabled Admin must have one audit event');
    const expectedRemainingSessions=Number(adminSessionsBeforeConcurrentDisable.find(row=>row.id===activeAdminStates[0].id)?.sessions||0);
    assert.equal(Number(activeAdminStates[0].sessions),expectedRemainingSessions,'the Admin whose disable was rejected must retain every pre-existing session');
    assert.equal(Number(activeAdminStates[0].disabled_audits),0,'the rejected concurrent disable must not write a false audit event');
    const remainingAdminAuth=activeAdminStates[0].id===adminId?concurrentAdminToken:concurrentSecondAdminToken;
    const remainingAdminPortal=await api(base,'/api/admin/koin/overview',{
      cookieName:'biner_admin_session',token:remainingAdminAuth
    });
    assert.equal(remainingAdminPortal.status,200,'the remaining active Admin session must continue to authenticate');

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
        cookieHeader: index === 0
          ? cookieHeader('biner_session', memberTokens[index]) + '; ' + cookieHeader('biner_owner_session', 'stale-owner-cookie')
          : cookieHeader('biner_session', memberTokens[index]),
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


test('Password-change session cannot adopt a later auth generation', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-password-generation-race-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const phone = '081234567896';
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
      ip: '203.0.113.96',
      body: { phone, password: 'MemberOld!2026', displayName: 'QA Password Race' }
    });
    assert.equal(registration.status, 201);
    const registrationBody = await registration.json();
    const userId = registrationBody.user.id;
    const memberCookie = (registration.headers.get('set-cookie') || '').split(';')[0];
    assert.match(memberCookie, /^biner_session=/);

    await executeSqlFile(
      workspace,
      persistDir,
      'advance-auth-epoch-after-password-update.sql',
      'CREATE TRIGGER qa_advance_epoch_after_password_update ' +
      'AFTER UPDATE OF password_hash ON users ' +
      'WHEN NEW.id=' + sqlLiteral(userId) + ' ' +
      'BEGIN UPDATE users SET auth_epoch=auth_epoch+1 WHERE id=NEW.id; END;'
    );

    const changed = await api(worker.base, '/api/profile/password', {
      method: 'POST',
      origin: worker.base,
      ip: '203.0.113.96',
      cookieHeader: memberCookie,
      body: { currentPassword: 'MemberOld!2026', newPassword: 'MemberNew!2026' }
    });
    assert.equal(changed.status, 401, 'a concurrent generation change must invalidate the password-change session');
    assert.equal((await changed.json()).error.code, 'SESSION_GENERATION_CHANGED');

    const afterChange = queryRows(
      workspace,
      persistDir,
      'SELECT auth_epoch,(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(userId) + ') AS session_count ' +
      'FROM users WHERE id=' + sqlLiteral(userId)
    )[0];
    assert.equal(Number(afterChange.auth_epoch), 2, 'the synthetic concurrent generation must be visible');
    assert.equal(Number(afterChange.session_count), 0, 'no session from the stale password-change generation may survive');

    const login = await api(worker.base, '/api/auth/login', {
      method: 'POST',
      origin: worker.base,
      ip: '203.0.113.97',
      body: { phone, password: 'MemberNew!2026' }
    });
    assert.equal(login.status, 200, 'the new password remains usable after a forced re-login');
    const loginCookie = (login.headers.get('set-cookie') || '').split(';')[0];
    const me = await api(worker.base, '/api/auth/me', { cookieHeader: loginCookie });
    assert.equal(me.status, 200, 'fresh login must bind to the current auth generation');
    const currentSession = queryRows(
      workspace,
      persistDir,
      'SELECT s.auth_epoch FROM sessions s WHERE s.user_id=' + sqlLiteral(userId)
    );
    assert.equal(currentSession.length, 1);
    assert.equal(Number(currentSession[0].auth_epoch), 2);
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('first Owner-created Admin seeds Global 50.00% after migration 0031 skipped without an active Admin', {
  skip: !enabled,
  timeout: 240000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-admin-global-seed-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const memberId = randomUUID();
  const memberToken = 'qa-owner-seed-member-' + randomUUID();
  const memberTokenHash = createHash('sha256').update(memberToken).digest('base64');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const bootstrapKey = makeBootstrapKey();
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    await writeFile(join(workspace, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + String.fromCharCode(10));

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    const afterMigration = queryRows(workspace, persistDir,
      "SELECT " +
      "(SELECT COUNT(*) FROM d1_migrations WHERE name='0031_seed_global_winrate_50.sql') AS migration_0031_applied," +
      "(SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE') AS active_admins," +
      "(SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policies," +
      "(SELECT COUNT(*) FROM koin_policy_audit WHERE scope='GLOBAL') AS global_audits"
    )[0];
    assert.equal(Number(afterMigration.migration_0031_applied), 1,
      'migration 0031 must be applied even when no active Admin exists');
    assert.equal(Number(afterMigration.active_admins), 0);
    assert.equal(Number(afterMigration.global_policies), 0,
      'migration 0031 must not invent a policy actor before an Admin exists');
    assert.equal(Number(afterMigration.global_audits), 0);

    await executeSqlFile(workspace, persistDir, 'seed-first-owner-member.sql',
      [
        'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
          [memberId, 'qa-owner-seed-' + memberId + '@example.test', 'QA Owner Seed Member',
            'local-only-hash', 'user', 'ACTIVE'].map(sqlLiteral).join(',') + ');',
        'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) VALUES (' +
          [memberTokenHash, memberId, expires, 0].map(sqlLiteral).join(',') + ');'
      ].join(' ')
    );

    await assertAllMigrationsApplied(workspace, persistDir);
    worker = await startWorker(workspace, persistDir);
    const base = worker.base;
    const bootstrap = await api(base, '/api/owner/bootstrap', {
      cookieName: 'biner_session',
      token: memberToken,
      origin: base,
      method: 'POST',
      body: { bootstrapKey },
      ip: '203.0.113.31'
    });
    assert.equal(bootstrap.status, 200, 'the first eligible Member must be able to claim the singleton Owner');
    const ownerToken = ownerCookie(bootstrap);
    const ownerHeaders = {
      cookieName: 'biner_owner_session',
      token: ownerToken,
      origin: base,
      ip: '203.0.113.32'
    };

    const afterOwner = queryRows(workspace, persistDir,
      "SELECT " +
      "(SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guard_rows," +
      "(SELECT COUNT(*) FROM users WHERE role='owner' AND status='ACTIVE') AS active_owners," +
      "(SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE') AS active_admins," +
      "(SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policies"
    )[0];
    assert.equal(Number(afterOwner.guard_rows), 1);
    assert.equal(Number(afterOwner.active_owners), 1);
    assert.equal(Number(afterOwner.active_admins), 0);
    assert.equal(Number(afterOwner.global_policies), 0,
      'Owner bootstrap must not create an Admin-owned Global policy');

    const failedUsername = 'qa-seed-audit-failure-' + randomUUID().slice(0, 8);
    await executeSqlFile(workspace, persistDir, 'fail-first-admin-audit.sql',
      "CREATE TRIGGER qa_fail_first_admin_audit BEFORE INSERT ON audit_logs " +
      "WHEN NEW.action='ADMIN_CREATED' BEGIN SELECT RAISE(ABORT,'synthetic first Admin audit failure'); END;"
    );
    const failedCreate = await api(base, '/api/owner/admins', {
      ...ownerHeaders,
      method: 'POST',
      body: { username: failedUsername, password: 'qa-admin-password-2026' }
    });
    assert.equal(failedCreate.status, 500,
      'an Admin audit failure must abort the complete first-Admin provisioning batch');
    const failedState = queryRows(workspace, persistDir,
      "SELECT " +
      "(SELECT COUNT(*) FROM users WHERE role='admin' AND display_name=" + sqlLiteral(failedUsername) + ") AS admin_rows," +
      "(SELECT COUNT(*) FROM audit_logs WHERE action='ADMIN_CREATED' AND metadata_json LIKE " + sqlLiteral('%' + failedUsername + '%') + ") AS admin_audits," +
      "(SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policies," +
      "(SELECT COUNT(*) FROM koin_policy_audit WHERE scope='GLOBAL' AND request_id='system-default-global-winrate-50-20261218') AS global_audits"
    )[0];
    assert.equal(Number(failedState.admin_rows), 0,
      'failed Admin creation must not leave an Admin account');
    assert.equal(Number(failedState.admin_audits), 0,
      'failed Admin creation must not leave a partial ADMIN_CREATED audit');
    assert.equal(Number(failedState.global_policies), 0,
      'failed Admin creation must roll back the initial Global 50.00% policy');
    assert.equal(Number(failedState.global_audits), 0,
      'failed Admin creation must roll back the Global policy audit event');

    await executeSqlFile(workspace, persistDir, 'drop-fail-first-admin-audit.sql',
      'DROP TRIGGER qa_fail_first_admin_audit;'
    );

    const adminUsername = 'qa-first-admin-' + randomUUID().slice(0, 8);
    const adminPassword = 'qa-admin-password-2026';
    const created = await api(base, '/api/owner/admins', {
      ...ownerHeaders,
      method: 'POST',
      body: { username: adminUsername, password: adminPassword }
    });
    assert.equal(created.status, 201,
      'Owner must manually provision the first Admin after migration 0031 has already run');
    const createdBody = await created.json();
    assert.equal(createdBody.admin.username, adminUsername);
    assert.equal(createdBody.admin.status, 'ACTIVE');
    const adminId = createdBody.admin.id;

    const policy = queryRows(workspace, persistDir,
      "SELECT p.target_winrate_bp,p.actor_user_id,p.actor_role,p.distribution_mode,p.batch_size,p.is_enabled," +
      "(SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policy_count," +
      "(SELECT COUNT(*) FROM koin_policy_audit WHERE scope='GLOBAL' AND request_id='system-default-global-winrate-50-20261218') AS global_audit_count " +
      "FROM koin_policy_versions p WHERE p.id='global-winrate-default-50-20261218'"
    )[0];
    assert.ok(policy, 'first successful Admin provisioning must create the default Global policy');
    assert.equal(Number(policy.target_winrate_bp), 5000);
    assert.equal(policy.actor_user_id, adminId,
      'the first provisioned Admin must be the immutable policy actor');
    assert.equal(policy.actor_role, 'admin');
    assert.equal(policy.distribution_mode, 'PROBABILITY');
    assert.equal(policy.batch_size, null);
    assert.equal(Number(policy.is_enabled), 1);
    assert.equal(Number(policy.global_policy_count), 1);
    assert.equal(Number(policy.global_audit_count), 1);

    const policyAudit = queryRows(workspace, persistDir,
      "SELECT event_type,actor_user_id,actor_role,version_after,json_extract(after_json,'$.targetWinrate') AS target_winrate " +
      "FROM koin_policy_audit WHERE request_id='system-default-global-winrate-50-20261218'"
    )[0];
    assert.equal(policyAudit.event_type, 'POLICY_ENABLED');
    assert.equal(policyAudit.actor_user_id, adminId);
    assert.equal(policyAudit.actor_role, 'admin');
    assert.equal(Number(policyAudit.version_after), 1);
    assert.equal(Number(policyAudit.target_winrate), 50);

    const duplicate = await api(base, '/api/owner/admins', {
      ...ownerHeaders,
      method: 'POST',
      body: { username: adminUsername, password: adminPassword }
    });
    assert.equal(duplicate.status, 409,
      'replaying the same Admin identity must be rejected without duplicating the Global seed');
    const secondAdminUsername = 'qa-second-admin-' + randomUUID().slice(0, 8);
    const secondAdmin = await api(base, '/api/owner/admins', {
      ...ownerHeaders,
      method: 'POST',
      body: { username: secondAdminUsername, password: adminPassword }
    });
    assert.equal(secondAdmin.status, 201,
      'Owner may provision another Admin after the first Admin and Global policy exist');
    const finalCounts = queryRows(workspace, persistDir,
      "SELECT " +
      "(SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE') AS active_admins," +
      "(SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL) AS global_policies," +
      "(SELECT COUNT(*) FROM koin_policy_audit WHERE scope='GLOBAL' AND request_id='system-default-global-winrate-50-20261218') AS global_audits"
    )[0];
    assert.equal(Number(finalCounts.active_admins), 2);
    assert.equal(Number(finalCounts.global_policies), 1,
      'additional Admin provisioning must not duplicate the Global policy');
    assert.equal(Number(finalCounts.global_audits), 1,
      'additional Admin provisioning must not duplicate the Global policy audit');

  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});

