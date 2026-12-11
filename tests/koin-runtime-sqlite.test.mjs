import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { webcrypto } from 'node:crypto';
import test from 'node:test';
import { handleKoinApi, settleDueRounds } from '../src/koin-engine.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

class SQLiteD1 {
  constructor() {
    this.sqlite = new DatabaseSync(':memory:');
    this.sqlite.exec('PRAGMA foreign_keys = ON');
    this.failNextBatchWhen = null;
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }

  first(sql, args=[]) {
    const row = this.sqlite.prepare(sql).get(...args);
    return row ? { ...row } : null;
  }

  all(sql, args=[]) {
    return { results: this.sqlite.prepare(sql).all(...args).map(row => ({ ...row })) };
  }

  run(sql, args=[]) {
    const result = this.sqlite.prepare(sql).run(...args);
    return { meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid || 0) } };
  }

  batch(statements) {
    if (this.failNextBatchWhen && statements.some(statement => statement.sql.includes(this.failNextBatchWhen))) {
      this.failNextBatchWhen = null;
      throw new Error('Simulated D1 batch failure for settlement recovery test');
    }
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map(statement => this.run(statement.sql, statement.args));
      this.sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }

  close() {
    this.sqlite.close();
  }
}

async function createDatabase() {
  const db = new SQLiteD1();
  const dir = new URL('../migrations/', import.meta.url);
  const files = (await readdir(dir)).filter(name => /^\d+.*\.sql$/.test(name)).sort();
  for (const file of files) {
    db.sqlite.exec(await readFile(new URL(file, dir), 'utf8'));
  }
  const users = [
    ['owner-runtime', 'owner-runtime@biner.test', 'Owner Runtime', 'owner'],
    ['admin-runtime', 'admin-runtime@biner.test', 'Admin Runtime', 'admin'],
    ['member-a', 'member-a@biner.test', 'Member A', 'user'],
    ['member-b', 'member-b@biner.test', 'Member B', 'user']
  ];
  for (const [id,email,name,role] of users) {
    db.run('INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,?,?,?)',
      [id,email,name,'fixture-hash',role,'ACTIVE']);
  }
  db.run("UPDATE users SET is_verified=1 WHERE role='user'");
  return db;
}

const envFor = DB => ({ DB });
const owner = { id: 'owner-runtime', role: 'owner' };
const admin = { id: 'admin-runtime', role: 'admin' };
const memberA = { id: 'member-a', role: 'user' };
const memberB = { id: 'member-b', role: 'user' };

function apiRequest(path, method, body, key) {
  return new Request('https://biner.my.id' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { 'Idempotency-Key': key } : {})
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
}

async function call(env, actor, path, method='GET', body, key) {
  const response = await handleKoinApi(apiRequest(path,method,body,key),env,actor,path,method);
  assert.ok(response instanceof Response, 'Koin route must return a Response: '+path);
  return { response, body: await response.json() };
}

const waitForRound = () => new Promise(resolve => setTimeout(resolve, 1150));
let sequence = 0;
function idem(prefix) {
  sequence++;
  return prefix + '-runtime-idem-' + String(sequence).padStart(4,'0');
}

