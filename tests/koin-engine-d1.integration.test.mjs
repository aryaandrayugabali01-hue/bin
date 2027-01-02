import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID, webcrypto } from 'node:crypto';
import worker from '../src/index.js';
import { handleKoinRequest, settleDueRounds } from '../src/koin-engine.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

class SqliteD1Statement {
  constructor(adapter, sql, values = []) { this.adapter=adapter; this.sql=sql; this.values=values; }
  bind(...values) { return new SqliteD1Statement(this.adapter,this.sql,values); }
  async first() { return this.adapter.database.prepare(this.sql).get(...this.values) || null; }
  async all() { return {results:this.adapter.database.prepare(this.sql).all(...this.values)}; }
  async run() {
    if (this.adapter.beforeRun) await this.adapter.beforeRun(this.sql,this.values);
    if (this.adapter.failNextSettlement && this.sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) {
      this.adapter.failNextSettlement=false;
      throw new Error('Synthetic transient settlement write failure');
    }
    if (this.adapter.failAfterCommitSettlement && this.sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) {
      this.adapter.failAfterCommitSettlement=false;
      this.adapter.database.prepare(this.sql).run(...this.values);
      throw new Error('Synthetic timeout after settlement commit');
    }
    const result=this.adapter.database.prepare(this.sql).run(...this.values);
    return {success:true,meta:{changes:Number(result.changes)}};
  }
}
class SqliteD1 {
  constructor(database) { this.database=database; this.failNextSettlement=false; this.failAfterCommitSettlement=false; this.beforeRun=null; }
  prepare(sql) { return new SqliteD1Statement(this,sql); }
  async batch(statements) {
    this.database.exec('BEGIN IMMEDIATE');
    try {
      const results=[];
      for(const statement of statements) results.push(await statement.run());
      this.database.exec('COMMIT');
      return results;
    } catch(error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }
}
function makeRequest(path,method='GET',body=null,key='') {
  const headers=new Headers();
  if(key) headers.set('Idempotency-Key',key);
  if(body!==null) headers.set('Content-Type','application/json');
  return new Request('https://biner.test'+path,{
    method,headers,body:body===null?undefined:JSON.stringify(body)
  });
}
async function api(env,user,path,method='GET',body=null,key='') {
  const response=await handleKoinRequest(makeRequest(path,method,body,key),env,user);
  assert.ok(response,'expected Koin API route to handle '+method+' '+path);
  return {status:response.status,body:await response.json()};
}

test('Koin SQLite D1 integration covers policy, provisioning, round reserve, settlement, retry, ownership and ledger reconciliation',async()=>{
  const database=new DatabaseSync(':memory:');
  const env={DB:new SqliteD1(database)};
  const RealDate=globalThis.Date;
  let fakeNow=RealDate.now();
  class TestDate extends RealDate {
    constructor(...args){super(...(args.length?args:[fakeNow]));}
    static now(){return fakeNow;}
  }
  const adminId=randomUUID(),memberAId=randomUUID(),memberBId=randomUUID(),memberCId=randomUUID();
  const admin={id:adminId,role:'admin'};
  const memberA={id:memberAId,role:'user'};
  const memberB={id:memberBId,role:'user'};
  const memberC={id:memberCId,role:'user'};
  try {
    const migrationDirectory=new URL('../migrations/',import.meta.url);
    const migrationNames=(await readdir(migrationDirectory))
      .filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
    assert.ok(migrationNames.includes('0029_global_winrate_requires_explicit_admin_configuration.sql'));
    let usersInserted=false;
    for(const name of migrationNames) {
      if(name==='0029_global_winrate_requires_explicit_admin_configuration.sql') {
        const columns=database.prepare('PRAGMA table_info(users)').all().map(row=>row.name);
        assert.ok(columns.includes('is_verified'),'migrations must create Member verification state');
        const insertUser=database.prepare('INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified) VALUES(?,?,?,?,?,?,?)');
        insertUser.run(adminId,'admin@biner.test','QA Admin','fixture','admin','ACTIVE',1);
        insertUser.run(memberAId,'member-a@biner.test','Member A','fixture','user','ACTIVE',1);
        insertUser.run(memberBId,'member-b@biner.test','Member B','fixture','user','ACTIVE',1);
        insertUser.run(memberCId,'member-c@biner.test','Member C','fixture','user','ACTIVE',0);
        usersInserted=true;
      }
      if(name==='0030_koin_canonical_market_reference_symbols.sql') {
        const globalPolicy=database.prepare("SELECT version,effective_at FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").get();
        const legacyNow=new RealDate().toISOString();
        const legacyEnds=new RealDate(RealDate.now()+300000).toISOString();
        const legacyRoundId=randomUUID();
        database.prepare("INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at) VALUES(?,?,0,?,?)")
          .run(memberCId,20000,legacyNow,legacyNow);
        const legacySnapshot={
          policy_scope:'GLOBAL',effective_winrate:50,effective_winrate_bp:5000,
          policy_version:Number(globalPolicy.version),global_policy_version:Number(globalPolicy.version),user_policy_version:null,
          distribution_mode:'PROBABILITY',payout_rule:{mode:'RANDOM_PER_WIN',includes_stake:true,min_total_multiplier_bp:18500,max_total_multiplier_bp:19500},
          effective_at:globalPolicy.effective_at,global_effective_at:globalPolicy.effective_at,resolved_at:legacyNow,target_user_id:null
        };
        database.prepare(`INSERT INTO koin_rounds(
          id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,
          policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
          distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
          policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
          starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
        ) VALUES(?,?,?,?,?,15,'RUNNING','MENANG','GLOBAL',5000,?,?,NULL,'PROBABILITY',NULL,NULL,?,?,NULL,?,NULL,0,0,?,?,?,NULL,?,NULL,NULL)`)
          .run(legacyRoundId,memberCId,'XAUUSD.vxc','NAIK',10000,
            Number(globalPolicy.version),Number(globalPolicy.version),globalPolicy.effective_at,legacyNow,
            JSON.stringify(legacySnapshot),'legacy-round-before-symbol-migration-0001',legacyNow,legacyEnds,legacyNow);
        const reservedBefore=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberCId);
        assert.equal(Number(reservedBefore.available_cents),10000);
        assert.equal(Number(reservedBefore.reserved_cents),10000);
        assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=? AND event_type='ROUND_RESERVED'").get(memberCId).count),1);
      }
      database.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
      if(name==='0029_global_winrate_requires_explicit_admin_configuration.sql') {
        const policiesAfterMigration=database.prepare("SELECT COUNT(*) AS count FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL").get();
        assert.equal(Number(policiesAfterMigration.count),0,'migration 0029 must not create a Global policy even with an active Admin');
        // QA fixture: an Admin explicitly creates the initial Global policy.
        // Migration 0029 itself remains a no-op under the active ZIP.
        const explicitGlobal=await api(env,admin,'/api/admin/koin/policies/global','POST',{
          targetWinrate:50,
          reason:'QA fixture: explicit Admin Global policy before legacy symbol migration'
        },'policy-global-explicit-qa-000001');
        assert.equal(explicitGlobal.status,201);
        assert.equal(explicitGlobal.body.policy.targetWinrate,50);
      }
    }
    assert.equal(usersInserted,true);

    const preservedLegacyRound=database.prepare('SELECT id,symbol,status,stake_cents FROM koin_rounds WHERE id=?').get(
      database.prepare("SELECT id FROM koin_rounds WHERE symbol='XAUUSD.vxc' ORDER BY created_at DESC LIMIT 1").get()?.id || ''
    );
    assert.ok(preservedLegacyRound,'migration 0030 must preserve historical .vxc rounds');
    assert.equal(preservedLegacyRound.symbol,'XAUUSD.vxc');
    assert.equal(preservedLegacyRound.status,'RUNNING');
    assert.equal(Number(preservedLegacyRound.stake_cents),10000);
    const preservedLegacyAccount=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberCId);
    assert.equal(Number(preservedLegacyAccount.available_cents),10000);
    assert.equal(Number(preservedLegacyAccount.reserved_cents),10000);
    assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=? AND event_type='ROUND_RESERVED'").get(memberCId).count),1);

    const configuredGlobal=database.prepare("SELECT target_winrate_bp,distribution_mode,is_enabled FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").get();
    assert.equal(Number(configuredGlobal.target_winrate_bp),5000);
    assert.equal(configuredGlobal.distribution_mode,'PROBABILITY');
    assert.equal(Number(configuredGlobal.is_enabled),1);
    fakeNow=RealDate.now()+60000;
    globalThis.Date=TestDate;
    const effectiveAt=new Date(fakeNow-1000).toISOString();

    const unsupportedBatch=await api(env,admin,'/api/admin/koin/policies/global','POST',{
      targetWinrate:75,reason:'BATCH mode must be retired',distributionMode:'BATCH_QUOTA',batchSize:10
    },'policy-batch-retired-0001');
    assert.equal(unsupportedBatch.status,400);
    assert.equal(unsupportedBatch.body.error.code,'UNSUPPORTED_POLICY_FIELD');

    const global100=await api(env,admin,'/api/admin/koin/policies/global','POST',{
      targetWinrate:100,effectiveAt,reason:'QA deterministic win settlement'
    },'policy-global-win-100-0001');
    assert.equal(global100.status,201);
    assert.equal(global100.body.policy.targetWinrate,100);

    const perUserUnverified=await api(env,admin,'/api/admin/koin/policies/per-user','POST',{
      userId:memberCId,targetWinrate:50,reason:'Unverified member rejected'
    },'policy-unverified-member-0001');
    assert.equal(perUserUnverified.status,404);
    assert.equal(perUserUnverified.body.error.code,'TARGET_USER_NOT_VERIFIED');

    const provisionPath='/api/admin/koin/accounts/'+memberAId+'/provision';
    const provisionA=await api(env,admin,provisionPath,'POST',{
      amountKoin:'5000',reason:'Controlled isolated D1 acceptance'
    },'provision-member-a-000001');
    assert.equal(provisionA.status,201);
    const replayProvisionA=await api(env,admin,provisionPath,'POST',{
      amountKoin:'5000',reason:'Controlled isolated D1 acceptance'
    },'provision-member-a-000001');
    assert.equal(replayProvisionA.status,200);
    assert.equal(replayProvisionA.body.replayed,true);

    let accountA=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberAId);
    assert.equal(Number(accountA.available_cents),500000);
    assert.equal(Number(accountA.reserved_cents),0);
    assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=? AND event_type='PROVISION'").get(memberAId).count),1);

