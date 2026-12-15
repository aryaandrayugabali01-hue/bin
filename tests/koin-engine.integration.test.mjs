import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import {
  handleKoinApi,
  reconcileDueKoinRounds,
  parseKoinMinor,
  formatKoinMinor
} from '../src/koin-engine.js';

class SqliteD1Statement {
  constructor(db, sql, values = []) { this.db = db; this.sql = sql; this.values = values; }
  bind(...values) { return new SqliteD1Statement(this.db, this.sql, values); }
  first() { return this.db.prepare(this.sql).get(...this.values) || null; }
  all() { return { results: this.db.prepare(this.sql).all(...this.values) }; }
  async run() {
    const result = this.db.prepare(this.sql).run(...this.values);
    return { success: true, meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid || 0) } };
  }
}
class SqliteD1 {
  constructor(db) { this.sqlite = db; }
  prepare(sql) { return new SqliteD1Statement(this.sqlite, sql); }
  async batch(statements) {
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      const result = [];
      for (const statement of statements) result.push(await statement.run());
      this.sqlite.exec('COMMIT');
      return result;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }
}
function responseJson(data, status = 200) { return { data, status }; }
function fail(message, status = 400, code = 'BAD_REQUEST') {
  return { data: { ok: false, error: { code, message } }, status };
}
function request(path, method = 'GET', body = null, key = '') {
  return {
    url: 'https://biner.test' + path,
    method,
    headers: { get(name) { return name.toLowerCase()==='idempotency-key' ? key : null; } },
    async json() { return body; }
  };
}
async function applyMigrations(db) {
  const names=['0001_initial.sql','0002_idempotency.sql','0003_whatsapp_auth.sql','0023_koin_game_engine.sql','0024_winrate_round_policy_snapshot.sql','0025_winrate_snapshot_consistency.sql'];
  for (const name of names) db.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
}
function randomUuid() {
  return globalThis.crypto.randomUUID();
}
async function call(env, user, path, method='GET', body=null, key='') {
  return handleKoinApi({
    request:request(path,method,body,key),env,user,path,method,
    json:responseJson,fail
  });
}
async function createPolicy(env, admin, scope, winrate, key, extra={}) {
  return call(env,admin,'/api/admin/koin/policies','POST',{
    scope,winrate,reason:'QA controlled policy fixture',...extra
  },key);
}
async function provision(env, admin, userId, amount, key) {
  return call(env,admin,'/api/admin/koin/provision','POST',{
    userId,amount,reason:'QA provisioning fixture'
  },key);
}
async function createRound(env,user,stake,key,symbol='XAUUSD.vxc') {
  return call(env,user,'/api/koin/rounds','POST',{
    symbol,direction:'NAIK',stake,durationSeconds:60
  },key);
}
async function setDue(db,roundId) {
  const row=db.prepare('SELECT ends_at FROM koin_rounds WHERE id=?').get(roundId);
  return new Date(Date.parse(row.ends_at)+1000).toISOString();
}
async function getBalance(db,userId) {
  const row=db.prepare('SELECT available_minor,reserved_minor FROM koin_accounts WHERE user_id=?').get(userId);
  return {available_minor:Number(row.available_minor),reserved_minor:Number(row.reserved_minor)};
}

