import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Member portal maps all user screens to the Koin UI, not legacy cash views', () => {
  const renderStart = ui.indexOf('function render(){');
  assert.ok(renderStart >= 0, 'render function must exist');
  const render = ui.slice(renderStart);
  assert.match(render, /const userArea=Boolean\(state\.user&&state\.user\.role==='user'&&state\.portal==='user'\)/);
  assert.match(render, /if\(userArea\)Object\.assign\(views,\{home:memberKoinHomeView,arena:memberKoinArenaView,contracts:memberKoinRoundsView,results:memberKoinLogView,profit:memberKoinStatsView,'sim-wallet':memberKoinBagView,help:memberKoinHelpView,profile:memberKoinProfileView,messages:memberKoinNotificationsView/);
});

test('Member Koin views contain no cash, IDR or sample-data presentation', () => {
  const start = ui.indexOf('function memberKoinHomeView()');
  const end = ui.indexOf('function render(){', start);
  assert.ok(start >= 0 && end > start, 'Member Koin view block must exist');
  const memberViews = ui.slice(start, end);
  assert.doesNotMatch(memberViews, /\bRp\b|\bIDR\b|DATA CONTOH/i);
  assert.doesNotMatch(memberViews, /\bdeposit\b|\bwithdraw(?:al)?\b|\bQRIS\b|\binvoice\b|\bcheckout\b/i);
  assert.match(memberViews, /Top Up Segera Hadir/);
  assert.match(memberViews, /<button type="button" disabled aria-disabled="true">Segera Hadir<\/button>/);
  assert.doesNotMatch(memberViews, /data-koin-topup|\/api\/koin\/topup|\/api\/topup/i);
});

test('Member bottom navigation has exactly four destinations and secondary/detail screens are unhighlighted', () => {
  const bottom = ui.match(/<nav id="bottom"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(bottom, 'Member bottom navigation must exist');
  const destinations = [...bottom[1].matchAll(/data-nav="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ['home', 'arena', 'results', 'profile']);

  const start = ui.indexOf('function memberNavTarget(page){');
  const end = ui.indexOf('function memberKoinHeader(', start);
  assert.ok(start >= 0 && end > start, 'Member nav target function must exist');
  const navTarget = ui.slice(start, end);
  assert.match(navTarget, /if\(\['home','arena','results','profile'\]\.includes\(route\)\)return route;/);
  assert.match(navTarget, /if\(route==='account-settings'\)return 'profile';/);
  assert.match(navTarget, /if\(\['koin-password','koin-verification','koin-settings'\]\.includes\(route\)\)return 'profile';/);
  assert.doesNotMatch(navTarget, /all-symbols|koin-round-detail|koin-ledger-detail|koin-notification-detail|trade/);
});


test('Member render guard blocks legacy deposit, withdraw, exchange and trading routes', () => {
  const renderStart = ui.indexOf('function render(){');
  assert.ok(renderStart >= 0, 'render function must exist');
  const render = ui.slice(renderStart);
  const guard = render.match(/if\(userArea&&!\[([^\]]+)\]\.includes\(state\.page\)\)state\.page='home'/);
  assert.ok(guard, 'Member render must fail closed for pages outside the Koin allowlist');

  const allowedRoutes = guard[1];
  for (const legacyRoute of ['transactions', 'deposit', 'withdraw', 'exchange', 'trade', 'legacy-trade']) {
    assert.equal(allowedRoutes.includes("'" + legacyRoute + "'"), false,
      'legacy route must not be in the Member render allowlist: ' + legacyRoute);
  }

  const navStart = ui.indexOf('function memberNavTarget(page){');
  const navEnd = ui.indexOf('function memberKoinHeader(', navStart);
  assert.ok(navStart >= 0 && navEnd > navStart, 'Member navigation boundary must exist');
  const nav = ui.slice(navStart, navEnd);
  assert.match(nav, /return '';/, 'unsupported Member routes must be rejected');
});
