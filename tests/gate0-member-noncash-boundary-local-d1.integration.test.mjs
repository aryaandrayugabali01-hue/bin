import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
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
  const dipaySandboxKey = 'dps_localOnlyKey123';
  const dipayDepositId = randomUUID();
  const dipayInvoiceId = 'INVQA' + randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
  const dipayReference = 'BNR-' + randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase();
  const dipayAmount = 2000000;
  const dipayTotal = 2000123;
  const dipayNow = new Date().toISOString();
  const dipayExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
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
      INSERT INTO deposit_requests (
        id,user_id,asset,amount_units,reference_note,status,method,proof_data_url,
        provider_name,provider_invoice_id,provider_ref,provider_status,provider_total_units,
        provider_unique_code,provider_fee_units,provider_net_units,provider_fee_by,
        provider_qris_type,provider_qris_payload,provider_qris_image,provider_pay_url,
        provider_expires_at,provider_checked_at,provider_sandbox
      ) VALUES (
        ${sqlLiteral(dipayDepositId)},${sqlLiteral(userId)},'IDR',${dipayAmount},'Local sandbox QA only','PENDING','DIPAY_QRIS',NULL,
        'DIPAY',${sqlLiteral(dipayInvoiceId)},${sqlLiteral(dipayReference)},'pending',${dipayTotal},
        123,0,${dipayAmount},'customer','qris','','','',
        ${sqlLiteral(dipayExpiresAt)},${sqlLiteral(dipayNow)},1
      );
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
    worker = spawn(wrangler, ['dev', '--local', '--ip', '127.0.0.1', '--port', String(port), '--log-level', 'error', '--var', `DIPAY_SANDBOX_API_KEY:${dipaySandboxKey}`, 'DIPAY_MODE:sandbox'], {
      cwd: root, env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const dipaySnapshotSql = `
      SELECT
        (SELECT provider_status FROM deposit_requests WHERE id=${sqlLiteral(dipayDepositId)}) AS provider_status,
        (SELECT provider_credited_at IS NULL FROM deposit_requests WHERE id=${sqlLiteral(dipayDepositId)}) AS no_credit_timestamp,
        (SELECT provider_credit_token IS NULL FROM deposit_requests WHERE id=${sqlLiteral(dipayDepositId)}) AS no_credit_token,
        (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='IDR') AS idr_available,
        (SELECT COUNT(*) FROM ledger WHERE user_id=${sqlLiteral(userId)}) AS ledger_count,
        (SELECT COUNT(*) FROM audit_logs WHERE entity_id=${sqlLiteral(dipayDepositId)} AND action='DIPAY_SANDBOX_PAID') AS sandbox_audit_count
    `;
    const dipayBefore = queryRows(dipaySnapshotSql);
    const dipayPayload = {
      event: 'invoice.paid', id: dipayInvoiceId, ref: dipayReference,
      amount: dipayAmount, total: dipayTotal, fee: 0, net: dipayAmount,
      status: 'paid', sandbox: true, paid_at: dipayNow
    };
    const dipayBody = JSON.stringify(dipayPayload);
    const dipaySignature = createHmac('sha256', dipaySandboxKey).update(dipayBody).digest('hex');
    async function sendDipayCallback() {
      return fetch(`${baseUrl}/api/dipay/callback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Dipay-Signature': dipaySignature },
        body: dipayBody
      });
    }
    const dipayFirstResponse = await sendDipayCallback();
    const dipayFirstText = await dipayFirstResponse.text();
    assert.equal(dipayFirstResponse.status, 200, dipayFirstText);
    const dipayFirst = JSON.parse(dipayFirstText);
    assert.equal(dipayFirst.ok, true);
    assert.equal(dipayFirst.status, 'paid');
    assert.equal(dipayFirst.sandbox, true);
    assert.equal(dipayFirst.walletCredited, false);
    assert.equal(dipayFirst.duplicate, false);
    const dipayAfterFirst = queryRows(dipaySnapshotSql);
    assert.equal(dipayAfterFirst[0].provider_status, 'paid');
    assert.equal(Number(dipayAfterFirst[0].no_credit_timestamp), 1);
    assert.equal(Number(dipayAfterFirst[0].no_credit_token), 1);
    assert.equal(Number(dipayAfterFirst[0].idr_available), 5000);
    assert.equal(Number(dipayAfterFirst[0].ledger_count), Number(dipayBefore[0].ledger_count));
    assert.equal(Number(dipayAfterFirst[0].sandbox_audit_count), Number(dipayBefore[0].sandbox_audit_count) + 1);

    const dipayDuplicateResponse = await sendDipayCallback();
    const dipayDuplicateText = await dipayDuplicateResponse.text();
    assert.equal(dipayDuplicateResponse.status, 200, dipayDuplicateText);
    const dipayDuplicate = JSON.parse(dipayDuplicateText);
    assert.equal(dipayDuplicate.ok, true);
    assert.equal(dipayDuplicate.duplicate, true);
    assert.equal(dipayDuplicate.walletCredited, false);
    assert.deepEqual(queryRows(dipaySnapshotSql), dipayAfterFirst, 'duplicate sandbox callback must not credit wallet/ledger or create a second audit row');

    const before = queryRows(snapshotSql);
    const routes = [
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
        DELETE FROM audit_logs WHERE entity_id=${sqlLiteral(dipayDepositId)};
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
