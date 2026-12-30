import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import net from 'node:net';
import test from 'node:test';

const enabled = process.env.CI === 'true' && process.env.BINER_RESTORED_D1_INTEGRATION === '1';
const root = resolve(new URL('..', import.meta.url).pathname);
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');

function sqlLiteral(value) {
  return "'" + String(value).replaceAll("'", "''") + "'";
}

function runWrangler(args) {
  assert.ok(args.includes('--local'), 'every restored-clone D1/Worker command must explicitly target local runtime');
  assert.ok(!args.includes('--remote'), 'production D1 must never be targeted by this test');
  try {
    return execFileSync(wrangler, args, {
      cwd: root,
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
    const details = [error.stdout?.toString(), error.stderr?.toString(), error.message]
      .filter(Boolean).join('\n');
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

function queryRows(sql) {
  const output = runWrangler([
    'd1', 'execute', 'biner-db', '--local', '--command', sql, '--json'
  ]);
  const parsed = parseWranglerJson(output);
  return (Array.isArray(parsed) ? parsed : [parsed])
    .flatMap(item => item.results || item.result?.results || []);
}

async function executeSqlFile(directory, filename, sql) {
  const file = join(directory, filename);
  await writeFile(file, sql);
  runWrangler([
    'd1', 'execute', 'biner-db', '--local', '--file', file
  ]);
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

async function startWorker() {
  const port = await freePort();
  const base = 'http://127.0.0.1:' + port;
  const child = spawn(wrangler, [
    'dev', '--local', '--ip', '127.0.0.1', '--port', String(port), '--log-level', 'info'
  ], {
    cwd: root,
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

function responseCookieToken(response, name) {
  const raw = response.headers.get('set-cookie') || '';
  const match = raw.match(new RegExp('(?:^|,\\s*)' + name + '=([^;]+)'));
  assert.ok(match, 'Expected ' + name + ' session cookie.');
  return decodeURIComponent(match[1]);
}

async function api(base, path, options = {}) {
  const headers = {
    'CF-Connecting-IP': options.ip || '203.0.113.10',
    'Sec-Fetch-Site': 'same-origin',
    Origin: base
  };
  if (options.cookieName && options.token) {
    headers.Cookie = cookieHeader(options.cookieName, options.token);
  }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;
  return fetch(base + path, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(10000)
  });
}

async function jsonBody(response) {
  const text = await response.text();
  try { return JSON.parse(text); }
  catch { throw new Error('Expected JSON response, received: ' + text.slice(0, 300)); }
}

test('Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone', {
  skip: !enabled,
  timeout: 240000
}, async () => {
  assert.equal(process.env.CI, 'true');
  assert.equal(process.env.BINER_RESTORED_D1_INTEGRATION, '1');
  // Wrangler D1 execute, export and dev share the default local .wrangler/state database.
  // The restore workflow creates it from the read-only production snapshot and deletes it afterward.

  const requiredMigrations = new Set(queryRows(
    "SELECT name FROM d1_migrations WHERE name IN (" +
    "'0031_seed_global_winrate_50.sql'," +
    "'0032_koin_max_stake_50000.sql'," +
    "'0033_retire_batch_policy_writes.sql'," +
    "'0035_auth_session_generation.sql'," +
    "'0039_admin_user_assignments.sql'," +
    "'0040_retire_batch_quota_write_paths.sql') ORDER BY name"
  ).map(row => row.name));
  for (const name of [
    '0031_seed_global_winrate_50.sql',
    '0032_koin_max_stake_50000.sql',
    '0033_retire_batch_policy_writes.sql',
    '0035_auth_session_generation.sql',
    '0039_admin_user_assignments.sql',
    '0040_retire_batch_quota_write_paths.sql'
  ]) {
    assert.ok(requiredMigrations.has(name), 'restored clone must include ' + name);
  }
  const snapshotUserCount = Number(queryRows('SELECT COUNT(*) AS count FROM users')[0]?.count || 0);
  assert.ok(snapshotUserCount > 0, 'test must run against a non-empty restored production snapshot, not a fresh fixture database');

  const memberA = randomUUID();
  const memberB = randomUUID();
  const memberToken = 'qa-restored-member-a-' + randomUUID();
  const memberBToken = 'qa-restored-member-b-' + randomUUID();
  const ownerUsername = 'qa-restored-owner-' + randomUUID().slice(0, 8);
  const ownerPassword = randomUUID() + randomUUID();
  const adminAUsername = 'qa-restored-admin-a-' + randomUUID().slice(0, 8);
  const adminAPassword = randomUUID() + randomUUID();
  const adminBUsername = 'qa-restored-admin-b-' + randomUUID().slice(0, 8);
  const adminBPassword = randomUUID() + randomUUID();
  const tokenHash = token => createHash('sha256').update(token).digest('base64');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const synthetic = [
    [memberA, 'qa-restored-member-a-' + memberA + '@example.test', 'QA Restored Member A', 'user'],
    [memberB, 'qa-restored-member-b-' + memberB + '@example.test', 'QA Restored Member B', 'user']
  ];
  const seedSql = [
    ...synthetic.map(([id, email, name, role]) =>
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
      [id, email, name, 'qa-only-invalid-password-hash', role, 'ACTIVE'].map(sqlLiteral).join(',') + ');'),
    'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) VALUES (' +
      [tokenHash(memberToken), memberA, expiresAt].map(sqlLiteral).join(',') + ',0);',
    'INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch) VALUES (' +
      [tokenHash(memberBToken), memberB, expiresAt].map(sqlLiteral).join(',') + ',0);',
    "UPDATE system_control SET is_paused=0,reason='' WHERE singleton_id=1;",
    "UPDATE koin_policy_control SET is_paused=0,reason='' WHERE singleton_id=1;"
  ].join('\n');

  const tempDir = await mkdtemp(join(tmpdir(), 'biner-admin-assignment-restored-d1-'));
  const varsPath = join(root, '.dev.vars');
  let varsCreated = false;
  let worker;
  try {
    await writeFile(varsPath,
      'OWNER_USERNAME=' + ownerUsername + '\n' +
      'OWNER_PASSWORD=' + ownerPassword + '\n',
      { flag: 'wx', mode: 0o600 }
    );
    varsCreated = true;
    await executeSqlFile(tempDir, 'seed-admin-assignment-qa.sql', seedSql);
    worker = await startWorker();
    const base = worker.base;

    const ownerLoginResponse = await api(base, '/api/owner/login', {
      method: 'POST',
      body: { username: ownerUsername, password: ownerPassword }
    });
    assert.equal(ownerLoginResponse.status, 200, 'Owner must log in with direct configured credentials on the restored production clone.');
    const ownerLogin = await jsonBody(ownerLoginResponse);
    assert.equal(ownerLogin.user?.role, 'owner');
    const ownerId = ownerLogin.user.id;
    const ownerToken = responseCookieToken(ownerLoginResponse, 'biner_owner_session');
    const ownerAuth = { cookieName: 'biner_owner_session', token: ownerToken };

    const ownerGuardRows = queryRows(
      'SELECT guard.owner_user_id,user.role,user.status FROM owner_guard AS guard ' +
      'JOIN users AS user ON user.id=guard.owner_user_id WHERE guard.singleton_id=1'
    );
    assert.equal(ownerGuardRows.length, 1, 'direct Owner login must create exactly one owner_guard row.');
    assert.equal(ownerGuardRows[0]?.owner_user_id, ownerId);
    assert.equal(ownerGuardRows[0]?.role, 'owner');
    assert.equal(ownerGuardRows[0]?.status, 'ACTIVE');

    const adminACreateResponse = await api(base, '/api/owner/admins', {
      ...ownerAuth,
      method: 'POST',
      body: { username: adminAUsername, password: adminAPassword }
    });
    assert.equal(adminACreateResponse.status, 201, 'Owner must create the first managed Admin on the restored production clone.');
    const createdAdminA = await jsonBody(adminACreateResponse);
    assert.equal(createdAdminA.admin?.username, adminAUsername);
    const adminA = createdAdminA.admin.id;

    const adminBCreateResponse = await api(base, '/api/owner/admins', {
      ...ownerAuth,
      method: 'POST',
      body: { username: adminBUsername, password: adminBPassword }
    });
    assert.equal(adminBCreateResponse.status, 201, 'Owner must create a second independent managed Admin.');
    const createdAdminB = await jsonBody(adminBCreateResponse);
    assert.equal(createdAdminB.admin?.username, adminBUsername);
    const adminB = createdAdminB.admin.id;

    const adminALoginResponse = await api(base, '/api/admin/login', {
      method: 'POST',
      body: { username: adminAUsername, password: adminAPassword }
    });
    assert.equal(adminALoginResponse.status, 200, 'Owner-created Admin A must log in with its managed credentials.');
    const adminALogin = await jsonBody(adminALoginResponse);
    assert.equal(adminALogin.user?.role, 'admin');
    assert.equal(adminALogin.user?.id, adminA);
    const adminAuthA = {
      cookieName: 'biner_admin_session',
      token: responseCookieToken(adminALoginResponse, 'biner_admin_session')
    };

    const adminBLoginResponse = await api(base, '/api/admin/login', {
      method: 'POST',
      body: { username: adminBUsername, password: adminBPassword }
    });
    assert.equal(adminBLoginResponse.status, 200, 'Owner-created Admin B must log in with its managed credentials.');
    const adminBLogin = await jsonBody(adminBLoginResponse);
    assert.equal(adminBLogin.user?.role, 'admin');
    assert.equal(adminBLogin.user?.id, adminB);
    const adminAuthB = {
      cookieName: 'biner_admin_session',
      token: responseCookieToken(adminBLoginResponse, 'biner_admin_session')
    };

    const ownerKoinDenied = await api(base, '/api/admin/koin/overview', ownerAuth);
    assert.equal(ownerKoinDenied.status, 403, 'Owner must remain excluded from Admin Koin controls.');
    const adminKoinAllowed = await api(base, '/api/admin/koin/overview', adminAuthA);
    assert.equal(adminKoinAllowed.status, 200, 'Managed Admin must access Admin Koin controls.');
    const adminOwnerDenied = await api(base, '/api/owner/admins', adminAuthA);
    assert.ok([401, 403].includes(adminOwnerDenied.status), 'Admin must remain excluded from Owner account management.');

    const globalPolicies = queryRows(
      "SELECT target_winrate_bp,distribution_mode,actor_user_id,actor_role,is_enabled,request_id " +
      "FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL"
    );
    assert.equal(globalPolicies.length, 1, 'the first Owner-created Admin must seed one Global policy.');
    assert.equal(Number(globalPolicies[0]?.target_winrate_bp), 5000, 'initial Global Winrate must be 50.00%.');
    assert.equal(globalPolicies[0]?.distribution_mode, 'PROBABILITY');
    assert.equal(globalPolicies[0]?.actor_user_id, adminA, 'the initial Global policy actor must be Admin A, never Owner.');
    assert.equal(globalPolicies[0]?.actor_role, 'admin');
    assert.equal(Number(globalPolicies[0]?.is_enabled), 1);
    assert.equal(globalPolicies[0]?.request_id, 'system-default-global-winrate-50-20261218');

    const globalPolicyAudits = queryRows(
      "SELECT event_type,actor_user_id,actor_role,request_id FROM koin_policy_audit " +
      "WHERE scope='GLOBAL' AND target_user_id IS NULL"
    );
    assert.equal(globalPolicyAudits.length, 1, 'initial Global policy must have one audit event.');
    assert.equal(globalPolicyAudits[0]?.event_type, 'POLICY_ENABLED');
    assert.equal(globalPolicyAudits[0]?.actor_user_id, adminA);
    assert.equal(globalPolicyAudits[0]?.actor_role, 'admin');
    assert.equal(globalPolicyAudits[0]?.request_id, 'system-default-global-winrate-50-20261218');

    const anonymousList = await api(base, '/api/admin/users');
    assert.equal(anonymousList.status, 401, 'Admin list must require an authenticated Admin session');

    const memberPortal = await api(base, '/api/admin/users', {
      cookieName: 'biner_session',
      token: memberToken
    });
    assert.equal(memberPortal.status, 401, 'Member cookie must not authenticate to the Admin session namespace');

    const initialAResponse = await api(base, '/api/admin/users', adminAuthA);
    assert.equal(initialAResponse.status, 200);
    const initialA = await jsonBody(initialAResponse);
    assert.deepEqual(Object.keys(initialA).sort(), ['ok', 'unassigned', 'users']);
    assert.equal(initialA.ok, true);
    assert.ok(initialA.unassigned.some(row => row.id === memberA));
    assert.ok(initialA.unassigned.some(row => row.id === memberB));
    assert.deepEqual(initialA.users.filter(row => row.id === memberA || row.id === memberB), []);

    const claimAResponse = await api(base, '/api/admin/users/' + memberA + '/claim', {
      ...adminAuthA,
      method: 'POST',
      body: { user_id: memberB }
    });
    assert.equal(claimAResponse.status, 201);
    const claimA = await jsonBody(claimAResponse);
    assert.deepEqual(Object.keys(claimA).sort(), ['assignment', 'claimed', 'ok']);
    assert.equal(claimA.ok, true);
    assert.equal(claimA.claimed, true);
    assert.deepEqual(Object.keys(claimA.assignment).sort(), [
      'adminId', 'assignedAt', 'id', 'status', 'userId'
    ]);
    assert.equal(claimA.assignment.userId, memberA);
    assert.equal(claimA.assignment.adminId, adminA);
    assert.equal(claimA.assignment.status, 'ACTIVE');

    const repeatClaim = await api(base, '/api/admin/users/' + memberA + '/claim', {
      ...adminAuthA,
      method: 'POST',
      body: {}
    });
    assert.equal(repeatClaim.status, 200, 'same Admin claim must be idempotent');
    const repeatPayload = await jsonBody(repeatClaim);
    assert.equal(repeatPayload.claimed, false);
    assert.equal(repeatPayload.assignment.id, claimA.assignment.id);

    const crossClaim = await api(base, '/api/admin/users/' + memberA + '/claim', {
      ...adminAuthB,
      method: 'POST',
      body: {}
    });
    assert.equal(crossClaim.status, 404);
    assert.equal((await jsonBody(crossClaim)).error.code, 'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');

    const claimBResponse = await api(base, '/api/admin/users/' + memberB + '/claim', {
      ...adminAuthB,
      method: 'POST',
      body: {}
    });
    assert.equal(claimBResponse.status, 201);
    const claimB = await jsonBody(claimBResponse);
    assert.equal(claimB.assignment.userId, memberB);
    assert.equal(claimB.assignment.adminId, adminB);

    const assignedListAResponse = await api(base, '/api/admin/users?user_id=' + memberB, adminAuthA);
    assert.equal(assignedListAResponse.status, 200);
    const assignedListA = await jsonBody(assignedListAResponse);
    assert.deepEqual(assignedListA.users.map(row => row.id), [memberA],
      'Admin A list must be derived from the session and ignore a foreign user_id query');
    assert.ok(!assignedListA.unassigned.some(row => row.id === memberB), 'a Member assigned to Admin B must not remain globally unassigned');
    assert.ok(!assignedListA.unassigned.some(row => row.id === memberA));

    const assignedListBResponse = await api(base, '/api/admin/users', adminAuthB);
    assert.equal(assignedListBResponse.status, 200);
    const assignedListB = await jsonBody(assignedListBResponse);
    assert.deepEqual(assignedListB.users.map(row => row.id), [memberB],
      'Admin B must see only the Member assigned to its own session.');
    assert.ok(!assignedListB.unassigned.some(row => row.id === memberB));
    assert.ok(!assignedListB.users.some(row => row.id === memberA));

    const adminAStateBeforeProvision = queryRows(
      'SELECT u.status,u.auth_epoch,s.auth_epoch AS session_auth_epoch FROM users u ' +
      'JOIN sessions s ON s.user_id=u.id WHERE u.id=' + sqlLiteral(adminA) +
      ' AND s.token_hash=' + sqlLiteral(tokenHash(adminAuthA.token)) + ' LIMIT 1'
    );
    const actorPredicateProbe = queryRows(
      'SELECT COUNT(*) AS match_count FROM users actor WHERE actor.id=' + sqlLiteral(adminA) +
      " AND actor.role='admin' AND actor.status='ACTIVE' AND actor.auth_epoch=0" +
      " AND (actor.role<>'owner' OR (EXISTS(SELECT 1 FROM owner_guard g WHERE g.singleton_id=1 AND g.owner_user_id=actor.id)" +
      " AND (SELECT COUNT(*) FROM users owner_identity WHERE owner_identity.role='owner')=1))"
    );
    const assignedMemberProbe = queryRows(
      "SELECT COUNT(*) AS match_count FROM admin_user_assignments WHERE admin_id=" + sqlLiteral(adminA) +
      " AND user_id=" + sqlLiteral(memberA) + " AND status='ACTIVE'"
    );
    console.log('[G0-640] ACTOR_PREDICATE_PROBE', JSON.stringify({
      actorMatchCount: Number(actorPredicateProbe[0]?.match_count || 0),
      assignedMemberMatchCount: Number(assignedMemberProbe[0]?.match_count || 0),
      actorStatusActive: adminAStateBeforeProvision[0]?.status === 'ACTIVE',
      sessionEpochMatches: Number(adminAStateBeforeProvision[0]?.auth_epoch) === Number(adminAStateBeforeProvision[0]?.session_auth_epoch)
    }));
    const provisionAResponse = await api(base, '/api/admin/koin/accounts/' + memberA + '/provision', {
      ...adminAuthA,
      method: 'POST',
      idempotencyKey: 'g0-635-provision-member-a-0001',
      body: { amountKoin: '1000.00', reason: 'Gate 0 synthetic Member A provisioning' }
    });
    const operationAfterProvision = queryRows(
      "SELECT COUNT(*) AS count FROM koin_admin_operations WHERE actor_user_id=" + sqlLiteral(adminA) +
      " AND idempotency_key='g0-635-provision-member-a-0001'"
    );
    console.log('[G0-641] PROVISION_RESULT_PROBE', JSON.stringify({
      httpStatus: provisionAResponse.status,
      operationRows: Number(operationAfterProvision[0]?.count || 0),
      actorPredicateMatchCount: Number(actorPredicateProbe[0]?.match_count || 0)
    }));
    assert.equal(provisionAResponse.status, 201, 'Admin A Koin provisioning response: ' + JSON.stringify(await jsonBody(provisionAResponse.clone())) +
      '; actorPredicateMatchCount=' + Number(actorPredicateProbe[0]?.match_count || 0) +
      '; assignedMemberMatchCount=' + Number(assignedMemberProbe[0]?.match_count || 0) +
      '; operationRows=' + Number(operationAfterProvision[0]?.count || 0));
    const provisionA = await jsonBody(provisionAResponse);
    assert.equal(provisionA.account.available, '1000.00');

    const provisionBResponse = await api(base, '/api/admin/koin/accounts/' + memberB + '/provision', {
      ...adminAuthB,
      method: 'POST',
      idempotencyKey: 'g0-635-provision-member-b-0001',
      body: { amountKoin: '1000.00', reason: 'Gate 0 synthetic Member B provisioning' }
    });
    assert.equal(provisionBResponse.status, 201);
    const provisionB = await jsonBody(provisionBResponse);
    assert.equal(provisionB.account.available, '1000.00');

    const crossAdminDetail = await api(base, '/api/admin/koin/accounts/' + memberB, adminAuthA);
    assert.equal(crossAdminDetail.status, 404);
    assert.equal((await jsonBody(crossAdminDetail)).error.code, 'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');

    const memberAuthA = { cookieName: 'biner_session', token: memberToken };
    const memberAuthB = { cookieName: 'biner_session', token: memberBToken };
    const roundAResponse = await api(base, '/api/koin/rounds', {
      ...memberAuthA,
      method: 'POST',
      idempotencyKey: 'g0-635-round-member-a-0001',
      body: { symbol: 'BTC/USDT', direction: 'NAIK', stake: '100.00', durationSeconds: 300 }
    });
    assert.equal(roundAResponse.status, 201);
    const roundA = await jsonBody(roundAResponse);
    assert.equal(roundA.round.status, 'RUNNING');
    assert.equal(roundA.account.available, '900.00');
    assert.equal(roundA.account.inUse, '100.00');

    const roundBResponse = await api(base, '/api/koin/rounds', {
      ...memberAuthB,
      method: 'POST',
      idempotencyKey: 'g0-635-round-member-b-0001',
      body: { symbol: 'ETH/USDT', direction: 'TURUN', stake: '100.00', durationSeconds: 300 }
    });
    assert.equal(roundBResponse.status, 201);
    const roundB = await jsonBody(roundBResponse);
    assert.equal(roundB.round.status, 'RUNNING');
    assert.equal(roundB.account.available, '900.00');
    assert.equal(roundB.account.inUse, '100.00');

    const accountAResponse = await api(base, '/api/koin/account?user_id=' + memberB, memberAuthA);
    assert.equal(accountAResponse.status, 200);
    const accountA = await jsonBody(accountAResponse);
    assert.equal(accountA.account.available, '900.00');
    assert.equal(accountA.rounds.total, 1);
    assert.equal(accountA.rounds.active, 1);

    const accountBResponse = await api(base, '/api/koin/account?user_id=' + memberA, memberAuthB);
    assert.equal(accountBResponse.status, 200);
    const accountB = await jsonBody(accountBResponse);
    assert.equal(accountB.account.available, '900.00');
    assert.equal(accountB.rounds.total, 1);
    assert.equal(accountB.rounds.active, 1);

    const roundsAResponse = await api(base, '/api/koin/rounds?user_id=' + memberB, memberAuthA);
    assert.equal(roundsAResponse.status, 200);
    assert.deepEqual((await jsonBody(roundsAResponse)).rounds.map(row => row.id), [roundA.round.id]);

    const roundsBResponse = await api(base, '/api/koin/rounds?user_id=' + memberA, memberAuthB);
    assert.equal(roundsBResponse.status, 200);
    assert.deepEqual((await jsonBody(roundsBResponse)).rounds.map(row => row.id), [roundB.round.id]);

    const ledgerAResponse = await api(base, '/api/koin/ledger?user_id=' + memberB, memberAuthA);
    assert.equal(ledgerAResponse.status, 200);
    const ledgerA = await jsonBody(ledgerAResponse);
    assert.ok(ledgerA.ledger.some(row => row.reference_id === roundA.round.id));
    assert.ok(!ledgerA.ledger.some(row => row.reference_id === roundB.round.id));

    const ledgerBResponse = await api(base, '/api/koin/ledger?user_id=' + memberA, memberAuthB);
    assert.equal(ledgerBResponse.status, 200);
    const ledgerB = await jsonBody(ledgerBResponse);
    assert.ok(ledgerB.ledger.some(row => row.reference_id === roundB.round.id));
    assert.ok(!ledgerB.ledger.some(row => row.reference_id === roundA.round.id));

    const foreignRoundA = await api(base, '/api/koin/rounds/' + roundB.round.id, memberAuthA);
    assert.equal(foreignRoundA.status, 404);
    assert.equal((await jsonBody(foreignRoundA)).error.code, 'ROUND_NOT_FOUND');
    const foreignRoundB = await api(base, '/api/koin/rounds/' + roundA.round.id, memberAuthB);
    assert.equal(foreignRoundB.status, 404);
    assert.equal((await jsonBody(foreignRoundB)).error.code, 'ROUND_NOT_FOUND');

    const invalidFilter = await api(base, '/api/koin/rounds?status=invalid', memberAuthA);
    assert.equal(invalidFilter.status, 400);
    assert.equal((await jsonBody(invalidFilter)).error.code, 'INVALID_ROUND_FILTER');
    const invalidLimit = await api(base, '/api/koin/ledger?limit=101', memberAuthB);
    assert.equal(invalidLimit.status, 400);
    assert.equal((await jsonBody(invalidLimit)).error.code, 'INVALID_LIMIT');
    const missingIdempotency = await api(base, '/api/koin/rounds', {
      ...memberAuthA,
      method: 'POST',
      body: { symbol: 'BTC/USDT', direction: 'NAIK', stake: '100.00', durationSeconds: 300 }
    });
    assert.equal(missingIdempotency.status, 400);
    assert.equal((await jsonBody(missingIdempotency)).error.code, 'INVALID_IDEMPOTENCY_KEY');

    const crossStatus = await api(base, '/api/admin/users/' + memberA + '/status', {
      ...adminAuthB,
      method: 'POST',
      body: { status: 'FROZEN', user_id: memberB }
    });
    assert.equal(crossStatus.status, 404);
    assert.equal((await jsonBody(crossStatus)).error.code, 'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');

    const invalidStatus = await api(base, '/api/admin/users/' + memberB + '/status', {
      ...adminAuthA,
      method: 'POST',
      body: { status: 'DISABLED' }
    });
    assert.equal(invalidStatus.status, 400);
    assert.equal((await jsonBody(invalidStatus)).error.code, 'INVALID_USER_STATUS');

    const unassignedStatus = await api(base, '/api/admin/users/' + memberB + '/status', {
      ...adminAuthA,
      method: 'POST',
      body: { status: 'FROZEN' }
    });
    assert.equal(unassignedStatus.status, 404);
    assert.equal((await jsonBody(unassignedStatus)).error.code, 'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');

    const freezeResponse = await api(base, '/api/admin/users/' + memberA + '/status', {
      ...adminAuthA,
      method: 'POST',
      body: { status: 'FROZEN', user_id: memberB }
    });
    assert.equal(freezeResponse.status, 200);
    assert.deepEqual(await jsonBody(freezeResponse), { ok: true, status: 'FROZEN', changed: true });

    const unfreezeResponse = await api(base, '/api/admin/users/' + memberA + '/status', {
      ...adminAuthA,
      method: 'POST',
      body: { status: 'ACTIVE' }
    });
    assert.equal(unfreezeResponse.status, 200);
    assert.deepEqual(await jsonBody(unfreezeResponse), { ok: true, status: 'ACTIVE', changed: true });
    await stopWorker(worker.child);
    worker = null;

    let state = queryRows(
      'SELECT status,auth_epoch FROM users WHERE id=' + sqlLiteral(memberA)
    )[0];
    assert.equal(state.status, 'ACTIVE');
    assert.equal(Number(state.auth_epoch), 2);
    assert.equal(Number(queryRows(
      'SELECT COUNT(*) AS count FROM sessions WHERE user_id=' + sqlLiteral(memberA)
    )[0].count), 0, 'reactivation must not revive old Member sessions');

    const assignmentRows = queryRows(
      'SELECT admin_id,status,COUNT(*) AS count FROM admin_user_assignments WHERE user_id=' +
      sqlLiteral(memberA) + ' GROUP BY admin_id,status'
    );
    assert.deepEqual(assignmentRows, [{ admin_id: adminA, status: 'ACTIVE', count: 1 }]);
    const auditCount = Number(queryRows(
      "SELECT COUNT(*) AS count FROM audit_logs WHERE actor_user_id=" + sqlLiteral(adminA) +
      " AND action='ADMIN_MEMBER_ASSIGNED' AND entity_id=" + sqlLiteral(memberA)
    )[0].count);
    assert.equal(auditCount, 1, 'successful claim must emit exactly one assignment audit record');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
    if (varsCreated) await rm(varsPath, { force: true });
  }
});