    const roundA=await api(env,memberA,'/api/koin/rounds','POST',{
      symbol:'XAU/USD',direction:'UP',stake:'1000',durationSeconds:15
    },'round-member-a-idempotency-0001');
    assert.equal(roundA.status,201);
    const roundId=roundA.body.round.id;
    assert.equal(roundA.body.round.policy.distributionMode,'PROBABILITY');

    const replayRoundA=await api(env,memberA,'/api/koin/rounds','POST',{
      symbol:'XAU/USD',direction:'UP',stake:'1000',durationSeconds:15
    },'round-member-a-idempotency-0001');
    assert.equal(replayRoundA.status,200);
    assert.equal(replayRoundA.body.replayed,true);
    const changedPayload=await api(env,memberA,'/api/koin/rounds','POST',{
      symbol:'XAU/USD',direction:'DOWN',stake:'1000',durationSeconds:15
    },'round-member-a-idempotency-0001');
    assert.equal(changedPayload.status,409);
    assert.equal(changedPayload.body.error.code,'IDEMPOTENCY_KEY_REUSED');

    const crossMember=await api(env,memberB,'/api/koin/rounds/'+roundId);
    assert.equal(crossMember.status,404);
    assert.equal(crossMember.body.error.code,'ROUND_NOT_FOUND');

