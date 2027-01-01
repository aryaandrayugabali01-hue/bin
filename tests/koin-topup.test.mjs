import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHmac } from 'node:crypto';
import app from '../src/index.js';
import { handleKoinTopupRequest } from '../src/koin-topup.js';

const guardedEnv = {
  DB: {
    prepare(sql) {
      if (/SELECT is_paused FROM system_control/.test(sql)) {
        return { first: async () => ({ is_paused: 0 }) };
      }
      throw new Error('Callback validation must finish before invoice or ledger database access.');
    }
  }
};

test('Dipay dashboard test callback is acknowledged without credentials or business D1 writes', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event:'test'})
  }), guardedEnv, {});
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{ok:true,received:true,event:'test'});
});

test('Owner Global Pause blocks Dipay callbacks before any invoice or ledger mutation', async () => {
  const pausedEnv = {
    DB: {
      prepare(sql) {
        assert.match(sql, /SELECT is_paused FROM system_control/);
        return { first: async () => ({ is_paused: 1 }) };
      }
    }
  };
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event:'invoice.paid',id:'INV-PAUSED-1001',ref:'BNR-KOIN-PAUSED',amount:2000000,total:2000123,status:'paid',sandbox:false})
  }),pausedEnv,{});
  assert.equal(response.status,503);
  assert.equal((await response.json()).error.code,'SYSTEM_PAUSED');
});

test('Top Up paid callback fails closed when the mode-specific Dipay key is absent', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event:'invoice.paid',id:'INV-TEST-1001',ref:'BNR-KOIN-TEST',amount:2000000,total:2000123,status:'paid',sandbox:false})
  }),guardedEnv,{});
  assert.equal(response.status,503);
  const body=await response.json();
  assert.equal(body.error.code,'DIPAY_CREDENTIALS_MISSING');
});

test('Top Up callback rejects a missing sandbox flag before any database access', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event:'invoice.paid',id:'INV-TEST-1002',ref:'BNR-KOIN-TEST',amount:2000000,total:2000123,status:'paid'})
  }),guardedEnv,{});
  assert.equal(response.status,400);
  assert.equal((await response.json()).error.code,'DIPAY_SANDBOX_FLAG_MISSING');
});

test('Top Up callback rejects an invalid HMAC before invoice or ledger D1 access', async () => {
  const env={...guardedEnv,DIPAY_API_KEY:'merchant-prod.key_123'};
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method:'POST',headers:{'Content-Type':'application/json','X-Dipay-Signature':'0'.repeat(64)},
    body:JSON.stringify({event:'invoice.paid',id:'INV-TEST-1003',ref:'BNR-KOIN-TEST',amount:2000000,total:2000123,status:'paid',sandbox:false})
  }),env,{});
  assert.equal(response.status,401);
  assert.equal((await response.json()).error.code,'DIPAY_SIGNATURE_INVALID');
});

test('Top Up fails closed when the gateway minimum has not been configured', async () => {
  const response=await handleKoinTopupRequest(new Request('https://biner.my.id/api/koin/topups',{
    method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':'qa-minimum-unconfigured-001'},
    body:JSON.stringify({amountKoin:'100.00'})
  }),{DIPAY_MODE:'sandbox',DIPAY_SANDBOX_API_KEY:'qa-sandbox-key'},{id:'qa-user',role:'user'});
  assert.equal(response.status,503);
  assert.equal((await response.json()).error.code,'TOPUP_MINIMUM_NOT_CONFIGURED');
});

test('Top Up minimum is enforced from provider configuration, not a hardcoded product amount', async () => {
  const response=await handleKoinTopupRequest(new Request('https://biner.my.id/api/koin/topups',{
    method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':'qa-minimum-configured-001'},
    body:JSON.stringify({amountKoin:'100.00'})
  }),{DIPAY_MODE:'sandbox',DIPAY_SANDBOX_API_KEY:'qa-sandbox-key',DIPAY_MIN_TOPUP_IDR:'15000'},{id:'qa-user',role:'user'});
  assert.equal(response.status,400);
  assert.equal((await response.json()).error.code,'TOPUP_MINIMUM');
});

test('Top Up callback is reachable for POST only and other methods stay retired', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{method:'GET'}),guardedEnv,{});
  assert.equal(response.status,410);
  assert.equal((await response.json()).error.code,'LEGACY_FEATURE_DISABLED');
});

