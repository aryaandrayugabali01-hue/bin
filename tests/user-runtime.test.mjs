import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token='biner-member-runtime-session';
const tokenHash=createHash('sha256').update(token).digest('base64');
const member={
  id:'member-runtime-1',email:'member@biner.test',phone:'081234567890',
  display_name:'Member Runtime',role:'user',status:'ACTIVE',
  created_at:'2026-11-17T00:00:00.000Z',bank:null,account_number:null,
  account_name:null,is_verified:1
};

class AuthD1 {
  constructor(user=member){this.user=user;this.queries=[];}
  prepare(sql){
    const db=this;
    return {sql,args:[],bind(...args){this.args=args;return this;},first(){return db.first(this.sql,this.args);},all(){return db.all(this.sql,this.args);},run(){return db.run(this.sql,this.args);}};
  }
  async first(sql,args){
    this.queries.push(sql);
    if(sql.includes('SELECT is_paused FROM system_control'))return {is_paused:0};
    if(sql.includes('FROM sessions s JOIN users u')){
      if(!this.user)return null;
      assert.equal(args[0],tokenHash);
      return this.user;
    }
    throw new Error('Unexpected runtime query: '+sql);
  }
  async all(sql){this.queries.push(sql);throw new Error('Unexpected runtime read: '+sql);}
  async run(sql){this.queries.push(sql);throw new Error('Unexpected runtime write: '+sql);}
}

function request(path,withSession=true){
  return new Request('https://biner.my.id'+path,{
    method:'GET',
    headers:withSession?{Cookie:'biner_session='+token}:{}
  });
}

test('retired Member wallet, transaction and trading endpoints return HTTP 410 without reading money tables',async()=>{
  for(const path of ['/api/wallet','/api/transactions','/api/trading/positions']){
    const db=new AuthD1();
    const response=await app.fetch(request(path),{DB:db},{});
    assert.equal(response.status,410);
    const body=await response.json();
    assert.equal(body.ok,false);
    assert.equal(body.error.code,'LEGACY_MEMBER_API_RETIRED');
    assert.equal(db.queries.some(sql=>/FROM wallets|FROM ledger|FROM positions|deposit_requests|withdrawal_requests/i.test(sql)),false);
  }
});

test('Member auth snapshot returns the server-side verification state',async()=>{
  const db=new AuthD1({...member,is_verified:1,bank:'BCA',account_number:'1234567890',account_name:'Verified Member'});
  const response=await app.fetch(request('/api/auth/me'),{DB:db},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.user.is_verified,1);
  assert.equal(body.user.bank,'BCA');
  assert.equal(body.user.account_number,'1234567890');
});

test('protected legacy wallet endpoint rejects a missing session before returning account data',async()=>{
  const db=new AuthD1(null);
  const response=await app.fetch(request('/api/wallet',false),{DB:db},{});
  assert.equal(response.status,401);
  const body=await response.json();
  assert.equal(body.ok,false);
  assert.equal(body.error.code,'UNAUTHENTICATED');
});

test('Koin Member summary rejects an unauthenticated request before touching wallet tables',async()=>{
  const db=new AuthD1(null);
  const response=await app.fetch(request('/api/koin/summary',false),{DB:db},{});
  assert.equal(response.status,401);
  assert.equal((await response.json()).error.code,'UNAUTHENTICATED');
  assert.equal(db.queries.some(sql=>/koin_wallets|koin_rounds|koin_ledger/i.test(sql)),false);
});

test('Admin session cannot call Member Koin APIs',async()=>{
  const adminToken='biner-admin-as-member-session';
  const adminHash=createHash('sha256').update(adminToken).digest('base64');
  const admin={...member,id:'admin-runtime-1',role:'admin'};
  const db=new AuthD1(admin);
  db.user.token_hash=adminHash;
  const response=await app.fetch(new Request('https://biner.my.id/api/koin/summary',{headers:{Cookie:'biner_session='+adminToken}}),{DB:db},{});
  assert.equal(response.status,403);
  assert.equal((await response.json()).error.code,'KOIN_MEMBER_ROLE_REQUIRED');
});
