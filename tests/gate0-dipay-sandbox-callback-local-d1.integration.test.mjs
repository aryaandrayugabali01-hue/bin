import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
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
const sandboxKey = 'dps_localOnlyKey123';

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
function runSql(sql, tempDir, persistDir) {
  const file = join(tempDir, `sql-${randomUUID()}.sql`);
  writeFileSync(file, sql);
  try {
    return execFileSync(wrangler, ['d1', 'execute', 'biner-db', '--local', '--persist-to', persistDir, '--file', file, '--json'], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } finally { try { unlinkSync(file); } catch {} }
}
function queryRows(sql, persistDir) {
  const output = execFileSync(wrangler, ['d1', 'execute', 'biner-db', '--local', '--persist-to', persistDir, '--command', sql, '--json'], {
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

test('valid signed Dipay sandbox callback marks invoice paid without wallet or ledger credit on local D1', {
  skip: !enabled,
  timeout: 120000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-dipay-sandbox-d1-'));
  const persistDir = join(tempDir, 'wrangler-state');
  const userId = randomUUID();
  const email = `qa-dipay-${userId}@example.test`;
  const depositId = randomUUID();
  const invoiceId = 'INVQA' + randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
  const reference = 'BNR-' + randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase();
  const amount = 2000000;
  const total = 2000123;
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let worker;
  let workerOutput = '';

  const snapshotSql = `
    SELECT
      (SELECT status FROM deposit_requests WHERE id=${sqlLiteral(depositId)}) AS deposit_status,
      (SELECT provider_status FROM deposit_requests WHERE id=${sqlLiteral(depositId)}) AS provider_status,
      (SELECT provider_credited_at IS NULL FROM deposit_requests WHERE id=${sqlLiteral(depositId)}) AS no_credit_timestamp,
      (SELECT provider_credit_token IS NULL FROM deposit_requests WHERE id=${sqlLiteral(depositId)}) AS no_credit_token,
      (SELECT available_units FROM wallets WHERE user_id=${sqlLiteral(userId)} AND asset='IDR') AS wallet_available,
      (SELECT COUNT(*) FROM ledger WHERE user_id=${sqlLiteral(userId)}) AS ledger_count,
      (SELECT COUNT(*) FROM audit_logs WHERE entity_id=${sqlLiteral(depositId)} AND action='DIPAY_SANDBOX_PAID') AS sandbox_audit_count
  `;

  try {
    await execFileSync(wrangler, ['d1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir], {
      cwd: root, encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    runSql(`
      INSERT INTO users (id,email,display_name,password_hash,role,status)
      VALUES (${sqlLiteral(userId)},${sqlLiteral(email)},'QA Dipay Sandbox','integration-test-only','user','ACTIVE');
      INSERT INTO wallets (user_id,asset,available_units,locked_units)
      VALUES (${sqlLiteral(userId)},'IDR',5000,0);
      INSERT INTO deposit_requests (
        id,user_id,asset,amount_units,reference_note,status,method,proof_data_url,
        provider_name,provider_invoice_id,provider_ref,provider_status,provider_total_units,
        provider_unique_code,provider_fee_units,provider_net_units,provider_fee_by,
        provider_qris_type,provider_qris_payload,provider_qris_image,provider_pay_url,
        provider_expires_at,provider_checked_at,provider_sandbox
      ) VALUES (
        ${sqlLiteral(depositId)},${sqlLiteral(userId)},'IDR',${amount},'Local QA only','PENDING','DIPAY_QRIS',NULL,
        'DIPAY',${sqlLiteral(invoiceId)},${sqlLiteral(reference)},'pending',${total},
        123,0,${amount},'customer','qris','','','',
        ${sqlLiteral(expiresAt)},${sqlLiteral(now)},1
      );
    `, tempDir, persistDir);

    const before = queryRows(snapshotSql, persistDir)[0];
    assert.equal(before.deposit_status, 'PENDING');
    assert.equal(before.provider_status, 'pending');
    assert.equal(Number(before.wallet_available), 5000);
    assert.equal(Number(before.ledger_count), 0);
    assert.equal(Number(before.sandbox_audit_count), 0);

    worker = spawn(wrangler, [
      'dev','--local','--persist-to',persistDir,'--ip','127.0.0.1','--port',String(port),'--log-level','error',
      '--var', `DIPAY_SANDBOX_API_KEY:${sandboxKey}`, 'DIPAY_MODE:sandbox'
    ], {
      cwd: root,
      env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    worker.stdout.on('data', chunk => { workerOutput += chunk.toString(); });
    worker.stderr.on('data', chunk => { workerOutput += chunk.toString(); });
    await waitForWorker(baseUrl, worker, () => workerOutput);

    const payload = {
      event: 'invoice.paid', id: invoiceId, ref: reference,
      amount, total, fee: 0, net: amount, status: 'paid',
      sandbox: true, paid_at: now
    };
    const body = JSON.stringify(payload);
    const signature = createHmac('sha256', sandboxKey).update(body).digest('hex');
    async function sendCallback() {
      return fetch(`${baseUrl}/api/dipay/callback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Dipay-Signature': signature },
        body
      });
    }

    const firstResponse = await sendCallback();
    assert.equal(firstResponse.status, 200, await firstResponse.text());
    const first = await firstResponse.json();
    assert.equal(first.ok, true);
    assert.equal(first.status, 'paid');
    assert.equal(first.sandbox, true);
    assert.equal(first.walletCredited, false);
    assert.equal(first.duplicate, false);

    const afterFirst = queryRows(snapshotSql, persistDir)[0];
    assert.equal(afterFirst.deposit_status, 'PENDING');
    assert.equal(afterFirst.provider_status, 'paid');
    assert.equal(Number(afterFirst.no_credit_timestamp), 1);
    assert.equal(Number(afterFirst.no_credit_token), 1);
    assert.equal(Number(afterFirst.wallet_available), Number(before.wallet_available));
    assert.equal(Number(afterFirst.ledger_count), Number(before.ledger_count));
    assert.equal(Number(afterFirst.sandbox_audit_count), Number(before.sandbox_audit_count) + 1);

    const duplicateResponse = await sendCallback();
    assert.equal(duplicateResponse.status, 200, await duplicateResponse.text());
    const duplicate = await duplicateResponse.json();
    assert.equal(duplicate.ok, true);
    assert.equal(duplicate.duplicate, true);
    assert.equal(duplicate.walletCredited, false);
    assert.deepEqual(queryRows(snapshotSql, persistDir)[0], afterFirst, 'duplicate callback must not create a second sandbox audit or any wallet/ledger change');
  } finally {
    await stopWorker(worker);
    try {
      runSql(`
        DELETE FROM audit_logs WHERE entity_id=${sqlLiteral(depositId)};
        DELETE FROM deposit_requests WHERE id=${sqlLiteral(depositId)};
        DELETE FROM wallets WHERE user_id=${sqlLiteral(userId)};
        DELETE FROM users WHERE id=${sqlLiteral(userId)};
      `, tempDir, persistDir);
    } catch {}
    await rm(tempDir, { recursive: true, force: true });
  }
});
