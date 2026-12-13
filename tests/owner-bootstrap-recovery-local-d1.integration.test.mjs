import assert from 'node:assert/strict';
import { createHash, pbkdf2Sync, randomBytes, randomUUID } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const enabled = process.env.CI === 'true' || process.env.BINER_D1_INTEGRATION === '1';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');
const BOOTSTRAP_KEY = randomBytes(32).toString('hex');
const hash = (value) => createHash('sha256').update(value).digest('base64');

function sqlLiteral(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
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

function runSql(sql, tempDir, persistTo = null) {
  const file = join(tempDir, `owner-bootstrap-${randomUUID()}.sql`);
  writeFileSync(file, sql);
  try {
    const args = ['d1', 'execute', 'biner-db', '--local'];
    if (persistTo) args.push('--persist-to', persistTo);
    args.push('--file', file, '--json');
    return execFileSync(wrangler, args, {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } finally { try { unlinkSync(file); } catch {} }
}

function queryRows(sql, persistTo = null) {
  const args = ['d1', 'execute', 'biner-db', '--local'];
  if (persistTo) args.push('--persist-to', persistTo);
  args.push('--command', sql, '--json');
  const output = execFileSync(wrangler, args, {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const parsed = parseWranglerJson(output);
  return (Array.isArray(parsed) ? parsed : [parsed]).flatMap(item => item.results || item.result?.results || []);
}

async function availablePort() {
  const server = createServer();
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function waitForWorker(baseUrl, worker, getOutput) {
  const deadline = Date.now() + 45000;
  let lastError = 'not ready';
  while (Date.now() < deadline) {
    if (worker.exitCode !== null) throw new Error(`wrangler dev exited (${worker.exitCode}): ${getOutput().slice(-1800)}`);
    try {
      const response = await fetch(`${baseUrl}/`, { redirect: 'manual' });
      if (response.status < 500) return;
      lastError = `HTTP ${response.status}`;
    } catch (error) { lastError = String(error); }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error(`wrangler dev did not become ready (${lastError}): ${getOutput().slice(-1800)}`);
}

async function stopWorker(worker) {
  if (!worker || worker.exitCode !== null) return;
  worker.kill('SIGTERM');
  await Promise.race([
    new Promise(resolve => worker.once('exit', resolve)),
    new Promise(resolve => setTimeout(resolve, 5000))
  ]);
  if (worker.exitCode === null) worker.kill('SIGKILL');
}

function ownerCookie(response) {
  const setCookie = response.headers.get('set-cookie') || '';
  const match = setCookie.match(/biner_owner_session=([^;]+)/);
  assert.ok(match, 'response must issue a separate biner_owner_session cookie');
  return { cookie: `biner_owner_session=${match[1]}`, token: match[1] };
}

test('Owner bootstrap recovers a lost Set-Cookie response on local D1 without changing guard ownership', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-bootstrap-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const runIsolatedSql = sql => runSql(sql, tempDir, persistTo);
  const queryIsolatedRows = sql => queryRows(sql, persistTo);
  const memberId = randomUUID();
  const secondMemberId = randomUUID();
  const legacyOwnerId = randomUUID();
  const memberEmail = `qa-owner-bootstrap-${memberId}@example.test`;
  const secondEmail = `qa-owner-bootstrap-${secondMemberId}@example.test`;
  const legacyOwnerEmail = `qa-legacy-owner-${legacyOwnerId}@example.test`;
  const memberToken = randomBytes(32).toString('hex');
  const secondToken = randomBytes(32).toString('hex');
  const memberLoginPassword = 'LocalD1-Recovery!2026';
  const memberSalt = randomBytes(16);
  const memberPasswordHash = ['pbkdf2', '100000', memberSalt.toString('base64'), pbkdf2Sync(memberLoginPassword, memberSalt, 100000, 32, 'sha256').toString('base64')].join(String.fromCharCode(36));
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let originalPaused = 0;
  const bootstrapIp = '203.0.113.77';
  const secondMemberIp = '203.0.113.88';

  try {
    await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES
        (${sqlLiteral(memberId)},${sqlLiteral(memberEmail)},'QA Owner Bootstrap A',${sqlLiteral(memberPasswordHash)},'user','ACTIVE'),
        (${sqlLiteral(secondMemberId)},${sqlLiteral(secondEmail)},'QA Owner Bootstrap B','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(legacyOwnerId)},${sqlLiteral(legacyOwnerEmail)},'QA Legacy Owner','local-integration-only','owner','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES
        (${sqlLiteral(hash(memberToken))},${sqlLiteral(memberId)},${sqlLiteral(expiresAt)}),
        (${sqlLiteral(hash(secondToken))},${sqlLiteral(secondMemberId)},${sqlLiteral(expiresAt)});
    `);

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`BINER_BOOTSTRAP_KEY:${BOOTSTRAP_KEY}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const memberCookie = `biner_session=${memberToken}`;
    const secondMemberCookie = `biner_session=${secondToken}`;
    originalPaused = Number(queryIsolatedRows('SELECT is_paused FROM system_control WHERE singleton_id=1')[0]?.is_paused || 0);
    // A blocked account key must gate PBKDF2 even when a new source IP is used.
    const memberAccountKey = 'login:account:' + memberId;
    runIsolatedSql("INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until) VALUES('" + memberAccountKey + "',6,unixepoch()-5,unixepoch()+60)");
    const blockedMemberLogin = await fetch(baseUrl + '/api/auth/login', { method:'POST', headers:{'content-type':'application/json','cf-connecting-ip':'203.0.113.111'}, body:JSON.stringify({identifier:memberEmail,password:memberLoginPassword}) });
    assert.equal(blockedMemberLogin.status,429);
    assert.equal((await blockedMemberLogin.json()).error.code,'RATE_LIMITED');
    runIsolatedSql("UPDATE auth_attempts SET blocked_until=unixepoch()-1 WHERE key='" + memberAccountKey + "'");
    const recoveredMemberLogin = await fetch(baseUrl + '/api/auth/login', { method:'POST', headers:{'content-type':'application/json','cf-connecting-ip':'203.0.113.112'}, body:JSON.stringify({identifier:memberEmail,password:memberLoginPassword}) });
    assert.equal(recoveredMemberLogin.status,200,await recoveredMemberLogin.clone().text());
    const remainingAccountAttempts = queryIsolatedRows("SELECT COUNT(*) AS n FROM auth_attempts WHERE key='" + memberAccountKey + "'");
    assert.equal(Number(remainingAccountAttempts[0]?.n || 0),0);

    const bootstrap = (cookie, key = BOOTSTRAP_KEY, ip = bootstrapIp) => fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, 'cf-connecting-ip': ip },
      body: JSON.stringify({ bootstrapKey: key })
    });

    // Pause must block first-time promotion.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedInitial = await bootstrap(memberCookie);
    assert.equal(pausedInitial.status, 503);
    assert.equal((await pausedInitial.json()).error.code, 'SYSTEM_PAUSED');
    const beforePromotion = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count
    `)[0];
    assert.equal(beforePromotion.role, 'user');
    assert.equal(Number(beforePromotion.guard_count), 0);
    assert.equal(Number(beforePromotion.session_count), 1);
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // A legacy Owner created through controlLogin may exist without owner_guard.
    // A Member with the bootstrap key must not create a second Owner in that state.
    const legacyOwnerAttempt = await bootstrap(memberCookie);
    assert.equal(legacyOwnerAttempt.status, 409);
    assert.equal((await legacyOwnerAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const legacyOwnerState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS member_role,
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS member_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)}) AS member_audits
    `)[0];
    assert.equal(legacyOwnerState.member_role, 'user');
    assert.equal(Number(legacyOwnerState.owner_count), 1);
    assert.equal(Number(legacyOwnerState.guard_count), 0);
    assert.equal(Number(legacyOwnerState.member_sessions), 1);
    assert.equal(Number(legacyOwnerState.member_audits), 0);
    runIsolatedSql(`DELETE FROM users WHERE id=${sqlLiteral(legacyOwnerId)};`);

    // First request promotes the Member. Intentionally discard its Owner cookie,
    // simulating a committed batch with a lost HTTP response.
    const first = await bootstrap(memberCookie);
    assert.equal(first.status, 200, await first.text());
    const firstOwner = ownerCookie(first);

    const firstState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits
    `)[0];
    assert.equal(firstState.role, 'owner');
    assert.equal(firstState.owner_id, memberId);
    assert.equal(Number(firstState.session_count), 2);
    assert.equal(Number(firstState.bootstrap_audits), 1);

    // The retained Member session is reserved for Owner recovery, not Member APIs.
    const memberApiDenied = await fetch(`${baseUrl}/api/notifications`, { headers: { cookie: memberCookie } });
    assert.equal(memberApiDenied.status, 403);
    assert.equal((await memberApiDenied.json()).error.code, 'FORBIDDEN');

    // Retry with the original Member cookie, not the discarded first Owner cookie.
    const recovered = await bootstrap(memberCookie);
    assert.equal(recovered.status, 200, await recovered.text());
    const secondOwner = ownerCookie(recovered);
    assert.notEqual(secondOwner.token, firstOwner.token);

    const ownerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: secondOwner.cookie } });
    assert.equal(ownerLogin.status, 200);
    assert.equal((await ownerLogin.json()).authenticated, true);

    const recoveredState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAP_SESSION_RECOVERED') AS recovery_audits
    `)[0];
    assert.equal(recoveredState.role, 'owner');
    assert.equal(recoveredState.owner_id, memberId);
    assert.equal(Number(recoveredState.guard_count), 1);
    assert.equal(Number(recoveredState.session_count), 3);
    assert.equal(Number(recoveredState.bootstrap_audits), 1);
    assert.equal(Number(recoveredState.recovery_audits), 1);

    // Same-Owner recovery remains available while the system is paused.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedRecovery = await bootstrap(memberCookie);
    assert.equal(pausedRecovery.status, 200, await pausedRecovery.text());
    const pausedOwner = ownerCookie(pausedRecovery);
    const pausedOwnerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: pausedOwner.cookie } });
    assert.equal(pausedOwnerLogin.status, 200);
    assert.equal((await pausedOwnerLogin.json()).authenticated, true);

    // The same pause must still block a different Member from first-time promotion.
    const pausedNewMember = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(pausedNewMember.status, 503);
    assert.equal((await pausedNewMember.json()).error.code, 'SYSTEM_PAUSED');
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // The deployment-wide shared-key budget must survive fresh accounts and IPs.
    const distributedMembers = Array.from({ length: 9 }, () => ({
      id: randomUUID(),
      email: `qa-owner-distributed-${randomUUID()}@example.test`,
      token: randomBytes(32).toString('hex')
    }));
    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES
      ${distributedMembers.map((member,index) =>
        `(${sqlLiteral(member.id)},${sqlLiteral(member.email)},'QA Distributed Member ${index}','local-integration-only','user','ACTIVE')`
      ).join(',')};
      INSERT INTO sessions (token_hash,user_id,expires_at) VALUES
      ${distributedMembers.map(member =>
        `(${sqlLiteral(hash(member.token))},${sqlLiteral(member.id)},${sqlLiteral(expiresAt)})`
      ).join(',')};
    `);
    const distributedAttempts = await Promise.all(distributedMembers.map(async (member,index) => ({
      member,
      index,
      response: await bootstrap(`biner_session=${member.token}`,
        'incorrect-bootstrap-key-that-is-long-enough', `203.0.113.${120 + index}`)
    })));
    assert.equal(distributedAttempts.filter(item => item.response.status === 403).length, 9);
    assert.equal(distributedAttempts.filter(item => item.response.status === 429).length, 0);
    const sharedAttemptCount = queryIsolatedRows(
      "SELECT COUNT(*) AS count FROM auth_attempts WHERE key='owner-bootstrap:shared:v1'"
    )[0];
    assert.equal(Number(sharedAttemptCount.count), 0);
    const distributedCorrectKey = await bootstrap(
      `biner_session=${distributedMembers[8].token}`,
      BOOTSTRAP_KEY,
      '203.0.113.128'
    );
    assert.equal(distributedCorrectKey.status, 409, await distributedCorrectKey.clone().text());
    assert.equal((await distributedCorrectKey.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    runIsolatedSql("DELETE FROM auth_attempts WHERE key LIKE 'owner-bootstrap:%';");

    // A concurrent burst must admit exactly eight guesses and reject the rest atomically.
    const burst = await Promise.all(Array.from({ length: 24 }, () =>
      bootstrap(memberCookie, 'incorrect-bootstrap-key-that-is-long-enough')
    ));
    const burstStatuses = burst.map(response => response.status);
    assert.equal(burstStatuses.filter(status => status === 403).length, 8);
    assert.equal(burstStatuses.filter(status => status === 429).length, 16);
    const burstBodies = await Promise.all(burst.map(response => response.json()));
    assert.equal(burstBodies.filter(body => body.error?.code === 'INVALID_BOOTSTRAP_KEY').length, 8);
    assert.equal(burstBodies.filter(body => body.error?.code === 'RATE_LIMITED').length, 16);
    const attemptRows = queryIsolatedRows(`
      SELECT key,attempts,blocked_until FROM auth_attempts
      WHERE key IN (
        ${sqlLiteral('owner-bootstrap:ip:' + bootstrapIp)},
        ${sqlLiteral('owner-bootstrap:user:' + memberId)}
      )
      ORDER BY key
    `);
    assert.equal(attemptRows.length, 2);
    assert.ok(attemptRows.every(row => Number(row.attempts) === 8));
    assert.ok(attemptRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const throttled = await bootstrap(memberCookie, BOOTSTRAP_KEY);
    assert.equal(throttled.status, 429);
    assert.equal((await throttled.json()).error.code, 'RATE_LIMITED');

    // A different Member cannot take over the singleton guard, even from another IP.
    const mismatched = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(mismatched.status, 409);
    assert.equal((await mismatched.json()).error.code, 'OWNER_ALREADY_INITIALIZED');

    const finalState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(secondMemberId)}) AS second_role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS owner_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action IN ('OWNER_BOOTSTRAPPED','OWNER_BOOTSTRAP_SESSION_RECOVERED')) AS owner_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(secondMemberId)}) AS second_audits
    `)[0];
    assert.equal(finalState.second_role, 'user');
    assert.equal(Number(finalState.guard_count), 1);
    assert.equal(Number(finalState.owner_sessions), 4);
    assert.equal(Number(finalState.owner_audits), 3);
    assert.equal(Number(finalState.second_audits), 0);
  } finally {
    await stopWorker(worker);
    // Discard the disposable D1 state as a unit. Immutable audit/ledger rows
    // are preserved; cleanup DML is intentionally unnecessary.
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('dedicated Owner login creates and reuses one guarded account on isolated local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const queryLocalRows = sql => queryRows(sql, persistTo);
  const runLocalSql = sql => runSql(sql, tempDir, persistTo);
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const ownerUsername = 'qa-dedicated-owner';
  const ownerPassword = 'local-only-dedicated-owner-password';
  let worker;
  let workerOutput = '';

  const login = async () => fetch(`${baseUrl}/api/owner/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
    body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
  });

  try {
    const initial = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count")[0];
    assert.equal(Number(initial.owner_count), 0, 'isolated local D1 starts without an Owner');
    assert.equal(Number(initial.guard_count), 0, 'isolated local D1 starts without owner_guard');

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`OWNER_USERNAME:${ownerUsername}`,
      '--var',`OWNER_PASSWORD:${ownerPassword}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const first = await login();
    assert.equal(first.status, 200, await first.clone().text());
    const firstBody = await first.json();
    assert.equal(firstBody.user.role, 'owner');
    const ownerId = firstBody.user.id;
    let state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 1);
    assert.equal(Number(state.login_audits), 1);

    const second = await login();
    assert.equal(second.status, 200, await second.clone().text());
    assert.equal((await second.json()).user.id, ownerId);
    state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 2);
    assert.equal(Number(state.login_audits), 2);

    // Atomic admission must cap a concurrent control-login burst at eight guesses.
    const failedLogins = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
      body: JSON.stringify({ username: ownerUsername, password: 'incorrect-local-owner-password' })
    })));
    const failedStatuses = failedLogins.map(response => response.status);
    assert.equal(failedStatuses.filter(status => status === 401).length, 8);
    assert.equal(failedStatuses.filter(status => status === 429).length, 16);
    const limiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('control-login:ip:owner:203.0.113.199') + ',' +
      sqlLiteral('control-login:user:owner:' + ownerUsername.toLowerCase()) + ') ORDER BY key'
    );
    assert.equal(limiterRows.length, 2);
    assert.ok(limiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(limiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateIpAttempt = await fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
      body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
    });
    assert.equal(alternateIpAttempt.status, 200, await alternateIpAttempt.clone().text());
    assert.equal((await alternateIpAttempt.json()).user.id, ownerId);
    const alternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('control-login:ip:owner:203.0.113.200')
    )[0];
    assert.equal(Number(alternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const afterFailedBurst = queryLocalRows(
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, " +
      "(SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner, " +
      "(SELECT COUNT(*) FROM sessions WHERE user_id=" + sqlLiteral(ownerId) + ") AS session_count, " +
      "(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(ownerId) + " AND action='OWNER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(afterFailedBurst.owner_count), 1);
    assert.equal(afterFailedBurst.guard_owner, ownerId);
    assert.equal(Number(afterFailedBurst.session_count), 3);
    assert.equal(Number(afterFailedBurst.login_audits), 3);

    // Register one synthetic Member in local D1, then verify duplicate registration throttling.
    const memberPhone = '081234567890';
    const memberEmail = 'gate0-qa-member@biner.invalid';
    const memberPassword = 'local-only-member-password';
    const memberRegistration = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.210' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(memberRegistration.status, 201, await memberRegistration.clone().text());
    const memberBody = await memberRegistration.json();
    const memberId = memberBody.user.id;

    // Reusing one registered email with fresh phone numbers and IPs must still
    // consume the same email-specific registration budget.
    const emailAliasAttempts = await Promise.all(Array.from({ length: 9 }, (_,index) => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.' + (220 + index) },
      body: JSON.stringify({
        phone: '08123456789' + (index + 1),
        email: memberEmail,
        password: memberPassword,
        displayName: 'QA Email Alias Attempt'
      })
    })));
    assert.equal(emailAliasAttempts.filter(response => response.status === 409).length, 8);
    assert.equal(emailAliasAttempts.filter(response => response.status === 429).length, 1);
    const emailBudget = queryLocalRows(
      'SELECT attempts,blocked_until FROM auth_attempts WHERE key=' + sqlLiteral('register:email:' + memberEmail)
    )[0];
    assert.equal(Number(emailBudget.attempts), 8);
    assert.ok(Number(emailBudget.blocked_until) > Math.floor(Date.now() / 1000));
    const rejectedEmailAlias = emailAliasAttempts.find(response => response.status === 429);
    const rejectedAliasIndex = emailAliasAttempts.indexOf(rejectedEmailAlias);
    const rejectedAliasCounters = queryLocalRows(
      'SELECT key FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.' + (220 + rejectedAliasIndex)) + ',' +
      sqlLiteral('register:account:08123456789' + (rejectedAliasIndex + 1)) + ')'
    );
    assert.equal(rejectedAliasCounters.length, 0, 'blocked email budget rejects without incrementing the new IP/phone keys');
    runLocalSql("DELETE FROM auth_attempts WHERE key LIKE 'register:%';");

    const duplicateRegistrations = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.211' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    })));
    const duplicateStatuses = duplicateRegistrations.map(response => response.status);
    assert.equal(duplicateStatuses.filter(status => status === 409).length, 8);
    assert.equal(duplicateStatuses.filter(status => status === 429).length, 16);
    const registrationLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.211') + ',' +
      sqlLiteral('register:account:' + memberPhone) + ',' +
      sqlLiteral('register:email:' + memberEmail) + ') ORDER BY key'
    );
    assert.equal(registrationLimiterRows.length, 3);
    assert.ok(registrationLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(registrationLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateRegistrationIp = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.212' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(alternateRegistrationIp.status, 429);
    const registrationAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('register:ip:203.0.113.212')
    )[0];
    assert.equal(Number(registrationAlternateIpCounter.count), 0);
    const memberLoginAttempts = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.213' },
      body: JSON.stringify({ identifier: memberPhone, password: 'incorrect-local-member-password' })
    })));
    const memberLoginStatuses = memberLoginAttempts.map(response => response.status);
    assert.equal(memberLoginStatuses.filter(status => status === 401).length, 8);
    assert.equal(memberLoginStatuses.filter(status => status === 429).length, 16);
    const memberLoginLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('login:ip:203.0.113.213') + ',' +
      sqlLiteral('login:account:' + memberId) + ') ORDER BY key'
    );
    assert.equal(memberLoginLimiterRows.length, 2);
    assert.ok(memberLoginLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(memberLoginLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateMemberLoginIp = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.214' },
      body: JSON.stringify({ identifier: memberEmail, password: memberPassword })
    });
    assert.equal(alternateMemberLoginIp.status, 200, await alternateMemberLoginIp.clone().text());
    assert.equal((await alternateMemberLoginIp.json()).user.id, memberId);
    const memberLoginAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('login:ip:203.0.113.214')
    )[0];
    assert.equal(Number(memberLoginAlternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const memberState = queryLocalRows(
      'SELECT ' +
      "(SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(memberId) + " AND role='user') AS member_count, " +
      '(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberId) + ') AS session_count, ' +
      '(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=' + sqlLiteral(memberId) + " AND action='USER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(memberState.member_count), 1);
    assert.equal(Number(memberState.session_count), 2);
    assert.equal(Number(memberState.login_audits), 1);
  } finally {
    await stopWorker(worker);
    // The isolated persistence directory is discarded as a whole. Audit logs
    // are intentionally immutable and are not deleted by test cleanup.
    await rm(tempDir, { recursive: true, force: true });
  }
});
 + memberSalt.toString('base64') + '
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let originalPaused = 0;
  const bootstrapIp = '203.0.113.77';
  const secondMemberIp = '203.0.113.88';

  try {
    await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES
        (${sqlLiteral(memberId)},${sqlLiteral(memberEmail)},'QA Owner Bootstrap A','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(secondMemberId)},${sqlLiteral(secondEmail)},'QA Owner Bootstrap B','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(legacyOwnerId)},${sqlLiteral(legacyOwnerEmail)},'QA Legacy Owner','local-integration-only','owner','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES
        (${sqlLiteral(hash(memberToken))},${sqlLiteral(memberId)},${sqlLiteral(expiresAt)}),
        (${sqlLiteral(hash(secondToken))},${sqlLiteral(secondMemberId)},${sqlLiteral(expiresAt)});
    `);

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`BINER_BOOTSTRAP_KEY:${BOOTSTRAP_KEY}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const memberCookie = `biner_session=${memberToken}`;
    const secondMemberCookie = `biner_session=${secondToken}`;
    originalPaused = Number(queryIsolatedRows('SELECT is_paused FROM system_control WHERE singleton_id=1')[0]?.is_paused || 0);
    const bootstrap = (cookie, key = BOOTSTRAP_KEY, ip = bootstrapIp) => fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, 'cf-connecting-ip': ip },
      body: JSON.stringify({ bootstrapKey: key })
    });

    // Pause must block first-time promotion.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedInitial = await bootstrap(memberCookie);
    assert.equal(pausedInitial.status, 503);
    assert.equal((await pausedInitial.json()).error.code, 'SYSTEM_PAUSED');
    const beforePromotion = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count
    `)[0];
    assert.equal(beforePromotion.role, 'user');
    assert.equal(Number(beforePromotion.guard_count), 0);
    assert.equal(Number(beforePromotion.session_count), 1);
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // A legacy Owner created through controlLogin may exist without owner_guard.
    // A Member with the bootstrap key must not create a second Owner in that state.
    const legacyOwnerAttempt = await bootstrap(memberCookie);
    assert.equal(legacyOwnerAttempt.status, 409);
    assert.equal((await legacyOwnerAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const legacyOwnerState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS member_role,
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS member_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)}) AS member_audits
    `)[0];
    assert.equal(legacyOwnerState.member_role, 'user');
    assert.equal(Number(legacyOwnerState.owner_count), 1);
    assert.equal(Number(legacyOwnerState.guard_count), 0);
    assert.equal(Number(legacyOwnerState.member_sessions), 1);
    assert.equal(Number(legacyOwnerState.member_audits), 0);
    runIsolatedSql(`DELETE FROM users WHERE id=${sqlLiteral(legacyOwnerId)};`);

    // First request promotes the Member. Intentionally discard its Owner cookie,
    // simulating a committed batch with a lost HTTP response.
    const first = await bootstrap(memberCookie);
    assert.equal(first.status, 200, await first.text());
    const firstOwner = ownerCookie(first);

    const firstState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits
    `)[0];
    assert.equal(firstState.role, 'owner');
    assert.equal(firstState.owner_id, memberId);
    assert.equal(Number(firstState.session_count), 2);
    assert.equal(Number(firstState.bootstrap_audits), 1);

    // The retained Member session is reserved for Owner recovery, not Member APIs.
    const memberApiDenied = await fetch(`${baseUrl}/api/notifications`, { headers: { cookie: memberCookie } });
    assert.equal(memberApiDenied.status, 403);
    assert.equal((await memberApiDenied.json()).error.code, 'FORBIDDEN');

    // Retry with the original Member cookie, not the discarded first Owner cookie.
    const recovered = await bootstrap(memberCookie);
    assert.equal(recovered.status, 200, await recovered.text());
    const secondOwner = ownerCookie(recovered);
    assert.notEqual(secondOwner.token, firstOwner.token);

    const ownerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: secondOwner.cookie } });
    assert.equal(ownerLogin.status, 200);
    assert.equal((await ownerLogin.json()).authenticated, true);

    const recoveredState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAP_SESSION_RECOVERED') AS recovery_audits
    `)[0];
    assert.equal(recoveredState.role, 'owner');
    assert.equal(recoveredState.owner_id, memberId);
    assert.equal(Number(recoveredState.guard_count), 1);
    assert.equal(Number(recoveredState.session_count), 3);
    assert.equal(Number(recoveredState.bootstrap_audits), 1);
    assert.equal(Number(recoveredState.recovery_audits), 1);

    // Same-Owner recovery remains available while the system is paused.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedRecovery = await bootstrap(memberCookie);
    assert.equal(pausedRecovery.status, 200, await pausedRecovery.text());
    const pausedOwner = ownerCookie(pausedRecovery);
    const pausedOwnerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: pausedOwner.cookie } });
    assert.equal(pausedOwnerLogin.status, 200);
    assert.equal((await pausedOwnerLogin.json()).authenticated, true);

    // The same pause must still block a different Member from first-time promotion.
    const pausedNewMember = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(pausedNewMember.status, 503);
    assert.equal((await pausedNewMember.json()).error.code, 'SYSTEM_PAUSED');
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // The deployment-wide shared-key budget must survive fresh accounts and IPs.
    const distributedMembers = Array.from({ length: 9 }, () => ({
      id: randomUUID(),
      email: `qa-owner-distributed-${randomUUID()}@example.test`,
      token: randomBytes(32).toString('hex')
    }));
    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES
      ${distributedMembers.map((member,index) =>
        `(${sqlLiteral(member.id)},${sqlLiteral(member.email)},'QA Distributed Member ${index}','local-integration-only','user','ACTIVE')`
      ).join(',')};
      INSERT INTO sessions (token_hash,user_id,expires_at) VALUES
      ${distributedMembers.map(member =>
        `(${sqlLiteral(hash(member.token))},${sqlLiteral(member.id)},${sqlLiteral(expiresAt)})`
      ).join(',')};
    `);
    const distributedAttempts = await Promise.all(distributedMembers.map(async (member,index) => ({
      member,
      index,
      response: await bootstrap(`biner_session=${member.token}`,
        'incorrect-bootstrap-key-that-is-long-enough', `203.0.113.${120 + index}`)
    })));
    assert.equal(distributedAttempts.filter(item => item.response.status === 403).length, 9);
    assert.equal(distributedAttempts.filter(item => item.response.status === 429).length, 0);
    const sharedAttemptCount = queryIsolatedRows(
      "SELECT COUNT(*) AS count FROM auth_attempts WHERE key='owner-bootstrap:shared:v1'"
    )[0];
    assert.equal(Number(sharedAttemptCount.count), 0);
    const distributedCorrectKey = await bootstrap(
      `biner_session=${distributedMembers[8].token}`,
      BOOTSTRAP_KEY,
      '203.0.113.128'
    );
    assert.equal(distributedCorrectKey.status, 409, await distributedCorrectKey.clone().text());
    assert.equal((await distributedCorrectKey.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    runIsolatedSql("DELETE FROM auth_attempts WHERE key LIKE 'owner-bootstrap:%';");

    // A concurrent burst must admit exactly eight guesses and reject the rest atomically.
    const burst = await Promise.all(Array.from({ length: 24 }, () =>
      bootstrap(memberCookie, 'incorrect-bootstrap-key-that-is-long-enough')
    ));
    const burstStatuses = burst.map(response => response.status);
    assert.equal(burstStatuses.filter(status => status === 403).length, 8);
    assert.equal(burstStatuses.filter(status => status === 429).length, 16);
    const burstBodies = await Promise.all(burst.map(response => response.json()));
    assert.equal(burstBodies.filter(body => body.error?.code === 'INVALID_BOOTSTRAP_KEY').length, 8);
    assert.equal(burstBodies.filter(body => body.error?.code === 'RATE_LIMITED').length, 16);
    const attemptRows = queryIsolatedRows(`
      SELECT key,attempts,blocked_until FROM auth_attempts
      WHERE key IN (
        ${sqlLiteral('owner-bootstrap:ip:' + bootstrapIp)},
        ${sqlLiteral('owner-bootstrap:user:' + memberId)}
      )
      ORDER BY key
    `);
    assert.equal(attemptRows.length, 2);
    assert.ok(attemptRows.every(row => Number(row.attempts) === 8));
    assert.ok(attemptRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const throttled = await bootstrap(memberCookie, BOOTSTRAP_KEY);
    assert.equal(throttled.status, 429);
    assert.equal((await throttled.json()).error.code, 'RATE_LIMITED');

    // A different Member cannot take over the singleton guard, even from another IP.
    const mismatched = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(mismatched.status, 409);
    assert.equal((await mismatched.json()).error.code, 'OWNER_ALREADY_INITIALIZED');

    const finalState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(secondMemberId)}) AS second_role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS owner_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action IN ('OWNER_BOOTSTRAPPED','OWNER_BOOTSTRAP_SESSION_RECOVERED')) AS owner_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(secondMemberId)}) AS second_audits
    `)[0];
    assert.equal(finalState.second_role, 'user');
    assert.equal(Number(finalState.guard_count), 1);
    assert.equal(Number(finalState.owner_sessions), 4);
    assert.equal(Number(finalState.owner_audits), 3);
    assert.equal(Number(finalState.second_audits), 0);
  } finally {
    await stopWorker(worker);
    // Discard the disposable D1 state as a unit. Immutable audit/ledger rows
    // are preserved; cleanup DML is intentionally unnecessary.
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('dedicated Owner login creates and reuses one guarded account on isolated local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const queryLocalRows = sql => queryRows(sql, persistTo);
  const runLocalSql = sql => runSql(sql, tempDir, persistTo);
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const ownerUsername = 'qa-dedicated-owner';
  const ownerPassword = 'local-only-dedicated-owner-password';
  let worker;
  let workerOutput = '';

  const login = async () => fetch(`${baseUrl}/api/owner/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
    body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
  });

  try {
    const initial = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count")[0];
    assert.equal(Number(initial.owner_count), 0, 'isolated local D1 starts without an Owner');
    assert.equal(Number(initial.guard_count), 0, 'isolated local D1 starts without owner_guard');

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`OWNER_USERNAME:${ownerUsername}`,
      '--var',`OWNER_PASSWORD:${ownerPassword}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const first = await login();
    assert.equal(first.status, 200, await first.clone().text());
    const firstBody = await first.json();
    assert.equal(firstBody.user.role, 'owner');
    const ownerId = firstBody.user.id;
    let state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 1);
    assert.equal(Number(state.login_audits), 1);

    const second = await login();
    assert.equal(second.status, 200, await second.clone().text());
    assert.equal((await second.json()).user.id, ownerId);
    state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 2);
    assert.equal(Number(state.login_audits), 2);

    // Atomic admission must cap a concurrent control-login burst at eight guesses.
    const failedLogins = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
      body: JSON.stringify({ username: ownerUsername, password: 'incorrect-local-owner-password' })
    })));
    const failedStatuses = failedLogins.map(response => response.status);
    assert.equal(failedStatuses.filter(status => status === 401).length, 8);
    assert.equal(failedStatuses.filter(status => status === 429).length, 16);
    const limiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('control-login:ip:owner:203.0.113.199') + ',' +
      sqlLiteral('control-login:user:owner:' + ownerUsername.toLowerCase()) + ') ORDER BY key'
    );
    assert.equal(limiterRows.length, 2);
    assert.ok(limiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(limiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateIpAttempt = await fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
      body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
    });
    assert.equal(alternateIpAttempt.status, 200, await alternateIpAttempt.clone().text());
    assert.equal((await alternateIpAttempt.json()).user.id, ownerId);
    const alternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('control-login:ip:owner:203.0.113.200')
    )[0];
    assert.equal(Number(alternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const afterFailedBurst = queryLocalRows(
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, " +
      "(SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner, " +
      "(SELECT COUNT(*) FROM sessions WHERE user_id=" + sqlLiteral(ownerId) + ") AS session_count, " +
      "(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(ownerId) + " AND action='OWNER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(afterFailedBurst.owner_count), 1);
    assert.equal(afterFailedBurst.guard_owner, ownerId);
    assert.equal(Number(afterFailedBurst.session_count), 3);
    assert.equal(Number(afterFailedBurst.login_audits), 3);

    // Register one synthetic Member in local D1, then verify duplicate registration throttling.
    const memberPhone = '081234567890';
    const memberEmail = 'gate0-qa-member@biner.invalid';
    const memberPassword = 'local-only-member-password';
    const memberRegistration = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.210' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(memberRegistration.status, 201, await memberRegistration.clone().text());
    const memberBody = await memberRegistration.json();
    const memberId = memberBody.user.id;

    // Reusing one registered email with fresh phone numbers and IPs must still
    // consume the same email-specific registration budget.
    const emailAliasAttempts = await Promise.all(Array.from({ length: 9 }, (_,index) => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.' + (220 + index) },
      body: JSON.stringify({
        phone: '08123456789' + (index + 1),
        email: memberEmail,
        password: memberPassword,
        displayName: 'QA Email Alias Attempt'
      })
    })));
    assert.equal(emailAliasAttempts.filter(response => response.status === 409).length, 8);
    assert.equal(emailAliasAttempts.filter(response => response.status === 429).length, 1);
    const emailBudget = queryLocalRows(
      'SELECT attempts,blocked_until FROM auth_attempts WHERE key=' + sqlLiteral('register:email:' + memberEmail)
    )[0];
    assert.equal(Number(emailBudget.attempts), 8);
    assert.ok(Number(emailBudget.blocked_until) > Math.floor(Date.now() / 1000));
    const rejectedEmailAlias = emailAliasAttempts.find(response => response.status === 429);
    const rejectedAliasIndex = emailAliasAttempts.indexOf(rejectedEmailAlias);
    const rejectedAliasCounters = queryLocalRows(
      'SELECT key FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.' + (220 + rejectedAliasIndex)) + ',' +
      sqlLiteral('register:account:08123456789' + (rejectedAliasIndex + 1)) + ')'
    );
    assert.equal(rejectedAliasCounters.length, 0, 'blocked email budget rejects without incrementing the new IP/phone keys');
    runLocalSql("DELETE FROM auth_attempts WHERE key LIKE 'register:%';");

    const duplicateRegistrations = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.211' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    })));
    const duplicateStatuses = duplicateRegistrations.map(response => response.status);
    assert.equal(duplicateStatuses.filter(status => status === 409).length, 8);
    assert.equal(duplicateStatuses.filter(status => status === 429).length, 16);
    const registrationLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.211') + ',' +
      sqlLiteral('register:account:' + memberPhone) + ',' +
      sqlLiteral('register:email:' + memberEmail) + ') ORDER BY key'
    );
    assert.equal(registrationLimiterRows.length, 3);
    assert.ok(registrationLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(registrationLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateRegistrationIp = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.212' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(alternateRegistrationIp.status, 429);
    const registrationAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('register:ip:203.0.113.212')
    )[0];
    assert.equal(Number(registrationAlternateIpCounter.count), 0);
    const memberLoginAttempts = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.213' },
      body: JSON.stringify({ identifier: memberPhone, password: 'incorrect-local-member-password' })
    })));
    const memberLoginStatuses = memberLoginAttempts.map(response => response.status);
    assert.equal(memberLoginStatuses.filter(status => status === 401).length, 8);
    assert.equal(memberLoginStatuses.filter(status => status === 429).length, 16);
    const memberLoginLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('login:ip:203.0.113.213') + ',' +
      sqlLiteral('login:account:' + memberId) + ') ORDER BY key'
    );
    assert.equal(memberLoginLimiterRows.length, 2);
    assert.ok(memberLoginLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(memberLoginLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateMemberLoginIp = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.214' },
      body: JSON.stringify({ identifier: memberEmail, password: memberPassword })
    });
    assert.equal(alternateMemberLoginIp.status, 200, await alternateMemberLoginIp.clone().text());
    assert.equal((await alternateMemberLoginIp.json()).user.id, memberId);
    const memberLoginAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('login:ip:203.0.113.214')
    )[0];
    assert.equal(Number(memberLoginAlternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const memberState = queryLocalRows(
      'SELECT ' +
      "(SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(memberId) + " AND role='user') AS member_count, " +
      '(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberId) + ') AS session_count, ' +
      '(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=' + sqlLiteral(memberId) + " AND action='USER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(memberState.member_count), 1);
    assert.equal(Number(memberState.session_count), 2);
    assert.equal(Number(memberState.login_audits), 1);
  } finally {
    await stopWorker(worker);
    // The isolated persistence directory is discarded as a whole. Audit logs
    // are intentionally immutable and are not deleted by test cleanup.
    await rm(tempDir, { recursive: true, force: true });
  }
});
 + pbkdf2Sync(memberLoginPassword, memberSalt, 100000, 32, 'sha256').toString('base64');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let originalPaused = 0;
  const bootstrapIp = '203.0.113.77';
  const secondMemberIp = '203.0.113.88';

  try {
    await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES
        (${sqlLiteral(memberId)},${sqlLiteral(memberEmail)},'QA Owner Bootstrap A','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(secondMemberId)},${sqlLiteral(secondEmail)},'QA Owner Bootstrap B','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(legacyOwnerId)},${sqlLiteral(legacyOwnerEmail)},'QA Legacy Owner','local-integration-only','owner','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES
        (${sqlLiteral(hash(memberToken))},${sqlLiteral(memberId)},${sqlLiteral(expiresAt)}),
        (${sqlLiteral(hash(secondToken))},${sqlLiteral(secondMemberId)},${sqlLiteral(expiresAt)});
    `);

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`BINER_BOOTSTRAP_KEY:${BOOTSTRAP_KEY}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const memberCookie = `biner_session=${memberToken}`;
    const secondMemberCookie = `biner_session=${secondToken}`;
    originalPaused = Number(queryIsolatedRows('SELECT is_paused FROM system_control WHERE singleton_id=1')[0]?.is_paused || 0);
    const bootstrap = (cookie, key = BOOTSTRAP_KEY, ip = bootstrapIp) => fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, 'cf-connecting-ip': ip },
      body: JSON.stringify({ bootstrapKey: key })
    });

    // Pause must block first-time promotion.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedInitial = await bootstrap(memberCookie);
    assert.equal(pausedInitial.status, 503);
    assert.equal((await pausedInitial.json()).error.code, 'SYSTEM_PAUSED');
    const beforePromotion = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count
    `)[0];
    assert.equal(beforePromotion.role, 'user');
    assert.equal(Number(beforePromotion.guard_count), 0);
    assert.equal(Number(beforePromotion.session_count), 1);
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // A legacy Owner created through controlLogin may exist without owner_guard.
    // A Member with the bootstrap key must not create a second Owner in that state.
    const legacyOwnerAttempt = await bootstrap(memberCookie);
    assert.equal(legacyOwnerAttempt.status, 409);
    assert.equal((await legacyOwnerAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const legacyOwnerState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS member_role,
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS member_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)}) AS member_audits
    `)[0];
    assert.equal(legacyOwnerState.member_role, 'user');
    assert.equal(Number(legacyOwnerState.owner_count), 1);
    assert.equal(Number(legacyOwnerState.guard_count), 0);
    assert.equal(Number(legacyOwnerState.member_sessions), 1);
    assert.equal(Number(legacyOwnerState.member_audits), 0);
    runIsolatedSql(`DELETE FROM users WHERE id=${sqlLiteral(legacyOwnerId)};`);

    // First request promotes the Member. Intentionally discard its Owner cookie,
    // simulating a committed batch with a lost HTTP response.
    const first = await bootstrap(memberCookie);
    assert.equal(first.status, 200, await first.text());
    const firstOwner = ownerCookie(first);

    const firstState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits
    `)[0];
    assert.equal(firstState.role, 'owner');
    assert.equal(firstState.owner_id, memberId);
    assert.equal(Number(firstState.session_count), 2);
    assert.equal(Number(firstState.bootstrap_audits), 1);

    // The retained Member session is reserved for Owner recovery, not Member APIs.
    const memberApiDenied = await fetch(`${baseUrl}/api/notifications`, { headers: { cookie: memberCookie } });
    assert.equal(memberApiDenied.status, 403);
    assert.equal((await memberApiDenied.json()).error.code, 'FORBIDDEN');

    // Retry with the original Member cookie, not the discarded first Owner cookie.
    const recovered = await bootstrap(memberCookie);
    assert.equal(recovered.status, 200, await recovered.text());
    const secondOwner = ownerCookie(recovered);
    assert.notEqual(secondOwner.token, firstOwner.token);

    const ownerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: secondOwner.cookie } });
    assert.equal(ownerLogin.status, 200);
    assert.equal((await ownerLogin.json()).authenticated, true);

    const recoveredState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAP_SESSION_RECOVERED') AS recovery_audits
    `)[0];
    assert.equal(recoveredState.role, 'owner');
    assert.equal(recoveredState.owner_id, memberId);
    assert.equal(Number(recoveredState.guard_count), 1);
    assert.equal(Number(recoveredState.session_count), 3);
    assert.equal(Number(recoveredState.bootstrap_audits), 1);
    assert.equal(Number(recoveredState.recovery_audits), 1);

    // Same-Owner recovery remains available while the system is paused.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedRecovery = await bootstrap(memberCookie);
    assert.equal(pausedRecovery.status, 200, await pausedRecovery.text());
    const pausedOwner = ownerCookie(pausedRecovery);
    const pausedOwnerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: pausedOwner.cookie } });
    assert.equal(pausedOwnerLogin.status, 200);
    assert.equal((await pausedOwnerLogin.json()).authenticated, true);

    // The same pause must still block a different Member from first-time promotion.
    const pausedNewMember = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(pausedNewMember.status, 503);
    assert.equal((await pausedNewMember.json()).error.code, 'SYSTEM_PAUSED');
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // The deployment-wide shared-key budget must survive fresh accounts and IPs.
    const distributedMembers = Array.from({ length: 9 }, () => ({
      id: randomUUID(),
      email: `qa-owner-distributed-${randomUUID()}@example.test`,
      token: randomBytes(32).toString('hex')
    }));
    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES
      ${distributedMembers.map((member,index) =>
        `(${sqlLiteral(member.id)},${sqlLiteral(member.email)},'QA Distributed Member ${index}','local-integration-only','user','ACTIVE')`
      ).join(',')};
      INSERT INTO sessions (token_hash,user_id,expires_at) VALUES
      ${distributedMembers.map(member =>
        `(${sqlLiteral(hash(member.token))},${sqlLiteral(member.id)},${sqlLiteral(expiresAt)})`
      ).join(',')};
    `);
    const distributedAttempts = await Promise.all(distributedMembers.map(async (member,index) => ({
      member,
      index,
      response: await bootstrap(`biner_session=${member.token}`,
        'incorrect-bootstrap-key-that-is-long-enough', `203.0.113.${120 + index}`)
    })));
    assert.equal(distributedAttempts.filter(item => item.response.status === 403).length, 9);
    assert.equal(distributedAttempts.filter(item => item.response.status === 429).length, 0);
    const sharedAttemptCount = queryIsolatedRows(
      "SELECT COUNT(*) AS count FROM auth_attempts WHERE key='owner-bootstrap:shared:v1'"
    )[0];
    assert.equal(Number(sharedAttemptCount.count), 0);
    const distributedCorrectKey = await bootstrap(
      `biner_session=${distributedMembers[8].token}`,
      BOOTSTRAP_KEY,
      '203.0.113.128'
    );
    assert.equal(distributedCorrectKey.status, 409, await distributedCorrectKey.clone().text());
    assert.equal((await distributedCorrectKey.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    runIsolatedSql("DELETE FROM auth_attempts WHERE key LIKE 'owner-bootstrap:%';");

    // A concurrent burst must admit exactly eight guesses and reject the rest atomically.
    const burst = await Promise.all(Array.from({ length: 24 }, () =>
      bootstrap(memberCookie, 'incorrect-bootstrap-key-that-is-long-enough')
    ));
    const burstStatuses = burst.map(response => response.status);
    assert.equal(burstStatuses.filter(status => status === 403).length, 8);
    assert.equal(burstStatuses.filter(status => status === 429).length, 16);
    const burstBodies = await Promise.all(burst.map(response => response.json()));
    assert.equal(burstBodies.filter(body => body.error?.code === 'INVALID_BOOTSTRAP_KEY').length, 8);
    assert.equal(burstBodies.filter(body => body.error?.code === 'RATE_LIMITED').length, 16);
    const attemptRows = queryIsolatedRows(`
      SELECT key,attempts,blocked_until FROM auth_attempts
      WHERE key IN (
        ${sqlLiteral('owner-bootstrap:ip:' + bootstrapIp)},
        ${sqlLiteral('owner-bootstrap:user:' + memberId)}
      )
      ORDER BY key
    `);
    assert.equal(attemptRows.length, 2);
    assert.ok(attemptRows.every(row => Number(row.attempts) === 8));
    assert.ok(attemptRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const throttled = await bootstrap(memberCookie, BOOTSTRAP_KEY);
    assert.equal(throttled.status, 429);
    assert.equal((await throttled.json()).error.code, 'RATE_LIMITED');

    // A different Member cannot take over the singleton guard, even from another IP.
    const mismatched = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(mismatched.status, 409);
    assert.equal((await mismatched.json()).error.code, 'OWNER_ALREADY_INITIALIZED');

    const finalState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(secondMemberId)}) AS second_role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS owner_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action IN ('OWNER_BOOTSTRAPPED','OWNER_BOOTSTRAP_SESSION_RECOVERED')) AS owner_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(secondMemberId)}) AS second_audits
    `)[0];
    assert.equal(finalState.second_role, 'user');
    assert.equal(Number(finalState.guard_count), 1);
    assert.equal(Number(finalState.owner_sessions), 4);
    assert.equal(Number(finalState.owner_audits), 3);
    assert.equal(Number(finalState.second_audits), 0);
  } finally {
    await stopWorker(worker);
    // Discard the disposable D1 state as a unit. Immutable audit/ledger rows
    // are preserved; cleanup DML is intentionally unnecessary.
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('dedicated Owner login creates and reuses one guarded account on isolated local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const queryLocalRows = sql => queryRows(sql, persistTo);
  const runLocalSql = sql => runSql(sql, tempDir, persistTo);
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const ownerUsername = 'qa-dedicated-owner';
  const ownerPassword = 'local-only-dedicated-owner-password';
  let worker;
  let workerOutput = '';

  const login = async () => fetch(`${baseUrl}/api/owner/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
    body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
  });

  try {
    const initial = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count")[0];
    assert.equal(Number(initial.owner_count), 0, 'isolated local D1 starts without an Owner');
    assert.equal(Number(initial.guard_count), 0, 'isolated local D1 starts without owner_guard');

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`OWNER_USERNAME:${ownerUsername}`,
      '--var',`OWNER_PASSWORD:${ownerPassword}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const first = await login();
    assert.equal(first.status, 200, await first.clone().text());
    const firstBody = await first.json();
    assert.equal(firstBody.user.role, 'owner');
    const ownerId = firstBody.user.id;
    let state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 1);
    assert.equal(Number(state.login_audits), 1);

    const second = await login();
    assert.equal(second.status, 200, await second.clone().text());
    assert.equal((await second.json()).user.id, ownerId);
    state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 2);
    assert.equal(Number(state.login_audits), 2);

    // Atomic admission must cap a concurrent control-login burst at eight guesses.
    const failedLogins = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
      body: JSON.stringify({ username: ownerUsername, password: 'incorrect-local-owner-password' })
    })));
    const failedStatuses = failedLogins.map(response => response.status);
    assert.equal(failedStatuses.filter(status => status === 401).length, 8);
    assert.equal(failedStatuses.filter(status => status === 429).length, 16);
    const limiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('control-login:ip:owner:203.0.113.199') + ',' +
      sqlLiteral('control-login:user:owner:' + ownerUsername.toLowerCase()) + ') ORDER BY key'
    );
    assert.equal(limiterRows.length, 2);
    assert.ok(limiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(limiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateIpAttempt = await fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
      body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
    });
    assert.equal(alternateIpAttempt.status, 200, await alternateIpAttempt.clone().text());
    assert.equal((await alternateIpAttempt.json()).user.id, ownerId);
    const alternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('control-login:ip:owner:203.0.113.200')
    )[0];
    assert.equal(Number(alternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const afterFailedBurst = queryLocalRows(
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, " +
      "(SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner, " +
      "(SELECT COUNT(*) FROM sessions WHERE user_id=" + sqlLiteral(ownerId) + ") AS session_count, " +
      "(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(ownerId) + " AND action='OWNER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(afterFailedBurst.owner_count), 1);
    assert.equal(afterFailedBurst.guard_owner, ownerId);
    assert.equal(Number(afterFailedBurst.session_count), 3);
    assert.equal(Number(afterFailedBurst.login_audits), 3);

    // Register one synthetic Member in local D1, then verify duplicate registration throttling.
    const memberPhone = '081234567890';
    const memberEmail = 'gate0-qa-member@biner.invalid';
    const memberPassword = 'local-only-member-password';
    const memberRegistration = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.210' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(memberRegistration.status, 201, await memberRegistration.clone().text());
    const memberBody = await memberRegistration.json();
    const memberId = memberBody.user.id;

    // Reusing one registered email with fresh phone numbers and IPs must still
    // consume the same email-specific registration budget.
    const emailAliasAttempts = await Promise.all(Array.from({ length: 9 }, (_,index) => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.' + (220 + index) },
      body: JSON.stringify({
        phone: '08123456789' + (index + 1),
        email: memberEmail,
        password: memberPassword,
        displayName: 'QA Email Alias Attempt'
      })
    })));
    assert.equal(emailAliasAttempts.filter(response => response.status === 409).length, 8);
    assert.equal(emailAliasAttempts.filter(response => response.status === 429).length, 1);
    const emailBudget = queryLocalRows(
      'SELECT attempts,blocked_until FROM auth_attempts WHERE key=' + sqlLiteral('register:email:' + memberEmail)
    )[0];
    assert.equal(Number(emailBudget.attempts), 8);
    assert.ok(Number(emailBudget.blocked_until) > Math.floor(Date.now() / 1000));
    const rejectedEmailAlias = emailAliasAttempts.find(response => response.status === 429);
    const rejectedAliasIndex = emailAliasAttempts.indexOf(rejectedEmailAlias);
    const rejectedAliasCounters = queryLocalRows(
      'SELECT key FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.' + (220 + rejectedAliasIndex)) + ',' +
      sqlLiteral('register:account:08123456789' + (rejectedAliasIndex + 1)) + ')'
    );
    assert.equal(rejectedAliasCounters.length, 0, 'blocked email budget rejects without incrementing the new IP/phone keys');
    runLocalSql("DELETE FROM auth_attempts WHERE key LIKE 'register:%';");

    const duplicateRegistrations = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.211' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    })));
    const duplicateStatuses = duplicateRegistrations.map(response => response.status);
    assert.equal(duplicateStatuses.filter(status => status === 409).length, 8);
    assert.equal(duplicateStatuses.filter(status => status === 429).length, 16);
    const registrationLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.211') + ',' +
      sqlLiteral('register:account:' + memberPhone) + ',' +
      sqlLiteral('register:email:' + memberEmail) + ') ORDER BY key'
    );
    assert.equal(registrationLimiterRows.length, 3);
    assert.ok(registrationLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(registrationLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateRegistrationIp = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.212' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(alternateRegistrationIp.status, 429);
    const registrationAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('register:ip:203.0.113.212')
    )[0];
    assert.equal(Number(registrationAlternateIpCounter.count), 0);
    const memberLoginAttempts = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.213' },
      body: JSON.stringify({ identifier: memberPhone, password: 'incorrect-local-member-password' })
    })));
    const memberLoginStatuses = memberLoginAttempts.map(response => response.status);
    assert.equal(memberLoginStatuses.filter(status => status === 401).length, 8);
    assert.equal(memberLoginStatuses.filter(status => status === 429).length, 16);
    const memberLoginLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('login:ip:203.0.113.213') + ',' +
      sqlLiteral('login:account:' + memberId) + ') ORDER BY key'
    );
    assert.equal(memberLoginLimiterRows.length, 2);
    assert.ok(memberLoginLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(memberLoginLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateMemberLoginIp = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.214' },
      body: JSON.stringify({ identifier: memberEmail, password: memberPassword })
    });
    assert.equal(alternateMemberLoginIp.status, 200, await alternateMemberLoginIp.clone().text());
    assert.equal((await alternateMemberLoginIp.json()).user.id, memberId);
    const memberLoginAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('login:ip:203.0.113.214')
    )[0];
    assert.equal(Number(memberLoginAlternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const memberState = queryLocalRows(
      'SELECT ' +
      "(SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(memberId) + " AND role='user') AS member_count, " +
      '(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberId) + ') AS session_count, ' +
      '(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=' + sqlLiteral(memberId) + " AND action='USER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(memberState.member_count), 1);
    assert.equal(Number(memberState.session_count), 2);
    assert.equal(Number(memberState.login_audits), 1);
  } finally {
    await stopWorker(worker);
    // The isolated persistence directory is discarded as a whole. Audit logs
    // are intentionally immutable and are not deleted by test cleanup.
    await rm(tempDir, { recursive: true, force: true });
  }
});
);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let originalPaused = 0;
  const bootstrapIp = '203.0.113.77';
  const secondMemberIp = '203.0.113.88';

  try {
    await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES
        (${sqlLiteral(memberId)},${sqlLiteral(memberEmail)},'QA Owner Bootstrap A',${sqlLiteral(memberPasswordHash)},'user','ACTIVE'),
        (${sqlLiteral(secondMemberId)},${sqlLiteral(secondEmail)},'QA Owner Bootstrap B','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(legacyOwnerId)},${sqlLiteral(legacyOwnerEmail)},'QA Legacy Owner','local-integration-only','owner','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES
        (${sqlLiteral(hash(memberToken))},${sqlLiteral(memberId)},${sqlLiteral(expiresAt)}),
        (${sqlLiteral(hash(secondToken))},${sqlLiteral(secondMemberId)},${sqlLiteral(expiresAt)});
    `);

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`BINER_BOOTSTRAP_KEY:${BOOTSTRAP_KEY}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const memberCookie = `biner_session=${memberToken}`;
    const secondMemberCookie = `biner_session=${secondToken}`;
    originalPaused = Number(queryIsolatedRows('SELECT is_paused FROM system_control WHERE singleton_id=1')[0]?.is_paused || 0);
    // A blocked account key must gate PBKDF2 even when a new source IP is used.
    const memberAccountKey = 'login:account:' + memberId;
    runIsolatedSql("INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until) VALUES('" + memberAccountKey + "',6,unixepoch()-5,unixepoch()+60)");
    const blockedMemberLogin = await fetch(baseUrl + '/api/auth/login', { method:'POST', headers:{'content-type':'application/json','cf-connecting-ip':'203.0.113.111'}, body:JSON.stringify({identifier:memberEmail,password:memberLoginPassword}) });
    assert.equal(blockedMemberLogin.status,429);
    assert.equal((await blockedMemberLogin.json()).error.code,'RATE_LIMITED');
    runIsolatedSql("UPDATE auth_attempts SET blocked_until=unixepoch()-1 WHERE key='" + memberAccountKey + "'");
    const recoveredMemberLogin = await fetch(baseUrl + '/api/auth/login', { method:'POST', headers:{'content-type':'application/json','cf-connecting-ip':'203.0.113.112'}, body:JSON.stringify({identifier:memberEmail,password:memberLoginPassword}) });
    assert.equal(recoveredMemberLogin.status,200,await recoveredMemberLogin.clone().text());
    const remainingAccountAttempts = queryIsolatedRows("SELECT COUNT(*) AS n FROM auth_attempts WHERE key='" + memberAccountKey + "'");
    assert.equal(Number(remainingAccountAttempts[0]?.n || 0),0);

    const bootstrap = (cookie, key = BOOTSTRAP_KEY, ip = bootstrapIp) => fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, 'cf-connecting-ip': ip },
      body: JSON.stringify({ bootstrapKey: key })
    });

    // Pause must block first-time promotion.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedInitial = await bootstrap(memberCookie);
    assert.equal(pausedInitial.status, 503);
    assert.equal((await pausedInitial.json()).error.code, 'SYSTEM_PAUSED');
    const beforePromotion = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count
    `)[0];
    assert.equal(beforePromotion.role, 'user');
    assert.equal(Number(beforePromotion.guard_count), 0);
    assert.equal(Number(beforePromotion.session_count), 1);
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // A legacy Owner created through controlLogin may exist without owner_guard.
    // A Member with the bootstrap key must not create a second Owner in that state.
    const legacyOwnerAttempt = await bootstrap(memberCookie);
    assert.equal(legacyOwnerAttempt.status, 409);
    assert.equal((await legacyOwnerAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const legacyOwnerState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS member_role,
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS member_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)}) AS member_audits
    `)[0];
    assert.equal(legacyOwnerState.member_role, 'user');
    assert.equal(Number(legacyOwnerState.owner_count), 1);
    assert.equal(Number(legacyOwnerState.guard_count), 0);
    assert.equal(Number(legacyOwnerState.member_sessions), 1);
    assert.equal(Number(legacyOwnerState.member_audits), 0);
    runIsolatedSql(`DELETE FROM users WHERE id=${sqlLiteral(legacyOwnerId)};`);

    // First request promotes the Member. Intentionally discard its Owner cookie,
    // simulating a committed batch with a lost HTTP response.
    const first = await bootstrap(memberCookie);
    assert.equal(first.status, 200, await first.text());
    const firstOwner = ownerCookie(first);

    const firstState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits
    `)[0];
    assert.equal(firstState.role, 'owner');
    assert.equal(firstState.owner_id, memberId);
    assert.equal(Number(firstState.session_count), 2);
    assert.equal(Number(firstState.bootstrap_audits), 1);

    // The retained Member session is reserved for Owner recovery, not Member APIs.
    const memberApiDenied = await fetch(`${baseUrl}/api/notifications`, { headers: { cookie: memberCookie } });
    assert.equal(memberApiDenied.status, 403);
    assert.equal((await memberApiDenied.json()).error.code, 'FORBIDDEN');

    // Retry with the original Member cookie, not the discarded first Owner cookie.
    const recovered = await bootstrap(memberCookie);
    assert.equal(recovered.status, 200, await recovered.text());
    const secondOwner = ownerCookie(recovered);
    assert.notEqual(secondOwner.token, firstOwner.token);

    const ownerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: secondOwner.cookie } });
    assert.equal(ownerLogin.status, 200);
    assert.equal((await ownerLogin.json()).authenticated, true);

    const recoveredState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAP_SESSION_RECOVERED') AS recovery_audits
    `)[0];
    assert.equal(recoveredState.role, 'owner');
    assert.equal(recoveredState.owner_id, memberId);
    assert.equal(Number(recoveredState.guard_count), 1);
    assert.equal(Number(recoveredState.session_count), 3);
    assert.equal(Number(recoveredState.bootstrap_audits), 1);
    assert.equal(Number(recoveredState.recovery_audits), 1);

    // Same-Owner recovery remains available while the system is paused.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedRecovery = await bootstrap(memberCookie);
    assert.equal(pausedRecovery.status, 200, await pausedRecovery.text());
    const pausedOwner = ownerCookie(pausedRecovery);
    const pausedOwnerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: pausedOwner.cookie } });
    assert.equal(pausedOwnerLogin.status, 200);
    assert.equal((await pausedOwnerLogin.json()).authenticated, true);

    // The same pause must still block a different Member from first-time promotion.
    const pausedNewMember = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(pausedNewMember.status, 503);
    assert.equal((await pausedNewMember.json()).error.code, 'SYSTEM_PAUSED');
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // The deployment-wide shared-key budget must survive fresh accounts and IPs.
    const distributedMembers = Array.from({ length: 9 }, () => ({
      id: randomUUID(),
      email: `qa-owner-distributed-${randomUUID()}@example.test`,
      token: randomBytes(32).toString('hex')
    }));
    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES
      ${distributedMembers.map((member,index) =>
        `(${sqlLiteral(member.id)},${sqlLiteral(member.email)},'QA Distributed Member ${index}','local-integration-only','user','ACTIVE')`
      ).join(',')};
      INSERT INTO sessions (token_hash,user_id,expires_at) VALUES
      ${distributedMembers.map(member =>
        `(${sqlLiteral(hash(member.token))},${sqlLiteral(member.id)},${sqlLiteral(expiresAt)})`
      ).join(',')};
    `);
    const distributedAttempts = await Promise.all(distributedMembers.map(async (member,index) => ({
      member,
      index,
      response: await bootstrap(`biner_session=${member.token}`,
        'incorrect-bootstrap-key-that-is-long-enough', `203.0.113.${120 + index}`)
    })));
    assert.equal(distributedAttempts.filter(item => item.response.status === 403).length, 9);
    assert.equal(distributedAttempts.filter(item => item.response.status === 429).length, 0);
    const sharedAttemptCount = queryIsolatedRows(
      "SELECT COUNT(*) AS count FROM auth_attempts WHERE key='owner-bootstrap:shared:v1'"
    )[0];
    assert.equal(Number(sharedAttemptCount.count), 0);
    const distributedCorrectKey = await bootstrap(
      `biner_session=${distributedMembers[8].token}`,
      BOOTSTRAP_KEY,
      '203.0.113.128'
    );
    assert.equal(distributedCorrectKey.status, 409, await distributedCorrectKey.clone().text());
    assert.equal((await distributedCorrectKey.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    runIsolatedSql("DELETE FROM auth_attempts WHERE key LIKE 'owner-bootstrap:%';");

    // A concurrent burst must admit exactly eight guesses and reject the rest atomically.
    const burst = await Promise.all(Array.from({ length: 24 }, () =>
      bootstrap(memberCookie, 'incorrect-bootstrap-key-that-is-long-enough')
    ));
    const burstStatuses = burst.map(response => response.status);
    assert.equal(burstStatuses.filter(status => status === 403).length, 8);
    assert.equal(burstStatuses.filter(status => status === 429).length, 16);
    const burstBodies = await Promise.all(burst.map(response => response.json()));
    assert.equal(burstBodies.filter(body => body.error?.code === 'INVALID_BOOTSTRAP_KEY').length, 8);
    assert.equal(burstBodies.filter(body => body.error?.code === 'RATE_LIMITED').length, 16);
    const attemptRows = queryIsolatedRows(`
      SELECT key,attempts,blocked_until FROM auth_attempts
      WHERE key IN (
        ${sqlLiteral('owner-bootstrap:ip:' + bootstrapIp)},
        ${sqlLiteral('owner-bootstrap:user:' + memberId)}
      )
      ORDER BY key
    `);
    assert.equal(attemptRows.length, 2);
    assert.ok(attemptRows.every(row => Number(row.attempts) === 8));
    assert.ok(attemptRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const throttled = await bootstrap(memberCookie, BOOTSTRAP_KEY);
    assert.equal(throttled.status, 429);
    assert.equal((await throttled.json()).error.code, 'RATE_LIMITED');

    // A different Member cannot take over the singleton guard, even from another IP.
    const mismatched = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(mismatched.status, 409);
    assert.equal((await mismatched.json()).error.code, 'OWNER_ALREADY_INITIALIZED');

    const finalState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(secondMemberId)}) AS second_role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS owner_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action IN ('OWNER_BOOTSTRAPPED','OWNER_BOOTSTRAP_SESSION_RECOVERED')) AS owner_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(secondMemberId)}) AS second_audits
    `)[0];
    assert.equal(finalState.second_role, 'user');
    assert.equal(Number(finalState.guard_count), 1);
    assert.equal(Number(finalState.owner_sessions), 4);
    assert.equal(Number(finalState.owner_audits), 3);
    assert.equal(Number(finalState.second_audits), 0);
  } finally {
    await stopWorker(worker);
    // Discard the disposable D1 state as a unit. Immutable audit/ledger rows
    // are preserved; cleanup DML is intentionally unnecessary.
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('dedicated Owner login creates and reuses one guarded account on isolated local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const queryLocalRows = sql => queryRows(sql, persistTo);
  const runLocalSql = sql => runSql(sql, tempDir, persistTo);
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const ownerUsername = 'qa-dedicated-owner';
  const ownerPassword = 'local-only-dedicated-owner-password';
  let worker;
  let workerOutput = '';

  const login = async () => fetch(`${baseUrl}/api/owner/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
    body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
  });

  try {
    const initial = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count")[0];
    assert.equal(Number(initial.owner_count), 0, 'isolated local D1 starts without an Owner');
    assert.equal(Number(initial.guard_count), 0, 'isolated local D1 starts without owner_guard');

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`OWNER_USERNAME:${ownerUsername}`,
      '--var',`OWNER_PASSWORD:${ownerPassword}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const first = await login();
    assert.equal(first.status, 200, await first.clone().text());
    const firstBody = await first.json();
    assert.equal(firstBody.user.role, 'owner');
    const ownerId = firstBody.user.id;
    let state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 1);
    assert.equal(Number(state.login_audits), 1);

    const second = await login();
    assert.equal(second.status, 200, await second.clone().text());
    assert.equal((await second.json()).user.id, ownerId);
    state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 2);
    assert.equal(Number(state.login_audits), 2);

    // Atomic admission must cap a concurrent control-login burst at eight guesses.
    const failedLogins = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
      body: JSON.stringify({ username: ownerUsername, password: 'incorrect-local-owner-password' })
    })));
    const failedStatuses = failedLogins.map(response => response.status);
    assert.equal(failedStatuses.filter(status => status === 401).length, 8);
    assert.equal(failedStatuses.filter(status => status === 429).length, 16);
    const limiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('control-login:ip:owner:203.0.113.199') + ',' +
      sqlLiteral('control-login:user:owner:' + ownerUsername.toLowerCase()) + ') ORDER BY key'
    );
    assert.equal(limiterRows.length, 2);
    assert.ok(limiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(limiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateIpAttempt = await fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
      body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
    });
    assert.equal(alternateIpAttempt.status, 200, await alternateIpAttempt.clone().text());
    assert.equal((await alternateIpAttempt.json()).user.id, ownerId);
    const alternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('control-login:ip:owner:203.0.113.200')
    )[0];
    assert.equal(Number(alternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const afterFailedBurst = queryLocalRows(
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, " +
      "(SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner, " +
      "(SELECT COUNT(*) FROM sessions WHERE user_id=" + sqlLiteral(ownerId) + ") AS session_count, " +
      "(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(ownerId) + " AND action='OWNER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(afterFailedBurst.owner_count), 1);
    assert.equal(afterFailedBurst.guard_owner, ownerId);
    assert.equal(Number(afterFailedBurst.session_count), 3);
    assert.equal(Number(afterFailedBurst.login_audits), 3);

    // Register one synthetic Member in local D1, then verify duplicate registration throttling.
    const memberPhone = '081234567890';
    const memberEmail = 'gate0-qa-member@biner.invalid';
    const memberPassword = 'local-only-member-password';
    const memberRegistration = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.210' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(memberRegistration.status, 201, await memberRegistration.clone().text());
    const memberBody = await memberRegistration.json();
    const memberId = memberBody.user.id;

    // Reusing one registered email with fresh phone numbers and IPs must still
    // consume the same email-specific registration budget.
    const emailAliasAttempts = await Promise.all(Array.from({ length: 9 }, (_,index) => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.' + (220 + index) },
      body: JSON.stringify({
        phone: '08123456789' + (index + 1),
        email: memberEmail,
        password: memberPassword,
        displayName: 'QA Email Alias Attempt'
      })
    })));
    assert.equal(emailAliasAttempts.filter(response => response.status === 409).length, 8);
    assert.equal(emailAliasAttempts.filter(response => response.status === 429).length, 1);
    const emailBudget = queryLocalRows(
      'SELECT attempts,blocked_until FROM auth_attempts WHERE key=' + sqlLiteral('register:email:' + memberEmail)
    )[0];
    assert.equal(Number(emailBudget.attempts), 8);
    assert.ok(Number(emailBudget.blocked_until) > Math.floor(Date.now() / 1000));
    const rejectedEmailAlias = emailAliasAttempts.find(response => response.status === 429);
    const rejectedAliasIndex = emailAliasAttempts.indexOf(rejectedEmailAlias);
    const rejectedAliasCounters = queryLocalRows(
      'SELECT key FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.' + (220 + rejectedAliasIndex)) + ',' +
      sqlLiteral('register:account:08123456789' + (rejectedAliasIndex + 1)) + ')'
    );
    assert.equal(rejectedAliasCounters.length, 0, 'blocked email budget rejects without incrementing the new IP/phone keys');
    runLocalSql("DELETE FROM auth_attempts WHERE key LIKE 'register:%';");

    const duplicateRegistrations = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.211' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    })));
    const duplicateStatuses = duplicateRegistrations.map(response => response.status);
    assert.equal(duplicateStatuses.filter(status => status === 409).length, 8);
    assert.equal(duplicateStatuses.filter(status => status === 429).length, 16);
    const registrationLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.211') + ',' +
      sqlLiteral('register:account:' + memberPhone) + ',' +
      sqlLiteral('register:email:' + memberEmail) + ') ORDER BY key'
    );
    assert.equal(registrationLimiterRows.length, 3);
    assert.ok(registrationLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(registrationLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateRegistrationIp = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.212' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(alternateRegistrationIp.status, 429);
    const registrationAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('register:ip:203.0.113.212')
    )[0];
    assert.equal(Number(registrationAlternateIpCounter.count), 0);
    const memberLoginAttempts = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.213' },
      body: JSON.stringify({ identifier: memberPhone, password: 'incorrect-local-member-password' })
    })));
    const memberLoginStatuses = memberLoginAttempts.map(response => response.status);
    assert.equal(memberLoginStatuses.filter(status => status === 401).length, 8);
    assert.equal(memberLoginStatuses.filter(status => status === 429).length, 16);
    const memberLoginLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('login:ip:203.0.113.213') + ',' +
      sqlLiteral('login:account:' + memberId) + ') ORDER BY key'
    );
    assert.equal(memberLoginLimiterRows.length, 2);
    assert.ok(memberLoginLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(memberLoginLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateMemberLoginIp = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.214' },
      body: JSON.stringify({ identifier: memberEmail, password: memberPassword })
    });
    assert.equal(alternateMemberLoginIp.status, 200, await alternateMemberLoginIp.clone().text());
    assert.equal((await alternateMemberLoginIp.json()).user.id, memberId);
    const memberLoginAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('login:ip:203.0.113.214')
    )[0];
    assert.equal(Number(memberLoginAlternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const memberState = queryLocalRows(
      'SELECT ' +
      "(SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(memberId) + " AND role='user') AS member_count, " +
      '(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberId) + ') AS session_count, ' +
      '(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=' + sqlLiteral(memberId) + " AND action='USER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(memberState.member_count), 1);
    assert.equal(Number(memberState.session_count), 2);
    assert.equal(Number(memberState.login_audits), 1);
  } finally {
    await stopWorker(worker);
    // The isolated persistence directory is discarded as a whole. Audit logs
    // are intentionally immutable and are not deleted by test cleanup.
    await rm(tempDir, { recursive: true, force: true });
  }
});
 + memberSalt.toString('base64') + '
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let originalPaused = 0;
  const bootstrapIp = '203.0.113.77';
  const secondMemberIp = '203.0.113.88';

  try {
    await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES
        (${sqlLiteral(memberId)},${sqlLiteral(memberEmail)},'QA Owner Bootstrap A','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(secondMemberId)},${sqlLiteral(secondEmail)},'QA Owner Bootstrap B','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(legacyOwnerId)},${sqlLiteral(legacyOwnerEmail)},'QA Legacy Owner','local-integration-only','owner','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES
        (${sqlLiteral(hash(memberToken))},${sqlLiteral(memberId)},${sqlLiteral(expiresAt)}),
        (${sqlLiteral(hash(secondToken))},${sqlLiteral(secondMemberId)},${sqlLiteral(expiresAt)});
    `);

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`BINER_BOOTSTRAP_KEY:${BOOTSTRAP_KEY}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const memberCookie = `biner_session=${memberToken}`;
    const secondMemberCookie = `biner_session=${secondToken}`;
    originalPaused = Number(queryIsolatedRows('SELECT is_paused FROM system_control WHERE singleton_id=1')[0]?.is_paused || 0);
    const bootstrap = (cookie, key = BOOTSTRAP_KEY, ip = bootstrapIp) => fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, 'cf-connecting-ip': ip },
      body: JSON.stringify({ bootstrapKey: key })
    });

    // Pause must block first-time promotion.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedInitial = await bootstrap(memberCookie);
    assert.equal(pausedInitial.status, 503);
    assert.equal((await pausedInitial.json()).error.code, 'SYSTEM_PAUSED');
    const beforePromotion = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count
    `)[0];
    assert.equal(beforePromotion.role, 'user');
    assert.equal(Number(beforePromotion.guard_count), 0);
    assert.equal(Number(beforePromotion.session_count), 1);
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // A legacy Owner created through controlLogin may exist without owner_guard.
    // A Member with the bootstrap key must not create a second Owner in that state.
    const legacyOwnerAttempt = await bootstrap(memberCookie);
    assert.equal(legacyOwnerAttempt.status, 409);
    assert.equal((await legacyOwnerAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const legacyOwnerState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS member_role,
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS member_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)}) AS member_audits
    `)[0];
    assert.equal(legacyOwnerState.member_role, 'user');
    assert.equal(Number(legacyOwnerState.owner_count), 1);
    assert.equal(Number(legacyOwnerState.guard_count), 0);
    assert.equal(Number(legacyOwnerState.member_sessions), 1);
    assert.equal(Number(legacyOwnerState.member_audits), 0);
    runIsolatedSql(`DELETE FROM users WHERE id=${sqlLiteral(legacyOwnerId)};`);

    // First request promotes the Member. Intentionally discard its Owner cookie,
    // simulating a committed batch with a lost HTTP response.
    const first = await bootstrap(memberCookie);
    assert.equal(first.status, 200, await first.text());
    const firstOwner = ownerCookie(first);

    const firstState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits
    `)[0];
    assert.equal(firstState.role, 'owner');
    assert.equal(firstState.owner_id, memberId);
    assert.equal(Number(firstState.session_count), 2);
    assert.equal(Number(firstState.bootstrap_audits), 1);

    // The retained Member session is reserved for Owner recovery, not Member APIs.
    const memberApiDenied = await fetch(`${baseUrl}/api/notifications`, { headers: { cookie: memberCookie } });
    assert.equal(memberApiDenied.status, 403);
    assert.equal((await memberApiDenied.json()).error.code, 'FORBIDDEN');

    // Retry with the original Member cookie, not the discarded first Owner cookie.
    const recovered = await bootstrap(memberCookie);
    assert.equal(recovered.status, 200, await recovered.text());
    const secondOwner = ownerCookie(recovered);
    assert.notEqual(secondOwner.token, firstOwner.token);

    const ownerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: secondOwner.cookie } });
    assert.equal(ownerLogin.status, 200);
    assert.equal((await ownerLogin.json()).authenticated, true);

    const recoveredState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAP_SESSION_RECOVERED') AS recovery_audits
    `)[0];
    assert.equal(recoveredState.role, 'owner');
    assert.equal(recoveredState.owner_id, memberId);
    assert.equal(Number(recoveredState.guard_count), 1);
    assert.equal(Number(recoveredState.session_count), 3);
    assert.equal(Number(recoveredState.bootstrap_audits), 1);
    assert.equal(Number(recoveredState.recovery_audits), 1);

    // Same-Owner recovery remains available while the system is paused.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedRecovery = await bootstrap(memberCookie);
    assert.equal(pausedRecovery.status, 200, await pausedRecovery.text());
    const pausedOwner = ownerCookie(pausedRecovery);
    const pausedOwnerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: pausedOwner.cookie } });
    assert.equal(pausedOwnerLogin.status, 200);
    assert.equal((await pausedOwnerLogin.json()).authenticated, true);

    // The same pause must still block a different Member from first-time promotion.
    const pausedNewMember = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(pausedNewMember.status, 503);
    assert.equal((await pausedNewMember.json()).error.code, 'SYSTEM_PAUSED');
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // The deployment-wide shared-key budget must survive fresh accounts and IPs.
    const distributedMembers = Array.from({ length: 9 }, () => ({
      id: randomUUID(),
      email: `qa-owner-distributed-${randomUUID()}@example.test`,
      token: randomBytes(32).toString('hex')
    }));
    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES
      ${distributedMembers.map((member,index) =>
        `(${sqlLiteral(member.id)},${sqlLiteral(member.email)},'QA Distributed Member ${index}','local-integration-only','user','ACTIVE')`
      ).join(',')};
      INSERT INTO sessions (token_hash,user_id,expires_at) VALUES
      ${distributedMembers.map(member =>
        `(${sqlLiteral(hash(member.token))},${sqlLiteral(member.id)},${sqlLiteral(expiresAt)})`
      ).join(',')};
    `);
    const distributedAttempts = await Promise.all(distributedMembers.map(async (member,index) => ({
      member,
      index,
      response: await bootstrap(`biner_session=${member.token}`,
        'incorrect-bootstrap-key-that-is-long-enough', `203.0.113.${120 + index}`)
    })));
    assert.equal(distributedAttempts.filter(item => item.response.status === 403).length, 9);
    assert.equal(distributedAttempts.filter(item => item.response.status === 429).length, 0);
    const sharedAttemptCount = queryIsolatedRows(
      "SELECT COUNT(*) AS count FROM auth_attempts WHERE key='owner-bootstrap:shared:v1'"
    )[0];
    assert.equal(Number(sharedAttemptCount.count), 0);
    const distributedCorrectKey = await bootstrap(
      `biner_session=${distributedMembers[8].token}`,
      BOOTSTRAP_KEY,
      '203.0.113.128'
    );
    assert.equal(distributedCorrectKey.status, 409, await distributedCorrectKey.clone().text());
    assert.equal((await distributedCorrectKey.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    runIsolatedSql("DELETE FROM auth_attempts WHERE key LIKE 'owner-bootstrap:%';");

    // A concurrent burst must admit exactly eight guesses and reject the rest atomically.
    const burst = await Promise.all(Array.from({ length: 24 }, () =>
      bootstrap(memberCookie, 'incorrect-bootstrap-key-that-is-long-enough')
    ));
    const burstStatuses = burst.map(response => response.status);
    assert.equal(burstStatuses.filter(status => status === 403).length, 8);
    assert.equal(burstStatuses.filter(status => status === 429).length, 16);
    const burstBodies = await Promise.all(burst.map(response => response.json()));
    assert.equal(burstBodies.filter(body => body.error?.code === 'INVALID_BOOTSTRAP_KEY').length, 8);
    assert.equal(burstBodies.filter(body => body.error?.code === 'RATE_LIMITED').length, 16);
    const attemptRows = queryIsolatedRows(`
      SELECT key,attempts,blocked_until FROM auth_attempts
      WHERE key IN (
        ${sqlLiteral('owner-bootstrap:ip:' + bootstrapIp)},
        ${sqlLiteral('owner-bootstrap:user:' + memberId)}
      )
      ORDER BY key
    `);
    assert.equal(attemptRows.length, 2);
    assert.ok(attemptRows.every(row => Number(row.attempts) === 8));
    assert.ok(attemptRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const throttled = await bootstrap(memberCookie, BOOTSTRAP_KEY);
    assert.equal(throttled.status, 429);
    assert.equal((await throttled.json()).error.code, 'RATE_LIMITED');

    // A different Member cannot take over the singleton guard, even from another IP.
    const mismatched = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(mismatched.status, 409);
    assert.equal((await mismatched.json()).error.code, 'OWNER_ALREADY_INITIALIZED');

    const finalState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(secondMemberId)}) AS second_role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS owner_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action IN ('OWNER_BOOTSTRAPPED','OWNER_BOOTSTRAP_SESSION_RECOVERED')) AS owner_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(secondMemberId)}) AS second_audits
    `)[0];
    assert.equal(finalState.second_role, 'user');
    assert.equal(Number(finalState.guard_count), 1);
    assert.equal(Number(finalState.owner_sessions), 4);
    assert.equal(Number(finalState.owner_audits), 3);
    assert.equal(Number(finalState.second_audits), 0);
  } finally {
    await stopWorker(worker);
    // Discard the disposable D1 state as a unit. Immutable audit/ledger rows
    // are preserved; cleanup DML is intentionally unnecessary.
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('dedicated Owner login creates and reuses one guarded account on isolated local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const queryLocalRows = sql => queryRows(sql, persistTo);
  const runLocalSql = sql => runSql(sql, tempDir, persistTo);
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const ownerUsername = 'qa-dedicated-owner';
  const ownerPassword = 'local-only-dedicated-owner-password';
  let worker;
  let workerOutput = '';

  const login = async () => fetch(`${baseUrl}/api/owner/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
    body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
  });

  try {
    const initial = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count")[0];
    assert.equal(Number(initial.owner_count), 0, 'isolated local D1 starts without an Owner');
    assert.equal(Number(initial.guard_count), 0, 'isolated local D1 starts without owner_guard');

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`OWNER_USERNAME:${ownerUsername}`,
      '--var',`OWNER_PASSWORD:${ownerPassword}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const first = await login();
    assert.equal(first.status, 200, await first.clone().text());
    const firstBody = await first.json();
    assert.equal(firstBody.user.role, 'owner');
    const ownerId = firstBody.user.id;
    let state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 1);
    assert.equal(Number(state.login_audits), 1);

    const second = await login();
    assert.equal(second.status, 200, await second.clone().text());
    assert.equal((await second.json()).user.id, ownerId);
    state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 2);
    assert.equal(Number(state.login_audits), 2);

    // Atomic admission must cap a concurrent control-login burst at eight guesses.
    const failedLogins = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
      body: JSON.stringify({ username: ownerUsername, password: 'incorrect-local-owner-password' })
    })));
    const failedStatuses = failedLogins.map(response => response.status);
    assert.equal(failedStatuses.filter(status => status === 401).length, 8);
    assert.equal(failedStatuses.filter(status => status === 429).length, 16);
    const limiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('control-login:ip:owner:203.0.113.199') + ',' +
      sqlLiteral('control-login:user:owner:' + ownerUsername.toLowerCase()) + ') ORDER BY key'
    );
    assert.equal(limiterRows.length, 2);
    assert.ok(limiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(limiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateIpAttempt = await fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
      body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
    });
    assert.equal(alternateIpAttempt.status, 200, await alternateIpAttempt.clone().text());
    assert.equal((await alternateIpAttempt.json()).user.id, ownerId);
    const alternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('control-login:ip:owner:203.0.113.200')
    )[0];
    assert.equal(Number(alternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const afterFailedBurst = queryLocalRows(
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, " +
      "(SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner, " +
      "(SELECT COUNT(*) FROM sessions WHERE user_id=" + sqlLiteral(ownerId) + ") AS session_count, " +
      "(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(ownerId) + " AND action='OWNER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(afterFailedBurst.owner_count), 1);
    assert.equal(afterFailedBurst.guard_owner, ownerId);
    assert.equal(Number(afterFailedBurst.session_count), 3);
    assert.equal(Number(afterFailedBurst.login_audits), 3);

    // Register one synthetic Member in local D1, then verify duplicate registration throttling.
    const memberPhone = '081234567890';
    const memberEmail = 'gate0-qa-member@biner.invalid';
    const memberPassword = 'local-only-member-password';
    const memberRegistration = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.210' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(memberRegistration.status, 201, await memberRegistration.clone().text());
    const memberBody = await memberRegistration.json();
    const memberId = memberBody.user.id;

    // Reusing one registered email with fresh phone numbers and IPs must still
    // consume the same email-specific registration budget.
    const emailAliasAttempts = await Promise.all(Array.from({ length: 9 }, (_,index) => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.' + (220 + index) },
      body: JSON.stringify({
        phone: '08123456789' + (index + 1),
        email: memberEmail,
        password: memberPassword,
        displayName: 'QA Email Alias Attempt'
      })
    })));
    assert.equal(emailAliasAttempts.filter(response => response.status === 409).length, 8);
    assert.equal(emailAliasAttempts.filter(response => response.status === 429).length, 1);
    const emailBudget = queryLocalRows(
      'SELECT attempts,blocked_until FROM auth_attempts WHERE key=' + sqlLiteral('register:email:' + memberEmail)
    )[0];
    assert.equal(Number(emailBudget.attempts), 8);
    assert.ok(Number(emailBudget.blocked_until) > Math.floor(Date.now() / 1000));
    const rejectedEmailAlias = emailAliasAttempts.find(response => response.status === 429);
    const rejectedAliasIndex = emailAliasAttempts.indexOf(rejectedEmailAlias);
    const rejectedAliasCounters = queryLocalRows(
      'SELECT key FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.' + (220 + rejectedAliasIndex)) + ',' +
      sqlLiteral('register:account:08123456789' + (rejectedAliasIndex + 1)) + ')'
    );
    assert.equal(rejectedAliasCounters.length, 0, 'blocked email budget rejects without incrementing the new IP/phone keys');
    runLocalSql("DELETE FROM auth_attempts WHERE key LIKE 'register:%';");

    const duplicateRegistrations = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.211' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    })));
    const duplicateStatuses = duplicateRegistrations.map(response => response.status);
    assert.equal(duplicateStatuses.filter(status => status === 409).length, 8);
    assert.equal(duplicateStatuses.filter(status => status === 429).length, 16);
    const registrationLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.211') + ',' +
      sqlLiteral('register:account:' + memberPhone) + ',' +
      sqlLiteral('register:email:' + memberEmail) + ') ORDER BY key'
    );
    assert.equal(registrationLimiterRows.length, 3);
    assert.ok(registrationLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(registrationLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateRegistrationIp = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.212' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(alternateRegistrationIp.status, 429);
    const registrationAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('register:ip:203.0.113.212')
    )[0];
    assert.equal(Number(registrationAlternateIpCounter.count), 0);
    const memberLoginAttempts = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.213' },
      body: JSON.stringify({ identifier: memberPhone, password: 'incorrect-local-member-password' })
    })));
    const memberLoginStatuses = memberLoginAttempts.map(response => response.status);
    assert.equal(memberLoginStatuses.filter(status => status === 401).length, 8);
    assert.equal(memberLoginStatuses.filter(status => status === 429).length, 16);
    const memberLoginLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('login:ip:203.0.113.213') + ',' +
      sqlLiteral('login:account:' + memberId) + ') ORDER BY key'
    );
    assert.equal(memberLoginLimiterRows.length, 2);
    assert.ok(memberLoginLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(memberLoginLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateMemberLoginIp = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.214' },
      body: JSON.stringify({ identifier: memberEmail, password: memberPassword })
    });
    assert.equal(alternateMemberLoginIp.status, 200, await alternateMemberLoginIp.clone().text());
    assert.equal((await alternateMemberLoginIp.json()).user.id, memberId);
    const memberLoginAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('login:ip:203.0.113.214')
    )[0];
    assert.equal(Number(memberLoginAlternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const memberState = queryLocalRows(
      'SELECT ' +
      "(SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(memberId) + " AND role='user') AS member_count, " +
      '(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberId) + ') AS session_count, ' +
      '(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=' + sqlLiteral(memberId) + " AND action='USER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(memberState.member_count), 1);
    assert.equal(Number(memberState.session_count), 2);
    assert.equal(Number(memberState.login_audits), 1);
  } finally {
    await stopWorker(worker);
    // The isolated persistence directory is discarded as a whole. Audit logs
    // are intentionally immutable and are not deleted by test cleanup.
    await rm(tempDir, { recursive: true, force: true });
  }
});
 + pbkdf2Sync(memberLoginPassword, memberSalt, 100000, 32, 'sha256').toString('base64');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let originalPaused = 0;
  const bootstrapIp = '203.0.113.77';
  const secondMemberIp = '203.0.113.88';

  try {
    await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES
        (${sqlLiteral(memberId)},${sqlLiteral(memberEmail)},'QA Owner Bootstrap A','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(secondMemberId)},${sqlLiteral(secondEmail)},'QA Owner Bootstrap B','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(legacyOwnerId)},${sqlLiteral(legacyOwnerEmail)},'QA Legacy Owner','local-integration-only','owner','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES
        (${sqlLiteral(hash(memberToken))},${sqlLiteral(memberId)},${sqlLiteral(expiresAt)}),
        (${sqlLiteral(hash(secondToken))},${sqlLiteral(secondMemberId)},${sqlLiteral(expiresAt)});
    `);

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`BINER_BOOTSTRAP_KEY:${BOOTSTRAP_KEY}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const memberCookie = `biner_session=${memberToken}`;
    const secondMemberCookie = `biner_session=${secondToken}`;
    originalPaused = Number(queryIsolatedRows('SELECT is_paused FROM system_control WHERE singleton_id=1')[0]?.is_paused || 0);
    const bootstrap = (cookie, key = BOOTSTRAP_KEY, ip = bootstrapIp) => fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, 'cf-connecting-ip': ip },
      body: JSON.stringify({ bootstrapKey: key })
    });

    // Pause must block first-time promotion.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedInitial = await bootstrap(memberCookie);
    assert.equal(pausedInitial.status, 503);
    assert.equal((await pausedInitial.json()).error.code, 'SYSTEM_PAUSED');
    const beforePromotion = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count
    `)[0];
    assert.equal(beforePromotion.role, 'user');
    assert.equal(Number(beforePromotion.guard_count), 0);
    assert.equal(Number(beforePromotion.session_count), 1);
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // A legacy Owner created through controlLogin may exist without owner_guard.
    // A Member with the bootstrap key must not create a second Owner in that state.
    const legacyOwnerAttempt = await bootstrap(memberCookie);
    assert.equal(legacyOwnerAttempt.status, 409);
    assert.equal((await legacyOwnerAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const legacyOwnerState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS member_role,
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS member_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)}) AS member_audits
    `)[0];
    assert.equal(legacyOwnerState.member_role, 'user');
    assert.equal(Number(legacyOwnerState.owner_count), 1);
    assert.equal(Number(legacyOwnerState.guard_count), 0);
    assert.equal(Number(legacyOwnerState.member_sessions), 1);
    assert.equal(Number(legacyOwnerState.member_audits), 0);
    runIsolatedSql(`DELETE FROM users WHERE id=${sqlLiteral(legacyOwnerId)};`);

    // First request promotes the Member. Intentionally discard its Owner cookie,
    // simulating a committed batch with a lost HTTP response.
    const first = await bootstrap(memberCookie);
    assert.equal(first.status, 200, await first.text());
    const firstOwner = ownerCookie(first);

    const firstState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits
    `)[0];
    assert.equal(firstState.role, 'owner');
    assert.equal(firstState.owner_id, memberId);
    assert.equal(Number(firstState.session_count), 2);
    assert.equal(Number(firstState.bootstrap_audits), 1);

    // The retained Member session is reserved for Owner recovery, not Member APIs.
    const memberApiDenied = await fetch(`${baseUrl}/api/notifications`, { headers: { cookie: memberCookie } });
    assert.equal(memberApiDenied.status, 403);
    assert.equal((await memberApiDenied.json()).error.code, 'FORBIDDEN');

    // Retry with the original Member cookie, not the discarded first Owner cookie.
    const recovered = await bootstrap(memberCookie);
    assert.equal(recovered.status, 200, await recovered.text());
    const secondOwner = ownerCookie(recovered);
    assert.notEqual(secondOwner.token, firstOwner.token);

    const ownerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: secondOwner.cookie } });
    assert.equal(ownerLogin.status, 200);
    assert.equal((await ownerLogin.json()).authenticated, true);

    const recoveredState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS owner_id,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAPPED') AS bootstrap_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action='OWNER_BOOTSTRAP_SESSION_RECOVERED') AS recovery_audits
    `)[0];
    assert.equal(recoveredState.role, 'owner');
    assert.equal(recoveredState.owner_id, memberId);
    assert.equal(Number(recoveredState.guard_count), 1);
    assert.equal(Number(recoveredState.session_count), 3);
    assert.equal(Number(recoveredState.bootstrap_audits), 1);
    assert.equal(Number(recoveredState.recovery_audits), 1);

    // Same-Owner recovery remains available while the system is paused.
    runIsolatedSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;');
    const pausedRecovery = await bootstrap(memberCookie);
    assert.equal(pausedRecovery.status, 200, await pausedRecovery.text());
    const pausedOwner = ownerCookie(pausedRecovery);
    const pausedOwnerLogin = await fetch(`${baseUrl}/api/owner/login`, { headers: { cookie: pausedOwner.cookie } });
    assert.equal(pausedOwnerLogin.status, 200);
    assert.equal((await pausedOwnerLogin.json()).authenticated, true);

    // The same pause must still block a different Member from first-time promotion.
    const pausedNewMember = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(pausedNewMember.status, 503);
    assert.equal((await pausedNewMember.json()).error.code, 'SYSTEM_PAUSED');
    runIsolatedSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`);

    // The deployment-wide shared-key budget must survive fresh accounts and IPs.
    const distributedMembers = Array.from({ length: 9 }, () => ({
      id: randomUUID(),
      email: `qa-owner-distributed-${randomUUID()}@example.test`,
      token: randomBytes(32).toString('hex')
    }));
    runIsolatedSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES
      ${distributedMembers.map((member,index) =>
        `(${sqlLiteral(member.id)},${sqlLiteral(member.email)},'QA Distributed Member ${index}','local-integration-only','user','ACTIVE')`
      ).join(',')};
      INSERT INTO sessions (token_hash,user_id,expires_at) VALUES
      ${distributedMembers.map(member =>
        `(${sqlLiteral(hash(member.token))},${sqlLiteral(member.id)},${sqlLiteral(expiresAt)})`
      ).join(',')};
    `);
    const distributedAttempts = await Promise.all(distributedMembers.map(async (member,index) => ({
      member,
      index,
      response: await bootstrap(`biner_session=${member.token}`,
        'incorrect-bootstrap-key-that-is-long-enough', `203.0.113.${120 + index}`)
    })));
    assert.equal(distributedAttempts.filter(item => item.response.status === 403).length, 9);
    assert.equal(distributedAttempts.filter(item => item.response.status === 429).length, 0);
    const sharedAttemptCount = queryIsolatedRows(
      "SELECT COUNT(*) AS count FROM auth_attempts WHERE key='owner-bootstrap:shared:v1'"
    )[0];
    assert.equal(Number(sharedAttemptCount.count), 0);
    const distributedCorrectKey = await bootstrap(
      `biner_session=${distributedMembers[8].token}`,
      BOOTSTRAP_KEY,
      '203.0.113.128'
    );
    assert.equal(distributedCorrectKey.status, 409, await distributedCorrectKey.clone().text());
    assert.equal((await distributedCorrectKey.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    runIsolatedSql("DELETE FROM auth_attempts WHERE key LIKE 'owner-bootstrap:%';");

    // A concurrent burst must admit exactly eight guesses and reject the rest atomically.
    const burst = await Promise.all(Array.from({ length: 24 }, () =>
      bootstrap(memberCookie, 'incorrect-bootstrap-key-that-is-long-enough')
    ));
    const burstStatuses = burst.map(response => response.status);
    assert.equal(burstStatuses.filter(status => status === 403).length, 8);
    assert.equal(burstStatuses.filter(status => status === 429).length, 16);
    const burstBodies = await Promise.all(burst.map(response => response.json()));
    assert.equal(burstBodies.filter(body => body.error?.code === 'INVALID_BOOTSTRAP_KEY').length, 8);
    assert.equal(burstBodies.filter(body => body.error?.code === 'RATE_LIMITED').length, 16);
    const attemptRows = queryIsolatedRows(`
      SELECT key,attempts,blocked_until FROM auth_attempts
      WHERE key IN (
        ${sqlLiteral('owner-bootstrap:ip:' + bootstrapIp)},
        ${sqlLiteral('owner-bootstrap:user:' + memberId)}
      )
      ORDER BY key
    `);
    assert.equal(attemptRows.length, 2);
    assert.ok(attemptRows.every(row => Number(row.attempts) === 8));
    assert.ok(attemptRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const throttled = await bootstrap(memberCookie, BOOTSTRAP_KEY);
    assert.equal(throttled.status, 429);
    assert.equal((await throttled.json()).error.code, 'RATE_LIMITED');

    // A different Member cannot take over the singleton guard, even from another IP.
    const mismatched = await bootstrap(secondMemberCookie, BOOTSTRAP_KEY, secondMemberIp);
    assert.equal(mismatched.status, 409);
    assert.equal((await mismatched.json()).error.code, 'OWNER_ALREADY_INITIALIZED');

    const finalState = queryIsolatedRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(secondMemberId)}) AS second_role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS owner_sessions,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(memberId)} AND action IN ('OWNER_BOOTSTRAPPED','OWNER_BOOTSTRAP_SESSION_RECOVERED')) AS owner_audits,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(secondMemberId)}) AS second_audits
    `)[0];
    assert.equal(finalState.second_role, 'user');
    assert.equal(Number(finalState.guard_count), 1);
    assert.equal(Number(finalState.owner_sessions), 4);
    assert.equal(Number(finalState.owner_audits), 3);
    assert.equal(Number(finalState.second_audits), 0);
  } finally {
    await stopWorker(worker);
    // Discard the disposable D1 state as a unit. Immutable audit/ledger rows
    // are preserved; cleanup DML is intentionally unnecessary.
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('dedicated Owner login creates and reuses one guarded account on isolated local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const queryLocalRows = sql => queryRows(sql, persistTo);
  const runLocalSql = sql => runSql(sql, tempDir, persistTo);
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const ownerUsername = 'qa-dedicated-owner';
  const ownerPassword = 'local-only-dedicated-owner-password';
  let worker;
  let workerOutput = '';

  const login = async () => fetch(`${baseUrl}/api/owner/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
    body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
  });

  try {
    const initial = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count")[0];
    assert.equal(Number(initial.owner_count), 0, 'isolated local D1 starts without an Owner');
    assert.equal(Number(initial.guard_count), 0, 'isolated local D1 starts without owner_guard');

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistTo,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var',`OWNER_USERNAME:${ownerUsername}`,
      '--var',`OWNER_PASSWORD:${ownerPassword}`
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore','pipe','pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const first = await login();
    assert.equal(first.status, 200, await first.clone().text());
    const firstBody = await first.json();
    assert.equal(firstBody.user.role, 'owner');
    const ownerId = firstBody.user.id;
    let state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 1);
    assert.equal(Number(state.login_audits), 1);

    const second = await login();
    assert.equal(second.status, 200, await second.clone().text());
    assert.equal((await second.json()).user.id, ownerId);
    state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(ownerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(ownerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, ownerId);
    assert.equal(Number(state.session_count), 2);
    assert.equal(Number(state.login_audits), 2);

    // Atomic admission must cap a concurrent control-login burst at eight guesses.
    const failedLogins = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.199' },
      body: JSON.stringify({ username: ownerUsername, password: 'incorrect-local-owner-password' })
    })));
    const failedStatuses = failedLogins.map(response => response.status);
    assert.equal(failedStatuses.filter(status => status === 401).length, 8);
    assert.equal(failedStatuses.filter(status => status === 429).length, 16);
    const limiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('control-login:ip:owner:203.0.113.199') + ',' +
      sqlLiteral('control-login:user:owner:' + ownerUsername.toLowerCase()) + ') ORDER BY key'
    );
    assert.equal(limiterRows.length, 2);
    assert.ok(limiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(limiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateIpAttempt = await fetch(baseUrl + '/api/owner/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
      body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
    });
    assert.equal(alternateIpAttempt.status, 200, await alternateIpAttempt.clone().text());
    assert.equal((await alternateIpAttempt.json()).user.id, ownerId);
    const alternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('control-login:ip:owner:203.0.113.200')
    )[0];
    assert.equal(Number(alternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const afterFailedBurst = queryLocalRows(
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, " +
      "(SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner, " +
      "(SELECT COUNT(*) FROM sessions WHERE user_id=" + sqlLiteral(ownerId) + ") AS session_count, " +
      "(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(ownerId) + " AND action='OWNER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(afterFailedBurst.owner_count), 1);
    assert.equal(afterFailedBurst.guard_owner, ownerId);
    assert.equal(Number(afterFailedBurst.session_count), 3);
    assert.equal(Number(afterFailedBurst.login_audits), 3);

    // Register one synthetic Member in local D1, then verify duplicate registration throttling.
    const memberPhone = '081234567890';
    const memberEmail = 'gate0-qa-member@biner.invalid';
    const memberPassword = 'local-only-member-password';
    const memberRegistration = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.210' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(memberRegistration.status, 201, await memberRegistration.clone().text());
    const memberBody = await memberRegistration.json();
    const memberId = memberBody.user.id;

    // Reusing one registered email with fresh phone numbers and IPs must still
    // consume the same email-specific registration budget.
    const emailAliasAttempts = await Promise.all(Array.from({ length: 9 }, (_,index) => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.' + (220 + index) },
      body: JSON.stringify({
        phone: '08123456789' + (index + 1),
        email: memberEmail,
        password: memberPassword,
        displayName: 'QA Email Alias Attempt'
      })
    })));
    assert.equal(emailAliasAttempts.filter(response => response.status === 409).length, 8);
    assert.equal(emailAliasAttempts.filter(response => response.status === 429).length, 1);
    const emailBudget = queryLocalRows(
      'SELECT attempts,blocked_until FROM auth_attempts WHERE key=' + sqlLiteral('register:email:' + memberEmail)
    )[0];
    assert.equal(Number(emailBudget.attempts), 8);
    assert.ok(Number(emailBudget.blocked_until) > Math.floor(Date.now() / 1000));
    const rejectedEmailAlias = emailAliasAttempts.find(response => response.status === 429);
    const rejectedAliasIndex = emailAliasAttempts.indexOf(rejectedEmailAlias);
    const rejectedAliasCounters = queryLocalRows(
      'SELECT key FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.' + (220 + rejectedAliasIndex)) + ',' +
      sqlLiteral('register:account:08123456789' + (rejectedAliasIndex + 1)) + ')'
    );
    assert.equal(rejectedAliasCounters.length, 0, 'blocked email budget rejects without incrementing the new IP/phone keys');
    runLocalSql("DELETE FROM auth_attempts WHERE key LIKE 'register:%';");

    const duplicateRegistrations = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.211' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    })));
    const duplicateStatuses = duplicateRegistrations.map(response => response.status);
    assert.equal(duplicateStatuses.filter(status => status === 409).length, 8);
    assert.equal(duplicateStatuses.filter(status => status === 429).length, 16);
    const registrationLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('register:ip:203.0.113.211') + ',' +
      sqlLiteral('register:account:' + memberPhone) + ',' +
      sqlLiteral('register:email:' + memberEmail) + ') ORDER BY key'
    );
    assert.equal(registrationLimiterRows.length, 3);
    assert.ok(registrationLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(registrationLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateRegistrationIp = await fetch(baseUrl + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.212' },
      body: JSON.stringify({ phone: memberPhone, email: memberEmail, password: memberPassword, displayName: 'QA Member' })
    });
    assert.equal(alternateRegistrationIp.status, 429);
    const registrationAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('register:ip:203.0.113.212')
    )[0];
    assert.equal(Number(registrationAlternateIpCounter.count), 0);
    const memberLoginAttempts = await Promise.all(Array.from({ length: 24 }, () => fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.213' },
      body: JSON.stringify({ identifier: memberPhone, password: 'incorrect-local-member-password' })
    })));
    const memberLoginStatuses = memberLoginAttempts.map(response => response.status);
    assert.equal(memberLoginStatuses.filter(status => status === 401).length, 8);
    assert.equal(memberLoginStatuses.filter(status => status === 429).length, 16);
    const memberLoginLimiterRows = queryLocalRows(
      'SELECT key,attempts,blocked_until FROM auth_attempts WHERE key IN (' +
      sqlLiteral('login:ip:203.0.113.213') + ',' +
      sqlLiteral('login:account:' + memberId) + ') ORDER BY key'
    );
    assert.equal(memberLoginLimiterRows.length, 2);
    assert.ok(memberLoginLimiterRows.every(row => Number(row.attempts) === 8));
    assert.ok(memberLoginLimiterRows.every(row => Number(row.blocked_until) > Math.floor(Date.now() / 1000)));
    const alternateMemberLoginIp = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.214' },
      body: JSON.stringify({ identifier: memberEmail, password: memberPassword })
    });
    assert.equal(alternateMemberLoginIp.status, 200, await alternateMemberLoginIp.clone().text());
    assert.equal((await alternateMemberLoginIp.json()).user.id, memberId);
    const memberLoginAlternateIpCounter = queryLocalRows(
      'SELECT COUNT(*) AS count FROM auth_attempts WHERE key=' + sqlLiteral('login:ip:203.0.113.214')
    )[0];
    assert.equal(Number(memberLoginAlternateIpCounter.count), 0, 'successful credentials clear their IP attempt counter');
    const memberState = queryLocalRows(
      'SELECT ' +
      "(SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(memberId) + " AND role='user') AS member_count, " +
      '(SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberId) + ') AS session_count, ' +
      '(SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=' + sqlLiteral(memberId) + " AND action='USER_LOGIN') AS login_audits"
    )[0];
    assert.equal(Number(memberState.member_count), 1);
    assert.equal(Number(memberState.session_count), 2);
    assert.equal(Number(memberState.login_audits), 1);
  } finally {
    await stopWorker(worker);
    // The isolated persistence directory is discarded as a whole. Audit logs
    // are intentionally immutable and are not deleted by test cleanup.
    await rm(tempDir, { recursive: true, force: true });
  }
});