test('Top Up API is routed to the authenticated Koin-only service before legacy finance blocking', async () => {
  const index=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
  assert.match(index,/path === '\/api\/dipay\/callback'\) return await handleDipayTopupCallback/);
  assert.match(index,/const topupResponse = await handleKoinTopupRequest\(request, env, user\)/);
  assert.match(index,/topUp: \{ enabled: true, provider: 'DIPAY_QRIS'/);
  assert.match(index,/topupSchemaReady = Number\(row\?\.koin_topup_table_count \|\| 0\) > 0/);
  assert.match(index,/minimumConfigured: dipayMinimumConfigured/);
  assert.match(index,/ready: topupSchemaReady && dipayKeyConfigured && dipayMinimumConfigured/);
  assert.doesNotMatch(index,/idrPerKoin/);
  const topup=await readFile(new URL('../src/koin-topup.js',import.meta.url),'utf8');
  assert.match(topup,/callback_url:DIPAY_CALLBACK_URL/);
});

test('Top Up credits the Koin account and append-only Koin ledger, never the legacy IDR wallet', async () => {
  const source=await readFile(new URL('../src/koin-topup.js',import.meta.url),'utf8');
  assert.match(source,/INSERT INTO koin_accounts/);
  assert.match(source,/INSERT INTO koin_ledger/);
  assert.match(source,/'TOPUP_CREDIT'/);
  assert.match(source,/UNIQUE\(user_id,idempotency_key\)|provider_ref/);
  assert.match(source,/DIPAY_SIGNATURE_INVALID/);
  assert.match(source,/provider_credit_token/);
  assert.match(source,/koinCredited:Boolean\(row\.provider_credited_at\)/);
  assert.doesNotMatch(source,/walletCredited/);
  assert.match(source,/hostname==='dipayuk\.com'\|\|hostname\.endsWith\('\.dipayuk\.com'\)/);
  assert.doesNotMatch(source,/UPDATE wallets|INSERT INTO wallets|asset='IDR'|DEPOSIT_CREDIT/);
});

test('Top Up D1 migration expands the immutable ledger event set and preserves existing ledger triggers', async () => {
  const migration=await readFile(new URL('../migrations/0041_koin_topup_qris.sql',import.meta.url),'utf8');
  assert.match(migration,/'TOPUP_CREDIT'/);
  assert.match(migration,/CREATE TABLE koin_topup_orders/);
  assert.match(migration,/koin_amount_cents INTEGER NOT NULL CHECK\(koin_amount_cents > 0\)/);
  assert.doesNotMatch(migration,/2000000/);
  assert.match(migration,/UNIQUE\(user_id,idempotency_key\)/);
  assert.match(migration,/koin_admin_operation_apply/);
  assert.match(migration,/koin_round_reserve_stake/);
  assert.match(migration,/koin_round_apply_settlement/);
  assert.match(migration,/koin_ledger_no_update/);
  assert.match(migration,/koin_ledger_no_delete/);
});

test('Member Top Up UI displays invoice creation, payment QR and provider status controls', async () => {
  const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
  assert.match(ui,/id="koin-topup-form"/);
  assert.match(ui,/topupMinimumKoin\.toFixed\(2\)/);
  assert.doesNotMatch(ui,/minimum 20\.000 Koin|koinTopupAmount:'20000\.00'/);
  assert.match(ui,/data-koin-topup-open/);
  assert.match(ui,/data-koin-topup-check/);
  assert.match(ui,/function memberKoinTopupDetailView/);
  assert.match(ui,/function openMemberKoinTopup/);
  assert.match(ui,/memberKoinTopupDetailView/);
  assert.match(ui,/Koin dikreditkan ke akun setelah Dipay memverifikasi pembayaran live/);
});


function makeSignedCallback({sandbox=false}={}) {
  const payment={
    event:'invoice.paid',
    id:'INV-QA-20261224-001',
    ref:'BNR-QA-20261224-001',
    amount:2000000,
    total:2000123,
    sandbox,
    status:'paid'
  };
  const raw=JSON.stringify(payment);
  const key=sandbox?'qa-sandbox-secret':'qa-live-secret';
  const signature=createHmac('sha256',key).update(raw).digest('hex');
  return {
    request:new Request('https://biner.my.id/api/dipay/callback',{
      method:'POST',
      headers:{'Content-Type':'application/json','X-Dipay-Signature':signature},
      body:raw
    }),
    key
  };
}

