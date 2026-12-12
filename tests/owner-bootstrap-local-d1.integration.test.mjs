import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { access, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const enabled = process.env.CI === 'true' || process.env.BINER_D1_INTEGRATION === '1';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');
const devVarsPath = join(root, '.dev.vars');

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

function runSql(sql, tempDir) {
  const file = join(tempDir, `sql-${randomUUID()}.sql`);
  writeFileSync(file, sql);
  try {
    return execFileSync(wrangler, ['d1', 'execute', 'biner-db', '--local', '--file', file, '--json'], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } finally {
    try { unlinkSync(file); } catch {}
  }
}

function queryRows(sql) {
  const output = execFileSync(wrangler, ['d1', 'execute', 'biner-db', '--local', '--command', sql, '--json'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const parsed = parseWranglerJson(output);
  const results = Array.isArray(parsed) ? parsed : [parsed];
  return results.flatMap(item => item.results || item.result?.results || []);
}

async function availablePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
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
    } catch (error) {
      lastError = String(error);
    }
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

test('Owner bootstrap, Admin wallet target-role guard and trade alias method fallback work against local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  await access(wrangler);
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-bootstrap-d1-'));
  const originalDevVars = await readFile(devVarsPath, 'utf8').catch(() => null);
  const bootstrapKey = randomBytes(32).toString('hex');
  const qaAdminUsername = 'qa-admin-' + randomBytes(8).toString('hex');
  const qaAdminPassword = randomBytes(24).toString('hex');
  const userId = randomUUID();
  const email = `qa-owner-bootstrap-${userId}@example.test`;
  const memberToken = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(memberToken).digest('base64');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const triggerName = `fail_owner_bootstrap_${userId.replaceAll('-', '')}`;
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  let triggerCreated = false;
  let adminId = null;
  let targetAdminId = null;
  let targetMemberId = null;
  let roleRaceTriggerName = null;
  let roleRaceTriggerCreated = false;

  try {
    const safeVars = (originalDevVars || '').split('\n').filter(line =>
      line && !line.startsWith('BINER_BOOTSTRAP_KEY=') &&
      !line.startsWith('OWNER_USERNAME=') && !line.startsWith('OWNER_PASSWORD=') &&
      !line.startsWith('ADMIN_USERNAME=') && !line.startsWith('ADMIN_PASSWORD=') &&
      !line.startsWith('ADMIN_USERNAME2=') && !line.startsWith('ADMIN_PASSWORD2=')
    );
    safeVars.push(`ADMIN_USERNAME=${qaAdminUsername}`, `ADMIN_PASSWORD=${qaAdminPassword}`);
    await writeFile(devVarsPath, `${safeVars.join('\n')}\n`, { mode: 0o600 });

    const guardBefore = queryRows('SELECT COUNT(*) AS count FROM owner_guard');
    assert.equal(Number(guardBefore[0]?.count), 0, 'local D1 must start without an Owner guard');

    runSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES (${sqlLiteral(userId)},${sqlLiteral(email)},'QA Owner Bootstrap','integration-test-only','user','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES (${sqlLiteral(tokenHash)},${sqlLiteral(userId)},${sqlLiteral(expiresAt)});
      CREATE TRIGGER ${triggerName}
      BEFORE INSERT ON audit_logs
      WHEN NEW.actor_user_id=${sqlLiteral(userId)} AND NEW.action='OWNER_BOOTSTRAPPED'
      BEGIN SELECT RAISE(ABORT, 'synthetic audit failure'); END;
    `, tempDir);
    triggerCreated = true;

    const memberCookie = `biner_session=${memberToken}`;
    const requestHeaders = { 'Content-Type': 'application/json', Cookie: memberCookie, Origin: baseUrl, Referer: `${baseUrl}/` };
    const startWorker = async () => {
      workerOutput = '';
      const child = spawn(wrangler, ['dev', '--local', '--ip', '127.0.0.1', '--port', String(port), '--log-level', 'error'], {
        cwd: root,
        env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
        stdio: ['ignore', 'pipe', 'pipe']
      });
      child.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
      child.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
      await waitForWorker(baseUrl, child, () => workerOutput);
      return child;
    };

    runSql(`DELETE FROM auth_attempts WHERE key IN ('control-login:admin:198.51.100.77','register:198.51.100.78','198.51.100.79:089999900099');`, tempDir);
    worker = await startWorker();

    // Verify the exact eight-failure threshold and 15-minute lockout on isolated local D1.
    const adminRateIp = '198.51.100.77';
    const adminRateHeaders = {
      'Content-Type': 'application/json',
      'CF-Connecting-IP': adminRateIp,
      Origin: baseUrl,
      Referer: `${baseUrl}/`
    };
    const adminRateRequest = password => fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: adminRateHeaders,
      body: JSON.stringify({ username: qaAdminUsername, password })
    });
    for (let attempt = 1; attempt <= 8; attempt++) {
      const response = await adminRateRequest('wrong-password-' + attempt);
      assert.equal(response.status, 401, `Admin failed login ${attempt} should be counted but not yet blocked`);
    }
    const adminBlocked = await adminRateRequest('wrong-password-after-lockout');
    assert.equal(adminBlocked.status, 429);
    assert.equal((await adminBlocked.json()).error.code, 'RATE_LIMITED');
    const adminRetryAfter = Number(adminBlocked.headers.get('Retry-After'));
    assert.ok(Number.isInteger(adminRetryAfter) && adminRetryAfter > 0 && adminRetryAfter <= 900);
    const adminRateKey = `control-login:admin:${adminRateIp}`;
    const adminLockout = queryRows(`SELECT attempts,blocked_until FROM auth_attempts WHERE key=${sqlLiteral(adminRateKey)}`)[0];
    assert.equal(Number(adminLockout.attempts), 8);
    assert.ok(Number(adminLockout.blocked_until) > Math.floor(Date.now() / 1000));

    // At the exact 900-second window boundary, the next failure starts a fresh window.
    const boundaryNow = Math.floor(Date.now() / 1000);
    runSql(`UPDATE auth_attempts SET window_started_at=${boundaryNow - 900}, blocked_until=${boundaryNow - 1} WHERE key=${sqlLiteral(adminRateKey)};`, tempDir);
    const afterExpiry = await adminRateRequest('still-wrong');
    assert.equal(afterExpiry.status, 401);
    const resetWindow = queryRows(`SELECT attempts,blocked_until FROM auth_attempts WHERE key=${sqlLiteral(adminRateKey)}`)[0];
    assert.equal(Number(resetWindow.attempts), 1, 'expired 900-second window must reset rather than immediately re-lock');
    assert.equal(Number(resetWindow.blocked_until), 0);

    const adminSuccess = await adminRateRequest(qaAdminPassword);
    assert.equal(adminSuccess.status, 200);
    assert.equal(Number(queryRows(`SELECT COUNT(*) AS count FROM auth_attempts WHERE key=${sqlLiteral(adminRateKey)}`)[0].count), 0, 'successful Admin login clears its limiter row');

    // Registration and Member login use the same threshold and Retry-After contract.
    const registrationIp = '198.51.100.78';
    const registrationRequest = () => fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { ...adminRateHeaders, 'CF-Connecting-IP': registrationIp },
      body: JSON.stringify({ phone: 'invalid-phone', password: 'SyntheticQA!2026' })
    });
    for (let attempt = 1; attempt <= 8; attempt++) {
      const response = await registrationRequest();
      assert.equal(response.status, 400);
    }
    const registrationBlocked = await registrationRequest();
    assert.equal(registrationBlocked.status, 429);
    assert.equal((await registrationBlocked.json()).error.code, 'RATE_LIMITED');
    assert.match(registrationBlocked.headers.get('Retry-After') || '', /^\d+$/);

    const memberLoginIp = '198.51.100.79';
    const memberLoginRequest = () => fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { ...adminRateHeaders, 'CF-Connecting-IP': memberLoginIp },
      body: JSON.stringify({ phone: '089999900099', password: 'wrong-password' })
    });
    for (let attempt = 1; attempt <= 8; attempt++) {
      const response = await memberLoginRequest();
      assert.equal(response.status, 401);
    }
    const memberLoginBlocked = await memberLoginRequest();
    assert.equal(memberLoginBlocked.status, 429);
    assert.equal((await memberLoginBlocked.json()).error.code, 'RATE_LIMITED');
    assert.match(memberLoginBlocked.headers.get('Retry-After') || '', /^\d+$/);

    const missingKey = await fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify({ bootstrapKey })
    });
    assert.equal(missingKey.status, 403, 'missing deployment key must fail closed');
    assert.equal((await missingKey.json()).error.code, 'INVALID_BOOTSTRAP_KEY');
    assert.doesNotMatch(missingKey.headers.get('set-cookie') || '', /biner_owner_session=/);
    const afterMissingKey = queryRows(`
      SELECT (SELECT COUNT(*) FROM owner_guard) AS guard_count,
             (SELECT role FROM users WHERE id=${sqlLiteral(userId)}) AS user_role,
             (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(userId)} AND action='OWNER_BOOTSTRAPPED') AS audit_count,
             (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(userId)}) AS session_count
    `);
    assert.equal(Number(afterMissingKey[0].guard_count), 0, 'missing key must not claim owner_guard');
    assert.equal(afterMissingKey[0].user_role, 'user', 'missing key must not promote the Member');
    assert.equal(Number(afterMissingKey[0].audit_count), 0, 'missing key must not write an audit event');
    assert.equal(Number(afterMissingKey[0].session_count), 1, 'missing key must not create an Owner session');

    const beforeAliasMethod = queryRows(`
      SELECT
        (SELECT COUNT(*) FROM positions) AS positions_count,
        (SELECT COUNT(*) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_count,
        (SELECT COUNT(*) FROM ledger WHERE user_id=${sqlLiteral(userId)}) AS ledger_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(userId)}) AS idempotency_count
    `);
    const aliasGet = await fetch(`${baseUrl}/api/trade/open`, { method: 'GET', headers: requestHeaders });
    assert.equal(aliasGet.status, 404, 'GET trade alias must not reach the POST-only open handler');
    assert.equal((await aliasGet.json()).error.code, 'NOT_FOUND');
    const afterAliasMethod = queryRows(`
      SELECT
        (SELECT COUNT(*) FROM positions) AS positions_count,
        (SELECT COUNT(*) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_count,
        (SELECT COUNT(*) FROM ledger WHERE user_id=${sqlLiteral(userId)}) AS ledger_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(userId)}) AS idempotency_count
    `);
    assert.deepEqual(afterAliasMethod, beforeAliasMethod, 'non-POST alias request must not mutate trading or ledger state');

    // Verify the actual Worker method fallback and preflight behavior on isolated local D1.
    // The current same-origin API intentionally exposes no cross-origin CORS contract.
    const beforeMethodMatrix = queryRows(`
      SELECT
        (SELECT COUNT(*) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_count,
        (SELECT COALESCE(SUM(available_units + locked_units),0) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_units,
        (SELECT COUNT(*) FROM ledger WHERE user_id=${sqlLiteral(userId)}) AS ledger_count,
        (SELECT COUNT(*) FROM positions WHERE user_id=${sqlLiteral(userId)}) AS positions_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(userId)}) AS idempotency_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(userId)}) AS audit_count,
        (SELECT display_name FROM users WHERE id=${sqlLiteral(userId)}) AS display_name
    `);

    const preflight = await fetch(`${baseUrl}/api/health`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://gate0-preflight.invalid',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'content-type'
      }
    });
    assert.equal(preflight.status, 401, 'OPTIONS preflight is not an implemented public API method');
    assert.equal(preflight.headers.get('access-control-allow-origin'), null);
    assert.equal(preflight.headers.get('access-control-allow-methods'), null);
    assert.equal(preflight.headers.get('access-control-allow-headers'), null);

    for (const item of [
      { method: 'OPTIONS', path: '/api/wallet' },
      { method: 'POST', path: '/api/health', body: '{}' },
      { method: 'DELETE', path: '/api/wallet' },
      { method: 'PUT', path: '/api/profile', body: JSON.stringify({ name: 'Unsupported method probe' }) }
    ]) {
      const response = await fetch(`${baseUrl}${item.path}`, {
        method: item.method,
        headers: requestHeaders,
        ...(item.body ? { body: item.body } : {})
      });
      assert.equal(response.status, 404, `${item.method} ${item.path} must not dispatch to another handler`);
      assert.equal((await response.json()).error.code, 'NOT_FOUND');
      assert.equal(response.headers.get('access-control-allow-origin'), null);
    }

    const afterMethodMatrix = queryRows(`
      SELECT
        (SELECT COUNT(*) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_count,
        (SELECT COALESCE(SUM(available_units + locked_units),0) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_units,
        (SELECT COUNT(*) FROM ledger WHERE user_id=${sqlLiteral(userId)}) AS ledger_count,
        (SELECT COUNT(*) FROM positions WHERE user_id=${sqlLiteral(userId)}) AS positions_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(userId)}) AS idempotency_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(userId)}) AS audit_count,
        (SELECT display_name FROM users WHERE id=${sqlLiteral(userId)}) AS display_name
    `);
    assert.deepEqual(afterMethodMatrix, beforeMethodMatrix, 'OPTIONS and unsupported methods must not mutate local D1 business state');

    await stopWorker(worker);
    worker = null;
    safeVars.push(`BINER_BOOTSTRAP_KEY=${bootstrapKey}`);
    await writeFile(devVarsPath, `${safeVars.join('\n')}\n`, { mode: 0o600 });
    worker = await startWorker();

    const failed = await fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify({ bootstrapKey })
    });
    assert.equal(failed.status, 500, 'injected audit failure must fail the bootstrap request');
    assert.doesNotMatch(failed.headers.get('set-cookie') || '', /biner_owner_session=/);

    const afterFailure = queryRows(`
      SELECT (SELECT COUNT(*) FROM owner_guard) AS guard_count,
             (SELECT role FROM users WHERE id=${sqlLiteral(userId)}) AS user_role,
             (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(userId)} AND action='OWNER_BOOTSTRAPPED') AS audit_count,
             (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(userId)}) AS session_count
    `);
    assert.equal(Number(afterFailure[0].guard_count), 0, 'batch failure must roll back owner_guard');
    assert.equal(afterFailure[0].user_role, 'user', 'batch failure must roll back role promotion');
    assert.equal(Number(afterFailure[0].audit_count), 0, 'failed audit must leave no audit row');
    assert.equal(Number(afterFailure[0].session_count), 1, 'failed batch must not create an Owner session');

    runSql(`DROP TRIGGER IF EXISTS ${triggerName};`, tempDir);
    triggerCreated = false;

    const succeeded = await fetch(`${baseUrl}/api/owner/bootstrap`, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify({ bootstrapKey })
    });
    assert.equal(succeeded.status, 200, `bootstrap retry should succeed: ${(await succeeded.clone().text()).slice(0, 300)}`);
    const payload = await succeeded.json();
    assert.equal(payload.role, 'owner');
    const setCookie = succeeded.headers.get('set-cookie') || '';
    const ownerTokenMatch = setCookie.match(/biner_owner_session=([^;]+)/);
    assert.ok(ownerTokenMatch, 'successful bootstrap must issue a distinct Owner session cookie');
    const ownerToken = decodeURIComponent(ownerTokenMatch[1]);

    const afterSuccess = queryRows(`
      SELECT (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1 AND owner_user_id=${sqlLiteral(userId)}) AS guard_count,
             (SELECT role FROM users WHERE id=${sqlLiteral(userId)}) AS user_role,
             (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(userId)} AND action='OWNER_BOOTSTRAPPED') AS audit_count,
             (SELECT COUNT(*) FROM sessions WHERE user_id=${sqlLiteral(userId)}) AS session_count
    `);
    assert.equal(Number(afterSuccess[0].guard_count), 1);
    assert.equal(afterSuccess[0].user_role, 'owner');
    assert.equal(Number(afterSuccess[0].audit_count), 1);
    assert.equal(Number(afterSuccess[0].session_count), 2);

    const ownerRead = await fetch(`${baseUrl}/api/owner/wallets`, {
      headers: { Cookie: `biner_owner_session=${ownerToken}`, Origin: baseUrl, Referer: `${baseUrl}/` }
    });
    assert.equal(ownerRead.status, 200, 'dedicated Owner session must authorize Owner API');
    const memberRead = await fetch(`${baseUrl}/api/owner/wallets`, {
      headers: { Cookie: memberCookie, Origin: baseUrl, Referer: `${baseUrl}/` }
    });
    assert.equal(memberRead.status, 401, 'Member session must not authorize Owner API');

    // Exercise the Admin wallet target-role guard against the same real local D1.
    adminId = randomUUID();
    targetAdminId = randomUUID();
    targetMemberId = randomUUID();
    const adminEmail = `qa-admin-wallet-${adminId}@example.test`;
    const targetAdminEmail = `qa-target-admin-${targetAdminId}@example.test`;
    const targetMemberEmail = `qa-target-member-${targetMemberId}@example.test`;
    const adminToken = randomBytes(32).toString('hex');
    const adminTokenHash = createHash('sha256').update(adminToken).digest('base64');
    const adminExpiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    runSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES (${sqlLiteral(adminId)},${sqlLiteral(adminEmail)},'QA Admin Wallet Actor','integration-test-only','admin','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES (${sqlLiteral(adminTokenHash)},${sqlLiteral(adminId)},${sqlLiteral(adminExpiresAt)});
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES (${sqlLiteral(targetAdminId)},${sqlLiteral(targetAdminEmail)},'QA Target Admin','integration-test-only','admin','ACTIVE');
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES (${sqlLiteral(targetMemberId)},${sqlLiteral(targetMemberEmail)},'QA Target Member','integration-test-only','user','ACTIVE');
      INSERT INTO wallets (user_id,asset,available_units,locked_units)
      VALUES (${sqlLiteral(userId)},'USDT',100000000,0),(${sqlLiteral(targetAdminId)},'USDT',100000000,0),(${sqlLiteral(targetMemberId)},'USDT',100000000,0);
    `, tempDir);

    const beforeRoleGuard = queryRows(`
      SELECT
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='USDT') AS owner_balance,
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(targetAdminId)} AND asset='USDT') AS admin_balance,
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(targetMemberId)} AND asset='USDT') AS member_balance,
        (SELECT COUNT(*) FROM ledger WHERE user_id IN (${sqlLiteral(userId)},${sqlLiteral(targetAdminId)},${sqlLiteral(targetMemberId)})) AS ledger_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(adminId)} AND operation='admin-wallet-adjust') AS idempotency_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(adminId)} AND action='WALLET_ADJUSTED') AS audit_count
    `);
    const adminHeaders = {
      'Content-Type': 'application/json',
      Cookie: `biner_admin_session=${adminToken}`,
      Origin: baseUrl,
      Referer: `${baseUrl}/`
    };
    for (const target of [
      { id: targetAdminId, role: 'admin' },
      { id: userId, role: 'owner' }
    ]) {
      const blocked = await fetch(`${baseUrl}/api/admin/wallet/adjust`, {
        method: 'POST',
        headers: { ...adminHeaders, 'Idempotency-Key': randomUUID() },
        body: JSON.stringify({
          userId: target.id,
          asset: 'USDT',
          amount: 1,
          direction: 'ADD',
          note: 'Gate0 local D1 target-role regression'
        })
      });
      assert.equal(blocked.status, 403, `Admin must not adjust a ${target.role} wallet`);
      assert.equal((await blocked.json()).error.code, 'WALLET_TARGET_ROLE_FORBIDDEN');
    }

    const afterRoleGuard = queryRows(`
      SELECT
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='USDT') AS owner_balance,
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(targetAdminId)} AND asset='USDT') AS admin_balance,
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(targetMemberId)} AND asset='USDT') AS member_balance,
        (SELECT COUNT(*) FROM ledger WHERE user_id IN (${sqlLiteral(userId)},${sqlLiteral(targetAdminId)},${sqlLiteral(targetMemberId)})) AS ledger_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(adminId)} AND operation='admin-wallet-adjust') AS idempotency_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(adminId)} AND action='WALLET_ADJUSTED') AS audit_count
    `);
    assert.deepEqual(afterRoleGuard, beforeRoleGuard, 'rejected Admin/Owner targets must not mutate wallets, ledger, idempotency or audit');

    // Simulate a role change after eligibility lookup but before the batch update.
    roleRaceTriggerName = `promote_target_before_admin_wallet_update_${targetMemberId.replaceAll('-', '')}`;
    runSql(`
      CREATE TRIGGER ${roleRaceTriggerName}
      AFTER INSERT ON idempotency_requests
      WHEN NEW.user_id=${sqlLiteral(adminId)} AND NEW.operation='admin-wallet-adjust'
      BEGIN UPDATE users SET role='owner' WHERE id=${sqlLiteral(targetMemberId)}; END;
    `, tempDir);
    roleRaceTriggerCreated = true;
    const raced = await fetch(`${baseUrl}/api/admin/wallet/adjust`, {
      method: 'POST',
      headers: { ...adminHeaders, 'Idempotency-Key': randomUUID() },
      body: JSON.stringify({
        userId: targetMemberId,
        asset: 'USDT',
        amount: 1,
        direction: 'ADD',
        note: 'Gate0 local D1 role-race regression'
      })
    });
    assert.equal(raced.status, 409, 'a role change after lookup must fail the guarded wallet batch');
    assert.equal((await raced.json()).ok, false);
    assert.equal(queryRows(`SELECT role FROM users WHERE id=${sqlLiteral(targetMemberId)}`)[0].role, 'owner');
    const afterRoleRace = queryRows(`
      SELECT
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='USDT') AS owner_balance,
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(targetAdminId)} AND asset='USDT') AS admin_balance,
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(targetMemberId)} AND asset='USDT') AS member_balance,
        (SELECT COUNT(*) FROM ledger WHERE user_id IN (${sqlLiteral(userId)},${sqlLiteral(targetAdminId)},${sqlLiteral(targetMemberId)})) AS ledger_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(adminId)} AND operation='admin-wallet-adjust') AS idempotency_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(adminId)} AND action='WALLET_ADJUSTED') AS audit_count
    `);
    assert.deepEqual(afterRoleRace, beforeRoleGuard, 'role race must not mutate wallet, ledger, idempotency or audit');
  } finally {
    await stopWorker(worker);
    if (triggerCreated) {
      try { runSql(`DROP TRIGGER IF EXISTS ${triggerName};`, tempDir); } catch {}
    }
    if (roleRaceTriggerCreated && roleRaceTriggerName) {
      try { runSql(`DROP TRIGGER IF EXISTS ${roleRaceTriggerName};`, tempDir); } catch {}
    }
    try {
      const cleanupIds = [userId, adminId, targetAdminId, targetMemberId].filter(Boolean);
      const cleanupList = cleanupIds.map(sqlLiteral).join(',');
      runSql(`
        DELETE FROM auth_attempts WHERE key IN ('control-login:admin:198.51.100.77','register:198.51.100.78','198.51.100.79:089999900099');
        DELETE FROM owner_guard WHERE singleton_id=1 AND owner_user_id=${sqlLiteral(userId)};
        DELETE FROM user_notifications WHERE user_id IN (${cleanupList});
        DELETE FROM auth_identities WHERE user_id IN (${cleanupList});
        DELETE FROM audit_logs WHERE actor_user_id IN (${cleanupList});
        DELETE FROM ledger WHERE user_id IN (${cleanupList});
        DELETE FROM idempotency_requests WHERE user_id IN (${cleanupList});
        DELETE FROM wallets WHERE user_id IN (${cleanupList});
        DELETE FROM sessions WHERE user_id IN (${cleanupList});
        DELETE FROM users WHERE id IN (${cleanupList});
      `, tempDir);
    } catch {}
    if (originalDevVars === null) {
      try { await unlink(devVarsPath); } catch {}
    } else {
      await writeFile(devVarsPath, originalDevVars, { mode: 0o600 });
    }
    await rm(tempDir, { recursive: true, force: true });
  }
});
