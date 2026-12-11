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

test('Member simulator dashboard is primary while legacy wallet routes stay reachable', () => {
  for (const page of ['deposit','exchange','withdraw','transactions']) assert.ok(ui.includes('data-page="' + page + '"'), 'missing preserved legacy route: ' + page);
  for (const view of ['depositView','exchangeView','withdrawView']) assert.ok(ui.includes('function ' + view + '('));
  const homeStart=ui.indexOf('function homeView()'),homeEnd=ui.indexOf('function transactionsView()',homeStart);
  const home=ui.slice(homeStart,homeEnd);
  assert.ok(home.includes('BINER SIMULATOR · MEMBER AREA'));
  assert.ok(home.includes('Saldo Simulasi Virtual'));
  assert.ok(home.includes('Ringkasan Simulasi'));
  assert.doesNotMatch(home,/Mulai Trading Emas|Pasar Populer|nx-home-accountbar/);
  assert.ok(ui.includes("nx-global-header"));
});

test('wallet, Koin and other User data load independently of the market feed', () => {
  assert.ok(ui.includes("api('/api/market').then"));
  assert.ok(ui.includes("Promise.allSettled([api('/api/wallet'),api('/api/transactions'),api('/api/trading/positions'),api('/api/notifications'),api('/api/auth/me'),api('/api/koin/state'),api('/api/koin/rounds?status=history'),api('/api/koin/ledger')])"));
  const walletStart=worker.indexOf("if (path === '/api/wallet' && method === 'GET') {");
  const walletEnd=worker.indexOf("if (path === '/api/transactions' && method === 'GET') {",walletStart);
  const walletRoute=worker.slice(walletStart,walletEnd);
  assert.ok(walletStart>=0&&walletEnd>walletStart);
  assert.ok(walletRoute.includes('walletRows(env, user.id)'));
  assert.ok(!walletRoute.includes('marketData()'));
  assert.ok(walletRoute.includes('valuationSource:'));
  assert.ok(ui.includes("api('/api/koin/state')"));
  assert.ok(ui.includes("api('/api/koin/rounds?status=history')"));
  assert.ok(ui.includes("api('/api/koin/ledger')"));
});


test('first-deposit bank details are serialized inside the Dipay QRIS form', () => {
  assert.ok(ui.includes("</b></div><form id=\"dipay-form\">'+bankBinding"));
  assert.ok(ui.includes('name="bank"'));
  assert.ok(ui.includes('name="accountNumber"'));
  assert.ok(ui.includes('name="accountName"'));
  assert.ok(ui.includes("const payload={amount:data.amount,referenceNote:data.referenceNote||'',bank:data.bank||'',accountNumber:data.accountNumber||'',accountName:data.accountName||''}"));
  assert.ok(worker.includes('Bank, nomor rekening, dan nama pemilik wajib diisi pada deposit pertama.'));
  assert.ok(worker.includes("if (path === '/api/deposits' && method === 'POST')"));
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
