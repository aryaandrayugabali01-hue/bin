import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID, pbkdf2Sync } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { cp, copyFile, mkdir, mkdtemp, rm, writeFile, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import test from 'node:test';

const HISTORIC_WORKER_COMMIT = '2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f';
const HISTORIC_INDEX_SHA256 = '364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e';
const HISTORIC_KOIN_SHA256 = '9b95404287d9ee2d05014cb500f4bd05b1ac3044670bd1320c84ed85c7caeca6';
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

function ensureHistoricWorkerCommitAvailable() {
  const treeRef = HISTORIC_WORKER_COMMIT + '^{tree}';
  try {
    execFileSync('git', ['cat-file', '-e', treeRef], { cwd: root, stdio: 'ignore' });
    return;
  } catch {}
  // CI checkout may be shallow. The pinned historical commit is an ancestor
  // of main, so fetch that exact object before attempting git archive.
  execFileSync('git', ['fetch', '--no-tags', 'origin', HISTORIC_WORKER_COMMIT], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024
  });
  execFileSync('git', ['cat-file', '-e', treeRef], { cwd: root, stdio: 'ignore' });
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
    ensureHistoricWorkerCommitAvailable();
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
      'rollback QA must execute the exact index.js source shipped in active production Worker v89');
    assert.equal(createHash('sha256').update(koinSource).digest('hex'), HISTORIC_KOIN_SHA256,
      'rollback QA must execute the exact koin-engine.js source shipped in active production Worker v89');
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
    if (child.exitCode !== null) throw new Error('Historical/candidate Worker exited before readiness:\n' + logs);
    try {
      const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(1500) });
      if (response.status < 600) return { child, base, logs: () => logs };
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  child.kill('SIGTERM');
  throw new Error('Worker did not become ready:\n' + logs);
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