function makeTopupCallbackEnv({sandbox=false}={}) {
  const row={
    id:'topup-qa-0001',
    user_id:'member-qa-0001',
    koin_amount_cents:2000000,
    amount_idr_units:2000000,
    provider_name:'DIPAY',
    provider_invoice_id:'INV-QA-20261224-001',
    provider_ref:'BNR-QA-20261224-001',
    provider_status:'pending',
    provider_total_units:2000123,
    provider_sandbox:sandbox?1:0,
    provider_credited_at:null,
    provider_paid_at:null,
    provider_checked_at:null
  };
  const batches=[];
  let batchCreditCount=0;
  const DB={
    prepare(sql){
      const statement={
        sql,args:[],
        bind(...args){this.args=args;return this;},
        async first(){
          if(/SELECT is_paused FROM system_control/.test(sql))return {is_paused:0};
          if(/SELECT \* FROM koin_topup_orders WHERE provider_name='DIPAY'/.test(sql))return {...row};
          if(/SELECT provider_status,provider_credited_at FROM koin_topup_orders/.test(sql)){
            return {provider_status:row.provider_status,provider_credited_at:row.provider_credited_at};
          }
          throw new Error('Unexpected callback SELECT: '+sql);
        },
        async run(){
          if(sandbox&&/UPDATE koin_topup_orders\s+SET provider_status='paid'/.test(sql)){
            const changed=row.provider_status==='pending';
            if(changed){row.provider_status='paid';row.provider_paid_at='2026-12-24T02:00:00.000Z';}
            return {meta:{changes:changed?1:0}};
          }
          throw new Error('Unexpected callback write outside the expected settlement path: '+sql);
        }
      };
      return statement;
    },
    async batch(statements){
      batches.push(statements.map(statement=>({sql:statement.sql,args:statement.args})));
      if(row.provider_status==='pending'){
        row.provider_status='paid';
        row.provider_paid_at='2026-12-24T02:00:00.000Z';
        row.provider_credited_at='2026-12-24T02:00:00.000Z';
        batchCreditCount+=1;
        return statements.map(()=>({meta:{changes:1}}));
      }
      return statements.map(()=>({meta:{changes:0}}));
    }
  };
  return {
    env:{DB,...(sandbox?{DIPAY_MODE:'sandbox',DIPAY_SANDBOX_API_KEY:'qa-sandbox-secret'}:{DIPAY_MODE:'live',DIPAY_API_KEY:'qa-live-secret'})},
    row,batches,get batchCreditCount(){return batchCreditCount;}
  };
}

test('Valid signed sandbox paid callback marks the invoice paid but never credits production Koin', async () => {
  const fixture=makeTopupCallbackEnv({sandbox:true});
  const signed=makeSignedCallback({sandbox:true});
  const response=await app.fetch(signed.request,fixture.env,{});
  const body=await response.json();
  assert.equal(response.status,200);
  assert.equal(body.status,'paid');
  assert.equal(body.sandbox,true);
  assert.equal(body.koinCredited,false);
  assert.equal(fixture.row.provider_status,'paid');
  assert.equal(fixture.row.provider_credited_at,null);
  assert.equal(fixture.batches.length,0);
  assert.equal(fixture.batchCreditCount,0);
});

test('Valid signed live callback atomically settles one Koin account credit and TOPUP_CREDIT ledger entry', async () => {
  const fixture=makeTopupCallbackEnv();
  const signed=makeSignedCallback({sandbox:false});
  const response=await app.fetch(signed.request,fixture.env,{});
  const body=await response.json();
  assert.equal(response.status,200);
  assert.equal(body.status,'paid');
  assert.equal(body.sandbox,false);
  assert.equal(body.koinCredited,true);
  assert.equal(body.duplicate,false);
  assert.equal(fixture.batchCreditCount,1);
  assert.equal(fixture.batches.length,1);
  assert.equal(fixture.batches[0].length,5);
  assert.match(fixture.batches[0][0].sql,/UPDATE koin_topup_orders/);
  assert.match(fixture.batches[0][1].sql,/INSERT INTO koin_accounts/);
  assert.match(fixture.batches[0][2].sql,/INSERT INTO koin_ledger/);
  assert.match(fixture.batches[0][2].sql,/'TOPUP_CREDIT'/);
  assert.match(fixture.batches[0][3].sql,/provider_credited_at/);
});

test('Duplicate valid live paid callback does not create a second Koin credit', async () => {
  const fixture=makeTopupCallbackEnv();
  const signed=makeSignedCallback({sandbox:false});
  const first=await app.fetch(signed.request,fixture.env,{});
  const firstBody=await first.json();
  const second=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',
    headers:{'Content-Type':'application/json','X-Dipay-Signature':signed.request.headers.get('X-Dipay-Signature')},
    body:JSON.stringify({
      event:'invoice.paid',id:'INV-QA-20261224-001',ref:'BNR-QA-20261224-001',
      amount:2000000,total:2000123,sandbox:false,status:'paid'
    })
  }),fixture.env,{});
  const secondBody=await second.json();
  assert.equal(first.status,200);
  assert.equal(firstBody.koinCredited,true);
  assert.equal(second.status,200);
  assert.equal(secondBody.status,'paid');
  assert.equal(secondBody.koinCredited,true);
  assert.equal(secondBody.duplicate,true);
  assert.equal(fixture.batchCreditCount,1);
  assert.equal(fixture.batches.length,2);
  assert.equal(fixture.batches[1][0].sql,fixture.batches[0][0].sql);
});
