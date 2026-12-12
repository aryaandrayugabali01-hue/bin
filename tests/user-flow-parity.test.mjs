import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = APP_HTML;

test('User registration uses a single email, WhatsApp and password form without invitation codes', () => {
  for (const field of ['name="email"', 'name="password"', 'name="displayName"', 'name="phone"']) {
    assert.ok(ui.includes(field), 'missing signup field: ' + field);
  }
  assert.ok(ui.includes("const email=String(data.email||'').trim().toLowerCase()"));
  assert.ok(ui.includes("const displayName=String(data.displayName||'').trim()"));
  assert.ok(ui.includes("const normalizedPhone=digits.startsWith('62')?'0'+digits.slice(2):digits"));
  assert.ok(ui.includes("body:{email,phone:normalizedPhone,displayName,password:data.password}"));
  assert.ok(ui.includes("isLogin?'Masuk':'Daftar'"));
  assert.ok(ui.includes('href="/api/auth/google/start"'));
  assert.ok(!ui.includes('name="inviteCode"'));
  const start = worker.indexOf("if (path === '/api/auth/register' && method === 'POST')");
  const end = worker.indexOf("if (path === '/api/auth/login' && method === 'POST')", start);
  const registration = worker.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.doesNotMatch(registration, /inviteCode|invite_codes|INVALID_INVITE_CODE/i);
  assert.ok(registration.includes('const passwordHash = await hashPassword(password)'));
  assert.ok(registration.includes('EMAIL_EXISTS'));
});

test('Member navigation exposes Koin game screens instead of wallet or Long/Short actions',()=>{
 for(const page of ['home','results','arena','contracts','profit','sim-wallet','help','profile','account-settings','messages'])assert.ok(ui.includes(":'"+page+"'")||ui.includes("'"+page+"'"),'missing Member page '+page);
 assert.match(ui,/if\(userArea&&!\['home','results','arena','contracts','profit','sim-wallet','help','profile','account-settings','messages'\]\.includes\(state\.page\)\)state\.page='home'/);
 const renderStart=ui.indexOf('async function refresh(options={}){'),renderEnd=ui.indexOf('function nav(){',renderStart);
 const refresh=ui.slice(renderStart,renderEnd);
 for(const route of ['/api/wallet','/api/transactions','/api/trading/positions'])assert.equal(refresh.includes(route),false);
});
test('Member refresh uses only authenticated notifications and session state',()=>{
 const start=ui.indexOf('async function refresh(options={}){'),end=ui.indexOf('function nav(){',start);
 const refresh=ui.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.ok(refresh.includes("Promise.allSettled([api('/api/notifications'),api('/api/auth/me')])"));
 for(const route of ['/api/wallet','/api/transactions','/api/trading/positions'])assert.equal(refresh.includes(route),false);
 assert.match(refresh,/state\.wallet=\[\]/);
 assert.match(refresh,/state\.transactions=\[\]/);
});
test('Dipay, money movement and MOU APIs are explicitly retired from the active runtime',()=>{
 assert.ok(worker.includes('isLegacyFinancialApiRoute'));
 assert.ok(worker.includes('LEGACY_FEATURE_DISABLED'));
 for(const marker of ["path === '/api/deposits'","path === '/api/withdrawals'","path === '/api/dipay/callback'","path === '/api/mous'","path.startsWith('/api/public/mous/')"])assert.ok(worker.includes(marker));
});
test('User history includes pending requests, exchange records and trade settlement details', () => {
  for (const table of ['deposit_requests','withdrawal_requests','exchange_trades','positions']) {
    assert.ok(worker.includes('FROM ' + table + ' WHERE user_id=?'), 'history source missing: ' + table);
  }
  for (const type of ['trade_pending','trade_settled','exchange','deposit','withdraw']) {
    assert.ok(ui.includes("type==='" + type + "'") || ui.includes("type==='trade_pending'||type==='trade_settled'"), 'missing history renderer for ' + type);
  }
  assert.ok(ui.includes('transaction-search'));
  assert.ok(ui.includes('transaction-filter'));
  assert.ok(ui.includes('transactionHistoryRows()'));
  assert.ok(ui.includes('Saldo kembali'));
});

test('User profile follows ShariaEarn account identity, linked bank and menu structure', () => {
  const profileStart=ui.indexOf('function profileView(){');
  const profileEnd=ui.indexOf('function applyAdminTab()',profileStart);
  const profile=ui.slice(profileStart,profileEnd);
  assert.ok(profileStart>=0&&profileEnd>profileStart);
  assert.ok(profile.includes('maskPhone(phone)'));
  assert.ok(profile.includes('data-reveal-bank'));
  assert.ok(profile.includes('data-copy-value'));
  assert.ok(profile.includes('Rekening Wallet Akun Lama'));
  assert.ok(profile.includes('WALLET AKUN LAMA · SALDO AKUN'));
  assert.ok(profile.includes('Menu Simulasi'));
  assert.ok(profile.includes('Keamanan Akun'));
  assert.ok(profile.includes('id="logout"'));
  assert.doesNotMatch(profile, /id="password-form"/);
});

test('IDR exchange uses a live quote source and does not execute digital exchanges at sample prices', () => {
  assert.ok(worker.includes("url.searchParams.get('rates') === 'exchange'"));
  assert.ok(worker.includes('https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=idr'));
  assert.ok(worker.includes('https://open.er-api.com/v6/latest/USD'));
  assert.ok(worker.includes('market.isLive !== true || market.stale === true'));
  assert.ok(worker.includes("const targetScale = toAsset === 'IDR' ? 1 : UNIT"));
  assert.ok(worker.includes("const feeUnits = 0;"));
});

test('User market endpoint uses validated providers and returns a graceful offline state', () => {
  assert.ok(worker.includes('return getLiveMarketSnapshot();'));
  assert.ok(worker.includes("marketMessage: 'Data pasar sedang tidak tersedia. Wallet dan halaman akun tetap dapat digunakan.'"));
  assert.ok(ui.includes("state.marketLive=data.isLive===true"));
  assert.ok(ui.includes("state.marketStale=Boolean(data.stale)"));
  assert.ok(ui.includes("state.marketSource=String(data.source||'')"));
  assert.ok(!ui.includes('LIVE TICKER'));
  assert.ok(ui.includes('state.marketSource=String(data.source||\'\')'));
  assert.ok(!worker.includes('DEMO_PRICES'));
});