test('authoritative Koin API covers provisioning, immutable ledger, rounds, MENANG/KALAH, and recovery', async () => {
  const sqlite=new DatabaseSync(':memory:');
  const env={DB:new SqliteD1(sqlite)};
  await applyMigrations(sqlite);
  const adminId=randomUuid(),userA=randomUuid(),userB=randomUuid();
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status)
    VALUES(?,?,?,?,?,?)`).run(adminId,'admin@example.test','QA Admin','test','admin','ACTIVE');
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status)
    VALUES(?,?,?,?,?,?)`).run(userA,'a@example.test','Member A','test','user','ACTIVE');
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status)
    VALUES(?,?,?,?,?,?)`).run(userB,'b@example.test','Member B','test','user','ACTIVE');
  const admin={id:adminId,role:'admin'};
  const memberA={id:userA,role:'user'};
  const memberB={id:userB,role:'user'};

  assert.deepEqual(await getBalance(sqlite,userA),{available_minor:0,reserved_minor:0});
  assert.deepEqual(await getBalance(sqlite,userB),{available_minor:0,reserved_minor:0});

  const global=await createPolicy(env,admin,'GLOBAL',100,'policy-global-00001',{
    distributionMode:'PROBABILITY',batchSize:10
  });
  assert.equal(global.status,201);
  assert.equal(global.data.policy.winrate,'100%');

  const credit=await provision(env,admin,userA,'1000.001','provision-a-000001');
  assert.equal(credit.status,201);
  assert.equal(credit.data.provision.amount,'1,000.01');
  assert.equal((await getBalance(sqlite,userA)).available_minor,100001);
  assert.equal((await getBalance(sqlite,userB)).available_minor,0);
  assert.equal(sqlite.prepare(`SELECT COUNT(*) AS n FROM koin_ledger WHERE user_id=? AND event_type='ADMIN_PROVISION'`).get(userA).n,1);

  const repeatedCredit=await provision(env,admin,userA,'1000.001','provision-a-000001');
  assert.equal(repeatedCredit.data.replayed,true);
  assert.equal(sqlite.prepare(`SELECT COUNT(*) AS n FROM koin_ledger WHERE user_id=? AND event_type='ADMIN_PROVISION'`).get(userA).n,1);

  sqlite.prepare(`UPDATE idempotency_requests SET status='PROCESSING',created_at=?
    WHERE user_id=? AND operation='KOIN_ADMIN_PROVISION' AND idempotency_key=?`)
    .run(new Date(Date.now()-180000).toISOString(),adminId,'provision-a-000001');
  const recoveredCredit=await provision(env,admin,userA,'1000.001','provision-a-000001');
  assert.equal(recoveredCredit.data.replayed,true);
  assert.equal((await getBalance(sqlite,userA)).available_minor,100001);
  assert.equal(sqlite.prepare(`SELECT COUNT(*) AS n FROM koin_ledger WHERE user_id=? AND event_type='ADMIN_PROVISION'`).get(userA).n,1);
  const provisionLedgerId=sqlite.prepare("SELECT id FROM koin_ledger WHERE user_id=? AND event_type='ADMIN_PROVISION'").get(userA).id;
  assert.throws(()=>sqlite.prepare("UPDATE koin_ledger SET reason='tampered' WHERE id=?").run(provisionLedgerId),/Koin ledger rows are immutable/i);
  assert.throws(()=>sqlite.prepare('DELETE FROM koin_ledger WHERE id=?').run(provisionLedgerId),/Koin ledger rows are immutable/i);

  const policyDisclosure=await call(env,memberA,'/api/koin/policy');
  assert.equal(policyDisclosure.data.configured,true);
  assert.equal(policyDisclosure.data.effectiveWinrate,'100%');
  assert.equal(policyDisclosure.data.source,'GLOBAL');

  const accepted=await createRound(env,memberA,'250.00','round-win-0000001');
  assert.equal(accepted.status,201);
  const roundId=accepted.data.round.id;
  assert.equal(accepted.data.round.status,'ACTIVE');
  assert.equal(accepted.data.round.outcome,null);
  const ownDetail=await call(env,memberA,'/api/koin/rounds/'+roundId);
  assert.equal(ownDetail.status,200);
  assert.equal(ownDetail.data.round.id,roundId);
  assert.throws(()=>sqlite.prepare("UPDATE koin_rounds SET planned_outcome='KALAH' WHERE id=?").run(roundId),/round terms and policy snapshot are immutable/i);
  assert.throws(()=>sqlite.prepare('DELETE FROM koin_rounds WHERE id=?').run(roundId),/round history is immutable/i);
  assert.deepEqual(await getBalance(sqlite,userA),{available_minor:75001,reserved_minor:25000});
  assert.deepEqual(await getBalance(sqlite,userB),{available_minor:0,reserved_minor:0});
  const reservation=sqlite.prepare(`SELECT delta_available_minor,delta_reserved_minor
    FROM koin_ledger WHERE reference_id=? AND event_type='ROUND_RESERVATION'`).get(roundId);
  assert.deepEqual({delta_available_minor:Number(reservation.delta_available_minor),delta_reserved_minor:Number(reservation.delta_reserved_minor)},
    {delta_available_minor:-25000,delta_reserved_minor:25000});

  const memberBRead=await call(env,memberB,'/api/koin/rounds/'+roundId);
  assert.equal(memberBRead.status,404);

  const duplicateRound=await createRound(env,memberA,'250.00','round-win-0000001');
  assert.equal(duplicateRound.data.replayed,true);
  assert.equal(duplicateRound.data.round.id,roundId);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM koin_rounds WHERE user_id=?').get(userA).n,1);

  const winDueAt=await setDue(sqlite,roundId);
  const recovered=await reconcileDueKoinRounds(env,100,null,'TEST',null,winDueAt);
  assert.equal(recovered.settled,1);
  const settled=sqlite.prepare('SELECT * FROM koin_rounds WHERE id=?').get(roundId);
  assert.equal(settled.status,'SETTLED');
  assert.equal(settled.final_outcome,'MENANG');
  assert.ok(settled.planned_factor_bp>=8900 && settled.planned_factor_bp<=9500);
  assert.equal(settled.planned_factor_bp%100,0);
  assert.equal(settled.planned_win_minor,Math.ceil(25000*settled.planned_factor_bp/10000));
  const afterWin=await getBalance(sqlite,userA);
  assert.equal(afterWin.reserved_minor,0);
  assert.equal(afterWin.available_minor,75001+25000+settled.planned_win_minor);
  const settlementCount=sqlite.prepare(`SELECT COUNT(*) AS n FROM koin_ledger
    WHERE reference_id=? AND event_type='ROUND_SETTLEMENT'`).get(roundId).n;
  assert.equal(settlementCount,1);
  await reconcileDueKoinRounds(env,100,null,'TEST_REPLAY',null,winDueAt);
  assert.equal(sqlite.prepare(`SELECT COUNT(*) AS n FROM koin_ledger
    WHERE reference_id=? AND event_type='ROUND_SETTLEMENT'`).get(roundId).n,1);

  const zeroPolicy=await createPolicy(env,admin,'GLOBAL',0,'policy-global-00002',{
    distributionMode:'PROBABILITY',batchSize:10
  });
  assert.equal(zeroPolicy.status,201);
  const losing=await createRound(env,memberA,'100.00','round-loss-0000001');
  assert.equal(losing.status,201);
  const lossId=losing.data.round.id;
  const afterReserveLoss=await getBalance(sqlite,userA);
  const lossDueAt=await setDue(sqlite,lossId);
  await reconcileDueKoinRounds(env,100,null,'TEST',null,lossDueAt);
  const lossRound=sqlite.prepare('SELECT * FROM koin_rounds WHERE id=?').get(lossId);
  assert.equal(lossRound.final_outcome,'KALAH');
  assert.equal(lossRound.planned_factor_bp,null);
  assert.equal(lossRound.planned_win_minor,0);
  const afterLoss=await getBalance(sqlite,userA);
  assert.equal(afterLoss.reserved_minor,0);
  assert.equal(afterLoss.available_minor,afterReserveLoss.available_minor);

  const override=await createPolicy(env,admin,'PER_USER',100,'policy-user-a-00001',{userId:userA});
  assert.equal(override.status,201);
  const overrideDisclosure=await call(env,memberA,'/api/koin/policy');
  assert.equal(overrideDisclosure.data.source,'PENGATURAN KHUSUS AKUN');
  const memberBDisclosure=await call(env,memberB,'/api/koin/policy');
  assert.equal(memberBDisclosure.data.source,'GLOBAL');
  assert.equal(memberBDisclosure.data.effectiveWinrate,'0%');

  await createPolicy(env,admin,'GLOBAL',0,'policy-global-00003',{paused:true});
  const pausedRound=await createRound(env,memberA,'100.00','round-paused-0001');
  assert.equal(pausedRound.status,423);

  const quota=await createPolicy(env,admin,'GLOBAL',50,'policy-global-00004',{
    distributionMode:'BATCH_QUOTA',batchSize:10,paused:false
  });
  assert.equal(quota.status,201);
  const credits=await provision(env,admin,userB,'2000.00','provision-b-000001');
  assert.equal(credits.status,201);
  const quotaIds=[];
  for(let i=0;i<10;i++){
    const r=await createRound(env,memberB,'100.00',`quota-round-${String(i).padStart(8,'0')}`);
    assert.equal(r.status,201);
    quotaIds.push(r.data.round.id);
  }
  const quotaRows=sqlite.prepare(`SELECT planned_outcome,batch_id,batch_slot
    FROM koin_rounds WHERE id IN (${quotaIds.map(()=>'?').join(',')})`).all(...quotaIds);
  assert.equal(quotaRows.length,10);
  assert.equal(new Set(quotaRows.map(r=>r.batch_slot)).size,10);
  assert.equal(new Set(quotaRows.map(r=>r.batch_id)).size,1);
  assert.equal(quotaRows.filter(r=>r.planned_outcome==='MENANG').length,5);
  const adminAccounts=await call(env,admin,'/api/admin/koin/accounts');
  assert.equal(adminAccounts.status,200);
  assert.equal(adminAccounts.data.accounts.length,2);
  const memberCannotProvision=await call(env,memberA,'/api/admin/koin/provision','POST',{
    userId:userB,amount:'1',reason:'forbidden'
  },'member-forbidden-001');
  assert.equal(memberCannotProvision.status,403);

  sqlite.close();
});

test('member API exposes only own ledger/rounds and all final outcomes remain binary', async () => {
  const sqlite=new DatabaseSync(':memory:');
  const env={DB:new SqliteD1(sqlite)};
  await applyMigrations(sqlite);
  const adminId=randomUuid(),userId=randomUuid();
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,?,?,?)`)
    .run(adminId,'admin@example.test','QA Admin','test','admin','ACTIVE');
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,?,?,?)`)
    .run(userId,'member@example.test','Member','test','user','ACTIVE');
  const member={id:userId,role:'user'};
  const rows=await call(env,member,'/api/koin/rounds');
  assert.equal(rows.status,200);
  assert.deepEqual(rows.data.rounds,[]);
  const ledger=await call(env,member,'/api/koin/ledger');
  assert.equal(ledger.status,200);
  assert.deepEqual(ledger.data.items,[]);
  const states=sqlite.prepare(`SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'`).get().sql;
  assert.match(states,/CHECK \(status IN \('ACTIVE','SETTLING','SETTLED','RECONCILIATION_REQUIRED'\)\)/);
  assert.doesNotMatch(states,/EXPIRED|CANCELLED|DRAW|SERI/);
  sqlite.close();
});


