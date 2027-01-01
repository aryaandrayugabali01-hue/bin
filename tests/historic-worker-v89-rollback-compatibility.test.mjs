import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID, pbkdf2Sync } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, rm, writeFile, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { startLockedLocalWorker, releaseLocalWorkerSocketLock } from './helpers/wrangler-worker-lock.mjs';

const HISTORIC_WORKER_COMMIT = '2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f';
const HISTORIC_INDEX_SHA256 = '364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e';
const HISTORIC_KOIN_SHA256 = '9b95404287d9ee2d05014cb500f4bd05b1ac3044670bd1320c84ed85c7caeca6';
const DEPLOYED_V89_VERSION_ID = 'dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b';
const DEPLOYED_V89_MODULE_SHA256 = 'da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7';
const enabled = process.env.CI === 'true' || process.env.BINER_HISTORIC_ROLLBACK_QA === '1';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = join(root, 'node_modules', '.bin', 'wrangler');
const bootstrapKey = randomBytes(32).toString('hex');

function sqlLiteral(value) {
  return "'" + String(value).replaceAll("'", "''") + "'";
}

function runWrangler(args, cwd) {
  assert.ok(args.includes('--local'), 'all rollback compatibility QA D1 commands must use local D1');
  assert.ok(!args.includes('--remote'), 'rollback compatibility QA must never target production D1');
  try {
    return execFileSync(wrangler, args, {
      cwd,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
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
    throw new Error([
      'wrangler ' + args.join(' ') + ' failed:',
      error.stdout?.toString(),
      error.stderr?.toString(),
      error.message
    ].filter(Boolean).join('\n'));
  }
}

async function prepareWorkspace(directory, sourceKind, migrationLimit = null) {
  await mkdir(directory, { recursive: true });
  await copyFile(join(root, 'wrangler.jsonc'), join(directory, 'wrangler.jsonc'));
  const migrationsDirectory = join(directory, 'migrations');
  await mkdir(migrationsDirectory, { recursive: true });
  const migrationFiles = (await readdir(join(root, 'migrations')))
    .filter(name => /^\d+_.+\.sql$/.test(name))
    .filter(name => migrationLimit == null || Number(name.slice(0, name.indexOf('_'))) <= migrationLimit)
    .sort();
  for (const filename of migrationFiles) {
    await copyFile(join(root, 'migrations', filename), join(migrationsDirectory, filename));
  }
  if (sourceKind === 'candidate') {
    await cp(join(root, 'src'), join(directory, 'src'), { recursive: true });
  } else {
    const deployedArtifactPath = process.env.BINER_V89_ARTIFACT_PATH;
    if (deployedArtifactPath) {
      const metadataPath = process.env.BINER_V89_ARTIFACT_METADATA_PATH;
      assert.ok(metadataPath, 'Deployed Worker artifact metadata path is required.');
      const metadata = JSON.parse(await readFile(metadataPath, 'utf8'));
      assert.equal(metadata.versionId, DEPLOYED_V89_VERSION_ID,
        'Rollback QA must use the exact active production Worker v89 version.');
      assert.equal(metadata.moduleSha256, DEPLOYED_V89_MODULE_SHA256,
        'Rollback QA must use the verified Cloudflare-deployed v89 module bytes.');
      await mkdir(join(directory, 'src'), { recursive: true });
      await copyFile(deployedArtifactPath, join(directory, 'src/index.js'));
    } else {
      const archive = execFileSync('git', [
        'archive', '--format=tar', HISTORIC_WORKER_COMMIT, 'src'
      ], { cwd: root, maxBuffer: 64 * 1024 * 1024 });
      const archivePath = join(directory, 'historic-source.tar');
      await writeFile(archivePath, archive);
      execFileSync('tar', ['-xf', archivePath, '-C', directory], { cwd: root });
      await rm(archivePath, { force: true });
      const indexSource = await readFile(join(directory, 'src/index.js'), 'utf8');
      const koinSource = await readFile(join(directory, 'src/koin-engine.js'), 'utf8');
      assert.equal(createHash('sha256').update(indexSource).digest('hex'), HISTORIC_INDEX_SHA256,
        'fallback rollback QA source must match the pinned historic index.js');
      assert.equal(createHash('sha256').update(koinSource).digest('hex'), HISTORIC_KOIN_SHA256,
        'fallback rollback QA source must match the pinned historic koin-engine.js');
    }
  }
  await writeFile(join(directory, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\n');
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

async function executeSqlFile(cwd, persistDir, filename, sql) {
  const file = join(cwd, filename);
  await writeFile(file, sql);
  runWrangler([
    'd1', 'execute', 'biner-db', '--local', '--persist-to', persistDir,
    '--file', file
  ], cwd);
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

async function findLocalD1DatabaseFile(persistDir) {
  async function walk(directory) {
    const files = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const fullPath = join(directory, entry.name);
      if (entry.isDirectory()) files.push(...await walk(fullPath));
      else if (entry.isFile() && entry.name.endsWith('.sqlite')) files.push(fullPath);
    }
    return files;
  }

  const matches = [];
  for (const filePath of await walk(persistDir)) {
    let database;
    try {
      database = new DatabaseSync(filePath);
      const row = database.prepare(
        "SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='koin_ledger' LIMIT 1"
      ).get();
      if (row?.ok === 1) matches.push(filePath);
    } catch {
      // Miniflare may also keep internal SQLite files beside the D1 database.
    } finally {
      database?.close();
    }
  }
  assert.equal(matches.length, 1,
    'Expected exactly one persisted local D1 SQLite database containing koin_ledger; found ' + matches.length);
  return matches[0];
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
        throw new Error('Historical/candidate Worker exited before readiness:\n' + logs);
      }
      try {
        const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(1500) });
        if (response.status < 600) return { child, base, logs: () => logs };
      } catch {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    child.kill('SIGTERM');
    throw new Error('Worker did not become ready:\n' + logs);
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

function cookie(name, token) {
  return name + '=' + encodeURIComponent(token);
}

async function api(base, path, options = {}) {
  const headers = {
    'CF-Connecting-IP': '203.0.113.77',
    'Sec-Fetch-Site': 'same-origin',
    Origin: base
  };
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(base + path, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(10000)
  });
}

test('active production Worker v89 is not rollback-compatible after auth_epoch and assignment migrations', {
  skip: !enabled,
  timeout: 420000
}, async t => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-historic-worker-v89-'));
  const historicWorkspace = join(tempDir, 'historic-worker');
  const candidateWorkspace = join(tempDir, 'candidate-worker');
  const persistDir = join(tempDir, 'd1-state');
  await mkdir(persistDir, { recursive: true });

  const ids = {
    adminA: randomUUID(),
    adminB: randomUUID(),
    memberA: randomUUID(),
    memberB: randomUUID(),
    bootstrapMember: randomUUID(),
    unassignedMember: randomUUID()
  };
  const tokens = {
    adminAStale: 'qa-v89-admin-stale-' + randomUUID(),
    adminAFresh: 'qa-current-admin-' + randomUUID(),
    adminB: 'qa-v89-admin-b-' + randomUUID(),
    bootstrapMember: 'qa-v89-member-bootstrap-' + randomUUID(),
    unassignedMember: 'qa-current-member-' + randomUUID()
  };
  const hash = token => createHash('sha256').update(token).digest('base64');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const productionSnapshotPath = process.env.BINER_PRODUCTION_D1_SNAPSHOT_SQL || process.env.BINER_PRODUCTION_D1_SNAPSHOT || '';
  const useRestoredProductionSnapshot = Boolean(productionSnapshotPath);
  let expectedKoinState = null;
  let expectedTopupState = null;
  let preservedLedgerId = null;
  let worker;

  try {
    if (useRestoredProductionSnapshot) {
      const snapshotDb = new DatabaseSync(':memory:');
      try {
        snapshotDb.exec(await readFile(productionSnapshotPath, 'utf8'));
        const latest = snapshotDb.prepare('SELECT name FROM d1_migrations ORDER BY id DESC LIMIT 1').get()?.name;
        assert.equal(latest, '0028_winrate_multiplier_contract.sql',
          'The read-only production snapshot must be the verified pre-migration D1 0028 baseline.');
        const ownerCount = Number(snapshotDb.prepare("SELECT COUNT(*) AS count FROM users WHERE role='owner'").get()?.count || 0);
        const guardCount = Number(snapshotDb.prepare('SELECT COUNT(*) AS count FROM owner_guard').get()?.count || 0);
        const userColumns = new Set(snapshotDb.prepare('PRAGMA table_info(users)').all().map(row => row.name));
        const sessionColumns = new Set(snapshotDb.prepare('PRAGMA table_info(sessions)').all().map(row => row.name));
        assert.equal(ownerCount, 0, 'The production snapshot must not contain an initialized Owner.');
        assert.equal(guardCount, 0, 'The production snapshot must not contain an Owner guard row.');
        assert.ok(!userColumns.has('auth_epoch'), 'The production baseline must not already contain users.auth_epoch.');
        assert.ok(!sessionColumns.has('auth_epoch'), 'The production baseline must not already contain sessions.auth_epoch.');
        assert.equal(Number(snapshotDb.prepare("SELECT COUNT(*) AS count FROM sqlite_master WHERE type='table' AND name='admin_user_assignments'").get()?.count || 0), 0);
        assert.equal(Number(snapshotDb.prepare("SELECT COUNT(*) AS count FROM sqlite_master WHERE type='table' AND name='koin_topup_orders'").get()?.count || 0), 0);
        assert.ok(Number(snapshotDb.prepare('SELECT COUNT(*) AS count FROM users').get()?.count || 0) > 0,
          'The production snapshot must preserve existing users.');
      } finally {
        snapshotDb.close();
      }
    }

    await prepareWorkspace(historicWorkspace, 'historic', useRestoredProductionSnapshot ? 40 : null);
    if (useRestoredProductionSnapshot) {
      runWrangler([
        'd1', 'execute', 'biner-db', '--local', '--persist-to', persistDir,
        '--file', productionSnapshotPath
      ], historicWorkspace);
    }
    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], historicWorkspace);

    if (useRestoredProductionSnapshot) {
      const productionMember = queryRows(historicWorkspace, persistDir,
        "SELECT id,status FROM users WHERE role='user' ORDER BY created_at LIMIT 1")[0];
      const productionAdmin = queryRows(historicWorkspace, persistDir,
        "SELECT id,status FROM users WHERE role='admin' ORDER BY created_at LIMIT 1")[0];
      assert.ok(productionMember?.id, 'The restored snapshot must preserve at least one Member record for the isolated ledger fixture.');
      assert.ok(productionAdmin?.id, 'The restored snapshot must preserve at least one Admin record for the isolated ledger fixture.');
      // Production currently retains these historical accounts as CLOSED. Activate
      // them only in the disposable local clone so the rollback rehearsal can seed
      // realistic Admin-authored ledger rows without requiring live production actors.
      await executeSqlFile(historicWorkspace, persistDir, 'activate-local-rollback-fixtures.sql', [
        "UPDATE users SET status='ACTIVE' WHERE id=" + sqlLiteral(productionMember.id) + " AND role='user';",
        "UPDATE users SET status='ACTIVE' WHERE id=" + sqlLiteral(productionAdmin.id) + " AND role='admin';"
      ].join(String.fromCharCode(10)));
      const localActors = queryRows(historicWorkspace, persistDir,
        "SELECT (SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(productionMember.id) + " AND role='user' AND status='ACTIVE') AS member_active," +
        " (SELECT COUNT(*) FROM users WHERE id=" + sqlLiteral(productionAdmin.id) + " AND role='admin' AND status='ACTIVE') AS admin_active"
      )[0];
      assert.equal(Number(localActors.member_active), 1, 'The local Member fixture must be active.');
      assert.equal(Number(localActors.admin_active), 1, 'The local Admin fixture must be active.');
      console.log('ROLLBACK_QA_ACTIVATED_CLOSED_ACCOUNTS_IN_LOCAL_CLONE_ONLY: PASS');

      preservedLedgerId = 'qa-ledger-before-0041-' + randomUUID();
      const provisionRef = 'qa-provision-before-0041-' + randomUUID();
      const provisionIdempotency = 'qa-provision-idem-before-0041-' + randomUUID();
      const provisionAt = new Date().toISOString();
      const legacyLedgerSeed = [
        'INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at) VALUES(' +
          [productionMember.id,250000,0,provisionAt,provisionAt].map(sqlLiteral).join(',') +
          ') ON CONFLICT(user_id) DO UPDATE SET available_cents=koin_accounts.available_cents+250000,updated_at=excluded.updated_at;',
        'INSERT INTO koin_ledger(id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at) ' +
          'SELECT ' + [preservedLedgerId,productionMember.id].map(sqlLiteral).join(',') +
          ",'PROVISION',250000,0,a.available_cents,a.reserved_cents,'ADMIN_OPERATION'," +
          [provisionRef,productionAdmin.id,provisionIdempotency,'Ledger fixture created before the 0041 table rebuild.',provisionAt].map(sqlLiteral).join(',') +
          ' FROM koin_accounts a WHERE a.user_id=' + sqlLiteral(productionMember.id) + ';'
      ].join('\n');
      await executeSqlFile(historicWorkspace, persistDir, 'seed-pre-0041-ledger.sql', legacyLedgerSeed);

      const before0041 = queryRows(historicWorkspace, persistDir,
        'SELECT id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at FROM koin_ledger WHERE id=' + sqlLiteral(preservedLedgerId)
      )[0];
      assert.ok(before0041, 'The pre-0041 legacy ledger fixture must exist before the ledger rebuild.');
      await copyFile(join(root, 'migrations', '0041_koin_topup_qris.sql'),
        join(historicWorkspace, 'migrations', '0041_koin_topup_qris.sql'));
      runWrangler([
        'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
      ], historicWorkspace);

      const after0041 = queryRows(historicWorkspace, persistDir,
        'SELECT id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at FROM koin_ledger WHERE id=' + sqlLiteral(preservedLedgerId)
      )[0];
      assert.deepEqual(after0041, before0041,
        'Migration 0041 must preserve every legacy ledger field and row across the table rebuild.');
      const ledgerSql = queryRows(historicWorkspace, persistDir,
        "SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_ledger'")[0]?.sql || '';
      assert.match(ledgerSql, /TOPUP_CREDIT/,
        'Migration 0041 must retain the TOPUP_CREDIT event contract.');

      const topupId = 'qa-topup-paid-' + randomUUID();
      const topupInvoice = 'qa-invoice-' + randomUUID();
      const topupRef = 'qa-provider-ref-' + randomUUID();
      const topupIdempotency = 'qa-topup-idem-' + randomUUID();
      const topupAt = new Date().toISOString();
      const topupSeed = [
        'INSERT INTO koin_topup_orders(id,user_id,koin_amount_cents,amount_idr_units,provider_name,provider_invoice_id,provider_ref,provider_status,provider_paid_at,provider_credit_token,provider_credited_at,idempotency_key) VALUES(' +
          [topupId,productionMember.id,5000,5000,'DIPAY',topupInvoice,topupRef,'paid',topupAt,'qa-credit-token-' + randomUUID(),topupAt,topupIdempotency].map(sqlLiteral).join(',') +
          ');',
        'UPDATE koin_accounts SET available_cents=available_cents+5000,updated_at=' + sqlLiteral(topupAt) +
          ' WHERE user_id=' + sqlLiteral(productionMember.id) + ';',
        'INSERT INTO koin_ledger(id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at) ' +
          'SELECT ' + [ 'qa-ledger-topup-' + randomUUID(),productionMember.id ].map(sqlLiteral).join(',') +
          ",'TOPUP_CREDIT',5000,0,a.available_cents,a.reserved_cents,'TOPUP'," +
          sqlLiteral(topupId) + ',NULL,' +
          ['topup:' + topupId, 'Paid Top Up ledger fixture for rollback compatibility.',topupAt].map(sqlLiteral).join(',') +
          ' FROM koin_accounts a WHERE a.user_id=' + sqlLiteral(productionMember.id) + ';'
      ].join('\n');
      await executeSqlFile(historicWorkspace, persistDir, 'seed-post-0041-topup.sql', topupSeed);
      expectedKoinState = queryRows(historicWorkspace, persistDir,
        'SELECT COUNT(*) AS count,SUM(delta_available_cents) AS delta_sum,SUM(delta_reserved_cents) AS reserved_delta FROM koin_ledger'
      )[0];
      expectedTopupState = queryRows(historicWorkspace, persistDir,
        'SELECT COUNT(*) AS count,SUM(koin_amount_cents) AS koin_amount_sum FROM koin_topup_orders'
      )[0];
      assert.ok(Number(expectedTopupState.count) >= 1, 'The restored rollback clone must contain the paid Top Up fixture.');
    }

    const seed = [
      ['adminA', 'admin', 1],
      ['adminB', 'admin', 0],
      ['memberA', 'user', 0],
      ['memberB', 'user', 0],
      ['bootstrapMember', 'user', 1],
      ['unassignedMember', 'user', 0]
    ].map(([key, role, epoch]) => {
      const id = ids[key];
      const email = 'qa-' + key + '-' + id + '@example.test';
      return 'INSERT INTO users(id,email,display_name,password_hash,role,status,auth_epoch) VALUES(' +
        [id,email,'QA ' + key,'local-only-hash',role,'ACTIVE',epoch].map(sqlLiteral).join(',') + ');';
    });

    seed.push(
      'INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(' +
        [hash(tokens.adminAStale),ids.adminA,expires,0].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(' +
        [hash(tokens.adminAFresh),ids.adminA,expires,1].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(' +
        [hash(tokens.adminB),ids.adminB,expires,0].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(' +
        [hash(tokens.bootstrapMember),ids.bootstrapMember,expires,0].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(' +
        [hash(tokens.unassignedMember),ids.unassignedMember,expires,0].map(sqlLiteral).join(',') + ');',
      'INSERT INTO admin_user_assignments(id,user_id,admin_id,status,assigned_at,assigned_by_id) VALUES(' +
        [randomUUID(),ids.memberA,ids.adminA,'ACTIVE',new Date().toISOString(),ids.adminA].map(sqlLiteral).join(',') + ');',
      'INSERT INTO admin_user_assignments(id,user_id,admin_id,status,assigned_at,assigned_by_id) VALUES(' +
        [randomUUID(),ids.memberB,ids.adminB,'ACTIVE',new Date().toISOString(),ids.adminB].map(sqlLiteral).join(',') + ');'
    );

    await executeSqlFile(historicWorkspace, persistDir, 'seed-rollback-fixture.sql', seed.join('\n'));

    worker = await startWorker(historicWorkspace, persistDir);
    const historicalAdminResponse = await api(worker.base, '/api/admin/users', {
      cookie: cookie('biner_admin_session', tokens.adminAStale)
    });
    assert.equal(historicalAdminResponse.status, 200,
      'v89 ignores users.auth_epoch and accepts a stale Admin session after generation rotation');
    const historicalAdminBody = await historicalAdminResponse.json();
    const exposedIds = (historicalAdminBody.users || []).map(user => user.id);
    assert.ok(exposedIds.includes(ids.memberA), 'Admin A should see its assigned Member');
    assert.ok(exposedIds.includes(ids.memberB),
      'v89 rollback exposes Admin B assigned Member because the historical query has no assignment predicate');
    assert.ok(exposedIds.includes(ids.unassignedMember),
      'v89 rollback exposes UNASSIGNED Members because the historical query has no assignment predicate');
    const bootstrapResponse = await api(worker.base, '/api/owner/bootstrap', {
        method: 'POST',
        cookie: cookie('biner_owner_session', tokens.bootstrapMember),
        body: { bootstrapKey }
      });
    assert.equal(bootstrapResponse.status, 200,
      'v89 accepts a Member session copied into the Owner cookie namespace and ignores its stale auth_epoch');
    const bootstrapBody = await bootstrapResponse.json();
    assert.equal(bootstrapBody.role, 'owner');
    const ownerState = queryRows(historicWorkspace, persistDir,
      "SELECT u.role,g.owner_user_id FROM users u JOIN owner_guard g ON g.owner_user_id=u.id WHERE u.id='" + ids.bootstrapMember + "'");
    assert.equal(ownerState[0]?.role, 'owner', 'historical bootstrap must promote the Member fixture');

    if (useRestoredProductionSnapshot) {
      await stopWorker(worker.child);
      worker = null;
      const afterKoinState = queryRows(historicWorkspace, persistDir,
        'SELECT COUNT(*) AS count,SUM(delta_available_cents) AS delta_sum,SUM(delta_reserved_cents) AS reserved_delta FROM koin_ledger'
      )[0];
      const afterTopupState = queryRows(historicWorkspace, persistDir,
        'SELECT COUNT(*) AS count,SUM(koin_amount_cents) AS koin_amount_sum FROM koin_topup_orders'
      )[0];
      assert.deepEqual(afterKoinState, expectedKoinState,
        'The deployed v89 rollback artifact must not corrupt Koin ledger rows after migration 0041.');
      assert.deepEqual(afterTopupState, expectedTopupState,
        'The deployed v89 rollback artifact must not alter paid Top Up records after migration 0041.');
      const postV89DatabasePath = await findLocalD1DatabaseFile(persistDir);
      const postV89Db = new DatabaseSync(postV89DatabasePath);
      try {
        postV89Db.exec('PRAGMA foreign_keys = ON');
        const integrity = postV89Db.prepare('PRAGMA integrity_check').get()?.integrity_check;
        assert.equal(integrity, 'ok',
          'The restored and migrated D1 clone must remain SQLite-integrity clean after v89 requests.');
        const foreignKeys = postV89Db.prepare('PRAGMA foreign_key_check').all();
        assert.equal(foreignKeys.length, 0,
          'The restored and migrated D1 clone must remain foreign-key clean after v89 requests.');
        const sqliteLedgerTotals = postV89Db.prepare(
          'SELECT COUNT(*) AS count,SUM(delta_available_cents) AS delta_sum,SUM(delta_reserved_cents) AS reserved_delta FROM koin_ledger'
        ).get();
        assert.deepEqual({ ...sqliteLedgerTotals }, expectedKoinState,
        'Local SQLite recheck must preserve the exact Koin ledger totals after v89 requests.');
        const sqliteTopupTotals = postV89Db.prepare(
          'SELECT COUNT(*) AS count,SUM(koin_amount_cents) AS koin_amount_sum FROM koin_topup_orders'
        ).get();
        assert.deepEqual({ ...sqliteTopupTotals }, expectedTopupState,
        'Local SQLite recheck must preserve the paid Top Up totals after v89 requests.');
        const preservedLegacyLedger = postV89Db.prepare(
          'SELECT id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at FROM koin_ledger WHERE id=?'
        ).get(preservedLedgerId);
        assert.ok(preservedLegacyLedger,
          'The legacy ledger row created before migration 0041 must remain present after v89 rollback requests.');
      } finally {
        postV89Db.close();
      }
      console.log('PRODUCTION_SNAPSHOT_0028_RESTORED_AND_MIGRATED_0041: PASS');
      console.log('PRE_0041_LEDGER_ROW_PRESERVED: PASS');
      console.log('V89_ARTIFACT_AUTHENTICATED_FROM_CLOUDFLARE_DEPLOYMENT: PASS');
      console.log('POST_0041_LEDGER_AND_TOPUP_INVARIANTS_AFTER_V89: PASS');
    }

    // The historical Worker must be stopped before the candidate reuses the shared Wrangler socket.
    // This is required both for a restored production snapshot and for ordinary CI fallback mode.
    if (worker) {
      await stopWorker(worker.child);
      worker = null;
    }

    // Restart the pinned candidate against the same local migrated D1 to verify its fences.
    await prepareWorkspace(candidateWorkspace, 'candidate');
    worker = await startWorker(candidateWorkspace, persistDir);
    const candidateAdminResponse = await api(worker.base, '/api/admin/users', {
      cookie: cookie('biner_admin_session', tokens.adminAFresh)
    });
    assert.equal(candidateAdminResponse.status, 200);
    const candidateAdminBody = await candidateAdminResponse.json();
    assert.deepEqual((candidateAdminBody.users || []).map(user => user.id), [ids.memberA],
      'candidate lists only Members actively assigned to this Admin');
    assert.ok((candidateAdminBody.unassigned || []).some(user => user.id === ids.unassignedMember),
      'candidate exposes unassigned Members only in the explicit claim queue');
    assert.ok(!(candidateAdminBody.users || []).some(user => user.id === ids.memberB),
      'candidate does not expose another Admin assignment');

    const staleSessionResponse = await api(worker.base, '/api/admin/users', {
      cookie: cookie('biner_admin_session', tokens.adminAStale)
    });
    assert.equal(staleSessionResponse.status, 401,
      'candidate rejects the same stale Admin generation accepted by v89');

    const copiedMemberCookieResponse = await api(worker.base, '/api/owner/bootstrap', {
      method: 'POST',
      cookie: cookie('biner_owner_session', tokens.unassignedMember),
      body: { bootstrapKey }
    });
    assert.equal(copiedMemberCookieResponse.status, 401,
      'candidate rejects Member identity in the Owner cookie namespace');
    const unassignedState = queryRows(candidateWorkspace, persistDir,
      "SELECT role FROM users WHERE id='" + ids.unassignedMember + "'");
    assert.equal(unassignedState[0]?.role, 'user',
      'candidate must leave the Member role unchanged after rejecting copied Owner cookie');

    const recoveredOwnerResponse = await api(worker.base, '/api/owner/login', {
      cookie: cookie('biner_owner_session', tokens.bootstrapMember)
    });
    assert.equal(recoveredOwnerResponse.status, 401,
      'candidate rejects the stale Owner session minted by historical bootstrap');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('Unified PR #166 candidate provides a safe Member-only compatibility mode on production D1 migration 0028', {
  skip: !enabled,
  timeout: 420000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-candidate-d1-0028-'));
  const workspace = join(tempDir, 'candidate-worker');
  const persistDir = join(tempDir, 'd1-state');
  const ownerPassword = 'qa-owner-' + randomBytes(16).toString('hex');
  const adminPassword = 'qa-admin-' + randomBytes(16).toString('hex');
  const memberPassword = 'qa-member-' + randomBytes(16).toString('hex');
  const nextMemberPassword = 'qa-member-next-' + randomBytes(16).toString('hex');
  const memberId = randomUUID();
  const memberPhone = '081234567890';
  const memberEmail = 'qa-member-' + memberId + '@example.test';
  const salt = randomBytes(16);
  const memberPasswordHash = 'pbkdf2$100000$' + salt.toString('base64') + '$' +
    pbkdf2Sync(memberPassword, salt, 100000, 32, 'sha256').toString('base64');
  let worker;
  await mkdir(persistDir, { recursive: true });

  try {
    await prepareWorkspace(workspace, 'candidate', 28);
    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);
    await executeSqlFile(workspace, persistDir, 'seed-legacy-member.sql',
      'INSERT INTO users(id,email,phone,display_name,password_hash,role,status) VALUES(' +
      [memberId,memberEmail,memberPhone,'QA Legacy Member',memberPasswordHash,'user','ACTIVE'].map(sqlLiteral).join(',') + ');');
    await writeFile(join(workspace, '.dev.vars'), [
      'BINER_BOOTSTRAP_KEY=' + bootstrapKey,
      'OWNER_USERNAME=qa-owner',
      'OWNER_PASSWORD=' + ownerPassword,
      'ADMIN_USERNAME=qa-admin',
      'ADMIN_PASSWORD=' + adminPassword
    ].join('\n') + '\n');

    const authEpochColumns = queryRows(workspace, persistDir,
      "SELECT COUNT(*) AS count FROM pragma_table_info('users') WHERE name='auth_epoch'");
    const sessionEpochColumns = queryRows(workspace, persistDir,
      "SELECT COUNT(*) AS count FROM pragma_table_info('sessions') WHERE name='auth_epoch'");
    assert.equal(Number(authEpochColumns[0]?.count || 0), 0,
      'the isolated production-0028 schema must not contain users.auth_epoch');
    assert.equal(Number(sessionEpochColumns[0]?.count || 0), 0,
      'the isolated production-0028 schema must not contain sessions.auth_epoch');
    assert.equal(Number(queryRows(workspace,persistDir,
      "SELECT COUNT(*) AS count FROM sqlite_master WHERE type='table' AND name='admin_user_assignments'")[0]?.count || 0),0,
      'the isolated production-0028 schema must not contain Admin–Member assignment');

    worker = await startWorker(workspace, persistDir);
    const health = await api(worker.base, '/api/health');
    assert.equal(health.status, 200, 'the candidate Worker should start on the 0028 schema');

    const ownerLogin = await api(worker.base, '/api/owner/login', {
      method: 'POST',
      body: { username: 'qa-owner', password: ownerPassword }
    });
    assert.equal(ownerLogin.status, 503,
      'Owner login must fail closed with a schema requirement, not a SQL 500');
    assert.equal((await ownerLogin.json()).error.code,'AUTH_SCHEMA_UPGRADE_REQUIRED');

    const adminLogin = await api(worker.base, '/api/admin/login', {
      method: 'POST',
      body: { username: 'qa-admin', password: adminPassword }
    });
    assert.equal(adminLogin.status,503,
      'Admin login must remain unavailable until auth_epoch and assignment schema exist');
    assert.equal((await adminLogin.json()).error.code,'AUTH_SCHEMA_UPGRADE_REQUIRED');

    const memberLogin = await api(worker.base, '/api/auth/login', {
      method: 'POST',
      body: { identifier: '6281234567890', password: memberPassword }
    });
    assert.equal(memberLogin.status,200,
      'existing Member login must remain available in the legacy schema compatibility mode');
    const memberToken = decodeURIComponent(String(memberLogin.headers.get('set-cookie')||'').split(';')[0].slice('biner_session='.length));
    assert.ok(memberToken,'legacy Member login must issue a session cookie');
    const memberCookie = cookie('biner_session',memberToken);

    const memberMe = await api(worker.base,'/api/auth/me',{cookie:memberCookie});
    assert.equal(memberMe.status,200,'legacy Member session must authenticate without auth_epoch columns');
    assert.equal((await memberMe.json()).user.role,'user');

    const koinAccount = await api(worker.base,'/api/koin/account',{cookie:memberCookie});
    assert.equal(koinAccount.status,503,
      'Koin API must remain blocked until the approved policy, stake-cap and auth migrations are applied');
    assert.equal((await koinAccount.json()).error.code,'KOIN_SCHEMA_UPGRADE_REQUIRED');

    const bootstrapResponse = await api(worker.base, '/api/owner/bootstrap', {
      method: 'POST',
      cookie: memberCookie,
      body: { bootstrapKey }
    });
    assert.equal(bootstrapResponse.status,503,
      'Member bootstrap must not promote an account while auth_epoch is unavailable');
    assert.equal((await bootstrapResponse.json()).error.code,'AUTH_SCHEMA_UPGRADE_REQUIRED');

    const passwordChange = await api(worker.base,'/api/profile/password',{
      method:'POST',
      cookie:memberCookie,
      body:{currentPassword:memberPassword,newPassword:nextMemberPassword}
    });
    const passwordChangeBody = await passwordChange.json();
    assert.equal(passwordChange.status,503,JSON.stringify(passwordChangeBody));
    assert.equal(passwordChangeBody.error.code,'AUTH_SCHEMA_UPGRADE_REQUIRED',
      'password mutation stays closed until auth_epoch can revoke old sessions safely');
    const legacySessionAfterPasswordGuard = await api(worker.base,'/api/auth/me',{cookie:memberCookie});
    assert.equal(legacySessionAfterPasswordGuard.status,200,
      'legacy Member login/session remain available while password mutation is schema-gated');
    const unchangedPassword = queryRows(workspace,persistDir,
      "SELECT password_hash FROM users WHERE id=" + sqlLiteral(memberId)
    )[0];
    assert.equal(unchangedPassword.password_hash,memberPasswordHash,
      'blocked password mutation must not alter the stored password hash');

    const ownerCount = queryRows(workspace, persistDir,
      "SELECT COUNT(*) AS count FROM users WHERE role='owner'");
    const guardCount = queryRows(workspace, persistDir,
      'SELECT COUNT(*) AS count FROM owner_guard');
    assert.equal(Number(ownerCount[0]?.count || 0), 0,
      'legacy compatibility mode must not create an Owner');
    assert.equal(Number(guardCount[0]?.count || 0), 0,
      'legacy compatibility mode must not create an Owner guard');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('Unified PR #166 candidate bridges the 0035, 0039 and 0040 schema states', {
  skip: !enabled,
  timeout: 420000
}, async t => {
  const states = [
    { label: '0035 auth_epoch present, assignment absent', limit: 35, ownerStatus: 503, adminStatus: 503, koinStatus: 503 },
    { label: '0039 assignment present, final Koin guard pending 0040', limit: 39, ownerStatus: 200, adminStatus: 200, koinStatus: 503 },
    { label: '0040 batch write paths retired and Koin contract complete', limit: 40, ownerStatus: 200, adminStatus: 200, koinStatus: 200, batchRetired: true }
  ];

  for (const state of states) {
    await t.test(state.label, { timeout: 90000 }, async () => {
      const tempDir = await mkdtemp(join(tmpdir(), 'biner-schema-bridge-' + state.limit + '-'));
      const workspace = join(tempDir, 'candidate-worker');
      const persistDir = join(tempDir, 'd1-state');
      const ownerPassword = 'qa-owner-' + randomBytes(16).toString('hex');
      const adminPassword = 'qa-admin-' + randomBytes(16).toString('hex');
      const memberPassword = 'qa-member-' + randomBytes(16).toString('hex');
      const memberId = randomUUID();
      const memberPhone = '081234567890';
      const memberEmail = 'qa-member-' + memberId + '@example.test';
      const salt = randomBytes(16);
      const memberPasswordHash = 'pbkdf2$100000$' + salt.toString('base64') + '$' +
        pbkdf2Sync(memberPassword, salt, 100000, 32, 'sha256').toString('base64');
      let worker;

      try {
        await mkdir(persistDir, { recursive: true });
        await prepareWorkspace(workspace, 'candidate', state.limit);
        runWrangler([
          'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
        ], workspace);
        await executeSqlFile(workspace, persistDir, 'seed-schema-bridge-member.sql',
          'INSERT INTO users(id,email,phone,display_name,password_hash,role,status) VALUES(' +
          [memberId, memberEmail, memberPhone, 'QA Schema Bridge Member', memberPasswordHash, 'user', 'ACTIVE'].map(sqlLiteral).join(',') + ');');
        await writeFile(join(workspace, '.dev.vars'), [
          'BINER_BOOTSTRAP_KEY=' + bootstrapKey,
          'OWNER_USERNAME=qa-owner',
          'OWNER_PASSWORD=' + ownerPassword,
          'ADMIN_USERNAME=qa-admin',
          'ADMIN_PASSWORD=' + adminPassword
        ].join('\n') + '\n');

        worker = await startWorker(workspace, persistDir);

        const ownerLogin = await api(worker.base, '/api/owner/login', {
          method: 'POST',
          body: { username: 'qa-owner', password: ownerPassword }
        });
        assert.equal(ownerLogin.status,state.ownerStatus,
          'Owner availability must follow both auth_epoch and Admin–Member assignment migrations');
        if(state.ownerStatus===503){
          const ownerBody=await ownerLogin.json();
          assert.equal(ownerBody.error.code,'ADMIN_ASSIGNMENT_SCHEMA_REQUIRED',
            'Owner login must remain fail-closed until the assignment schema exists');
        }else{
          const ownerToken = decodeURIComponent(String(ownerLogin.headers.get('set-cookie') || '').split(';')[0].slice('biner_owner_session='.length));
          assert.ok(ownerToken, 'Owner login should issue a generation-bound session');
        }

        const memberLogin = await api(worker.base, '/api/auth/login', {
          method: 'POST',
          body: { identifier: '6281234567890', password: memberPassword }
        });
        assert.equal(memberLogin.status, 200, 'Member login should work with auth_epoch');
        const memberToken = decodeURIComponent(String(memberLogin.headers.get('set-cookie') || '').split(';')[0].slice('biner_session='.length));
        assert.ok(memberToken, 'Member login should issue a session');
        const memberAccount = await api(worker.base, '/api/koin/account', {
          cookie: cookie('biner_session', memberToken)
        });
        assert.equal(memberAccount.status,state.koinStatus,
          'Koin availability must wait for the complete policy, assignment and retirement migration set');
        if(state.koinStatus===503){
          const memberAccountBody=await memberAccount.json();
          assert.equal(memberAccountBody.error.code,'KOIN_SCHEMA_UPGRADE_REQUIRED');
        }

        const adminLogin = await api(worker.base, '/api/admin/login', {
          method: 'POST',
          body: { username: 'qa-admin', password: adminPassword }
        });
        assert.equal(adminLogin.status, state.adminStatus);
        if (state.adminStatus === 503) {
          assert.equal((await adminLogin.json()).error.code, 'ADMIN_ASSIGNMENT_SCHEMA_REQUIRED',
            'Admin login must fail closed until migration 0039 creates assignment schema');
          return;
        }

        const adminToken = decodeURIComponent(String(adminLogin.headers.get('set-cookie') || '').split(';')[0].slice('biner_admin_session='.length));
        assert.ok(adminToken, 'Admin login should issue a generation-bound session after assignment schema exists');
        const claim = await api(worker.base, '/api/admin/users/' + memberId + '/claim', {
          method: 'POST',
          cookie: cookie('biner_admin_session', adminToken)
        });
        assert.equal(claim.status, 201, 'Admin should be able to claim an unassigned QA Member');
        assert.equal((await claim.json()).assignment.adminId.length > 0, true);

        if (state.batchRetired) {
          const batches = await api(worker.base, '/api/admin/koin/batches', {
            cookie: cookie('biner_admin_session', adminToken)
          });
          assert.equal(batches.status, 410, 'BATCH_QUOTA endpoint must be retired after migration 0040');
          assert.equal((await batches.json()).error.code, 'LEGACY_FEATURE_DISABLED');
        }
      } finally {
        await stopWorker(worker?.child);
        await rm(tempDir, { recursive: true, force: true });
      }
    });
  }
});


test('schema-aware Worker retained before migrations 0035/0039/0041 remains a safe rollback build', {
  skip: !enabled,
  timeout: 420000
}, async t => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-schema-aware-rollback-baseline-'));
  const preMigrationWorkspace = join(tempDir, 'schema-aware-worker-before-migration');
  const migrationWorkspace = join(tempDir, 'migration-runner');
  const persistDir = join(tempDir, 'production-0028-clone');
  const ownerUsername = 'qa-owner-rollback';
  const ownerPassword = 'QA-Owner-Rollback-2026!';
  const adminUsername = 'qa-admin-rollback';
  const adminPassword = 'QA-Admin-Rollback-2026!';
  const memberCredentials = {
    email: 'qa-rollback-member@example.test',
    phone: '081234567895',
    password: 'QA-Member-Rollback-2026!',
    displayName: 'QA Rollback Member'
  };
  let worker;

  t.after(async () => {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  });

  await mkdir(persistDir, { recursive: true });
  await prepareWorkspace(preMigrationWorkspace, 'candidate', 28);
  await writeFile(join(preMigrationWorkspace, '.dev.vars'), [
    'BINER_BOOTSTRAP_KEY=' + bootstrapKey,
    'OWNER_USERNAME=' + ownerUsername,
    'OWNER_PASSWORD=' + ownerPassword,
    'ADMIN_USERNAME=' + adminUsername,
    'ADMIN_PASSWORD=' + adminPassword
  ].join('\n') + '\n');

  runWrangler([
    'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
  ], preMigrationWorkspace);

  const baselineMigration = queryRows(preMigrationWorkspace, persistDir,
    'SELECT id,name FROM d1_migrations ORDER BY id DESC LIMIT 1'
  )[0];
  assert.equal(Number(baselineMigration.id), 28);
  assert.equal(baselineMigration.name, '0028_winrate_multiplier_contract.sql');

  const rollbackIndexHash = createHash('sha256')
    .update(await readFile(join(preMigrationWorkspace, 'src/index.js')))
    .digest('hex');
  const rollbackKoinHash = createHash('sha256')
    .update(await readFile(join(preMigrationWorkspace, 'src/koin-engine.js')))
    .digest('hex');

  // Stage 1: deploy/run the schema-aware build while the cloned database is still at 0028.
  worker = await startWorker(preMigrationWorkspace, persistDir);
  const healthBefore = await api(worker.base, '/api/health');
  assert.equal(healthBefore.status, 200);

  const registration = await api(worker.base, '/api/auth/register', {
    method: 'POST',
    body: memberCredentials
  });
  const registrationBody = await registration.json();
  assert.equal(registration.status, 201, JSON.stringify(registrationBody));
  const memberId = registrationBody.user.id;
  const memberCookieValue = String(registration.headers.get('set-cookie') || '').match(/(?:^|,\s*)biner_session=([^;]+)/)?.[1];
  assert.ok(memberCookieValue, 'Member registration must issue a cookie on D1 0028');
  const memberCookie = cookie('biner_session', decodeURIComponent(memberCookieValue));

  const memberBefore = await api(worker.base, '/api/auth/me', { cookie: memberCookie });
  assert.equal(memberBefore.status, 200, 'Member session must work before migrations');

  const ownerBefore = await api(worker.base, '/api/owner/login', {
    method: 'POST',
    body: { username: ownerUsername, password: ownerPassword }
  });
  assert.equal(ownerBefore.status, 503);
  assert.equal((await ownerBefore.json()).error.code, 'AUTH_SCHEMA_UPGRADE_REQUIRED');

  const adminBefore = await api(worker.base, '/api/admin/login', {
    method: 'POST',
    body: { username: adminUsername, password: adminPassword }
  });
  assert.equal(adminBefore.status, 503);
  assert.equal((await adminBefore.json()).error.code, 'AUTH_SCHEMA_UPGRADE_REQUIRED');

  const preMigrationState = queryRows(preMigrationWorkspace, persistDir,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    " (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guards," +
    " (SELECT COUNT(*) FROM users WHERE role='admin') AS admins"
  )[0];
  assert.equal(Number(preMigrationState.owners), 0);
  assert.equal(Number(preMigrationState.guards), 0);
  assert.equal(Number(preMigrationState.admins), 0);

  await stopWorker(worker.child);
  worker = null;

  // Stage 2: apply the exact candidate migration history to the same isolated 0028 clone.
  await prepareWorkspace(migrationWorkspace, 'candidate');
  runWrangler([
    'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
  ], migrationWorkspace);

  const migrated = queryRows(migrationWorkspace, persistDir,
    "SELECT name FROM d1_migrations WHERE name IN (" +
    "'0035_auth_session_generation.sql'," +
    "'0039_admin_user_assignments.sql'," +
    "'0040_retire_batch_quota_write_paths.sql'," +
    "'0041_koin_topup_qris.sql') ORDER BY name"
  ).map(row => row.name);
  assert.deepEqual(migrated, [
    '0035_auth_session_generation.sql',
    '0039_admin_user_assignments.sql',
    '0040_retire_batch_quota_write_paths.sql',
    '0041_koin_topup_qris.sql'
  ]);
  const assignmentSchema = queryRows(migrationWorkspace, persistDir,
    "SELECT name FROM sqlite_master WHERE type='table' AND name='admin_user_assignments'"
  );
  assert.equal(assignmentSchema.length, 1);

  const topupSchema = queryRows(migrationWorkspace, persistDir,
    "SELECT name FROM sqlite_master WHERE type='table' AND name='koin_topup_orders'"
  );
  assert.equal(topupSchema.length, 1, 'migration 0041 Top Up order table must survive the rollback database');
  const ledgerSchema = queryRows(migrationWorkspace, persistDir,
    "SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_ledger'"
  )[0]?.sql || '';
  assert.match(ledgerSchema, /TOPUP_CREDIT/,
    'migration 0041 must preserve the append-only TOPUP_CREDIT ledger event');

  // Stage 3: roll back to the exact Worker build retained from before migration.
  // No source rebuild/copy is done here; the same directory and source hashes are reused.
  assert.equal(createHash('sha256')
    .update(await readFile(join(preMigrationWorkspace, 'src/index.js')))
    .digest('hex'), rollbackIndexHash);
  assert.equal(createHash('sha256')
    .update(await readFile(join(preMigrationWorkspace, 'src/koin-engine.js')))
    .digest('hex'), rollbackKoinHash);

  worker = await startWorker(preMigrationWorkspace, persistDir);
  const healthAfterRollback = await api(worker.base, '/api/health');
  assert.equal(healthAfterRollback.status, 200);

  const memberAfterRollback = await api(worker.base, '/api/auth/me', { cookie: memberCookie });
  assert.equal(memberAfterRollback.status, 200,
    'the Member session minted on D1 0028 must remain valid under auth_epoch default 0 after rollback');

  const ownerLogin = await api(worker.base, '/api/owner/login', {
    method: 'POST',
    body: { username: ownerUsername, password: ownerPassword }
  });
  const ownerBody = await ownerLogin.json();
  assert.equal(ownerLogin.status, 200, JSON.stringify(ownerBody));
  const ownerCookieValue = String(ownerLogin.headers.get('set-cookie') || '').match(/(?:^|,\s*)biner_owner_session=([^;]+)/)?.[1];
  assert.ok(ownerCookieValue);
  const ownerCookie = cookie('biner_owner_session', decodeURIComponent(ownerCookieValue));
  const ownerMe = await api(worker.base, '/api/owner/login', { cookie: ownerCookie });
  assert.equal(ownerMe.status, 200);
  assert.equal((await ownerMe.json()).user.role, 'owner');

  const adminLogin = await api(worker.base, '/api/admin/login', {
    method: 'POST',
    body: { username: adminUsername, password: adminPassword }
  });
  const adminBody = await adminLogin.json();
  assert.equal(adminLogin.status, 200, JSON.stringify(adminBody));
  const adminCookieValue = String(adminLogin.headers.get('set-cookie') || '').match(/(?:^|,\s*)biner_admin_session=([^;]+)/)?.[1];
  assert.ok(adminCookieValue);
  const adminCookie = cookie('biner_admin_session', decodeURIComponent(adminCookieValue));

  const claim = await api(worker.base, '/api/admin/users/' + memberId + '/claim', {
    method: 'POST',
    cookie: adminCookie
  });
  const claimBody = await claim.json();
  assert.equal(claim.status, 201, JSON.stringify(claimBody));
  assert.equal(claimBody.assignment.adminId, adminBody.user.id);

  const adminList = await api(worker.base, '/api/admin/users', { cookie: adminCookie });
  const adminListBody = await adminList.json();
  assert.equal(adminList.status, 200, JSON.stringify(adminListBody));
  assert.deepEqual((adminListBody.users || []).map(user => user.id), [memberId]);

  const assignment = queryRows(migrationWorkspace, persistDir,
    "SELECT user_id,admin_id,status FROM admin_user_assignments WHERE user_id=" + sqlLiteral(memberId)
  )[0];
  assert.equal(assignment.user_id, memberId);
  assert.equal(assignment.admin_id, adminBody.user.id);
  assert.equal(assignment.status, 'ACTIVE');

  // Prove the retained rollback build still applies generation fencing after migration.
  const freeze = await api(worker.base, '/api/admin/users/' + memberId + '/status', {
    method: 'POST',
    cookie: adminCookie,
    body: { status: 'FROZEN' }
  });
  assert.equal(freeze.status, 200, await freeze.text());

  const revokedMemberSession = await api(worker.base, '/api/auth/me', { cookie: memberCookie });
  assert.equal(revokedMemberSession.status, 401,
    'pre-migration Member session must be revoked when Admin freezes the Member after auth_epoch is active');

  const finalState = queryRows(migrationWorkspace, persistDir,
    "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
    " (SELECT COUNT(*) FROM owner_guard WHERE singleton_id=1) AS guards," +
    " (SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE') AS active_admins," +
    " (SELECT auth_epoch FROM users WHERE id=" + sqlLiteral(memberId) + ") AS member_epoch," +
    " (SELECT COUNT(*) FROM sessions WHERE user_id=" + sqlLiteral(memberId) + ") AS member_sessions"
  )[0];
  assert.equal(Number(finalState.owners), 1);
  assert.equal(Number(finalState.guards), 1);
  assert.equal(Number(finalState.active_admins), 1);
  assert.equal(Number(finalState.member_epoch), 1);
  assert.equal(Number(finalState.member_sessions), 0);
});