    accountA=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberAId);
    assert.equal(Number(accountA.available_cents),400000);
    assert.equal(Number(accountA.reserved_cents),100000);
    assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=? AND event_type='ROUND_RESERVED'").get(memberAId).count),1);

    fakeNow+=20000;
    env.DB.failNextSettlement=true;
    await assert.rejects(()=>settleDueRounds(env),/Synthetic transient settlement write failure/);
    assert.equal(database.prepare('SELECT status FROM koin_rounds WHERE id=?').get(roundId).status,'RUNNING');

    const concurrentResults=await Promise.all([settleDueRounds(env),settleDueRounds(env)]);
    assert.equal(concurrentResults[0]+concurrentResults[1],1);
    assert.equal(await settleDueRounds(env),0);

    const settledA=database.prepare('SELECT status,outcome,win_profit_percent,total_multiplier_bp,total_payout_cents FROM koin_rounds WHERE id=?').get(roundId);
    assert.equal(settledA.status,'SETTLED');
    assert.equal(settledA.outcome,'MENANG');
    assert.ok(Number(settledA.win_profit_percent)>=85 && Number(settledA.win_profit_percent)<=95);
    assert.ok(Number(settledA.total_multiplier_bp)>=18500 && Number(settledA.total_multiplier_bp)<=19500);
    assert.equal(Number(settledA.total_multiplier_bp),10000+Number(settledA.win_profit_percent)*100);
    assert.equal(Number(settledA.total_payout_cents),100000+(100000*Number(settledA.win_profit_percent)/100));
    accountA=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberAId);
    assert.ok(Number(accountA.available_cents)>=585000 && Number(accountA.available_cents)<=595000);
    assert.equal(Number(accountA.reserved_cents),0);

    const reconcileA=database.prepare('SELECT COALESCE(SUM(delta_available_cents),0) AS available,COALESCE(SUM(delta_reserved_cents),0) AS reserved FROM koin_ledger WHERE user_id=?').get(memberAId);
    assert.equal(Number(reconcileA.available),Number(accountA.available_cents));
    assert.equal(Number(reconcileA.reserved),Number(accountA.reserved_cents));
    assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=?').get(memberAId).count),3);
    assert.throws(()=>database.prepare('UPDATE koin_ledger SET note=? WHERE user_id=?').run('tampered',memberAId),/IMMUTABLE/);

    const policyA=await api(env,admin,'/api/admin/koin/policies/per-user','POST',{
      userId:memberAId,targetWinrate:75,effectiveAt,reason:'QA Member override precedence'
    },'policy-member-a-override-0001');
    assert.equal(policyA.status,201);
    const policyViewA=await api(env,memberA,'/api/koin/policy');
    const policyViewB=await api(env,memberB,'/api/koin/policy');
    assert.equal(policyViewA.body.policy.scope,'PER_USER');
    assert.equal(policyViewA.body.policy.effectiveWinrate,75);
    assert.equal(policyViewB.body.policy.scope,'GLOBAL');
    assert.equal(policyViewB.body.policy.effectiveWinrate,100);

    const global0=await api(env,admin,'/api/admin/koin/policies/global','POST',{
      targetWinrate:0,effectiveAt,reason:'QA deterministic loss settlement'
    },'policy-global-loss-0001');
    assert.equal(global0.status,201);

    const provisionB=await api(env,admin,'/api/admin/koin/accounts/'+memberBId+'/provision','POST',{
      amountKoin:'2000',reason:'Controlled isolated D1 loss fixture'
    },'provision-member-b-000001');
    assert.equal(provisionB.status,201);
    const roundB=await api(env,memberB,'/api/koin/rounds','POST',{
      symbol:'XAU/USD',direction:'DOWN',stake:'1000',durationSeconds:15
    },'round-member-b-idempotency-0001');
    assert.equal(roundB.status,201);
    fakeNow+=20000;
    assert.equal(await settleDueRounds(env),1);
    const settledB=database.prepare('SELECT status,outcome,win_profit_percent,total_multiplier_bp,total_payout_cents FROM koin_rounds WHERE id=?').get(roundB.body.round.id);
    assert.equal(settledB.status,'SETTLED');
    assert.equal(settledB.outcome,'KALAH');
    assert.equal(settledB.win_profit_percent,null);
    assert.equal(settledB.total_multiplier_bp,null);
    assert.equal(Number(settledB.total_payout_cents),0);
    const accountB=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberBId);
    assert.equal(Number(accountB.available_cents),100000);
    assert.equal(Number(accountB.reserved_cents),0);
    const reconcileB=database.prepare('SELECT COALESCE(SUM(delta_available_cents),0) AS available,COALESCE(SUM(delta_reserved_cents),0) AS reserved FROM koin_ledger WHERE user_id=?').get(memberBId);
    assert.equal(Number(reconcileB.available),Number(accountB.available_cents));
    assert.equal(Number(reconcileB.reserved),Number(accountB.reserved_cents));

    // Exercise account, aggregate statistics, round-list and ledger reads for both Members.
    // A foreign user_id query parameter must never override the authenticated user supplied by the session layer.
    const accountReadA=await api(env,memberA,'/api/koin/account?user_id='+memberBId);
    const accountReadB=await api(env,memberB,'/api/koin/account?user_id='+memberAId);
    assert.equal(accountReadA.status,200);
    assert.equal(accountReadB.status,200);
    assert.equal(accountReadA.body.rounds.total,1);
    assert.equal(accountReadA.body.rounds.wins,1);
    assert.equal(accountReadA.body.rounds.losses,0);
    assert.equal(accountReadB.body.rounds.total,1);
    assert.equal(accountReadB.body.rounds.wins,0);
    assert.equal(accountReadB.body.rounds.losses,1);
    assert.ok(Number(accountReadA.body.account.available)>=5850 && Number(accountReadA.body.account.available)<=5950);
    assert.equal(accountReadB.body.account.available,'1000.00');

    const roundListA=await api(env,memberA,'/api/koin/rounds?user_id='+memberBId);
    const roundListB=await api(env,memberB,'/api/koin/rounds?user_id='+memberAId);
    assert.deepEqual(roundListA.body.rounds.map(row=>row.id),[roundId]);
    assert.deepEqual(roundListB.body.rounds.map(row=>row.id),[roundB.body.round.id]);

    const ledgerReadA=await api(env,memberA,'/api/koin/ledger?user_id='+memberBId);
    const ledgerReadB=await api(env,memberB,'/api/koin/ledger?user_id='+memberAId);
    assert.equal(ledgerReadA.status,200);
    assert.equal(ledgerReadB.status,200);
    assert.ok(ledgerReadA.body.ledger.some(row=>row.reference_id===roundId));
    assert.ok(ledgerReadB.body.ledger.some(row=>row.reference_id===roundB.body.round.id));
    assert.ok(ledgerReadA.body.ledger.every(row=>row.reference_id!==roundB.body.round.id));
    assert.ok(ledgerReadB.body.ledger.every(row=>row.reference_id!==roundId));

    const pause=await api(env,admin,'/api/admin/koin/pause','POST',{
      paused:true,reason:'QA verifies Global pause blocks new rounds'
    },'policy-global-pause-0001');
    assert.equal(pause.status,200);
    const pausedRound=await api(env,memberA,'/api/koin/rounds','POST',{
      symbol:'XAU/USD',direction:'UP',stake:'100',durationSeconds:15
    },'round-paused-global-block-0001');
    assert.equal(pausedRound.status,503);
    assert.equal(pausedRound.body.error.code,'KOIN_POLICY_PAUSED');

    const resumed=await api(env,admin,'/api/admin/koin/pause','POST',{
      paused:false,reason:'QA resume after pause coverage'
    },'policy-global-resume-0001');
    assert.equal(resumed.status,200);

    // A pause committed after policy resolution must still block the atomic round INSERT.
    const beforeRaceAccount=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberAId);
    const beforeRaceRounds=Number(database.prepare('SELECT COUNT(*) AS count FROM koin_rounds WHERE user_id=?').get(memberAId).count);
    const beforeRaceLedger=Number(database.prepare('SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=?').get(memberAId).count);
    let pauseInjected=false;
    env.DB.beforeRun=async sql=>{
      if(!pauseInjected && sql.startsWith('INSERT INTO koin_rounds')) {
        pauseInjected=true;
        env.DB.beforeRun=null;
        database.prepare(`UPDATE koin_policy_control
          SET is_paused=1,reason=?,updated_by=?,updated_at=? WHERE singleton_id=1`)
          .run('Synthetic pause race at round acceptance',adminId,new RealDate().toISOString());
      }
    };
    const pauseRace=await api(env,memberA,'/api/koin/rounds','POST',{
      symbol:'XAU/USD',direction:'UP',stake:'100',durationSeconds:15
    },'round-pause-race-member-a-0001');
    env.DB.beforeRun=null;
    assert.equal(pauseInjected,true,'the test must pause after policy resolution and immediately before INSERT');
    assert.equal(pauseRace.status,503);
    assert.equal(pauseRace.body.error.code,'KOIN_POLICY_PAUSED');
    const afterRaceAccount=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberAId);
    const afterRaceRounds=Number(database.prepare('SELECT COUNT(*) AS count FROM koin_rounds WHERE user_id=?').get(memberAId).count);
    const afterRaceLedger=Number(database.prepare('SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=?').get(memberAId).count);
    assert.deepEqual(afterRaceAccount,beforeRaceAccount,'rejected round must not reserve Koin');
    assert.equal(afterRaceRounds,beforeRaceRounds,'rejected round must not persist a round');
    assert.equal(afterRaceLedger,beforeRaceLedger,'rejected round must not append a ledger event');
    const resumedAfterRace=await api(env,admin,'/api/admin/koin/pause','POST',{
      paused:false,reason:'QA resume after atomic pause-race coverage'
    },'policy-global-resume-after-race-0001');
    assert.equal(resumedAfterRace.status,200);

    const disabledOverride=await api(env,admin,'/api/admin/koin/policies/per-user','POST',{
      userId:memberAId,targetWinrate:75,enabled:false,effectiveAt,reason:'QA disabled override falls back to Global'
    },'policy-member-a-disable-0001');
    assert.equal(disabledOverride.status,201);
    const policyAfterDisableA=await api(env,memberA,'/api/koin/policy');
    const policyAfterDisableB=await api(env,memberB,'/api/koin/policy');
    assert.equal(policyAfterDisableA.body.policy.scope,'GLOBAL');
    assert.equal(policyAfterDisableA.body.policy.effectiveWinrate,0);
    assert.equal(policyAfterDisableB.body.policy.scope,'GLOBAL');
    assert.equal(policyAfterDisableB.body.policy.effectiveWinrate,0);
  } finally {
    globalThis.Date=RealDate;
    database.close();
  }
});