test('stale PROCESSING idempotency tickets recover safely after an interrupted request', async () => {
  const sqlite=new DatabaseSync(':memory:');
  const env={DB:new SqliteD1(sqlite)};
  await applyMigrations(sqlite);
  const adminId=randomUuid(),userId=randomUuid();
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,?,?,?)`)
    .run(adminId,'admin-stale@example.test','QA Admin','test','admin','ACTIVE');
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,?,?,?)`)
    .run(userId,'member-stale@example.test','Member','test','user','ACTIVE');
  const key='stale-provision-0001';
  const payload={amountMinor:100,reason:'QA provisioning fixture',userId};
  const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)));
  const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  sqlite.prepare(`INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status,created_at)
    VALUES(?,?,?,?,'PROCESSING','2000-01-01T00:00:00.000Z')`)
    .run(adminId,'KOIN_ADMIN_PROVISION',key,hash);
  const recovered=await provision(env,{id:adminId,role:'admin'},userId,'1.00',key);
  assert.equal(recovered.status,201);
  assert.equal(recovered.data.provision.amount,'1.00');
  assert.equal((await getBalance(sqlite,userId)).available_minor,100);
  assert.equal(sqlite.prepare('SELECT status FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=?')
    .get(adminId,'KOIN_ADMIN_PROVISION',key).status,'COMPLETED');
  sqlite.close();
});


