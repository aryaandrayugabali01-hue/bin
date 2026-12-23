import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import app from '../src/index.js';
import { dipayCallbackUrl, configuredMinimumTopupKoinCents } from '../src/koin-topup.js';

test('Top Up minimum stays unknown until an explicit product configuration is supplied', () => {
  assert.equal(configuredMinimumTopupKoinCents({}), null);
  assert.equal(configuredMinimumTopupKoinCents({DIPAY_MIN_TOPUP_KOIN:'250.01'}), 25001);
  assert.equal(configuredMinimumTopupKoinCents({DIPAY_MIN_TOPUP_KOIN:'0'}), null);
  assert.equal(configuredMinimumTopupKoinCents({DIPAY_MIN_TOPUP_KOIN:'invalid'}), null);
});

test('Dipay callback URL is pinned to the incoming QA or production Worker hostname', () => {
  const production = dipayCallbackUrl(new Request('https://biner.my.id/api/koin/topups'));
  const qa = dipayCallbackUrl(new Request('https://biner-qa.premiumdigital-id.workers.dev/api/koin/topups'));
  assert.equal(production, 'https://biner.my.id/api/dipay/callback');
  assert.equal(qa, 'https://biner-qa.premiumdigital-id.workers.dev/api/dipay/callback');
});

const guardedEnv = {
  DIPAY_MIN_TOPUP_KOIN: '100.00', // test-only fixture; the real product minimum is not approved yet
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
  assert.match(index,/const topupSchemaReady = Number\(row\?\.koin_topup_table_count\|\|0\)>0/);
  assert.match(index,/schemaReady: topupSchemaReady/);
  assert.match(index,/minimumConfigured: minimumTopupConfigured/);
  assert.match(index,/ready: topupSchemaReady && Boolean\(dipayCredential\) && minimumTopupConfigured/);
  assert.match(index,/minimumKoin: minimumTopupConfigured \? minimumTopupKoinCents \/ 100 : null/);
  assert.doesNotMatch(index,/idrPerKoin/);
  const topup=await readFile(new URL('../src/koin-topup.js',import.meta.url),'utf8');
  assert.match(topup,/callback_url:dipayCallbackUrl\(request\)/);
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
  assert.match(migration,/UNIQUE\(user_id,idempotency_key\)/);
  assert.match(migration,/koin_admin_operation_apply/);
  assert.match(migration,/koin_round_reserve_stake/);
  assert.match(migration,/koin_round_apply_settlement/);
  assert.match(migration,/koin_ledger_no_update/);
  assert.match(migration,/koin_ledger_no_delete/);
});

test('Member Top Up UI displays invoice creation, payment QR and provider status controls', async () => {
  const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
  const logStart=ui.indexOf('function memberKoinLogView(){');
  const detailStart=ui.indexOf('function memberKoinTopupDetailView(){');
  const detailEnd=ui.indexOf('\nfunction ',detailStart+10);
  const log=ui.slice(logStart,ui.indexOf('async function openMemberKoinTopup',logStart));
  const detail=ui.slice(detailStart,detailEnd);
  assert.doesNotMatch(log,/data-koin-topup-estimate|paymentEstimate|Rp '\+money/);
  assert.match(log,/Nominal pembayaran dan QRIS hanya ditampilkan pada detail invoice/);
  assert.match(detail,/\['Pembayaran','Rp '\+money\(topup\.amountIdr,0\)\]/);
  assert.match(detail,/alt="QRIS Dipay"/);
  assert.doesNotMatch(ui,/data-koin-topup-estimate|paymentEstimate/);
  assert.match(ui,/id="koin-topup-form"/);
  assert.match(ui,/data-koin-topup-open/);
  assert.match(ui,/data-koin-topup-check/);
  assert.match(ui,/function memberKoinTopupDetailView/);
  assert.match(ui,/function openMemberKoinTopup/);
  assert.match(ui,/memberKoinTopupDetailView/);
  assert.match(ui,/Koin dikreditkan ke akun setelah Dipay memverifikasi pembayaran live/);
});

test('Dipay callback URL follows the Worker request origin for isolated QA deployments', () => {
  const request = new Request('https://biner-qa.premiumdigital-id.workers.dev/api/koin/topups', { method: 'POST' });
  assert.equal(dipayCallbackUrl(request), 'https://biner-qa.premiumdigital-id.workers.dev/api/dipay/callback');
  const production = new Request('https://biner.my.id/api/koin/topups', { method: 'POST' });
  assert.equal(dipayCallbackUrl(production), 'https://biner.my.id/api/dipay/callback');
});
