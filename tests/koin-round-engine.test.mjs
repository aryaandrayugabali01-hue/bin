import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { adminProvisionKoin } from '../src/koin-service.js';
import { setGlobalWinratePolicy, setPerUserWinratePolicy } from '../src/winrate-service.js';
import {
  createKoinRound,
  getKoinRound,
  listKoinRounds,
  recoverDueKoinRounds,
  settleKoinRound,
  KoinRoundError
} from '../src/round-engine.js';

const migration = readFileSync(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');
const memberId = '00000000-0000-4000-8000-000000000001';
const adminId = '00000000-0000-4000-8000-000000000002';
const admin = { id:adminId,role:'admin' };
const member = { id:memberId,role:'user' };
const startAt = '2026-12-14T04:00:00.000Z';

class LocalD1 {
  constructor(sqlite) { this.sqlite = sqlite; }
  prepare(sql) {
    const db = this;
    let params = [];
    return {
      bind(...values) { params = values; return this; },
      first(...values) { return db.sqlite.prepare(sql).get(...(values.length ? values : params)) || null; },
      get(...values) { return db.sqlite.prepare(sql).get(...(values.length ? values : params)) || null; },
      all(...values) { return { results:db.sqlite.prepare(sql).all(...(values.length ? values : params)) }; },
      run() {
        const result = db.sqlite.prepare(sql).run(...params);
        return { meta:{ changes:Number(result.changes||0) } };
      }
    };
  }
  async batch(statements) {
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map(statement => statement.run());
      this.sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }
}

const deterministicCrypto = {
  getRandomValues(bytes) { bytes.fill(0); return bytes; },
  subtle: globalThis.crypto.subtle,
  randomUUID: globalThis.crypto.randomUUID.bind(globalThis.crypto)
};

function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  sqlite.exec(
    "CREATE TABLE users(id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL, status TEXT NOT NULL);" +
    "INSERT INTO users(id,display_name,role,status) VALUES" +
    "('00000000-0000-4000-8000-000000000001','Member Test','user','ACTIVE')," +
    "('00000000-0000-4000-8000-000000000002','Admin Test','admin','ACTIVE');"
  );
  sqlite.exec(migration);
  return new LocalD1(sqlite);
}

async function configure(db,{winrate=100,override=null,policyTime='2026-12-14T03:59:00.000Z'}={}) {
  await setGlobalWinratePolicy({
    db,actor:admin,targetWinratePercent:winrate,reason:'Configure round test',
    idempotencyKey:'round-global-policy-0001',now:policyTime
  });
  if(override!==null){
    await setPerUserWinratePolicy({
      db,actor:admin,targetUserId:memberId,targetWinratePercent:override,
      enabled:true,reason:'Configure Member override',idempotencyKey:'round-user-policy-0001',now:policyTime
    });
  }
  await adminProvisionKoin({
    db,actor:admin,targetUserId:memberId,amount:'1000.00',
    reason:'Allocate test round balance',idempotencyKey:'round-provision-key-0001',
    now:policyTime
  });
}

async function createRound(db,{idempotency='round-request-key-000001',amount='100.00',duration=15,now=startAt,snapshot=true,cryptoProvider=deterministicCrypto}={}) {
  return createKoinRound({
    db,actor:member,assetSymbol:'BTC',direction:'NAIK',amount,
    durationSeconds:duration,idempotencyKey:idempotency,now,cryptoProvider,
    marketSnapshot:snapshot?{
      source:'Test Market',
      stale:false,
      updatedAt:now,
      markets:[{base:'BTC',symbol:'BTCUSDT',price:'100000',source:'Test Market',updatedAt:now}]
    }:null
  });
}

test('Probability round acceptance atomically locks stake and stores a hidden immutable outcome snapshot',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:100});
    const created=await createRound(db);
    assert.equal(created.status,201);
    assert.equal(created.body.round.state,'ACTIVE');
    assert.equal(created.body.round.outcome,null);
    assert.equal(Object.hasOwn(created.body.round,'plannedOutcome'),false);
    assert.equal(Object.hasOwn(created.body.round,'outcomeDrawBasisPoints'),false);
    assert.equal(Object.hasOwn(created.body.round,'plannedPayoutFactorBasisPoints'),false);
    assert.equal(created.body.round.policyScope,'GLOBAL');
    assert.equal(created.body.round.effectiveWinratePercent,100);
    assert.equal(created.body.round.marketReference.status,'FRESH');

    const snapshot=db.prepare('SELECT planned_outcome,outcome_draw_basis_points,rng_algorithm,planned_payout_factor_basis_points,policy_effective_at FROM koin_rounds WHERE id=?').first(created.body.round.id);
    assert.equal(snapshot.planned_outcome,'MENANG');
    assert.equal(snapshot.outcome_draw_basis_points,0);
    assert.equal(snapshot.rng_algorithm,'WEB_CRYPTO_UNIFORM_10000_V1');
    assert.equal(snapshot.planned_payout_factor_basis_points,8900);
    assert.equal(snapshot.policy_effective_at,'2026-12-14T03:59:00.000Z');

    const account=db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId);
    assert.deepEqual({...account},{available_cents:90000,reserved_cents:10000});
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_ledger').get().n,2);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_reservations WHERE reservation_state=?').get('RESERVED').n,1);
  }finally{db.sqlite.close();}
});

