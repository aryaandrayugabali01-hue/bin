import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token='biner-retired-trading-session';
const tokenHash=createHash('sha256').update(token).digest('base64');
const user={id:'retired-trade-user',email:'trade@biner.test',phone:'081234567890',display_name:'Retired Trade',role:'user',status:'ACTIVE',created_at:'2026-11-17T00:00:00.000Z',bank:null,account_number:null,account_name:null,is_verified:0};

class RetiredTradingD1 {
  constructor(){this.queries=[];}
  prepare(sql){
    const db=this;
    return {sql,args:[],bind(...args){this.args=args;return this;},first(){return db.first(this.sql,this.args);},all(){return db.all(this.sql,this.args);},run(){return db.run(this.sql,this.args);}};
  }
  async first(sql,args){
    this.queries.push(sql);
    if(sql.includes('SELECT is_paused FROM system_control'))return {is_paused:0};
    if(sql.includes('FROM sessions s JOIN users u')){assert.equal(args[0],tokenHash);return user;}
    throw new Error('Legacy trade query must not execute: '+sql);
  }
  async all(sql){this.queries.push(sql);throw new Error('Legacy trade read must not execute: '+sql);}
  async run(sql){this.queries.push(sql);throw new Error('Legacy trade write must not execute: '+sql);}
}

test('Member trading endpoint is retired before rate-limit, quote or position writes',async()=>{
  const db=new RetiredTradingD1();
  const response=await app.fetch(new Request('https://biner.web.id/api/trading/open',{
    method:'POST',headers:{Cookie:'biner_session='+token,'Content-Type':'application/json'},body:'{}'
  }),{DB:db},{});
  assert.equal(response.status,410);
  const body=await response.json();
  assert.equal(body.error.code,'LEGACY_MEMBER_API_RETIRED');
  assert.equal(db.queries.some(sql=>/trade_open_rate_limits|positions|wallets|ledger/i.test(sql)),false);
});