test('D1 rejects stale, paused, and mismatched policy snapshots even when round insertion bypasses the API', async () => {
  const sqlite=new DatabaseSync(':memory:');
  const env={DB:new SqliteD1(sqlite)};
  await applyMigrations(sqlite);
  const adminId=randomUuid(),userId=randomUuid();
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status)
    VALUES(?,?,?,?,?,?)`).run(adminId,'policy-admin@example.test','QA Admin','test','admin','ACTIVE');
  sqlite.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status)
    VALUES(?,?,?,?,?,?)`).run(userId,'policy-member@example.test','Member','test','user','ACTIVE');
  const admin={id:adminId,role:'admin'};

  const globalV1=await createPolicy(env,admin,'GLOBAL',70,'policy-snapshot-global-0001',{
    distributionMode:'PROBABILITY',batchSize:10
  });
  assert.equal(globalV1.status,201);
  const userV1=await createPolicy(env,admin,'PER_USER',80,'policy-snapshot-user-00001',{
    userId
  });
  assert.equal(userV1.status,201);
  const globalV2=await createPolicy(env,admin,'GLOBAL',60,'policy-snapshot-global-0002',{
    distributionMode:'PROBABILITY',batchSize:10
  });
  assert.equal(globalV2.status,201);

  const startsAt=new Date(Date.now()+10000).toISOString();
  const endsAt=new Date(Date.parse(startsAt)+60000).toISOString();
  const insert=sqlite.prepare(`INSERT INTO koin_rounds (
    id,user_id,symbol,direction,stake_minor,duration_seconds,status,starts_at,ends_at,
    policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
    policy_effective_at,global_policy_effective_at,global_policy_id,user_policy_id,
    distribution_mode,batch_id,batch_slot,planned_outcome,planned_factor_bp,planned_win_minor,idempotency_key
  ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

  function insertSnapshot(label,globalPolicy,userPolicy,winrateBp) {
    return insert.run(
      randomUuid(),userId,'XAUUSD.vxc','NAIK',10000,60,'ACTIVE',startsAt,endsAt,
      'PER_USER',winrateBp,userPolicy.data.policy.version,globalPolicy.data.policy.version,
      userPolicy.data.policy.version,userPolicy.data.policy.effectiveAt,globalPolicy.data.policy.effectiveAt,
      globalPolicy.data.policy.id,userPolicy.data.policy.id,'PROBABILITY',null,null,'MENANG',9000,9000,
      'direct-policy-snapshot-'+label
    );
  }

  assert.throws(
    ()=>insertSnapshot('stale-global',globalV1,userV1,8000),
    /current, active and consistent immutable policy snapshot/i
  );
  assert.throws(
    ()=>insertSnapshot('wrong-winrate',globalV2,userV1,9900),
    /current, active and consistent immutable policy snapshot/i
  );

  const valid=insertSnapshot('valid',globalV2,userV1,8000);
  assert.equal(Number(valid.changes),1);

  const pausedGlobal=await createPolicy(env,admin,'GLOBAL',60,'policy-snapshot-global-0003',{
    distributionMode:'PROBABILITY',batchSize:10,paused:true
  });
  assert.equal(pausedGlobal.status,201);
  assert.throws(
    ()=>insertSnapshot('paused-global',pausedGlobal,userV1,8000),
    /current, active and consistent immutable policy snapshot/i
  );

  sqlite.close();
});
