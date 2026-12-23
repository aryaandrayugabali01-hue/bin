import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Member portal maps every user screen to the Koin UI and preserves four primary destinations', () => {
  const renderStart = ui.indexOf('function render(){');
  assert.ok(renderStart >= 0, 'render function must exist');
  const render = ui.slice(renderStart);
  assert.match(render, /const userArea=Boolean\(state\.user&&state\.user\.role==='user'&&state\.portal==='user'\)/);
  assert.match(render, /if\(userArea\)Object\.assign\(views,\{home:memberKoinHomeView,arena:memberKoinArenaView,contracts:memberKoinRoundsView,results:memberKoinLogView/);
  for (const route of ['koin-round-detail','koin-topup-detail','koin-ledger-detail','koin-notification-detail']) assert.ok(render.includes(route), 'missing Member detail route '+route);
});

test('Member game and profile screens keep Koin closed-loop disclosures separate from Top Up payment details', () => {
  const home = ui.indexOf('function memberKoinHomeView(){');
  const log = ui.indexOf('function memberKoinLogView(){', home);
  assert.ok(home >= 0 && log > home, 'Member game screens must exist before the Log/Top Up screen');
  const coreViews = ui.slice(home, log);
  assert.doesNotMatch(coreViews, /\bRp\b|\bIDR\b|DATA CONTOH|1 Koin = Rp100/i);
  assert.doesNotMatch(coreViews, /\bdeposit\b|\bwithdraw(?:al)?\b|\bQRIS\b|\binvoice\b|\bcheckout\b/i);
  assert.match(ui, /KOIN INTERNAL · TOP UP QRIS DIPAY/);
  assert.match(ui, /id="koin-topup-form"/);
  assert.match(ui, /data-koin-topup-open/);
  assert.match(ui, /scheduleMemberKoinTopupStatusCheck/);
  assert.doesNotMatch(ui, /data-koin-topup-check/);
  assert.match(ui, /function memberKoinTopupDetailView/);
  const detailStart = ui.indexOf('function memberKoinTopupDetailView(){');
  const detailEnd = ui.indexOf('function memberKoinRoundDetailView(){', detailStart);
  assert.ok(detailStart >= 0 && detailEnd > detailStart);
  const paymentDetail = ui.slice(detailStart, detailEnd);
  assert.match(paymentDetail, /topup\.qrisImage/);
  assert.match(paymentDetail, /money\(amount,0\)/);
  assert.doesNotMatch(paymentDetail, /Dipay|payUrl|invoiceId|reference|<button/);
  assert.doesNotMatch(ui, /Top Up Segera Hadir|disabled aria-disabled="true">Segera Hadir/i);
  assert.doesNotMatch(ui, /1 Koin = Rp100/i);
});

test('Member bottom navigation has four game destinations and detail pages stay secondary', () => {
  const bottom = ui.match(/<nav id="bottom"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(bottom, 'Member bottom navigation must exist');
  const destinations = [...bottom[1].matchAll(/data-nav="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ['home', 'arena', 'results', 'profile']);
  const start = ui.indexOf('function memberNavTarget(page){');
  const end = ui.indexOf('function memberKoinHeader(', start);
  assert.ok(start >= 0 && end > start);
  const navTarget = ui.slice(start, end);
  assert.match(navTarget, /if\(\['home','arena','results','profile'\]\.includes\(route\)\)return route;/);
  for (const route of ['trade','legacy-trade','all-symbols','koin-round-detail','koin-topup-detail','koin-notification-detail','koin-ledger-detail']) assert.doesNotMatch(navTarget, new RegExp("route==='"+route+"'"));
});
