import test from 'node:test';
import assert from 'node:assert/strict';
import { parseKoinMinor, calculateWinMinor, calculateWinQuota, secureRandomInt } from '../src/koin-engine.js';

test('Koin decimal normalization rounds positive fractions up to 0.01', () => {
  assert.equal(parseKoinMinor('0.001'), 1);
  assert.equal(parseKoinMinor('1.231'), 124);
  assert.equal(parseKoinMinor('1.230'), 123);
  assert.equal(parseKoinMinor('9.999'), 1000);
  assert.equal(parseKoinMinor('250.00'), 25000);
  assert.equal(parseKoinMinor('1,231'), 124);
});

test('Koin amount parser rejects zero, negative, malformed and excessive values', () => {
  for (const value of ['0', '-1', '1e3', 'abc', '01.00', '1000000000000.00', '']) {
    assert.throws(() => parseKoinMinor(value));
  }
});

test('payout factor is separate from winrate and payout value is rounded upward', () => {
  assert.equal(calculateWinMinor(1000, 8900), 890);
  assert.equal(calculateWinMinor(1000, 9500), 950);
  assert.equal(calculateWinMinor(1, 8900), 1);
  assert.equal(calculateWinMinor(123, 9300), 115);
  assert.throws(() => calculateWinMinor(1000, 8800));
  assert.throws(() => calculateWinMinor(1000, 9550));
});

test('batch quota is isolated arithmetic with half-up quota rounding', () => {
  assert.equal(calculateWinQuota(100, 6000), 60);
  assert.equal(calculateWinQuota(10, 0), 0);
  assert.equal(calculateWinQuota(10, 10000), 10);
  assert.equal(calculateWinQuota(3, 5000), 2);
  assert.equal(calculateWinQuota(7, 2500), 2);
  assert.throws(() => calculateWinQuota(0, 5000));
  assert.throws(() => calculateWinQuota(10, 10001));
});

test('secure random integer always stays inside the requested range', () => {
  for (const max of [1, 2, 7, 100, 10000]) {
    for (let i = 0; i < 25; i++) {
      const value = secureRandomInt(max);
      assert.ok(Number.isInteger(value));
      assert.ok(value >= 0 && value < max);
    }
  }
});

import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';
import { readFile } from 'node:fs/promises';
if (!globalThis.crypto) globalThis.crypto = webcrypto;

const tokenHash = token => createHash('sha256').update(token).digest('base64');
const memberToken='koin-member-session-token-0001';
const adminToken='koin-admin-session-token-0001';
const member={id:'member-A',email:'member-a@biner.test',phone:'081234567890',display_name:'Member A',role:'user',status:'ACTIVE',created_at:'2026-12-11T00:00:00.000Z',is_verified:1};
const admin={id:'admin-A',email:'admin@biner.test',phone:null,display_name:'Admin A',role:'admin',status:'ACTIVE',created_at:'2026-12-11T00:00:00.000Z',is_verified:1};

class KoinAuthD1 {
  constructor(){this.balanceOwner=null;this.usersByHash=new Map([[tokenHash(memberToken),member],[tokenHash(adminToken),admin]]);}
  prepare(sql){
    const db=this;
    return {
      sql,args:[],
      bind(...args){this.args=args;return this;},
      first(){return db.first(this.sql,this.args);},
      all(){return db.all(this.sql,this.args);},
      run(){return db.run(this.sql,this.args);}
    };
  }
  async first(sql,args){
    if(sql.includes('SELECT is_paused FROM system_control'))return {is_paused:0};
    if(sql.includes('FROM sessions s JOIN users u'))return this.usersByHash.get(args[0])||null;
    if(sql.includes('FROM coin_accounts WHERE user_id=?')){
      this.balanceOwner=args[0];
      return {user_id:args[0],available_minor:12500,reserved_minor:2500,updated_at:'2026-12-11T00:00:00.000Z'};
    }
    if(sql.includes("FROM winrate_policy_versions WHERE scope='GLOBAL'"))return null;
    if(sql.includes('FROM koin_rounds WHERE status=\'SETTLED\''))return {completed:0,wins:0,losses:0};
    throw new Error('Unexpected Koin first query: '+sql);
  }
  async all(sql){
    if(sql.includes("FROM winrate_policy_versions p JOIN users u"))return {results:[]};
    throw new Error('Unexpected Koin all query: '+sql);
  }
  async run(sql,args){
    if(sql.startsWith('INSERT OR IGNORE INTO coin_accounts'))return {meta:{changes:1}};
    throw new Error('Unexpected Koin run query: '+sql);
  }
}