test('Win settlement waits for the end time, pays stake plus a server-selected factor, and cannot settle twice',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:100});
    const created=await createRound(db);
    const roundId=created.body.round.id;

    const early=await settleKoinRound({db,userId:memberId,roundId,now:'2026-12-14T04:00:14.999Z'});
    assert.equal(early.state,'ACTIVE');
    assert.equal(early.outcome,null);

    const settled=await settleKoinRound({db,userId:memberId,roundId,now:'2026-12-14T04:00:15.000Z'});
    assert.equal(settled.state,'SETTLED');
    assert.equal(settled.outcome,'MENANG');
    assert.equal(settled.payoutFactor,'0.89');
    assert.equal(settled.winValue,'89.00');
    assert.equal(settled.payout,'189.00');

    const replay=await settleKoinRound({db,userId:memberId,roundId,now:'2026-12-14T04:00:16.000Z'});
    assert.equal(replay.replayed,true);
    assert.equal(replay.payout,'189.00');

    const account=db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId);
    assert.deepEqual({...account},{available_cents:108900,reserved_cents:0});
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_ledger').get().n,3);
    assert.equal(db.prepare('SELECT reservation_state FROM koin_reservations WHERE round_id=?').get(roundId).reservation_state,'RELEASED');
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_round_events WHERE round_id=? AND event_type=?').get(roundId,'ROUND_SETTLED').n,1);
  }finally{db.sqlite.close();}
});

test('Loss consumes the full reserved stake without refund or payout',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:0});
    const created=await createRound(db);
    const roundId=created.body.round.id;
    const planned=db.prepare('SELECT planned_outcome,planned_payout_factor_basis_points FROM koin_rounds WHERE id=?').get(roundId);
    assert.equal(planned.planned_outcome,'KALAH');
    assert.equal(planned.planned_payout_factor_basis_points,null);

    const settled=await settleKoinRound({db,userId:memberId,roundId,now:'2026-12-14T04:00:15.000Z'});
    assert.equal(settled.outcome,'KALAH');
    assert.equal(settled.winValue,'0.00');
    assert.equal(settled.payout,'0.00');
    const account=db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId);
    assert.deepEqual({...account},{available_cents:90000,reserved_cents:0});
    assert.equal(db.prepare('SELECT reservation_state FROM koin_reservations WHERE round_id=?').get(roundId).reservation_state,'CONSUMED');
    assert.equal(db.prepare("SELECT event_type FROM koin_ledger WHERE reference_id=? ORDER BY created_at DESC LIMIT 1").get(roundId).event_type,'ROUND_SETTLEMENT_LOSS');
  }finally{db.sqlite.close();}
});

test('Per User policy is snapshotted and overrides Global only for the target Member',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:0,override:100});
    const created=await createRound(db);
    assert.equal(created.body.round.policyScope,'PER_USER');
    assert.equal(created.body.round.effectiveWinratePercent,100);
    const row=db.prepare('SELECT policy_version,global_policy_version,user_policy_version,policy_scope FROM koin_rounds WHERE id=?').get(created.body.round.id);
    assert.deepEqual({...row},{policy_version:1,global_policy_version:1,user_policy_version:1,policy_scope:'PER_USER'});
  }finally{db.sqlite.close();}
});

test('Global pause blocks new rounds even if a Member has an active override',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:50,override:100});
    await setGlobalWinratePolicy({
      db,actor:admin,targetWinratePercent:50,policyState:'PAUSED',
      reason:'Pause all rounds',idempotencyKey:'round-global-policy-000002',now:startAt
    });
    await assert.rejects(createRound(db),error=>error instanceof KoinRoundError&&error.code==='GLOBAL_WINRATE_PAUSED');
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_rounds').get().n,0);
    assert.equal(db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId).available_cents,100000);
  }finally{db.sqlite.close();}
});

