import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = APP_HTML;

test('User registration follows ShariaEarn phone entry and accepts only the two BINER invitation codes', () => {
  assert.ok(ui.includes("state.registerStep==='phone'"));
  assert.ok(ui.includes("state.registerStep='password'"));
  assert.ok(ui.includes("state.registerPhone=normalizedPhone"));
  assert.ok(ui.includes('name="inviteCode"'));
  assert.ok(ui.includes('data-register-back'));
  assert.ok(!ui.includes('data-register-confirm'));
  assert.ok(!ui.includes("state.registerStep='confirm'"));
  assert.ok(!ui.includes('confirmStep'));
  assert.ok(worker.includes("WHERE code_hash=? AND is_active=1 LIMIT 1"));
  assert.ok(worker.includes("UPDATE invite_codes SET use_count=use_count+1,last_used_at=? WHERE code_hash=? AND is_active=1"));
  assert.ok(ui.includes("Pendaftaran baru hanya menerima kode ibiner atau binerlive"));
  assert.ok(worker.includes("INVITE_CODE_WHITELIST"));
  assert.ok(worker.includes("INVITE_CODE_SET.has(inviteCode)"));
  assert.ok(worker.includes("INVALID_INVITE_CODE"));
  assert.ok(worker.includes("UPDATE invite_codes SET use_count=use_count+1"));
  assert.ok(worker.includes('const passwordHash = await hashPassword(password)'));
});

test('User pages follow ShariaEarn Home quick actions and separate transaction pages', () => {
  for (const page of ['deposit','exchange','withdraw','transactions']) {
    assert.ok(ui.includes('data-page="' + page + '"'), 'missing ShariaEarn page: ' + page);
  }
  for (const view of ['depositView','exchangeView','withdrawView']) assert.ok(ui.includes('function ' + view + '('));
  assert.ok(ui.includes('Mulai Trading Emas'));
  assert.ok(ui.includes('Pasar Populer'));
  assert.ok(ui.includes('home-portfolio'));
  assert.ok(ui.includes('class="nx-home-accountbar"'));
  assert.ok(ui.includes('id="nx-hero-carousel"'));
  assert.ok(ui.includes("nx-global-header"));
});

test('wallet and other User data do not wait for the market feed', () => {
  assert.ok(ui.includes("api('/api/market').then"));
  assert.ok(ui.includes('Promise.allSettled([api(\'/api/wallet\'),api(\'/api/transactions\'),api(\'/api/trading/positions\'),api(\'/api/notifications\'),api(\'/api/auth/me\')])'));
  const walletStart=worker.indexOf("if (path === '/api/wallet' && method === 'GET') {");
  const walletEnd=worker.indexOf("if (path === '/api/transactions' && method === 'GET') {",walletStart);
  const walletRoute=worker.slice(walletStart,walletEnd);
  assert.ok(walletStart>=0&&walletEnd>walletStart);
  assert.ok(walletRoute.includes('walletRows(env, user.id)'));
  assert.ok(!walletRoute.includes('marketData()'));
  assert.ok(walletRoute.includes('valuationSource:'));
});

test('first-deposit bank details are serialized inside the deposit form', () => {
  assert.ok(ui.includes("</b></div><form id=\"deposit-form\">'+bankBinding"));
  assert.ok(ui.includes('name="bank"'));
  assert.ok(ui.includes('name="accountNumber"'));
  assert.ok(ui.includes('name="accountName"'));
  assert.ok(ui.includes(`const proofFile=f.querySelector('[name="proof"]')?.files?.[0]`));
  assert.ok(worker.includes('Bank, nomor rekening, dan nama pemilik wajib diisi pada deposit pertama.'));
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
  assert.ok(profile.includes('Rekening Terikat'));
  assert.ok(profile.includes('Menu Akun'));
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