test('Koin runtime preserves provisioning, idempotency, snapshots, batch quota, pause and technical recovery on SQLite D1', async t => {
  const DB = await createDatabase();
  t.after(() => DB.close());
  const env = envFor(DB);

  // Active Member provisioning is zero-value and automatic, including Members activated later.
  assert.deepEqual(
    DB.sqlite.prepare("SELECT user_id,available_units,reserved_units FROM koin_wallets ORDER BY user_id").all().map(row => ({ ...row })),
    [
      { user_id:'member-a', available_units:0, reserved_units:0 },
      { user_id:'member-b', available_units:0, reserved_units:0 }
    ]
  );
  DB.run("INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES('member-c','member-c@biner.test','Member C','hash','user','FROZEN')");
  assert.equal(DB.first("SELECT COUNT(*) AS count FROM koin_wallets WHERE user_id='member-c'").count,0);
  DB.run("UPDATE users SET status='ACTIVE' WHERE id='member-c'");
  assert.deepEqual(
    DB.first("SELECT available_units,reserved_units FROM koin_wallets WHERE user_id='member-c'"),
    { available_units:0, reserved_units:0 }
  );

  // Owner-approved symbols and durations gate round creation.
  let result = await call(env,owner,'/api/owner/koin/settings','POST',{
    allowedDurations:[1,60],
    allowedSymbols:['BTCUSDT'],
    reason:'Gate 0 runtime fixture'
  });
  assert.equal(result.response.status,200);

  // Global policy is default, and zero-balance wallets cannot open a round.
  result = await call(env,admin,'/api/admin/koin/policies','POST',{
    scope:'GLOBAL',targetWinrate:'100',distributionMode:'PROBABILITY',
    scheduleType:'ALWAYS',status:'ACTIVE',effectiveAt:null,expiresAt:null,
    reason:'Runtime baseline win policy'
  },idem('global-100'));
  assert.equal(result.response.status,201);
  const policyVersion1 = result.body.policy.version;

  result = await call(env,memberA,'/api/koin/rounds','POST',{
    symbol:'BTCUSDT',direction:'NAIK',durationSeconds:1,amount:'1.00'
  },idem('round-empty'));
  assert.equal(result.response.status,409);
  assert.equal(result.body.error.code,'INSUFFICIENT_KOIN');

  // Owner provisioning commits wallet and append-only ledger as one D1 batch.
  const allocationKey = idem('allocation-a');
  result = await call(env,owner,'/api/owner/koin/provision','POST',{
    userId:memberA.id,amount:'10.00',reason:'Initial runtime allocation'
  },allocationKey);
  assert.equal(result.response.status,201);
  const replay = await call(env,owner,'/api/owner/koin/provision','POST',{
    userId:memberA.id,amount:'10.00',reason:'Initial runtime allocation'
  },allocationKey);
  assert.equal(replay.response.status,200);
  assert.equal(replay.body.replayed,true);
  const changedReplay = await call(env,owner,'/api/owner/koin/provision','POST',{
    userId:memberA.id,amount:'11.00',reason:'Changed allocation amount'
  },allocationKey);
  assert.equal(changedReplay.response.status,409);
  assert.equal(changedReplay.body.error.code,'IDEMPOTENCY_KEY_REUSED');

  // MENANG round snapshots Global policy; duplicate request is replayed, not double reserved.
  const roundKey = idem('round-win');
  const roundBody = {symbol:'BTCUSDT',direction:'NAIK',durationSeconds:1,amount:'1.00'};
  const winRoundResult = await call(env,memberA,'/api/koin/rounds','POST',roundBody,roundKey);
  assert.equal(winRoundResult.response.status,201);
  const winRoundId = winRoundResult.body.round.id;
  assert.equal(winRoundResult.body.round.outcome,'MENANG');
  assert.equal(winRoundResult.body.round.globalPolicyVersion,policyVersion1);
  const duplicateRound = await call(env,memberA,'/api/koin/rounds','POST',roundBody,roundKey);
  assert.equal(duplicateRound.response.status,200);
  assert.equal(duplicateRound.body.replayed,true);
  assert.equal(duplicateRound.body.round.id,winRoundId);
  const changedRound = await call(env,memberA,'/api/koin/rounds','POST',{...roundBody,amount:'2.00'},roundKey);
  assert.equal(changedRound.response.status,409);
  assert.equal(changedRound.body.error.code,'IDEMPOTENCY_KEY_REUSED');

  // Member summary returns wallet, policy source, ledger and rounds in one valid JSON response.
  const summary = await call(env,memberA,'/api/koin/summary');
  assert.equal(summary.response.status,200);
  assert.equal(summary.body.wallet.available,'9.00');
  assert.equal(summary.body.wallet.reserved,'1.00');
  assert.equal(summary.body.policy.source,'GLOBAL');
  assert.equal(summary.body.policy.targetWinrate,'100');
  assert.equal(summary.body.rounds[0].id,winRoundId);
  assert.ok(summary.body.ledger.some(row => row.eventType==='ROUND_RESERVED'));

  // A technical D1 failure transitions to reconciliation, never KALAH, and leaves funds reserved.
  await waitForRound();
  DB.failNextBatchWhen = "UPDATE koin_rounds SET status='PROCESSING'";
  assert.equal(await settleDueRounds(env,100),0);
  let round = DB.first('SELECT status,outcome FROM koin_rounds WHERE id=?',[winRoundId]);
  assert.deepEqual(round,{status:'RECONCILIATION_REQUIRED',outcome:null});
  assert.deepEqual(
    DB.first('SELECT available_units,reserved_units FROM koin_wallets WHERE user_id=?',[memberA.id]),
    {available_units:900,reserved_units:100}
  );
  assert.equal(DB.first("SELECT COUNT(*) AS count FROM koin_ledger WHERE reference_id=? AND event_type LIKE 'ROUND_%SETTLEMENT'",[winRoundId]).count,0);

  // Owner recovery proves reservation + ledger, requeues the original planned outcome, and settles it.
  const recovery = await call(env,owner,'/api/owner/koin/recovery','POST',{
    roundId:winRoundId,reason:'Recover transient D1 settlement failure'
  });
  assert.equal(recovery.response.status,200);
  assert.equal(recovery.body.action,'REQUEUED_AND_SCANNED');
  assert.equal(recovery.body.settled,1);
  round = DB.first('SELECT status,outcome,payout_factor_hundredths,profit_units,award_units FROM koin_rounds WHERE id=?',[winRoundId]);
  assert.equal(round.status,'COMPLETED');
  assert.equal(round.outcome,'MENANG');
  assert.ok(round.payout_factor_hundredths>=89 && round.payout_factor_hundredths<=95);
  assert.equal(round.profit_units,Math.ceil(100*round.payout_factor_hundredths/100));
  assert.equal(round.award_units,100+round.profit_units);
  assert.deepEqual(
    DB.first('SELECT available_units,reserved_units FROM koin_wallets WHERE user_id=?',[memberA.id]),
    {available_units:900+round.award_units,reserved_units:0}
  );

  // Global v2 changes the effective outcome for future rounds; prior round snapshot remains v1.
  result = await call(env,admin,'/api/admin/koin/policies','POST',{
    scope:'GLOBAL',targetWinrate:'0',distributionMode:'PROBABILITY',
    scheduleType:'ALWAYS',status:'ACTIVE',effectiveAt:null,expiresAt:null,
    reason:'Runtime loss policy'
  },idem('global-0'));
  assert.equal(result.response.status,201);
  assert.equal(DB.first('SELECT policy_version FROM koin_rounds WHERE id=?',[winRoundId]).policy_version,policyVersion1);

  result = await call(env,owner,'/api/owner/koin/provision','POST',{
    userId:memberB.id,amount:'10.00',reason:'Initial Member B allocation'
  },idem('allocation-b'));
  assert.equal(result.response.status,201);
  const lossRoundResult = await call(env,memberB,'/api/koin/rounds','POST',{
    symbol:'BTCUSDT',direction:'TURUN',durationSeconds:1,amount:'1.00'
  },idem('round-loss'));
  assert.equal(lossRoundResult.response.status,201);
  assert.equal(lossRoundResult.body.round.outcome,'KALAH');
  await waitForRound();
  assert.equal(await settleDueRounds(env,100),1);
  const lossRoundId = lossRoundResult.body.round.id;
  round = DB.first('SELECT status,outcome,payout_factor_hundredths,profit_units,award_units FROM koin_rounds WHERE id=?',[lossRoundId]);
  assert.deepEqual(round,{status:'COMPLETED',outcome:'KALAH',payout_factor_hundredths:null,profit_units:0,award_units:0});
  assert.deepEqual(
    DB.first('SELECT available_units,reserved_units FROM koin_wallets WHERE user_id=?',[memberB.id]),
    {available_units:900,reserved_units:0}
  );

  // BATCH_QUOTA uses independent Per User and Global buckets; a Global version bump starts a new Per User batch.
  result = await call(env,admin,'/api/admin/koin/policies','POST',{
    scope:'GLOBAL',targetWinrate:'50',distributionMode:'BATCH_QUOTA',batchSize:2,
    scheduleType:'ALWAYS',status:'ACTIVE',effectiveAt:null,expiresAt:null,
    reason:'Enable global batch quota'
  },idem('global-batch-50'));
  assert.equal(result.response.status,201);
  const globalBatchVersion = result.body.policy.version;

  const perUser = await call(env,admin,'/api/admin/koin/policies','POST',{
    scope:'PER_USER',userId:memberA.id,targetWinrate:'100',status:'ACTIVE',
    effectiveAt:null,expiresAt:null,reason:'Member A batch override'
  },idem('member-a-override'));
  assert.equal(perUser.response.status,201);

  const makeRound = (member,key,direction='NAIK') => call(env,member,'/api/koin/rounds','POST',{
    symbol:'BTCUSDT',direction,durationSeconds:60,amount:'1.00'
  },idem(key));
  const a1 = await makeRound(memberA,'member-a-batch-1');
  const a2 = await makeRound(memberA,'member-a-batch-2');
  assert.equal(a1.response.status,201);
  assert.equal(a2.response.status,201);
  assert.equal(a1.body.round.policyScope,'PER_USER');
  assert.equal(a1.body.round.effectiveWinrate,'100');
  assert.equal(a1.body.round.globalPolicyVersion,globalBatchVersion);
  assert.equal(a1.body.round.batchId,a2.body.round.batchId);
  const memberBatch = DB.first('SELECT scope_key,policy_version FROM koin_policy_batches WHERE id=?',[a1.body.round.batchId]);
  assert.equal(memberBatch.scope_key,'PER_USER:member-a:GLOBAL:'+globalBatchVersion);
  const memberQuota = DB.all("SELECT outcome FROM koin_batch_slots WHERE batch_id=?",[a1.body.round.batchId]).results;
  assert.equal(memberQuota.filter(slot=>slot.outcome==='MENANG').length,2);

  const b1 = await makeRound(memberB,'member-b-batch-1');
  const b2 = await makeRound(memberB,'member-b-batch-2');
  assert.equal(b1.response.status,201);
  assert.equal(b2.response.status,201);
  assert.equal(b1.body.round.policyScope,'GLOBAL');
  assert.equal(b1.body.round.batchId,b2.body.round.batchId);
  const globalQuota = DB.all("SELECT outcome FROM koin_batch_slots WHERE batch_id=?",[b1.body.round.batchId]).results;
  assert.equal(globalQuota.filter(slot=>slot.outcome==='MENANG').length,1);
  assert.equal(globalQuota.filter(slot=>slot.outcome==='KALAH').length,1);

  const nextGlobal = await call(env,admin,'/api/admin/koin/policies','POST',{
    scope:'GLOBAL',targetWinrate:'25',distributionMode:'BATCH_QUOTA',batchSize:2,
    scheduleType:'ALWAYS',status:'ACTIVE',effectiveAt:null,expiresAt:null,
    reason:'Change global batch version'
  },idem('global-batch-v4'));
  assert.equal(nextGlobal.response.status,201);
  const a3 = await makeRound(memberA,'member-a-batch-after-global-update');
  assert.equal(a3.response.status,201);
  assert.notEqual(a3.body.round.batchId,a1.body.round.batchId);
  assert.equal(a3.body.round.policyScope,'PER_USER');
  assert.equal(a3.body.round.globalPolicyVersion,nextGlobal.body.policy.version);

  // Global pause is authoritative even for Member A with an active override.
  const pause = await call(env,admin,'/api/admin/koin/policies','POST',{
    scope:'GLOBAL',targetWinrate:'25',distributionMode:'BATCH_QUOTA',batchSize:2,
    scheduleType:'ALWAYS',status:'PAUSED',effectiveAt:null,expiresAt:null,
    reason:'Pause all Member rounds globally'
  },idem('global-pause'));
  assert.equal(pause.response.status,201);
  const pausedA = await makeRound(memberA,'member-a-paused-round');
  const pausedB = await makeRound(memberB,'member-b-paused-round');
  assert.equal(pausedA.response.status,409);
  assert.equal(pausedA.body.error.code,'GLOBAL_PAUSED');
  assert.equal(pausedB.response.status,409);
  assert.equal(pausedB.body.error.code,'GLOBAL_PAUSED');

  // Wallet and ledger arithmetic must reconcile for every Member after all flows.
  for (const userId of [memberA.id,memberB.id, 'member-c']) {
    const wallet = DB.first('SELECT available_units,reserved_units FROM koin_wallets WHERE user_id=?',[userId]);
    const ledger = DB.first('SELECT COALESCE(SUM(available_delta),0) AS available,COALESCE(SUM(reserved_delta),0) AS reserved FROM koin_ledger WHERE user_id=?',[userId]);
    assert.deepEqual(wallet,{available_units:ledger.available,reserved_units:ledger.reserved},'wallet/ledger mismatch for '+userId);
  }
});
