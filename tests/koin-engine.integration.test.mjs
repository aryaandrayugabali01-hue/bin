import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const enabled = process.env.BINER_KOIN_D1_TEST === '1';
const port = Number(process.env.BINER_KOIN_TEST_PORT || 8790);
const base = 'http://127.0.0.1:' + port;
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function runD1(sql) {
  return execFileSync(npx, ['wrangler','d1','execute','biner-db','--local','--command',sql], {
    encoding: 'utf8', stdio: ['ignore','pipe','pipe'], maxBuffer: 4 * 1024 * 1024
  });
}
function quote(value) { return "'" + String(value).replaceAll("'", "''") + "'"; }
function tokenHash(token) { return createHash('sha256').update(token).digest('base64'); }
function cookie(name, token) { return name + '=' + token; }
async function call(path, options = {}) {
  const headers = {};
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.idem) headers['Idempotency-Key'] = options.idem;
  const response = await fetch(base + path, {
    method: options.method || 'GET', headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  let data;
  try { data = await response.json(); } catch { data = await response.text(); }
  return { status: response.status, data };
}
async function waitForWorker(worker, logs) {
  for (let i = 0; i < 50; i++) {
    if (worker.exitCode !== null) throw new Error('wrangler dev exited early: ' + logs.value);
    try {
      const response = await fetch(base + '/');
      if (response.status === 200) return;
    } catch {}
    await delay(300);
  }
  throw new Error('wrangler dev did not become ready: ' + logs.value);
}
function assertOk(result, status = 200) {
  assert.equal(result.status, status, JSON.stringify(result.data));
  assert.equal(result.data?.ok, true, JSON.stringify(result.data));
  return result.data;
}

test('Koin engine D1-local integration: reservation, snapshot, settlement, batch quota, recovery and legacy isolation', { skip: !enabled }, async t => {
  const ids = { a: randomUUID(), b: randomUUID(), unverified: randomUUID(), admin: randomUUID(), owner: randomUUID() };
  const tokens = { a: randomUUID()+randomUUID(), b: randomUUID()+randomUUID(), admin: randomUUID()+randomUUID(), owner: randomUUID()+randomUUID() };
  const cookies = {
    a: cookie('biner_session', tokens.a), b: cookie('biner_session', tokens.b),
    admin: cookie('biner_admin_session', tokens.admin), owner: cookie('biner_owner_session', tokens.owner)
  };
  const userRows = [
    [ids.a,'player-a','Player A','user','628111000001',tokens.a],
    [ids.b,'player-b','Player B','user','628111000002',tokens.b],
    [ids.admin,'admin','Admin Test','admin','628111000003',tokens.admin],
    [ids.owner,'owner','Owner Test','owner','628111000004',tokens.owner]
  ];
  const inserts = userRows.map(([id,email,name,role,phone,token]) =>
    'INSERT INTO users(id,email,display_name,password_hash,role,status,phone,is_verified) VALUES('+
    [id,email+'@test.invalid',name,'not-used',role,'ACTIVE',phone,role==='user'?1:0].map(quote).join(',')+');'+
    'INSERT INTO sessions(token_hash,user_id,expires_at) VALUES('+[tokenHash(token),id,'2099-01-01T00:00:00.000Z'].map(quote).join(',')+');'+
    'INSERT OR IGNORE INTO koin_accounts(user_id,available_cents,reserved_cents) VALUES('+quote(id)+',0,0);'
  ).join('\n');
  runD1(inserts + '\nINSERT INTO users(id,email,display_name,password_hash,role,status,phone,is_verified) VALUES('+[ids.unverified,'unverified@test.invalid','Unverified Player','not-used','user','ACTIVE','628111000005',0].map(quote).join(',')+'); INSERT OR IGNORE INTO koin_accounts(user_id,available_cents,reserved_cents) VALUES('+quote(ids.unverified)+',0,0);');

  const logs = { value: '' };
  const worker = spawn(npx, ['wrangler','dev','--local','--port',String(port),'--var','KOIN_ROUND_DURATION_SECONDS:1','--log-level','error'], {
    stdio: ['ignore','pipe','pipe']
  });
  worker.stdout.on('data', chunk => { logs.value = (logs.value + chunk.toString()).slice(-12000); });
  worker.stderr.on('data', chunk => { logs.value = (logs.value + chunk.toString()).slice(-12000); });
  t.after(async () => { worker.kill('SIGTERM'); await delay(250); });
  await waitForWorker(worker, logs);

  const publicHome = await fetch(base + '/');
  assert.equal(publicHome.status, 200, 'public home page remains available');
  const publicAdmin = await fetch(base + '/admin');
  assert.equal(publicAdmin.status, 200, 'Admin login page remains available');
  const publicOwner = await fetch(base + '/owner');
  assert.equal(publicOwner.status, 200, 'Owner login page remains available');

  const allocA = await call('/api/owner/koin/allocate', {
    cookie: cookies.owner, method: 'POST', idem: 'owner-allocation-player-a-001',
    body: { userId: ids.a, amount: '1000.00', reason: 'Seed Koin internal test allocation for player A.' }
  });
  assertOk(allocA, 201);
  const allocAReplay = await call('/api/owner/koin/allocate', {
    cookie: cookies.owner, method: 'POST', idem: 'owner-allocation-player-a-001',
    body: { userId: ids.a, amount: '1000.00', reason: 'Seed Koin internal test allocation for player A.' }
  });
  assertOk(allocAReplay);
  assert.equal(allocAReplay.data.account.total, 1000, 'allocation replay does not double-credit');
  runD1("UPDATE idempotency_requests SET status='PROCESSING',response_json=NULL,completed_at=NULL WHERE user_id="+quote(ids.owner)+" AND operation='koin-owner-allocation' AND idempotency_key='owner-allocation-player-a-001';");
  const allocARecovered=await call('/api/owner/koin/allocate',{cookie:cookies.owner,method:'POST',idem:'owner-allocation-player-a-001',body:{userId:ids.a,amount:'1000.00',reason:'Seed Koin internal test allocation for player A.'}});
  assertOk(allocARecovered);assert.equal(allocARecovered.data.account.total,1000,'Owner recovery after committed allocation does not double-credit');
  const ownerDirectory=await call('/api/owner/koin/accounts',{cookie:cookies.owner});assertOk(ownerDirectory);
  assert.ok(ownerDirectory.data.accounts.some(x=>x.userId===ids.a));
  assert.ok(!ownerDirectory.data.accounts.some(x=>x.userId===ids.unverified),'Owner directory excludes unverified users');

  const unverifiedAllocation = await call('/api/owner/koin/allocate', { cookie: cookies.owner, method: 'POST', idem: 'owner-allocation-unverified-01', body: { userId: ids.unverified, amount: '10', reason: 'Reject allocation to unverified player.' } });
  assert.equal(unverifiedAllocation.status,404,'Owner cannot allocate Koin to an unverified player');
  const unverifiedOverride = await call('/api/admin/winrate/users/' + ids.unverified, { cookie: cookies.admin, method: 'PUT', idem: 'admin-unverified-policy-01', body: { targetWinrate: 50, enabled: true, reason: 'Reject override for unverified player.' } });
  assert.equal(unverifiedOverride.status,404,'Admin cannot set Per User policy for an unverified player');
  const allocB = await call('/api/owner/koin/allocate', {
    cookie: cookies.owner, method: 'POST', idem: 'owner-allocation-player-b-001',
    body: { userId: ids.b, amount: '1000.00', reason: 'Seed Koin internal test allocation for player B.' }
  });
  assertOk(allocB, 201);

  const global100 = await call('/api/admin/winrate/global', {
    cookie: cookies.admin, method: 'PUT', idem: 'admin-global-policy-v001',
    body: { targetWinrate: 100, distributionMode: 'PROBABILITY', reason: 'Integration test sets deterministic winrate.' }
  });
  assertOk(global100, 201);
  const policyA = await call('/api/koin/policy', { cookie: cookies.a });
  assertOk(policyA);
  assert.equal(policyA.data.policy.effectiveWinrate, 100);
  assert.equal(policyA.data.policy.source, 'GLOBAL');

  const roundA = await call('/api/koin/rounds', {
    cookie: cookies.a, method: 'POST', idem: 'member-a-round-create-0001',
    body: { symbol: 'BTC/USDT', direction: 'NAIK', amount: '10.01', durationSeconds: 1 }
  });
  assertOk(roundA, 201);
  const roundIdA = roundA.data.round.id;
  assert.throws(()=>runD1("UPDATE koin_rounds SET effective_winrate=99 WHERE id="+quote(roundIdA)+";"),/Koin round snapshot is immutable/);
  assert.equal(roundA.data.round.status, 'ACTIVE');
  assert.equal(roundA.data.round.outcome, null, 'active outcome is not disclosed');
  assert.equal(roundA.data.account.available, 989.99);
  assert.equal(roundA.data.account.inUse, 10.01);
  const roundAReplay = await call('/api/koin/rounds', {
    cookie: cookies.a, method: 'POST', idem: 'member-a-round-create-0001',
    body: { symbol: 'BTC/USDT', direction: 'NAIK', amount: '10.01', durationSeconds: 1 }
  });
  assertOk(roundAReplay);
  assert.equal(roundAReplay.data.round.id, roundIdA, 'idempotent create returns the same round');
  runD1("UPDATE idempotency_requests SET status='PROCESSING',response_json=NULL,completed_at=NULL WHERE user_id="+quote(ids.a)+" AND operation='koin-round-create' AND idempotency_key='member-a-round-create-0001';");
  const roundARecovered=await call('/api/koin/rounds',{cookie:cookies.a,method:'POST',idem:'member-a-round-create-0001',body:{symbol:'BTC/USDT',direction:'NAIK',amount:'10.01',durationSeconds:1}});
  assertOk(roundARecovered);assert.equal(roundARecovered.data.round.id,roundIdA,'round recovery returns the committed round');

  const global0 = await call('/api/admin/winrate/global', {
    cookie: cookies.admin, method: 'PUT', idem: 'admin-global-policy-v002',
    body: { targetWinrate: 0, distributionMode: 'PROBABILITY', reason: 'Integration test changes future rounds to losses.' }
  });
  assertOk(global0, 201);
  await delay(1250);
  const accountASettled = await call('/api/koin/account', { cookie: cookies.a });
  assertOk(accountASettled);
  const settledA = await call('/api/koin/rounds/' + roundIdA, { cookie: cookies.a });
  assertOk(settledA);
  assert.equal(settledA.data.round.status, 'SETTLED');
  assert.equal(settledA.data.round.outcome, 'MENANG', 'round retains the Global 100% snapshot after policy changes');
  assert.equal(settledA.data.round.policy.globalVersion, 1);
  assert.ok(settledA.data.round.payout >= 8.91 && settledA.data.round.payout <= 9.51);
  const ledgerBeforeReplay = await call('/api/koin/ledger', { cookie: cookies.a });
  assertOk(ledgerBeforeReplay);
  const settlementReplay = await call('/api/koin/rounds/' + roundIdA + '/settle', { cookie: cookies.a, method: 'POST' });
  assertOk(settlementReplay);
  const ledgerAfterReplay = await call('/api/koin/ledger', { cookie: cookies.a });
  assertOk(ledgerAfterReplay);
  assert.equal(ledgerAfterReplay.data.entries.length, ledgerBeforeReplay.data.entries.length, 'settlement replay does not append a second ledger event');
  const createReplayAfterSettlement = await call('/api/koin/rounds', { cookie: cookies.a, method: 'POST', idem: 'member-a-round-create-0001', body: { symbol: 'BTC/USDT', direction: 'NAIK', amount: '10.01', durationSeconds: 1 } });
  assertOk(createReplayAfterSettlement);
  assert.equal(createReplayAfterSettlement.data.round.status, 'SETTLED', 'create idempotency replay returns current settlement state');
  assert.equal(createReplayAfterSettlement.data.round.outcome, 'MENANG');

  const perUser100 = await call('/api/admin/winrate/users/' + ids.a, {
    cookie: cookies.admin, method: 'PUT', idem: 'admin-user-a-policy-v001',
    body: { targetWinrate: 100, enabled: true, reason: 'Player A receives a dedicated test override.' }
  });
  assertOk(perUser100, 201);
  const effectiveA = await call('/api/koin/policy', { cookie: cookies.a });
  const effectiveB = await call('/api/koin/policy', { cookie: cookies.b });
  assertOk(effectiveA); assertOk(effectiveB);
  assert.equal(effectiveA.data.policy.source, 'PER_USER');
  assert.equal(effectiveA.data.policy.effectiveWinrate, 100);
  assert.equal(effectiveB.data.policy.source, 'GLOBAL');
  assert.equal(effectiveB.data.policy.effectiveWinrate, 0);

  const winA = await call('/api/koin/rounds', {
    cookie: cookies.a, method: 'POST', idem: 'member-a-round-create-0002',
    body: { symbol: 'ETH/USDT', direction: 'TURUN', amount: '5', durationSeconds: 1 }
  });
  const lossB = await call('/api/koin/rounds', {
    cookie: cookies.b, method: 'POST', idem: 'member-b-round-create-0001',
    body: { symbol: 'XAU/USD', direction: 'NAIK', amount: '5', durationSeconds: 1 }
  });
  assertOk(winA, 201); assertOk(lossB, 201);
  await delay(1250);
  await call('/api/koin/account', { cookie: cookies.a });
  await call('/api/koin/account', { cookie: cookies.b });
  const winADetail = await call('/api/koin/rounds/' + winA.data.round.id, { cookie: cookies.a });
  const lossBDetail = await call('/api/koin/rounds/' + lossB.data.round.id, { cookie: cookies.b });
  assertOk(winADetail); assertOk(lossBDetail);
  assert.equal(winADetail.data.round.outcome, 'MENANG');
  assert.equal(lossBDetail.data.round.outcome, 'KALAH');
  assert.equal(winADetail.data.round.policy.scope, 'PER_USER');
  assert.equal(lossBDetail.data.round.policy.scope, 'GLOBAL');
  const crossAccount = await call('/api/koin/rounds/' + winA.data.round.id, { cookie: cookies.b });
  assert.equal(crossAccount.status, 404, 'round details are isolated to the owning member');

  const globalBatch = await call('/api/admin/winrate/global', {
    cookie: cookies.admin, method: 'PUT', idem: 'admin-global-policy-v003',
    body: { targetWinrate: 55, distributionMode: 'BATCH_QUOTA', batchSize: 10, reason: 'Integration test starts ten-round batches with recorded rounding remainder.' }
  });
  assertOk(globalBatch, 201);
  const userBatch = await call('/api/admin/winrate/users/' + ids.a, {
    cookie: cookies.admin, method: 'PUT', idem: 'admin-user-a-policy-v002',
    body: { targetWinrate: 55, enabled: true, reason: 'Player A uses a separate per-user batch scope.' }
  });
  assertOk(userBatch, 201);

  const createBatch = async (userCookie, prefix, symbol) => {
    const rows=[];
    for(let i=0;i<10;i++) rows.push(await call('/api/koin/rounds', {
      cookie: userCookie, method: 'POST', idem: prefix + '-round-' + String(i+1).padStart(2,'0') + '-key',
      body: { symbol, direction: i%2?'TURUN':'NAIK', amount: '1', durationSeconds: 1 }
    }));
    return rows;
  };
  const [batchA,batchB] = await Promise.all([
    createBatch(cookies.a,'member-a-batch','BTC/USDT'),
    createBatch(cookies.b,'member-b-batch','ETH/USDT')
  ]);
  batchA.forEach(r=>assertOk(r,201)); batchB.forEach(r=>assertOk(r,201));
  const idsA=batchA.map(r=>r.data.round.id),idsB=batchB.map(r=>r.data.round.id);
  const batchIdsA=new Set(batchA.map(r=>r.data.round.policy.batchId));
  const firstBatchId=[...batchIdsA][0];
  assert.throws(()=>runD1("UPDATE koin_batches SET target_winrate=99 WHERE id="+quote(firstBatchId)+";"),/Koin batch snapshot is immutable/);
  assert.throws(()=>runD1("DELETE FROM koin_batches WHERE id="+quote(firstBatchId)+";"),/Koin batches cannot be deleted/);
  const batchIdsB=new Set(batchB.map(r=>r.data.round.policy.batchId));
  assert.equal(batchIdsA.size,1,'Per User rounds share one isolated batch');
  assert.equal(batchIdsB.size,1,'Global rounds share one Global batch');
  assert.notEqual([...batchIdsA][0],[...batchIdsB][0],'Per User batch is isolated from Global batch');
  await delay(1250);
  await call('/api/koin/account',{cookie:cookies.a});
  await call('/api/koin/account',{cookie:cookies.b});
  const outcomesA=await Promise.all(idsA.map(id=>call('/api/koin/rounds/'+id,{cookie:cookies.a})));
  const outcomesB=await Promise.all(idsB.map(id=>call('/api/koin/rounds/'+id,{cookie:cookies.b})));
  outcomesA.forEach(r=>assertOk(r)); outcomesB.forEach(r=>assertOk(r));
  assert.equal(outcomesA.filter(r=>r.data.round.outcome==='MENANG').length,6,'Per User batch rounds 5.5 wins up to 6 and records the remainder');
  assert.equal(outcomesB.filter(r=>r.data.round.outcome==='MENANG').length,6,'Global batch rounds 5.5 wins up to 6 and records the remainder');
  const adminSummary=await call('/api/admin/winrate',{cookie:cookies.admin});
  assertOk(adminSummary);
  assert.equal(adminSummary.data.metrics.batches.complete,2,'Global and Per User batches complete independently');
  assert.equal(adminSummary.data.metrics.batches.assigned,20);
  assert.equal(adminSummary.data.metrics.batches.winsAssigned,12);
  assert.equal(adminSummary.data.metrics.batches.roundingRemainder,100,'both 55% × 10 batches persist a 50-point remainder');
  assert.equal(adminSummary.data.effectivePolicy.targetWinrate,55);
  assert.equal(adminSummary.data.metrics.ledger.mismatches,0,'Admin reports zero ledger reconciliation mismatches');
  const createPartialBatch=async(userCookie,prefix,symbol)=>{const rows=[];for(let i=0;i<3;i++)rows.push(await call('/api/koin/rounds',{cookie:userCookie,method:'POST',idem:prefix+'-round-'+String(i+1).padStart(2,'0')+'-key',body:{symbol,direction:i%2?'TURUN':'NAIK',amount:'1',durationSeconds:1}}));return rows;};
  const [partialA,partialB]=await Promise.all([createPartialBatch(cookies.a,'member-a-partial','BTC/USDT'),createPartialBatch(cookies.b,'member-b-partial','ETH/USDT')]);
  partialA.forEach(r=>assertOk(r,201));partialB.forEach(r=>assertOk(r,201));
  const partialSummary=await call('/api/admin/winrate',{cookie:cookies.admin});assertOk(partialSummary);
  assert.equal(partialSummary.data.metrics.batches.open,2,'partial Global and Per User batches remain separately open');
  assert.equal(partialSummary.data.metrics.batches.assigned,26);
  assert.equal(partialSummary.data.metrics.batches.roundingRemainder,200);

  const paused = await call('/api/admin/winrate/global', {
    cookie: cookies.admin, method: 'PUT', idem: 'admin-global-policy-v004',
    body: { targetWinrate: 50, distributionMode: 'BATCH_QUOTA', batchSize: 4, paused: true, reason: 'Integration test pauses all new Koin rounds.' }
  });
  assertOk(paused,201);
  const blocked = await call('/api/koin/rounds', {
    cookie: cookies.a, method: 'POST', idem: 'member-a-round-create-paused',
    body: { symbol: 'BTC/USDT', direction: 'NAIK', amount: '1', durationSeconds: 1 }
  });
  assert.equal(blocked.status,503);
  assert.equal(blocked.data.error.code,'GLOBAL_POLICY_UNAVAILABLE','Global pause overrides Per User policy');
  const pausedSummary=await call('/api/admin/winrate',{cookie:cookies.admin});assertOk(pausedSummary);assert.equal(pausedSummary.data.effectivePolicy,null,'disabled Global policy has no effective version');
  await delay(1250);await call('/api/koin/account',{cookie:cookies.a});await call('/api/koin/account',{cookie:cookies.b});
  const partialResults=await Promise.all([...partialA.map(r=>call('/api/koin/rounds/'+r.data.round.id,{cookie:cookies.a})),...partialB.map(r=>call('/api/koin/rounds/'+r.data.round.id,{cookie:cookies.b}))]);
  partialResults.forEach(r=>assertOk(r));
  assert.ok(partialResults.every(r=>r.data.round.status==='SETTLED'&&r.data.round.policy.globalVersion===3),'Global pause does not rewrite accepted round snapshots');

  const userList=await call('/api/admin/winrate/users',{cookie:cookies.admin});
  assertOk(userList);
  assert.ok(userList.data.users.some(u=>u.id===ids.a&&Number(u.koin_available_cents)>=0));
  assert.ok(!userList.data.users.some(u=>u.id===ids.unverified),'Admin Winrate directory excludes unverified users');
  const audit=await call('/api/admin/winrate/audit',{cookie:cookies.admin});
  assertOk(audit); assert.ok(audit.data.logs.length>=4);
  const analytics=await call('/api/admin/winrate/analytics',{cookie:cookies.admin});
  assertOk(analytics); assert.ok(analytics.data.settled>=29);

  const legacy=await call('/api/deposits',{cookie:cookies.a,method:'POST',body:{amount:100}});
  assert.equal(legacy.status,410);
  assert.equal(legacy.data.error.code,'LEGACY_FINANCIAL_API_DISABLED');
  const legacyTrade=await call('/api/trading/open',{cookie:cookies.a,method:'POST',body:{symbol:'BTC/USDT',amount:1}});
  const legacyTradeAlias=await call('/api/trade/close',{cookie:cookies.a,method:'POST',body:{id:'old'}});
  const legacyTransfer=await call('/api/wallet/transfer',{cookie:cookies.a,method:'POST',body:{amount:1}});
  for(const result of [legacyTrade,legacyTradeAlias,legacyTransfer]){assert.equal(result.status,410);assert.equal(result.data.error.code,'LEGACY_FINANCIAL_API_DISABLED');}

  for (const userId of [ids.a,ids.b]) {
    const account=await call('/api/koin/account',{cookie:userId===ids.a?cookies.a:cookies.b});
    assertOk(account);
    assert.equal(account.data.reconciliation.matches,true,'account balance matches complete immutable ledger');
    const ledger=await call('/api/koin/ledger',{cookie:userId===ids.a?cookies.a:cookies.b});
    assertOk(ledger);
    const sumAvailable=ledger.data.entries.reduce((sum,row)=>sum+Number(row.availableDelta||0),0);
    const sumReserved=ledger.data.entries.reduce((sum,row)=>sum+Number(row.inUseDelta||0),0);
    assert.equal(Number(sumAvailable.toFixed(2)),Number(account.data.account.available.toFixed(2)),'available balance reconciles to immutable ledger');
    assert.equal(Number(sumReserved.toFixed(2)),Number(account.data.account.inUse.toFixed(2)),'reserved balance reconciles to immutable ledger');
  }

  assert.throws(()=>runD1("UPDATE koin_ledger SET note='tampered' WHERE user_id="+quote(ids.a)+";"),/Koin ledger rows are immutable/);
  assert.throws(()=>runD1("UPDATE koin_policies SET target_winrate=1 WHERE scope='GLOBAL';"),/Koin policies are immutable/);
  assert.throws(()=>runD1("UPDATE koin_policy_audit SET reason='tampered' WHERE policy_version=1;"),/Koin policy audit is append-only/);
  assert.throws(()=>runD1("UPDATE koin_rounds SET outcome='KALAH' WHERE id="+quote(roundIdA)+";"),/Settled Koin rounds are immutable/);
  assert.throws(()=>runD1("UPDATE koin_accounts SET available_cents=-1 WHERE user_id="+quote(ids.a)+";"));
});