test('Koin recovery survives a fresh D1 adapter after restart; scheduled and GET settlement remain exactly once',async()=>{
  const directory=await mkdtemp(join(tmpdir(),'biner-koin-recovery-'));
  const databasePath=join(directory,'recovery.sqlite');
  let database=new DatabaseSync(databasePath);
  const env={DB:new SqliteD1(database)};
  const RealDate=globalThis.Date;
  let fakeNow=RealDate.now();
  class TestDate extends RealDate {
    constructor(...args){super(...(args.length?args:[fakeNow]));}
    static now(){return fakeNow;}
  }
  const adminId=randomUUID(),memberId=randomUUID();
  const admin={id:adminId,role:'admin'};
  const member={id:memberId,role:'user'};
  const scheduledPass=async()=>{
      let pending;
      await worker.scheduled({},env,{waitUntil(promise){pending=promise;}});
      assert.ok(pending,'scheduled recovery must register a waitUntil promise');
      await pending;
    };
  const roundState=id=>database.prepare('SELECT status,outcome,win_profit_percent,total_multiplier_bp,total_payout_cents FROM koin_rounds WHERE id=?').get(id);
  const ledgerCount=id=>Number(database.prepare('SELECT COUNT(*) AS count FROM koin_ledger WHERE reference_id=?').get(id).count);
  try {
    const migrationDirectory=new URL('../migrations/',import.meta.url);
    const migrationNames=(await readdir(migrationDirectory))
      .filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
    assert.ok(migrationNames.includes('0029_global_winrate_requires_explicit_admin_configuration.sql'));
    let usersInserted=false;
    for(const name of migrationNames){
      if(name==='0029_global_winrate_requires_explicit_admin_configuration.sql'){
        const columns=database.prepare('PRAGMA table_info(users)').all().map(row=>row.name);
        assert.ok(columns.includes('is_verified'),'migration chain must create verified Member state');
        const insertUser=database.prepare('INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified) VALUES(?,?,?,?,?,?,?)');
        insertUser.run(adminId,'restart-admin@biner.test','Restart QA Admin','fixture','admin','ACTIVE',1);
        insertUser.run(memberId,'restart-member@biner.test','Restart QA Member','fixture','user','ACTIVE',1);
        usersInserted=true;
      }
      database.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
      if(name==='0029_global_winrate_requires_explicit_admin_configuration.sql'){
        const policyCount=Number(database.prepare("SELECT COUNT(*) AS count FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL").get().count);
        assert.equal(policyCount,0,'migration 0029 must not create a Global policy');
        const global=await api(env,admin,'/api/admin/koin/policies/global','POST',{
          targetWinrate:50,reason:'QA restart recovery: explicit initial Global policy'
        },'policy-global-restart-qa-0001');
        assert.equal(global.status,201);
      }
    }
    assert.equal(usersInserted,true);
    globalThis.Date=TestDate;
    const deterministicGlobal=await api(env,admin,'/api/admin/koin/policies/global','POST',{
      targetWinrate:100,reason:'QA restart recovery: deterministic winning policy'
    },'policy-global-restart-win-100-0001');
    assert.equal(deterministicGlobal.status,201);

    const provision=await api(env,admin,'/api/admin/koin/accounts/'+memberId+'/provision','POST',{
      amountKoin:'1000',reason:'Isolated QA fixture for Worker restart recovery'
    },'provision-restart-member-0001');
    assert.equal(provision.status,201);

    const createRound=key=>api(env,member,'/api/koin/rounds','POST',{
      symbol:'XAU/USD',direction:'UP',stake:'100',durationSeconds:15
    },key);

    // Simulate a Worker isolate restart: the running round and reservation are
    // persisted to a file-backed D1 adapter, then a fresh adapter reopens it.
    const restartRound=await createRound('round-restart-worker-qa-0001');
    assert.equal(restartRound.status,201);
    const restartRoundId=restartRound.body.round.id;
    assert.equal(roundState(restartRoundId).status,'RUNNING');
    assert.equal(ledgerCount(restartRoundId),1,'reservation must persist before restart');
    fakeNow+=20000;
    database.close();
    database=new DatabaseSync(databasePath);
    env.DB=new SqliteD1(database);
    await scheduledPass();
    const afterRestart=roundState(restartRoundId);
    assert.equal(afterRestart.status,'SETTLED');
    assert.equal(afterRestart.outcome,'MENANG');
    assert.ok(Number(afterRestart.win_profit_percent)>=85 && Number(afterRestart.win_profit_percent)<=95);
    assert.equal(ledgerCount(restartRoundId),2,'one reserve and one settlement event must persist');
    const afterRestartAccount=database.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId);
    assert.equal(Number(afterRestartAccount.reserved_cents),0);
    assert.ok(Number(afterRestartAccount.available_cents)>=108500 && Number(afterRestartAccount.available_cents)<=109500);
    await scheduledPass();
    assert.equal(ledgerCount(restartRoundId),2,'repeated scheduled invocation must not duplicate settlement');

    // A transient pre-commit failure must fail the Cron invocation visibly,
    // preserve RUNNING, and settle on the next scheduled retry.
    const scheduledRetryRound=await createRound('round-scheduled-retry-qa-0001');
    assert.equal(scheduledRetryRound.status,201);
    const scheduledRetryRoundId=scheduledRetryRound.body.round.id;
    fakeNow+=20000;
    env.DB.failNextSettlement=true;
    await assert.rejects(()=>scheduledPass(),/Synthetic transient settlement write failure/);
    assert.equal(roundState(scheduledRetryRoundId).status,'RUNNING');
    await scheduledPass();
    assert.equal(roundState(scheduledRetryRoundId).status,'SETTLED');
    assert.equal(ledgerCount(scheduledRetryRoundId),2,'scheduled retry must append one settlement event');

    // Simulate a response timeout after the settlement SQL has committed. A
    // fresh adapter and the next cron pass must observe SETTLED and do nothing.
    const timeoutRound=await createRound('round-timeout-after-commit-qa-0001');
    assert.equal(timeoutRound.status,201);
    const timeoutRoundId=timeoutRound.body.round.id;
    fakeNow+=20000;
    env.DB.failAfterCommitSettlement=true;
    await assert.rejects(()=>settleDueRounds(env),/Synthetic timeout after settlement commit/);
    assert.equal(roundState(timeoutRoundId).status,'SETTLED','the synthetic timeout happens after the SQL commit');
    const committedLedgerCount=ledgerCount(timeoutRoundId);
    assert.equal(committedLedgerCount,2);
    database.close();
    database=new DatabaseSync(databasePath);
    env.DB=new SqliteD1(database);
    await scheduledPass();
    assert.equal(roundState(timeoutRoundId).status,'SETTLED');
    assert.equal(ledgerCount(timeoutRoundId),committedLedgerCount,'retry after timeout must not duplicate ledger settlement');

    // A Member GET account read currently invokes settleDueRounds. Verify the
    // observable side effect and exactly-once ledger behavior in isolated QA.
    const getRound=await createRound('round-get-triggered-settlement-qa-0001');
    assert.equal(getRound.status,201);
    const getRoundId=getRound.body.round.id;
    fakeNow+=20000;
    assert.equal(roundState(getRoundId).status,'RUNNING');
    const accountRead=await api(env,member,'/api/koin/account?user_id='+randomUUID(),'GET');
    assert.equal(accountRead.status,200);
    assert.equal(roundState(getRoundId).status,'SETTLED','GET account must settle due round in current implementation');
    assert.equal(ledgerCount(getRoundId),2);
    const ledgerRead=await api(env,member,'/api/koin/ledger','GET');
    assert.equal(ledgerRead.status,200);
    assert.equal(ledgerCount(getRoundId),2,'subsequent GET must not duplicate settlement');
  } finally {
    globalThis.Date=RealDate;
    try{database.close();}catch{}
    await rm(directory,{recursive:true,force:true});
  }
});
