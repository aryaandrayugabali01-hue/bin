import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = APP_HTML;

test('User registration remains a single email, WhatsApp and password form without invitation codes', () => {
  for (const field of ['name="email"', 'name="password"', 'name="displayName"', 'name="phone"']) assert.ok(ui.includes(field));
  assert.ok(ui.includes("const email=String(data.email||'').trim().toLowerCase()"));
  assert.ok(ui.includes("const displayName=String(data.displayName||'').trim()"));
  assert.ok(ui.includes("body:{email,phone:normalizedPhone,displayName,password:data.password}"));
  assert.ok(ui.includes('href="/api/auth/google/start"'));
  assert.ok(!ui.includes('name="inviteCode"'));
});

test('Koin Member dashboard is the primary Member home and legacy cash pages are not allowed routes', () => {
  assert.ok(ui.includes('KOIN_MEMBER_ALLOWED_ROUTES'));
  assert.ok(ui.includes('home:memberKoinHomeView'));
  assert.ok(ui.includes('arena:memberKoinArenaView'));
  const allow = ui.match(/const KOIN_MEMBER_ALLOWED_ROUTES = Object\.freeze\(\[([\s\S]*?)\]\);/);
  assert.ok(allow);
  for (const route of ['deposit','withdraw','exchange','transactions','trade','legacy-trade']) assert.ok(!allow[1].includes("'"+route+"'"));
});

test('Koin Member bootstrap does not load wallet, IDR transactions, asset positions or market feed', () => {
  const start=ui.indexOf('async function refresh(options={}){'),end=ui.indexOf('function nav(){',start);
  const refresh=ui.slice(start,end);
  assert.ok(refresh.includes("api('/api/notifications')"));
  assert.ok(refresh.includes("api('/api/auth/me')"));
  for(const route of ['/api/wallet','/api/transactions','/api/trading/positions']) assert.ok(!refresh.includes("api('"+route+"')"));
  assert.ok(refresh.includes('const marketTask=isKoinMember?Promise.resolve():api'));
});

test('Koin Member has no active deposit, withdrawal, QRIS invoice or IDR exchange API', () => {
  assert.ok(worker.includes('KOIN_NON_CASH_SCOPE'));
  assert.ok(worker.includes("'/api/deposits'"));
  assert.ok(worker.includes("'/api/withdrawals'"));
  assert.ok(worker.includes("'/api/exchange'"));
  assert.ok(worker.includes("'/api/dipay/invoices'"));
  assert.ok(worker.includes("user.role === 'user'"));
});

test('Koin Log is a round history view, not a cash transaction history', () => {
  const start=ui.indexOf('function memberKoinLogView()'),end=ui.indexOf('function memberKoinStatsView()',start);
  const log=ui.slice(start,end);
  assert.ok(log.includes('Riwayat Ronde'));
  assert.ok(log.includes('LOG AKUN'));
  assert.ok(!log.includes('deposit'));
  assert.ok(!log.includes('withdraw'));
  assert.ok(!log.includes('exchange'));
});

test('Koin Profile is an account identity and security view', () => {
  const start=ui.indexOf('function memberKoinProfileView()'),end=ui.indexOf('function memberKoinNotificationsView()',start);
  const profile=ui.slice(start,end);
  assert.ok(profile.includes('Identitas &amp; Keamanan'));
  assert.ok(profile.includes('Data Akun &amp; Kata Sandi'));
  assert.ok(profile.includes('Pusat Bantuan'));
  assert.ok(!profile.includes('Rekening Wallet Akun Lama'));
});

test('Koin Arena market list is visual-only and includes the required labels/timeframes', () => {
  const start=ui.indexOf('function memberKoinArenaView()'),end=ui.indexOf('function memberKoinModalHtml(kind)',start);
  const arena=ui.slice(start,end);
  assert.ok(arena.includes('Grafik hanya referensi visual'));
  for(const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) assert.ok(ui.includes(symbol));
  for(const frame of ['1m','5m','15m','30m','1H']) assert.ok(arena.includes('<span>'+frame+'</span>'));
  assert.ok(!arena.includes('api('));
  assert.ok(arena.includes('MODE PRATINJAU'));
});

test('Koin disclosure explicitly defines the closed-loop non-cash boundary', () => {
  assert.ok(ui.includes('KOIN INTERNAL · CLOSED-LOOP NON-TUNAI'));
  assert.ok(ui.includes('tidak dapat dibeli dengan uang'));
  assert.ok(ui.includes('tidak dapat ditarik'));
  assert.ok(ui.includes('tidak dapat ditransfer'));
});
