import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const [authority, ui, worker] = await Promise.all([
  readFile(new URL('../docs/gate0/BOS_AUTHORITY_OVERRIDE_2027-01-02.md', import.meta.url), 'utf8'),
  readFile(new URL('../src/ui.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/index.js', import.meta.url), 'utf8')
]);

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Direct BOS 19-Dec authority overrides the withdrawn 1-Jan product claims', () => {
  assert.match(authority, /Top Up is only a disabled/);
  assert.match(authority, /no Rupiah\/IDR value or exchange rate/);
  assert.match(authority, /only symbols are/);
  for (const symbol of ['BTC/USDT', 'ETH/USDT', 'XAU/USD', 'EUR/USD']) {
    assert.ok(authority.includes(symbol), 'missing approved symbol ' + symbol);
  }
  for (const timeframe of ['1m', '5m', '15m', '30m', '1H']) {
    assert.ok(authority.includes(timeframe), 'missing approved timeframe ' + timeframe);
  }
  assert.match(authority, /PROBABILITY only/);
  assert.match(authority, /BATCH_QUOTA is retired/);
  assert.ok(authority.includes('profit component `r` from 0.85–0.95 inclusive in 0.01 steps'));
  assert.match(authority, /1\.85x–1\.95x/);
  assert.match(authority, /Admin Winrate.*not a payout multiplier/);
  assert.doesNotMatch(authority, /1 Koin = Rp100|12-symbol catalogue|QRIS Dipay Top Up is mandatory/);
});

test('Authenticated Member dispatch selects only Koin v1.1 screens and drawer routes', () => {
  assert.match(ui, /userArea=Boolean\(state\.user&&state\.user\.role==='user'&&state\.portal==='user'\)/);
  assert.match(ui, /if\(userArea\)Object\.assign\(views,\{home:memberKoinHomeView/);
  const drawer = blockBetween(ui, 'function globalMenu(){', 'function tradeConfirmationModal(){');
  for (const route of ['home', 'arena', 'results', 'profile', 'account-settings', 'koin-password', 'koin-verification', 'messages', 'koin-settings', 'help']) {
    assert.ok(drawer.includes("['" + route + "'"), 'missing Member drawer route ' + route);
  }
  assert.doesNotMatch(drawer, /deposit|withdraw|exchange|sim-wallet|legacy-trade|Dipay|QRIS/i);
});

test('All 17 Member Koin screens and detail views exclude cash and legacy payment content', () => {
  const names = [
    'memberKoinHomeView', 'memberKoinArenaView', 'memberKoinRoundsView',
    'memberKoinLogView', 'memberKoinStatsView', 'memberKoinBagView',
    'memberKoinProfileView', 'memberKoinNotificationsView', 'memberKoinHelpView',
    'memberKoinRoundDetailView', 'memberKoinLedgerDetailView',
    'memberKoinNotificationDetailView', 'memberKoinAccountView',
    'memberKoinPasswordView', 'memberKoinVerificationView',
    'memberKoinSettingsView', 'memberKoinAllSymbolsView'
  ];
  for (const name of names) {
    const start = ui.indexOf('function ' + name + '(');
    const end = ui.indexOf('\nfunction ', start + 10);
    assert.ok(start >= 0 && end > start, 'missing Member screen ' + name);
    const view = ui.slice(start, end);
    assert.doesNotMatch(view, /\bRp\s*\d|\bIDR\b|DATA\s+CONTOH|Dipay|QRIS|\bDeposit\b|\bWithdraw\b/i, name + ' must remain non-cash');
  }
});

test('Top Up is only an inert disabled placeholder in Member Log', () => {
  const log = blockBetween(ui, 'function memberKoinLogView(){', 'function memberKoinRoundDetailView(){');
  assert.match(log, /Top Up Segera Hadir/);
  assert.match(log, /disabled aria-disabled="true"/);
  assert.doesNotMatch(log, /api\s*\(/);
  assert.match(authority, /no modal, API or ledger mutation/);
});

test('Worker source exposes the non-cash configuration and disables legacy payment APIs', () => {
  assert.match(worker, /legacyFeatures: 'DISABLED'/);
  assert.match(worker, /topUp: 'DISABLED'/);
  assert.match(worker, /minimumPerRound: 100/);
  assert.match(worker, /maximumPerRound: 50000/);
  assert.match(worker, /LEGACY_FEATURE_DISABLED/);
  assert.doesNotMatch(worker, /IDR_PER_KOIN/);
});
