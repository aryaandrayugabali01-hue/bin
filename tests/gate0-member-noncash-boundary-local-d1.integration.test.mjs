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
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } finally { try { unlinkSync(file); } catch {} }
}

function queryRows(sql) {
  const output = execFileSync(wrangler, ['d1', 'execute', 'biner-db', '--local', '--command', sql, '--json'], {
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

test('Member non-cash guard blocks every legacy money and asset route on local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local'], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-member-noncash-d1-'));
  const userId = randomUUID();
  const email = `qa-noncash-${userId}@example.test`;
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('base64');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';
  try {
    runSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES (${sqlLiteral(userId)},${sqlLiteral(email)},'QA Noncash Boundary','integration-test-only','user','ACTIVE');
      INSERT INTO sessions (token_hash,user_id,expires_at)
      VALUES (${sqlLiteral(tokenHash)},${sqlLiteral(userId)},${sqlLiteral(expiresAt)});
      INSERT INTO wallets (user_id,asset,available_units,locked_units)
      VALUES (${sqlLiteral(userId)},'USDT',100000000,0);
      INSERT INTO wallets (user_id,asset,available_units,locked_units)
      VALUES (${sqlLiteral(userId)},'IDR',5000,0);
      INSERT INTO ledger (id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note)
      VALUES (${sqlLiteral(randomUUID())},${sqlLiteral(userId)},'USDT','QA_FIXTURE',100000000,0,'QA','noncash-boundary','qa-noncash-fixture','Isolated local QA fixture only');
    `, tempDir);
    const snapshotSql = `
      SELECT
        (SELECT COUNT(*) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_count,
        (SELECT COALESCE(SUM(available_units),0) FROM wallets WHERE user_id=${sqlLiteral(userId)}) AS wallet_available,
        (SELECT COUNT(*) FROM ledger WHERE user_id=${sqlLiteral(userId)}) AS ledger_count,
        (SELECT COUNT(*) FROM deposit_requests WHERE user_id=${sqlLiteral(userId)}) AS deposit_count,
        (SELECT COUNT(*) FROM withdrawal_requests WHERE user_id=${sqlLiteral(userId)}) AS withdrawal_count,
        (SELECT COUNT(*) FROM positions WHERE user_id=${sqlLiteral(userId)}) AS position_count,
        (SELECT COUNT(*) FROM idempotency_requests WHERE user_id=${sqlLiteral(userId)}) AS idempotency_count,
        (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=${sqlLiteral(userId)}) AS audit_count,
        (SELECT role FROM users WHERE id=${sqlLiteral(userId)}) AS member_role
    `;
    worker = spawn(wrangler, ['dev', '--local', '--ip', '127.0.0.1', '--port', String(port), '--log-level', 'error'], {
      cwd: root, env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const before = queryRows(snapshotSql);


    const before = queryRows(snapshotSql);
    const routes = [
      ['POST', '/api/dipay/callback'],
      ['GET', '/api/wallet'],
      ['GET', '/api/transactions'],
      ['GET', '/api/trading/positions'],
      ['GET', '/api/dipay/invoices/00000000-0000-4000-8000-000000000001/status'],
      ['POST', '/api/dipay/invoices'],
      ['POST', '/api/deposits'],
      ['POST', '/api/withdrawals'],
      ['POST', '/api/exchange'],
      ['POST', '/api/trading/open'],
      ['POST', '/api/trade/open'],
      ['POST', '/api/trading/positions/00000000-0000-4000-8000-000000000002/close']
    ];
    for (const [method, path] of routes) {
      const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
          Cookie: `biner_session=${token}`,
          Origin: baseUrl,
          Referer: `${baseUrl}/`,
          'Content-Type': 'application/json',
          'Idempotency-Key': randomUUID()
        },
        ...(method === 'GET' ? {} : { body: '{}' })
      });
      const payload = await response.json();
      assert.equal(response.status, 410, `${method} ${path} must be outside the Member non-cash scope`);
      assert.equal(payload.error.code, 'LEGACY_FEATURE_DISABLED', `${method} ${path}`);
    }

    const after = queryRows(snapshotSql);
    assert.deepEqual(after, before, 'blocked Member routes must not change wallet, ledger, deposit, withdrawal, position, idempotency, audit or role state');
  } finally {
    await stopWorker(worker);
    try {
      runSql(`
        DELETE FROM user_notifications WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM deposit_requests WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='IDR';
        DELETE FROM withdrawal_requests WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM positions WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM audit_logs WHERE actor_user_id=${sqlLiteral(userId)};
        DELETE FROM ledger WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM idempotency_requests WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM wallets WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM sessions WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM users WHERE id=${sqlLiteral(userId)};
      `, tempDir);
    } catch {}
    await rm(tempDir, { recursive: true, force: true });
  }
});