test('Member balance is derived from the authenticated session owner, not a caller-supplied userId', async()=>{
  const db=new KoinAuthD1();
  const response=await app.fetch(new Request('https://biner.my.id/api/koin/balance?userId=member-B',{headers:{cookie:'biner_session='+memberToken}}),{DB:db},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.deepEqual(body.balance,{total:'150.00',available:'125.00',reserved:'25.00',updatedAt:'2026-12-11T00:00:00.000Z'});
  assert.equal(db.balanceOwner,'member-A');
});

test('Member and Admin session cookies cannot cross into the other portal', async()=>{
  const db=new KoinAuthD1();
  const memberToAdmin=await app.fetch(new Request('https://biner.my.id/api/admin/winrate',{headers:{cookie:'biner_session='+memberToken}}),{DB:db},{});
  assert.equal(memberToAdmin.status,401);
  const adminToMember=await app.fetch(new Request('https://biner.my.id/api/koin/balance',{headers:{cookie:'biner_admin_session='+adminToken}}),{DB:db},{});
  assert.equal(adminToMember.status,401);
});

test('Admin Winrate read API returns real empty state rather than a prototype fixture', async()=>{
  const db=new KoinAuthD1();
  const response=await app.fetch(new Request('https://biner.my.id/api/admin/winrate',{headers:{cookie:'biner_admin_session='+adminToken}}),{DB:db},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.equal(body.global,null);
  assert.deepEqual(body.perUser,[]);
  assert.deepEqual(body.metrics,{completed:0,wins:0,losses:0,actualWinrate:'0.00'});
});

test('Koin schema declares fixed-point balances, immutable ledger and policy/round snapshots', async()=>{
  const migration=await readFile(new URL('../migrations/0023_koin_engine_winrate.sql',import.meta.url),'utf8');
  assert.match(migration,/available_minor INTEGER NOT NULL DEFAULT 0/);
  assert.match(migration,/reserved_minor INTEGER NOT NULL DEFAULT 0/);
  assert.match(migration,/coin_ledger_no_update/);
  assert.match(migration,/coin_ledger_no_delete/);
  assert.match(migration,/winrate_policy_audit_no_update/);
  assert.match(migration,/global_policy_version INTEGER NOT NULL/);
  assert.match(migration,/policy_effective_at TEXT NOT NULL/);
  assert.match(migration,/request_key TEXT NOT NULL UNIQUE/);
  assert.match(migration,/winrate_policy_versions_no_update/);
  assert.match(migration,/koin_rounds_snapshot_no_update/);
  assert.match(migration,/effective_basis_points INTEGER NOT NULL/);
  assert.match(migration,/batch_id TEXT REFERENCES koin_batches/);
  assert.match(migration,/users_create_coin_account/);
});

test('Admin policy writes require request idempotency keys and UI sends them', async()=>{
  const engine=await readFile(new URL('../src/koin-engine.js',import.meta.url),'utf8');
  const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
  assert.match(engine,/request\.headers\.get\('Idempotency-Key'\)/);
  assert.match(engine,/request_key TEXT|request_key/);
  assert.match(ui,/idem:true,idemKey:crypto\.randomUUID\(\)/);
});

test('Worker keeps public page handlers and legacy API route handlers in place', async()=>{
  const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
  for(const route of ['/privacy','/terms','/mou/','/api/auth/login','/api/auth/register','/api/market','/api/trading/open','/api/wallet'])assert.ok(worker.includes(route),'missing protected baseline route '+route);
  assert.match(worker,/handleKoinApi\(request, env, user, path, method\)/);
  assert.match(worker,/async scheduled\(controller, env, ctx\)/);
});

test('Admin policy writes reject missing idempotency keys before any D1 mutation', async()=>{
  const db=new KoinAuthD1();
  const response=await app.fetch(new Request('https://biner.my.id/api/admin/winrate/global',{
    method:'POST',headers:{cookie:'biner_admin_session='+adminToken,'content-type':'application/json'},
    body:JSON.stringify({targetWinrate:60,distributionMode:'PROBABILITY',batchSize:0,effectiveAt:'2026-12-11T00:00:00.000Z',active:true,paused:false,reason:'baseline policy setup'})
  }),{DB:db},{});
  assert.equal(response.status,400);
  const body=await response.json();
  assert.equal(body.error.code,'IDEMPOTENCY_KEY_REQUIRED');
});

test('Round creation rejects missing idempotency keys before reservation', async()=>{
  const db=new KoinAuthD1();
  const response=await app.fetch(new Request('https://biner.my.id/api/koin/rounds',{
    method:'POST',headers:{cookie:'biner_session='+memberToken,'content-type':'application/json'},
    body:JSON.stringify({amount:'10.00',symbol:'BTC/USDT',direction:'NAIK',durationSeconds:60})
  }),{DB:db},{});
  assert.equal(response.status,400);
  const body=await response.json();
  assert.equal(body.error.code,'IDEMPOTENCY_KEY_REQUIRED');
});