test('historical production Worker v89 is not rollback-compatible after auth_epoch and assignment migrations', {
  skip: !enabled,
  timeout: 300000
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
  let worker;

  try {
    await prepareWorkspace(historicWorkspace, 'historic');
    runWrangler([
      'd1', 'migrations', 'apply', 'biner-db', '--local', '--persist-to', persistDir
    ], historicWorkspace);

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

    // Restart the pinned candidate against the same local migrated D1 to verify its fences.
    await stopWorker(worker.child);
    worker = null;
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


test('PR #161 candidate provides a safe Member-only compatibility mode on production D1 migration 0028', {
  skip: !enabled,
  timeout: 300000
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
    ].join('\\n') + '\\n');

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
    assert.equal(passwordChange.status,503,
      'Member password change must fail closed with a schema requirement on D1 0028');
    assert.equal((await passwordChange.json()).error.code,'AUTH_SCHEMA_UPGRADE_REQUIRED');
    const unchangedSession = await api(worker.base,'/api/auth/me',{cookie:memberCookie});
    assert.equal(unchangedSession.status,200,
      'a rejected legacy password change must not revoke the existing Member session');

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


test('PR #170 candidate bridges the 0035, 0039 and 0040 schema states with Owner-provisioned Admin', {
  skip: !enabled,
  timeout: 300000
}, async t => {
  const states = [
    { label: '0035 auth_epoch present, assignment absent; Koin contract incomplete', limit: 35, adminStatus: 503, koinStatus: 503 },
    { label: '0039 assignment present; batch retirement guard missing', limit: 39, adminStatus: 200, koinStatus: 503 },
    { label: '0040 batch write paths retired; full Koin contract available', limit: 40, adminStatus: 200, koinStatus: 200, batchRetired: true }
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
        assert.equal(ownerLogin.status, 200,
          'Owner login should be available after auth_epoch migration');
        const ownerToken = decodeURIComponent(String(ownerLogin.headers.get('set-cookie') || '').split(';')[0].slice('biner_owner_session='.length));
        assert.ok(ownerToken, 'Owner login should issue a generation-bound session');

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
        assert.equal(memberAccount.status, state.koinStatus,
          'Koin account access must remain closed until migrations 0031, 0032, 0033 and 0040 are all applied');
        if (state.koinStatus === 503) {
          const memberAccountError = await memberAccount.json();
          assert.equal(memberAccountError.error?.code, 'KOIN_SCHEMA_UPGRADE_REQUIRED',
            'Koin APIs must fail closed while the complete PROBABILITY-only schema contract is unavailable');
        }

        if (state.adminStatus === 200) {
          const ownerProvisionedAdmin = await api(worker.base, '/api/owner/admins', {
            method: 'POST',
            cookie: cookie('biner_owner_session', ownerToken),
            body: { username: 'qa-admin', password: adminPassword }
          });
          assert.equal(ownerProvisionedAdmin.status, 201,
            'Owner must manually provision the Admin after migration 0039');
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


test('schema-aware Worker retained before migration 0035/0039 is a safe rollback build after migrations', {
  skip: !enabled,
  timeout: 300000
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
    'OWNER_PASSWORD=' + ownerPassword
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
    "'0040_retire_batch_quota_write_paths.sql') ORDER BY name"
  ).map(row => row.name);
  assert.deepEqual(migrated, [
    '0035_auth_session_generation.sql',
    '0039_admin_user_assignments.sql',
    '0040_retire_batch_quota_write_paths.sql'
  ]);
  const assignmentSchema = queryRows(migrationWorkspace, persistDir,
    "SELECT name FROM sqlite_master WHERE type='table' AND name='admin_user_assignments'"
  );
  assert.equal(assignmentSchema.length, 1);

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

  const globalBeforeFirstAdmin = queryRows(migrationWorkspace, persistDir,
    "SELECT COUNT(*) AS count FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL"
  )[0];
  assert.equal(Number(globalBeforeFirstAdmin.count), 0,
    'migration 0031 must not create an unattributed Global policy without an active Admin actor');

  const createAdmin = await api(worker.base, '/api/owner/admins', {
    method: 'POST',
    cookie: ownerCookie,
    body: { username: adminUsername, password: adminPassword }
  });
  const createAdminBody = await createAdmin.json();
  assert.equal(createAdmin.status, 201, JSON.stringify(createAdminBody));
  assert.equal(createAdminBody.admin.username, adminUsername);
  const createdAdminId = createAdminBody.admin.id;

  const adminLogin = await api(worker.base, '/api/admin/login', {
    method: 'POST',
    body: { username: adminUsername, password: adminPassword }
  });
  const adminBody = await adminLogin.json();
  assert.equal(adminLogin.status, 200, JSON.stringify(adminBody));
  assert.equal(adminBody.user.id, createdAdminId,
    'managed Admin login must resolve the exact account created by the Owner');
  const adminCookieValue = String(adminLogin.headers.get('set-cookie') || '').match(/(?:^|,\s*)biner_admin_session=([^;]+)/)?.[1];
  assert.ok(adminCookieValue);
  const adminCookie = cookie('biner_admin_session', decodeURIComponent(adminCookieValue));

  const globalPolicy = queryRows(migrationWorkspace, persistDir,
    "SELECT target_winrate_bp,distribution_mode,is_enabled,actor_user_id,actor_role,request_id " +
    "FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL"
  );
  assert.equal(globalPolicy.length, 1, 'first Admin creation must seed exactly one Global policy');
  assert.equal(Number(globalPolicy[0].target_winrate_bp), 5000, 'initial Global Winrate must be 50.00%');
  assert.equal(globalPolicy[0].distribution_mode, 'PROBABILITY');
  assert.equal(Number(globalPolicy[0].is_enabled), 1);
  assert.equal(globalPolicy[0].actor_user_id, createdAdminId);
  assert.equal(globalPolicy[0].actor_role, 'admin');
  assert.equal(globalPolicy[0].request_id, 'system-default-global-winrate-50-20261218');

  const globalAudit = queryRows(migrationWorkspace, persistDir,
    "SELECT event_type,actor_user_id,actor_role,request_id FROM koin_policy_audit " +
    "WHERE scope='GLOBAL' AND target_user_id IS NULL"
  );
  assert.equal(globalAudit.length, 1, 'first Global policy must have exactly one audit event');
  assert.equal(globalAudit[0].event_type, 'POLICY_ENABLED');
  assert.equal(globalAudit[0].actor_user_id, createdAdminId);
  assert.equal(globalAudit[0].actor_role, 'admin');
  assert.equal(globalAudit[0].request_id, 'system-default-global-winrate-50-20261218');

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
