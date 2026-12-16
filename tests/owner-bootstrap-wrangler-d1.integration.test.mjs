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
  const rogueOwner = randomUUID();
  const memberTokenA = 'qa-member-a-' + randomUUID();
  const memberTokenB = 'qa-member-b-' + randomUUID();
  const rogueToken = 'qa-rogue-owner-' + randomUUID();
  const hash = token => createHash('sha256').update(token).digest('base64');
  const memberHashA = hash(memberTokenA);
  const memberHashB = hash(memberTokenB);
  const rogueHash = hash(rogueToken);
  const emailA = 'qa-owner-a-' + memberA + '@example.test';
  const emailB = 'qa-owner-b-' + memberB + '@example.test';
  const rogueEmail = 'qa-rogue-owner-' + rogueOwner + '@example.test';
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const bootstrapKey = makeBootstrapKey();
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    await writeFile(join(workspace, '.dev.vars'),
      'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\n' +
      'OWNER_USERNAME=qa-owner-control\n' +
      'OWNER_PASSWORD=local-only-owner-secret-2026\n'
    );

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    const seedSql = [
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberA,emailA,'QA Member A','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberB,emailB,'QA Member B','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashA,memberA,expires].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashB,memberB,expires].map(sqlLiteral).join(',') + ');',
      'INSERT INTO user_notifications (id,user_id,title,body,type,dedupe_key) VALUES (' +
        ['qa-notification-a',memberA,'QA A notification','Member A only','info','qa-notification-a'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO user_notifications (id,user_id,title,body,type,dedupe_key) VALUES (' +
        ['qa-notification-b',memberB,'QA B notification','Member B only','info','qa-notification-b'].map(sqlLiteral).join(',') + ');'
    ].join('\n');
    await executeSqlFile(workspace, persistDir, 'seed-members.sql', seedSql);

    // Seed isolated local-D1 Koin accounts, immutable ledger entries and one future round per Member.
    // These QA-only fixtures exercise real Worker/D1 owner filters without touching production.
    const koinNow = new Date().toISOString();
    const koinEndsAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const koinRoundA = randomUUID();
    const koinRoundB = randomUUID();
    const koinLedgerA = randomUUID();
    const koinLedgerB = randomUUID();
    const koinSnapshot = JSON.stringify({
      payout_rule: {
        mode: 'RANDOM_PER_WIN',
        includes_stake: true,
        min_total_multiplier_bp: 18500,
        max_total_multiplier_bp: 19500
      }
    });
    const sqlValue = value => value === null ? 'NULL' : sqlLiteral(value);
    const insertRows = (table, columns, rows) =>
      'INSERT INTO ' + table + ' (' + columns + ') VALUES ' +
      rows.map(row => '(' + row.map(sqlValue).join(',') + ')').join(',') + ';';
    const roundColumns = [
      'id','user_id','symbol','direction','stake_cents','duration_seconds','status',
      'planned_outcome','outcome','policy_scope','effective_winrate_bp','policy_version',
      'global_policy_version','user_policy_version','distribution_mode','batch_id',
      'batch_position','policy_effective_at','policy_resolved_at','target_user_id',
      'policy_snapshot_json','payout_factor_bp','win_amount_cents','total_payout_cents',
      'idempotency_key','starts_at','ends_at','settled_at','created_at',
      'win_profit_percent','total_multiplier_bp'
    ].join(',');
    const roundRows = [
      [koinRoundA,memberA,'XAUUSD.vxc','NAIK',10000,60,'RUNNING','MENANG',null,'GLOBAL',5000,1,1,null,'PROBABILITY',null,null,koinNow,koinNow,null,koinSnapshot,null,0,0,'qa-koin-round-a',koinNow,koinEndsAt,null,koinNow,null,null],
      [koinRoundB,memberB,'XAUUSD.vxc','TURUN',20000,60,'RUNNING','KALAH',null,'GLOBAL',5000,1,1,null,'PROBABILITY',null,null,koinNow,koinNow,null,koinSnapshot,null,0,0,'qa-koin-round-b',koinNow,koinEndsAt,null,koinNow,null,null]
    ];
    const seedKoinSql = [
      insertRows('koin_accounts','user_id,available_cents,reserved_cents',[
        [memberA,50000,0],
        [memberB,70000,0]
      ]),
      insertRows('koin_ledger','id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at',[
        [koinLedgerA,memberA,'PROVISION',50000,0,50000,0,'QA','qa-koin-provision-a',null,'qa-koin-provision-a','Synthetic isolated QA seed',koinNow],
        [koinLedgerB,memberB,'PROVISION',70000,0,70000,0,'QA','qa-koin-provision-b',null,'qa-koin-provision-b','Synthetic isolated QA seed',koinNow]
      ]),
      insertRows('koin_rounds',roundColumns,roundRows)
    ].join('\n');
    await executeSqlFile(workspace, persistDir, 'seed-koin-ab.sql', seedKoinSql);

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

    // Full local-D1 A/B isolation: balances, embedded statistics, round lists/details and ledger.
    const memberAKoinAccountResponse = await api(
      base, '/api/koin/account?user_id=' + encodeURIComponent(memberB), memberAAuth
    );
    const memberBKoinAccountResponse = await api(
      base, '/api/koin/account?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth
    );
    assert.equal(memberAKoinAccountResponse.status, 200);
    assert.equal(memberBKoinAccountResponse.status, 200);
    const memberAKoinAccount = await memberAKoinAccountResponse.json();
    const memberBKoinAccount = await memberBKoinAccountResponse.json();
    assert.equal(memberAKoinAccount.account.availableCents, 40000);
    assert.equal(memberAKoinAccount.account.reservedCents, 10000);
    assert.equal(memberAKoinAccount.rounds.total, 1);
    assert.equal(memberAKoinAccount.rounds.active, 1);
    assert.equal(memberBKoinAccount.account.availableCents, 50000);
    assert.equal(memberBKoinAccount.account.reservedCents, 20000);
    assert.equal(memberBKoinAccount.rounds.total, 1);
    assert.equal(memberBKoinAccount.rounds.active, 1);

    const memberAKoinRoundsResponse = await api(
      base, '/api/koin/rounds?user_id=' + encodeURIComponent(memberB), memberAAuth
    );
    const memberBKoinRoundsResponse = await api(
      base, '/api/koin/rounds?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth
    );
    assert.equal(memberAKoinRoundsResponse.status, 200);
    assert.equal(memberBKoinRoundsResponse.status, 200);
    assert.deepEqual((await memberAKoinRoundsResponse.json()).rounds.map(round => round.id), [koinRoundA]);
    assert.deepEqual((await memberBKoinRoundsResponse.json()).rounds.map(round => round.id), [koinRoundB]);

    const memberAKoinLedgerResponse = await api(
      base, '/api/koin/ledger?user_id=' + encodeURIComponent(memberB), memberAAuth
    );
    const memberBKoinLedgerResponse = await api(
      base, '/api/koin/ledger?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth
    );
    assert.equal(memberAKoinLedgerResponse.status, 200);
    assert.equal(memberBKoinLedgerResponse.status, 200);
    const memberAKoinLedger = (await memberAKoinLedgerResponse.json()).ledger;
    const memberBKoinLedger = (await memberBKoinLedgerResponse.json()).ledger;
    assert.deepEqual(memberAKoinLedger.map(entry => entry.reference_id).sort(), ['qa-koin-provision-a',koinRoundA].sort());
    assert.deepEqual(memberBKoinLedger.map(entry => entry.reference_id).sort(), ['qa-koin-provision-b',koinRoundB].sort());

    const memberAForeignRound = await api(
      base, '/api/koin/rounds/' + koinRoundB + '?user_id=' + encodeURIComponent(memberB), memberAAuth
    );
    const memberBForeignRound = await api(
      base, '/api/koin/rounds/' + koinRoundA + '?user_id=' + encodeURIComponent(memberA), memberBIsolationAuth
    );
    assert.equal(memberAForeignRound.status, 404, 'Member A must not read Member B round by foreign ID');
    assert.equal(memberBForeignRound.status, 404, 'Member B must not read Member A round by foreign ID');
    const memberAOwnRound = await api(base, '/api/koin/rounds/' + koinRoundA, memberAAuth);
    const memberBOwnRound = await api(base, '/api/koin/rounds/' + koinRoundB, memberBIsolationAuth);
    assert.equal(memberAOwnRound.status, 200);
    assert.equal(memberBOwnRound.status, 200);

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

    const configuredOwnerLogin = await api(base, '/api/owner/login', {
      method:'POST', origin:base, ip:'203.0.113.13',
      body:{ username:'qa-owner-control', password:'local-only-owner-secret-2026' }
    });
    assert.equal(configuredOwnerLogin.status, 200, 'configured Owner credentials must work after Member bootstrap');
    const configuredOwnerToken = ownerCookie(configuredOwnerLogin);
    const configuredOwnerRoute = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:configuredOwnerToken
    });
    assert.equal(configuredOwnerRoute.status, 200, 'configured Owner login must reuse the guarded Owner identity');

    // Owner mutations must roll back when their mandatory audit insert fails.
    await executeSqlFile(
      workspace,
      persistDir,
      'fail-owner-admin-create-audit.sql',
      "CREATE TRIGGER qa_fail_owner_admin_create_audit BEFORE INSERT ON audit_logs " +
      "WHEN NEW.action='ADMIN_CREATED' BEGIN SELECT RAISE(ABORT,'synthetic ADMIN_CREATED audit failure'); END;"
    );
    const failedAdminCreate = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'POST', origin:base, ip:'203.0.113.14',
      body:{ username:'qa-admin-audit-fail', password:'local-only-admin-secret-2026' }
    });
    assert.equal(failedAdminCreate.status, 500, 'audit failure must fail Owner Admin creation');
    const failedAdminCreateCount = queryRows(
      workspace, persistDir,
      "SELECT COUNT(*) AS count FROM users WHERE role='admin' AND display_name='qa-admin-audit-fail'"
    )[0];
    assert.equal(Number(failedAdminCreateCount.count), 0, 'failed audit must roll back the new Admin row');
    await executeSqlFile(workspace, persistDir, 'drop-fail-owner-admin-create-audit.sql',
      'DROP TRIGGER qa_fail_owner_admin_create_audit;');

    const adminForDeleteResponse = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'POST', origin:base, ip:'203.0.113.15',
      body:{ username:'qa-admin-delete-audit', password:'local-only-admin-secret-2026' }
    });
    assert.equal(adminForDeleteResponse.status, 201);
    const adminForDelete = (await adminForDeleteResponse.json()).admin;
    const adminKeepAliveResponse = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'POST', origin:base, ip:'203.0.113.18',
      body:{ username:'qa-admin-keep-alive', password:'local-only-admin-secret-2026' }
    });
    assert.equal(adminKeepAliveResponse.status, 201, 'a second Admin keeps the minimum active Admin invariant satisfied');
    await executeSqlFile(
      workspace, persistDir, 'fail-owner-admin-delete-audit.sql',
      "CREATE TRIGGER qa_fail_owner_admin_delete_audit BEFORE INSERT ON audit_logs " +
      "WHEN NEW.action='ADMIN_DISABLED' BEGIN SELECT RAISE(ABORT,'synthetic ADMIN_DISABLED audit failure'); END;"
    );
    const failedAdminDelete = await api(base, '/api/owner/admins/' + adminForDelete.id, {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'DELETE', origin:base, ip:'203.0.113.16'
    });
    assert.equal(failedAdminDelete.status, 500, 'audit failure must fail Owner Admin deletion');
    const adminAfterFailedDelete = queryRows(
      workspace, persistDir,
      'SELECT status FROM users WHERE id=' + sqlLiteral(adminForDelete.id)
    )[0];
    assert.equal(adminAfterFailedDelete.status, 'ACTIVE', 'failed audit must roll back Admin disable');
    await executeSqlFile(workspace, persistDir, 'drop-fail-owner-admin-delete-audit.sql',
      'DROP TRIGGER qa_fail_owner_admin_delete_audit;');

    await executeSqlFile(workspace, persistDir, 'ensure-owner-system-control.sql',
      "INSERT OR IGNORE INTO system_control(singleton_id,is_paused,reason) VALUES(1,0,'');");
    await executeSqlFile(
      workspace, persistDir, 'fail-owner-system-audit.sql',
      "CREATE TRIGGER qa_fail_owner_system_audit BEFORE INSERT ON audit_logs " +
      "WHEN NEW.action='SYSTEM_PAUSED' BEGIN SELECT RAISE(ABORT,'synthetic SYSTEM_PAUSED audit failure'); END;"
    );
    const failedSystemPause = await api(base, '/api/owner/system', {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'POST', origin:base, ip:'203.0.113.17',
      body:{ paused:true, reason:'QA audit rollback' }
    });
    assert.equal(failedSystemPause.status, 500, 'audit failure must fail Owner system pause');
    const systemAfterFailedPause = queryRows(
      workspace, persistDir,
      'SELECT is_paused FROM system_control WHERE singleton_id=1'
    )[0];
    assert.equal(Number(systemAfterFailedPause.is_paused), 0, 'failed audit must roll back system pause');
    await executeSqlFile(workspace, persistDir, 'drop-fail-owner-system-audit.sql',
      'DROP TRIGGER qa_fail_owner_system_audit;');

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

    const ownerTokensBeforeRevocation = [firstOwnerToken, configuredOwnerToken, recoveredOwnerToken];
    for (const token of ownerTokensBeforeRevocation) {
      const check = await api(base, '/api/owner/admins', {
        cookieName:'biner_owner_session', token
      });
      assert.equal(check.status, 200, 'bootstrap, control login and recovery sessions must remain valid before explicit revocation');
    }

    const missingReasonRevocation = await api(base, '/api/owner/sessions/revoke-all', {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'POST', origin:base, ip:'203.0.113.19', body:{ reason:'no' }
    });
    assert.equal(missingReasonRevocation.status, 400, 'session revocation requires a meaningful audit reason');
    assert.equal(Number(queryRows(workspace, persistDir,
      'SELECT COUNT(*) AS count FROM sessions WHERE user_id=' + sqlLiteral(memberA)
    )[0].count), 3, 'invalid revocation reason must preserve every Owner session');

    await executeSqlFile(workspace, persistDir, 'fail-owner-session-revoke-audit.sql',
      "CREATE TRIGGER qa_fail_owner_session_revoke_audit BEFORE INSERT ON audit_logs " +
      "WHEN NEW.action='OWNER_SESSIONS_REVOKED' BEGIN SELECT RAISE(ABORT,'synthetic OWNER_SESSIONS_REVOKED audit failure'); END;");
    const failedOwnerRevocation = await api(base, '/api/owner/sessions/revoke-all', {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'POST', origin:base, ip:'203.0.113.19', body:{ reason:'QA credential rotation' }
    });
    assert.equal(failedOwnerRevocation.status, 500, 'audit failure must abort the complete Owner session revocation batch');
    const afterFailedOwnerRevocation = queryRows(workspace, persistDir,
      'SELECT (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberA) + ') AS owner_sessions,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_SESSIONS_REVOKED') AS revoke_audits"
    )[0];
    assert.equal(Number(afterFailedOwnerRevocation.owner_sessions), 3, 'failed audit must roll back session deletion');
    assert.equal(Number(afterFailedOwnerRevocation.revoke_audits), 0, 'failed revocation must not leave an audit record');
    const ownerAfterFailedRevocation = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:configuredOwnerToken
    });
    assert.equal(ownerAfterFailedRevocation.status, 200, 'the initiating Owner session must remain valid after atomic rollback');
    await executeSqlFile(workspace, persistDir, 'drop-fail-owner-session-revoke-audit.sql',
      'DROP TRIGGER qa_fail_owner_session_revoke_audit;');

    const revokedOwnerSessions = await api(base, '/api/owner/sessions/revoke-all', {
      cookieName:'biner_owner_session', token:configuredOwnerToken,
      method:'POST', origin:base, ip:'203.0.113.19', body:{ reason:'QA credential rotation' }
    });
    assert.equal(revokedOwnerSessions.status, 200);
    const revokedOwnerBody = await revokedOwnerSessions.json();
    assert.equal(revokedOwnerBody.revokedSessions, 3);
    assert.equal(revokedOwnerBody.reauthenticationRequired, true);
    const clearedOwnerCookie = revokedOwnerSessions.headers.get('set-cookie') || '';
    assert.match(clearedOwnerCookie, /^biner_owner_session=;/);
    assert.match(clearedOwnerCookie, /Max-Age=0/);
    const afterOwnerRevocation = queryRows(workspace, persistDir,
      'SELECT (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberA) + ') AS owner_sessions,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_SESSIONS_REVOKED') AS revoke_audits"
    )[0];
    assert.equal(Number(afterOwnerRevocation.owner_sessions), 0, 'all Owner sessions must be revoked together');
    assert.equal(Number(afterOwnerRevocation.revoke_audits), 1, 'one successful revocation must create one audit record');

    for (const token of ownerTokensBeforeRevocation) {
      const check = await api(base, '/api/owner/admins', {
        cookieName:'biner_owner_session', token
      });
      assert.equal(check.status, 401, 'every previously issued Owner token must stop authenticating');
    }
    const memberBAfterOwnerRevocation = await api(base, '/api/auth/me', {
      cookieName:'biner_session', token:memberTokenB
    });
    assert.equal(memberBAfterOwnerRevocation.status, 200, 'Owner session revocation must not affect Member B');
    const ownerReauthentication = await api(base, '/api/owner/login', {
      method:'POST', origin:base, ip:'203.0.113.20',
      body:{ username:'qa-owner-control', password:'local-only-owner-secret-2026' }
    });
    assert.equal(ownerReauthentication.status, 200, 'the configured Owner credentials must establish a fresh session after revocation');
    const replacementOwnerToken = ownerCookie(ownerReauthentication);
    assert.ok(!ownerTokensBeforeRevocation.includes(replacementOwnerToken));
    const replacementOwnerAccess = await api(base, '/api/owner/admins', {
      cookieName:'biner_owner_session', token:replacementOwnerToken
    });
    assert.equal(replacementOwnerAccess.status, 200, 'fresh Owner login must restore access after global session revocation');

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

    // Cookie-authenticated mutations without an exact same-origin signal must fail closed.
    const noOriginMutation = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenB),
        'Content-Type':'application/json'
      },
      body:JSON.stringify({ name:'Blocked Missing-Origin Mutation' }),
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(noOriginMutation.status, 403);
    assert.equal((await noOriginMutation.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
    const memberBAfterNoOrigin = await api(base, '/api/auth/me', memberBIsolationAuth);
    assert.equal((await memberBAfterNoOrigin.json()).user.display_name, 'QA Member B');

    const sameSiteWithoutOrigin = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenB),
        'Sec-Fetch-Site':'same-site',
        'Content-Type':'application/json'
      },
      body:JSON.stringify({ name:'Blocked Same-Site Missing-Origin Mutation' }),
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(sameSiteWithoutOrigin.status, 403);
    assert.equal((await sameSiteWithoutOrigin.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');

    const sameOriginMetadataOnly = await fetch(base + '/api/profile', {
      method:'PATCH',
      headers:{
        Cookie:cookieHeader('biner_session', memberTokenB),
        'Sec-Fetch-Site':'same-origin',
        'Content-Type':'application/json'
      },
      body:JSON.stringify({ name:'QA Member B Same-Origin Metadata' }),
      signal:AbortSignal.timeout(10000)
    });
    assert.equal(sameOriginMetadataOnly.status, 200);
    const memberBAfterMetadata = await api(base, '/api/auth/me', memberBIsolationAuth);
    assert.equal((await memberBAfterMetadata.json()).user.display_name, 'QA Member B Same-Origin Metadata');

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
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_SESSION_RECOVERED') AS recovery_audit_count," +
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_SESSIONS_REVOKED') AS owner_session_revoke_audit_count"
    )[0];
    assert.equal(Number(state.guard_count), 1);
    assert.equal(state.guard_owner_id, memberA);
    assert.equal(Number(state.owner_count), 2, 'one real test Owner plus one deliberately unguarded rogue fixture');
    assert.equal(Number(state.owner_session_count), 1, 'only the fresh reauthentication session remains after global revocation');
    assert.equal(Number(state.owner_session_revoke_audit_count), 1, 'successful global revocation is recorded exactly once');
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


test('Owner control login requires Member bootstrap before legacy Owner adoption on isolated local D1', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const ownerUsername = 'qa-owner-control';
  const ownerPassword = 'local-only-owner-secret-2026';
  const scenarios = [
    { name:'first-time Owner login requires Member bootstrap', seedSql:'', status:409, code:'OWNER_BOOTSTRAP_REQUIRED', ownerCount:0, guardCount:0 },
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

      const ip = '203.0.113.' + String(40 + index);
      const ipKey = 'control-login:owner:ip:' + ip;
      const userKey = 'control-login:owner:user:' + ownerUsername.toLowerCase();
      if (scenario.status === 200) {
        const now = Math.floor(Date.now() / 1000);
        const seedLimiterSql = 'INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until) VALUES ' +
          [ipKey, userKey].map(key => '(' + [sqlLiteral(key), '3', String(now - 30), '0'].join(',') + ')').join(',') + ';';
        await executeSqlFile(workspace, persistDir, 'seed-owner-success-limiter.sql', seedLimiterSql);
      }

      worker = await startWorker(workspace, persistDir);
      const base = worker.base;
      const login = await api(base, '/api/owner/login', {
        method:'POST',
        origin:base,
        ip,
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
        const limiterRows = queryRows(
          workspace,
          persistDir,
          'SELECT key,attempts FROM auth_attempts WHERE key IN (' +
            [ipKey, userKey].map(sqlLiteral).join(',') + ') ORDER BY key'
        );
        assert.equal(limiterRows.length, 1, scenario.name + ': successful Owner login must clear only its identity bucket');
        assert.equal(limiterRows[0].key, ipKey, scenario.name + ': shared IP bucket must remain');
        assert.equal(Number(limiterRows[0].attempts), 4, scenario.name + ': shared IP counter must retain prior failures and current attempt');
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


test('Owner bootstrap refuses to promote a Member when Owner recovery credentials are absent', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-bootstrap-no-credentials-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const memberId = randomUUID();
  const memberToken = 'qa-member-no-owner-credentials-' + randomUUID();
  const memberTokenHash = createHash('sha256').update(memberToken).digest('base64');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const bootstrapKey = makeBootstrapKey();
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    await writeFile(join(workspace, '.dev.vars'), 'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\n');

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);

    await executeSqlFile(workspace, persistDir, 'seed-owner-no-credentials.sql', [
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberId,'qa-no-owner-credentials-' + memberId + '@example.test','QA Member','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberTokenHash,memberId,expires].map(sqlLiteral).join(',') + ');'
    ].join('\n'));

    worker = await startWorker(workspace, persistDir);
    const response = await api(worker.base, '/api/owner/bootstrap', {
      method: 'POST',
      origin: worker.base,
      cookieName: 'biner_session',
      token: memberToken,
      body: { bootstrapKey },
      ip: '203.0.113.126'
    });

    assert.equal(response.status, 503, 'Owner bootstrap must fail closed without recoverable Owner login credentials');
    assert.equal((await response.json()).error.code, 'OWNER_CREDENTIAL_CONFIGURATION_REQUIRED');

    const state = queryRows(workspace, persistDir,
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owners," +
      " (SELECT COUNT(*) FROM owner_guard) AS guards," +
      " (SELECT COUNT(*) FROM sessions WHERE token_hash=" + sqlLiteral(memberTokenHash) + ") AS member_sessions"
    )[0];
    assert.equal(Number(state.owners), 0, 'missing recovery credentials must not promote the Member');
    assert.equal(Number(state.guards), 0, 'missing recovery credentials must not claim owner_guard');
    assert.equal(Number(state.member_sessions), 1, 'the original Member session must remain valid');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('Concurrent Member Owner bootstrap claims exactly one singleton and preserves losing sessions', {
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
    await writeFile(join(workspace, '.dev.vars'),
      'BINER_BOOTSTRAP_KEY=' + bootstrapKey + '\n' +
      'OWNER_USERNAME=qa-owner-control\n' +
      'OWNER_PASSWORD=local-only-owner-secret-2026\n'
    );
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
      assert.equal((await memberSession.json()).user.role, 'user');
    }

    const state = queryRows(workspace, persistDir,
      "SELECT (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count," +
      ' (SELECT COUNT(*) FROM owner_guard) AS guard_count,' +
      ' (SELECT owner_user_id FROM owner_guard WHERE singleton_id=1) AS guard_owner_id,' +
      ' (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(winnerId) + ') AS owner_session_count,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE action='OWNER_BOOTSTRAPPED') AS bootstrap_audit_count," +
      ' (SELECT COUNT(*) FROM sessions WHERE token_hash IN (' + memberHashes.map(sqlLiteral).join(',') + ')) AS member_session_count'
    )[0];
    assert.equal(Number(state.owner_count), 1);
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


test('Owner secret rotation reauthenticates only after atomic session revocation', {
  skip: !enabled,
  timeout: 300000
}, async () => {
  const tempDir = await mkdtemp(join(tmpdir(), 'biner-owner-secret-rotation-'));
  const workspace = join(tempDir, 'workspace');
  const persistDir = join(tempDir, 'd1-state');
  const memberA = randomUUID();
  const memberB = randomUUID();
  const memberTokenA = 'qa-rotation-member-a-' + randomUUID();
  const memberTokenB = 'qa-rotation-member-b-' + randomUUID();
  const memberHashA = createHash('sha256').update(memberTokenA).digest('base64');
  const memberHashB = createHash('sha256').update(memberTokenB).digest('base64');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const oldUsername = 'qa-owner-before-rotation';
  const oldPassword = 'local-owner-before-rotation-2026';
  const newUsername = 'qa-owner-after-rotation';
  const newPassword = 'local-owner-after-rotation-2026';
  const oldBootstrapKey = makeBootstrapKey();
  const newBootstrapKey = makeBootstrapKey();
  let worker;

  try {
    await prepareWorkspace(workspace);
    await mkdir(persistDir, { recursive: true });
    await writeFile(join(workspace, '.dev.vars'),
      'OWNER_USERNAME=' + oldUsername + '\n' +
      'OWNER_PASSWORD=' + oldPassword + '\n' +
      'BINER_BOOTSTRAP_KEY=' + oldBootstrapKey + '\n'
    );

    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], workspace);
    await assertAllMigrationsApplied(workspace, persistDir);
    await executeSqlFile(workspace, persistDir, 'seed-owner-rotation-members.sql', [
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberA,'qa-rotation-a-' + memberA + '@example.test','QA Rotation Member A','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO users (id,email,display_name,password_hash,role,status) VALUES (' +
        [memberB,'qa-rotation-b-' + memberB + '@example.test','QA Rotation Member B','local-only-hash','user','ACTIVE'].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashA,memberA,expires].map(sqlLiteral).join(',') + ');',
      'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (' +
        [memberHashB,memberB,expires].map(sqlLiteral).join(',') + ');'
    ].join('\n'));

    worker = await startWorker(workspace, persistDir);
    const bootstrap = await api(worker.base, '/api/owner/bootstrap', {
      method: 'POST', origin: worker.base,
      cookieHeader: cookieHeader('biner_session', memberTokenA) + '; ' + cookieHeader('biner_owner_session', 'stale-owner-token'),
      ip: '203.0.113.131', body: { bootstrapKey: oldBootstrapKey }
    });
    assert.equal(bootstrap.status, 200, 'the original Member session must bootstrap the first Owner');
    const bootstrapOwnerToken = ownerCookie(bootstrap);

    const oldCredentialLogin = await api(worker.base, '/api/owner/login', {
      method: 'POST', origin: worker.base, ip: '203.0.113.132',
      body: { username: oldUsername, password: oldPassword }
    });
    assert.equal(oldCredentialLogin.status, 200, 'the original Owner credentials must establish a second session');
    const oldLoginOwnerToken = ownerCookie(oldCredentialLogin);

    await stopWorker(worker.child);
    worker = null;

    await writeFile(join(workspace, '.dev.vars'),
      'OWNER_USERNAME=' + newUsername + '\n' +
      'OWNER_PASSWORD=' + newPassword + '\n' +
      'BINER_BOOTSTRAP_KEY=' + newBootstrapKey + '\n'
    );
    worker = await startWorker(workspace, persistDir);

    const oldCredentialsAfterRotation = await api(worker.base, '/api/owner/login', {
      method: 'POST', origin: worker.base, ip: '203.0.113.133',
      body: { username: oldUsername, password: oldPassword }
    });
    assert.equal(oldCredentialsAfterRotation.status, 401, 'rotated credentials must reject the previous username/password');

    const newCredentialLogin = await api(worker.base, '/api/owner/login', {
      method: 'POST', origin: worker.base, ip: '203.0.113.134',
      body: { username: newUsername, password: newPassword }
    });
    assert.equal(newCredentialLogin.status, 200, 'new Owner credentials must authenticate after the Worker restart');
    const newLoginOwnerToken = ownerCookie(newCredentialLogin);

    const oldBootstrapKeyAttempt = await api(worker.base, '/api/owner/bootstrap', {
      method: 'POST', origin: worker.base, cookieName: 'biner_session',
      token: memberTokenB, ip: '203.0.113.135', body: { bootstrapKey: oldBootstrapKey }
    });
    assert.equal(oldBootstrapKeyAttempt.status, 403, 'the previous bootstrap key must stop working after rotation');
    assert.equal((await oldBootstrapKeyAttempt.json()).error.code, 'INVALID_BOOTSTRAP_KEY');

    const newBootstrapKeyAttempt = await api(worker.base, '/api/owner/bootstrap', {
      method: 'POST', origin: worker.base, cookieName: 'biner_session',
      token: memberTokenB, ip: '203.0.113.136', body: { bootstrapKey: newBootstrapKey }
    });
    assert.equal(newBootstrapKeyAttempt.status, 409, 'the new bootstrap key must pass validation but cannot create a second Owner');
    assert.equal((await newBootstrapKeyAttempt.json()).error.code, 'OWNER_ALREADY_INITIALIZED');

    const revokeAfterRotation = await api(worker.base, '/api/owner/sessions/revoke-all', {
      method: 'POST', origin: worker.base, cookieName: 'biner_owner_session',
      token: oldLoginOwnerToken, ip: '203.0.113.137',
      body: { reason: 'QA Owner credential rotation' }
    });
    assert.equal(revokeAfterRotation.status, 200, 'an existing Owner session must revoke every session after secrets rotate');
    const revokeBody = await revokeAfterRotation.json();
    assert.equal(revokeBody.revokedSessions, 3, 'bootstrap, old-login and new-login sessions must all be revoked');
    assert.equal(revokeBody.reauthenticationRequired, true);

    for (const token of [bootstrapOwnerToken, oldLoginOwnerToken, newLoginOwnerToken]) {
      const access = await api(worker.base, '/api/owner/admins', {
        cookieName: 'biner_owner_session', token
      });
      assert.equal(access.status, 401, 'every pre-revocation Owner token must be invalid after rotation revocation');
    }

    const memberBAfterRotation = await api(worker.base, '/api/auth/me', {
      cookieName: 'biner_session', token: memberTokenB
    });
    assert.equal(memberBAfterRotation.status, 200, 'Owner secret rotation must not revoke Member B');

    const oldLoginAfterRevocation = await api(worker.base, '/api/owner/login', {
      method: 'POST', origin: worker.base, ip: '203.0.113.138',
      body: { username: oldUsername, password: oldPassword }
    });
    assert.equal(oldLoginAfterRevocation.status, 401, 'previous Owner credentials must remain invalid after session revocation');

    const freshLogin = await api(worker.base, '/api/owner/login', {
      method: 'POST', origin: worker.base, ip: '203.0.113.139',
      body: { username: newUsername, password: newPassword }
    });
    assert.equal(freshLogin.status, 200, 'new Owner credentials must establish a clean post-rotation session');
    const freshOwnerToken = ownerCookie(freshLogin);
    const freshOwnerAccess = await api(worker.base, '/api/owner/admins', {
      cookieName: 'biner_owner_session', token: freshOwnerToken
    });
    assert.equal(freshOwnerAccess.status, 200, 'the reauthenticated Owner must retain the singleton Owner permissions');

    const auditState = queryRows(workspace, persistDir,
      'SELECT (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberA) + ') AS owner_sessions,' +
      " (SELECT COUNT(*) FROM audit_logs WHERE actor_user_id=" + sqlLiteral(memberA) + " AND action='OWNER_SESSIONS_REVOKED') AS revoke_audits," +
      ' (SELECT COUNT(*) FROM sessions WHERE user_id=' + sqlLiteral(memberB) + ') AS member_sessions'
    )[0];
    assert.equal(Number(auditState.owner_sessions), 1, 'only the new reauthenticated Owner session should remain');
    assert.equal(Number(auditState.revoke_audits), 1, 'one rotation revocation must produce exactly one audit event');
    assert.equal(Number(auditState.member_sessions), 1, 'Member B session must remain untouched');
  } finally {
    await stopWorker(worker?.child);
    await rm(tempDir, { recursive: true, force: true });
  }
});