test('Round idempotency replays the same accepted round without a second stake reservation',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:100});
    const first=await createRound(db);
    const second=await createRound(db);
    assert.equal(first.status,201);
    assert.equal(second.status,200);
    assert.equal(second.body.replayed,true);
    assert.equal(second.body.round.id,first.body.round.id);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_rounds').get().n,1);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_reservations').get().n,1);
    assert.equal(db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId).reserved_cents,10000);
  }finally{db.sqlite.close();}
});

test('A failed settlement is marked for reconciliation and is recovered on the next read',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:100});
    const created=await createRound(db);
    const roundId=created.body.round.id;
    db.sqlite.exec(`
      CREATE TRIGGER test_fail_round_settlement
      BEFORE INSERT ON koin_ledger
      WHEN NEW.event_type='ROUND_SETTLEMENT_WIN'
      BEGIN SELECT RAISE(ABORT,'simulated settlement fault'); END;
    `);

    const failed=await settleKoinRound({db,userId:memberId,roundId,now:'2026-12-14T04:00:15.000Z'});
    assert.equal(failed.state,'RECONCILIATION_REQUIRED');
    assert.equal(db.prepare('SELECT reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId).reserved_cents,10000);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM koin_ledger WHERE event_type='ROUND_SETTLEMENT_WIN'").get().n,0);

    db.sqlite.exec('DROP TRIGGER test_fail_round_settlement');
    const recovered=await getKoinRound({db,userId:memberId,roundId,now:'2026-12-14T04:00:16.000Z'});
    assert.equal(recovered.state,'SETTLED');
    assert.equal(recovered.outcome,'MENANG');
    assert.equal(db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get(memberId).available_cents,108900);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM koin_round_events WHERE round_id=? AND event_type='ROUND_RECONCILIATION_REQUIRED'").get(roundId).n,1);
  }finally{db.sqlite.close();}
});

test('Due rounds are automatically recovered when Member returns to the round list',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:100});
    const created=await createRound(db);
    const roundId=created.body.round.id;
    const before=listKoinRounds({db,userId:memberId,now:'2026-12-14T04:00:14.000Z'});
    assert.equal((await before).rounds[0].state,'ACTIVE');
    const recovered=await listKoinRounds({db,userId:memberId,now:'2026-12-14T04:00:15.000Z'});
    assert.equal(recovered.rounds[0].state,'SETTLED');
    assert.equal(recovered.recovered.length,1);
    assert.equal(recovered.recovered[0].id,roundId);
  }finally{db.sqlite.close();}
});

test('Round validation rejects invalid assets, stake, duration and incomplete secure RNG',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:100});
    await assert.rejects(createKoinRound({
      db,actor:member,assetSymbol:'UNKNOWN',direction:'NAIK',amount:'100.00',
      durationSeconds:15,idempotencyKey:'round-invalid-symbol-0001',now:startAt
    }),error=>error instanceof KoinRoundError&&error.code==='UNSUPPORTED_ROUND_ASSET');
    await assert.rejects(createKoinRound({
      db,actor:member,assetSymbol:'BTC',direction:'NAIK',amount:'99.99',
      durationSeconds:15,idempotencyKey:'round-invalid-stake-0001',now:startAt
    }),error=>error instanceof KoinRoundError&&error.code==='ROUND_STAKE_OUT_OF_RANGE');
    await assert.rejects(createKoinRound({
      db,actor:member,assetSymbol:'BTC',direction:'NAIK',amount:'100.00',
      durationSeconds:120,idempotencyKey:'round-invalid-duration-0001',now:startAt
    }),error=>error instanceof KoinRoundError&&error.code==='INVALID_ROUND_DURATION');
    await assert.rejects(createKoinRound({
      db,actor:member,assetSymbol:'BTC',direction:'NAIK',amount:'100.00',
      durationSeconds:15,idempotencyKey:'round-no-rng-provider-0001',now:startAt,
      cryptoProvider:{getRandomValues(bytes){bytes.fill(0);return bytes;}}
    }),error=>error instanceof KoinRoundError&&error.code==='SECURE_RANDOM_UNAVAILABLE');
  }finally{db.sqlite.close();}
});

test('Failed or stale Market Reference is stored separately and does not decide the outcome',async()=>{
  const db=setup();
  try{
    await configure(db,{winrate:100});
    const created=await createRound(db,{snapshot:false});
    const row=db.prepare('SELECT market_reference_json,planned_outcome FROM koin_rounds WHERE id=?').get(created.body.round.id);
    assert.equal(JSON.parse(row.market_reference_json).status,'UNAVAILABLE');
    assert.equal(row.planned_outcome,'MENANG');
  }finally{db.sqlite.close();}
});
