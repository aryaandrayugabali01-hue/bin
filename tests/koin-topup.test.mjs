import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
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

test('Top Up callback accepts only POST', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{method:'GET'}),guardedEnv,{});
  assert.equal(response.status,405);
  assert.equal((await response.json()).error.code,'METHOD_NOT_ALLOWED');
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
