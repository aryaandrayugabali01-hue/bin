import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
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
const BOOTSTRAP_KEY = 'biner-owner-bootstrap-local-integration-key-only';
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
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local'], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-bootstrap-d1-'));
  const memberId = randomUUID();
  const secondMemberId = randomUUID();
  const legacyOwnerId = randomUUID();
  const memberEmail = `qa-owner-bootstrap-${memberId}@example.test`;
  const secondEmail = `qa-owner-bootstrap-${secondMemberId}@example.test`;
  const legacyOwnerEmail = `qa-legacy-owner-${legacyOwnerId}@example.test`;
  const memberToken = randomBytes(32).toString('hex');
  const secondToken = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let originalPaused = 0;
  const bootstrapIp = '203.0.113.77';
  const secondMemberIp = '203.0.113.88';

  try {
    runSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES
        (${sqlLiteral(memberId)},${sqlLiteral(memberEmail)},'QA Owner Bootstrap A','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(secondMemberId)},${sqlLiteral(secondEmail)},'QA Owner Bootstrap B','local-integration-only','user','ACTIVE'),
        (${sqlLiteral(legacyOwnerId)},${sqlLiteral(legacyOwnerEmail)},'QA Legacy Owner','local-integration-only','owner','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES
        (${sqlLiteral(hash(memberToken))},${sqlLiteral(memberId)},${sqlLiteral(expiresAt)}),
        (${sqlLiteral(hash(secondToken))},${sqlLiteral(secondMemberId)},${sqlLiteral(expiresAt)});
    `, tempDir);

    worker = spawn(wrangler, [
      'dev','--local','--ip','127.0.0.1','--port',String(port),'--log-level','error',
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
    originalPaused = Number(queryRows('SELECT is_paused FROM system_control WHERE singleton_id=1')[0]?.is_paused || 0);
    const bootstrap = (cookie, key = BOOTSTRAP_KEY, ip = bootstrapIp) => fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, 'cf-connecting-ip': ip },
      body: JSON.stringify({ bootstrapKey: key })
    });

    // Pause must block first-time promotion.
    runSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;', tempDir);
    const pausedInitial = await bootstrap(memberCookie);
    assert.equal(pausedInitial.status, 503);
    assert.equal((await pausedInitial.json()).error.code, 'SYSTEM_PAUSED');
    const beforePromotion = queryRows(`
      SELECT
        (SELECT role FROM users WHERE id=${sqlLiteral(memberId)}) AS role,
        (SELECT COUNT(*) FROM owner_guard) AS guard_count,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(memberId)}) AS session_count
    `)[0];
    assert.equal(beforePromotion.role, 'user');
    assert.equal(Number(beforePromotion.guard_count), 0);
    assert.equal(Number(beforePromotion.session_count), 1);
    runSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`, tempDir);

    // A legacy Owner created through controlLogin may exist without owner_guard.
    // A Member with the bootstrap key must not create a second Owner in that state.
    const legacyOwnerAttempt = await bootstrap(memberCookie);
    assert.equal(legacyOwnerAttempt.status, 409);
    assert.equal((await legacyOwnerAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
    const legacyOwnerState = queryRows(`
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
    runSql(`DELETE FROM users WHERE id=${sqlLiteral(legacyOwnerId)};`, tempDir);

    // First request promotes the Member. Intentionally discard its Owner cookie,
    // simulating a committed batch with a lost HTTP response.
    const first = await bootstrap(memberCookie);
    assert.equal(first.status, 200, await first.text());
    const firstOwner = ownerCookie(first);

    const firstState = queryRows(`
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

    const recoveredState = queryRows(`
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
    runSql('UPDATE system_control SET is_paused=1 WHERE singleton_id=1;', tempDir);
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
    runSql(`UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;`, tempDir);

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
    const attemptRows = queryRows(`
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

    const finalState = queryRows(`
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
    try {
      runSql(`
        UPDATE system_control SET is_paused=${originalPaused} WHERE singleton_id=1;
        DELETE FROM auth_attempts WHERE key IN (
          ${sqlLiteral('owner-bootstrap:ip:' + bootstrapIp)},
          ${sqlLiteral('owner-bootstrap:user:' + memberId)},
          ${sqlLiteral('owner-bootstrap:ip:' + secondMemberIp)},
          ${sqlLiteral('owner-bootstrap:user:' + secondMemberId)}
        );
        DELETE FROM sessions WHERE user_id IN (${sqlLiteral(memberId)},${sqlLiteral(secondMemberId)});
        DELETE FROM audit_logs WHERE actor_user_id IN (${sqlLiteral(memberId)},${sqlLiteral(secondMemberId)});
        DELETE FROM owner_guard WHERE owner_user_id IN (${sqlLiteral(memberId)},${sqlLiteral(secondMemberId)});
        DELETE FROM users WHERE id IN (${sqlLiteral(memberId)},${sqlLiteral(secondMemberId)},${sqlLiteral(legacyOwnerId)});
      `, tempDir);
    } catch {}
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('dedicated Owner login preserves the singleton guard across fresh, bootstrapped and legacy states on local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-control-d1-'));
  const persistTo = join(tempDir, 'isolated-wrangler-state');
  const runLocalSql = sql => runSql(sql, tempDir, persistTo);
  const queryLocalRows = sql => queryLocalRows(sql, persistTo);
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistTo], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const legacyId = randomUUID();
  const guardedId = randomUUID();
  const extraId = randomUUID();
  const conflictAId = randomUUID();
  const conflictBId = randomUUID();
  const mismatchAId = randomUUID();
  const mismatchBId = randomUUID();
  const ids = new Set([legacyId, guardedId, extraId, conflictAId, conflictBId, mismatchAId, mismatchBId]);
  const emails = new Map([...ids].map(id => [id, `qa-owner-control-${id}@example.test`]));
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const loginIp = '203.0.113.199';
  const ownerUsername = 'qa-dedicated-owner';
  const ownerPassword = 'local-only-dedicated-owner-password';
  let worker;
  let workerOutput = '';
  let createdOwnerId = null;

  const login = async () => fetch(`${baseUrl}/api/owner/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': loginIp },
    body: JSON.stringify({ username: ownerUsername, password: ownerPassword })
  });
  const cleanup = () => runLocalSql(`
    DELETE FROM sessions WHERE user_id IN (${[...ids, createdOwnerId].filter(Boolean).map(sqlLiteral).join(',')});
    DELETE FROM audit_logs WHERE actor_user_id IN (${[...ids, createdOwnerId].filter(Boolean).map(sqlLiteral).join(',')});
    DELETE FROM owner_guard WHERE owner_user_id IN (${[...ids, createdOwnerId].filter(Boolean).map(sqlLiteral).join(',')});
    DELETE FROM users WHERE id IN (${[...ids, createdOwnerId].filter(Boolean).map(sqlLiteral).join(',')});
  `, tempDir);

  try {
    const initial = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count")[0];
    assert.equal(Number(initial.owner_count), 0, 'local D1 must start this isolated test without an Owner');
    assert.equal(Number(initial.guard_count), 0, 'local D1 must start this isolated test without owner_guard');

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

    // A fresh dedicated login creates one Owner and its singleton guard.
    const fresh = await login();
    assert.equal(fresh.status, 200, await fresh.clone().text());
    const freshBody = await fresh.json();
    createdOwnerId = freshBody.user.id;
    assert.equal(freshBody.user.role, 'owner');
    let state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(createdOwnerId)}) AS session_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(createdOwnerId)} AND action='OWNER_LOGIN') AS login_audits
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, createdOwnerId);
    assert.equal(Number(state.session_count), 1);
    assert.equal(Number(state.login_audits), 1);

    // Repeated dedicated login reuses the same guarded Owner.
    const repeated = await login();
    assert.equal(repeated.status, 200, await repeated.clone().text());
    assert.equal((await repeated.json()).user.id, createdOwnerId);
    state = queryLocalRows(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
        (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner,
        (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(createdOwnerId)}) AS session_count
    `)[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, createdOwnerId);
    assert.equal(Number(state.session_count), 2);

    cleanup();
    createdOwnerId = null;

    // A Member-bootstrapped Owner is reused; dedicated login cannot create a peer.
    runLocalSql(`
      INSERT INTO users(id,email,display_name,password_hash,role,status)
      VALUES(${sqlLiteral(guardedId)},${sqlLiteral(emails.get(guardedId))},'QA Bootstrapped Owner','local-only','owner','ACTIVE');
      INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,${sqlLiteral(guardedId)});
    `, tempDir);
    const guarded = await login();
    assert.equal(guarded.status, 200, await guarded.clone().text());
    assert.equal((await guarded.json()).user.id, guardedId);
    state = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner")[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, guardedId);
    cleanup();

    // A single legacy Owner without owner_guard is adopted, not duplicated.
    runLocalSql(`
      INSERT INTO users(id,email,display_name,password_hash,role,status)
      VALUES(${sqlLiteral(legacyId)},${sqlLiteral(emails.get(legacyId))},'QA Legacy Owner','local-only','owner','ACTIVE');
    `, tempDir);
    const legacy = await login();
    assert.equal(legacy.status, 200, await legacy.clone().text());
    assert.equal((await legacy.json()).user.id, legacyId);
    state = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner")[0];
    assert.equal(Number(state.owner_count), 1);
    assert.equal(state.guard_owner, legacyId);
    cleanup();

    // Multiple legacy Owners or a guard that coexists with an extra Owner fail closed.
    runLocalSql(`
      INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES
      (${sqlLiteral(conflictAId)},${sqlLiteral(emails.get(conflictAId))},'QA Conflict A','local-only','owner','ACTIVE'),
      (${sqlLiteral(conflictBId)},${sqlLiteral(emails.get(conflictBId))},'QA Conflict B','local-only','owner','ACTIVE');
    `, tempDir);
    const conflict = await login();
    assert.equal(conflict.status, 409, await conflict.clone().text());
    assert.equal((await conflict.json()).error.code, 'OWNER_SINGLETON_CONFLICT');
    state = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT COUNT(*) FROM owner_guard) AS guard_count, (SELECT COUNT(*) FROM sessions WHERE user_id IN (" + sqlLiteral(conflictAId) + "," + sqlLiteral(conflictBId) + ")) AS session_count")[0];
    assert.equal(Number(state.owner_count), 2);
    assert.equal(Number(state.guard_count), 0);
    assert.equal(Number(state.session_count), 0);
    cleanup();

    runLocalSql(`
      INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES
      (${sqlLiteral(mismatchAId)},${sqlLiteral(emails.get(mismatchAId))},'QA Guarded Owner','local-only','owner','ACTIVE'),
      (${sqlLiteral(mismatchBId)},${sqlLiteral(emails.get(mismatchBId))},'QA Extra Owner','local-only','owner','ACTIVE');
      INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,${sqlLiteral(mismatchAId)});
    `, tempDir);
    const mismatch = await login();
    assert.equal(mismatch.status, 409, await mismatch.clone().text());
    assert.equal((await mismatch.json()).error.code, 'OWNER_SINGLETON_CONFLICT');
    state = queryLocalRows("SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count, (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner, (SELECT COUNT(*) FROM sessions WHERE user_id IN (" + sqlLiteral(mismatchAId) + "," + sqlLiteral(mismatchBId) + ")) AS session_count")[0];
    assert.equal(Number(state.owner_count), 2);
    assert.equal(state.guard_owner, mismatchAId);
    assert.equal(Number(state.session_count), 0);
  } finally {
    await stopWorker(worker);
    try { cleanup(); } catch {}
    await rm(tempDir, { recursive: true, force: true });
  }
});
