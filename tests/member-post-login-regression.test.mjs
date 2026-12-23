import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Member WIB date and day-start helpers use Asia/Jakarta boundaries', () => {
  const helpers = blockBetween(ui, 'function memberKoinWibDate(value){', 'function memberKoinNumber(value){');
  const sandbox = {};
  vm.runInNewContext(helpers + `
    this.dates = [
      memberKoinWibDate('2026-12-21T16:59:59.000Z'),
      memberKoinWibDate('2026-12-21T17:00:00.000Z'),
      memberKoinWibDate('2026-12-22T16:59:59.000Z'),
      memberKoinWibDate('2026-12-22T17:00:00.000Z')
    ];
    this.dayStart = memberKoinWibDayStart(new Date('2026-12-22T05:00:00.000Z'));
    this.weekStart = memberKoinWibDayStart(new Date('2026-12-22T05:00:00.000Z'), 6);
  `, sandbox);
  assert.deepEqual(Array.from(sandbox.dates), [
    '2026-12-21',
    '2026-12-22',
    '2026-12-22',
    '2026-12-23'
  ]);
  assert.equal(new Date(sandbox.dayStart).toISOString(), '2026-12-21T17:00:00.000Z');
  assert.equal(new Date(sandbox.weekStart).toISOString(), '2026-12-15T17:00:00.000Z');
});

test('Member Home computes daily figures from rounds settled within the WIB calendar day', () => {
  const helpers = blockBetween(ui, 'function memberKoinWibDate(value){', 'function memberKoinNumber(value){');
  const formatHelper = blockBetween(ui, 'function memberKoinFormat(value){', 'function memberKoinNumber(value){');
  const numberHelper = blockBetween(ui, 'function memberKoinNumber(value){', 'function memberKoinDurationSeconds(value){');
  const outcomeHelpers = blockBetween(ui, 'function memberKoinIsSettledOutcome(round){', 'function memberKoinMetric(');
  const symbolStart = ui.indexOf('const MEMBER_MARKET_SYMBOLS = Object.freeze([');
  const symbolEnd = ui.indexOf(']);', symbolStart) + 3;
  const symbols = ui.slice(symbolStart, symbolEnd);
  const marketQuoteHelper = blockBetween(ui, 'function memberKoinMarketQuote(symbol){', 'function memberKoinMarketPrice(');
  const marketPriceHelper = blockBetween(ui, 'function memberKoinMarketPrice(quote){', 'function memberKoinMarketQuoteDetails(');
  const marketStatusHelper = blockBetween(ui, 'function memberKoinMarketQuoteStatus(quote){', 'function memberKoinMarketRowsHtml(');
  const home = blockBetween(ui, 'function memberKoinHomeView(){', 'function memberKoinArenaView(){');
  const fixedNow = Date.parse('2026-12-22T05:00:00.000Z');
  class FrozenDate extends Date {
    constructor(...args) { super(...(args.length ? args : [fixedNow])); }
    static now() { return fixedNow; }
  }
  const sandbox = {
    Date: FrozenDate,
    state: {
      user: { display_name: 'Member QA' },
      koinAccount: { provisioned: true, total: '105.50', available: '95.50', inUse: '10.00' },
      koinRounds: [
        { id:'before-midnight', status:'SETTLED', outcome:'MENANG', winAmount:'99.00', stake:'10.00', settledAt:'2026-12-21T16:59:59.000Z', createdAt:'2026-12-21T16:45:00.000Z' },
        { id:'today-win', status:'SETTLED', outcome:'MENANG', winAmount:'7.50', stake:'10.00', settledAt:'2026-12-21T17:00:00.000Z', createdAt:'2026-12-21T16:59:00.000Z' },
        { id:'today-loss', status:'SETTLED', outcome:'KALAH', winAmount:'0.00', stake:'2.00', settledAt:'2026-12-22T16:59:59.000Z', createdAt:'2026-12-22T16:00:00.000Z' },
        { id:'after-today', status:'SETTLED', outcome:'MENANG', winAmount:'88.00', stake:'10.00', settledAt:'2026-12-22T17:00:00.000Z', createdAt:'2026-12-22T16:59:00.000Z' },
        { id:'technical', status:'PROCESSING', outcome:null, stake:'5.00', createdAt:'2026-12-22T02:00:00.000Z' }
      ]
    },
    esc: value => String(value ?? ''),
    memberKoinEnsureFavorites: () => {},
    memberKoinRoundCard: round => '<article>' + round.id + '</article>',
    memberKoinNotice: () => ''
  };
  vm.runInNewContext(helpers + formatHelper + numberHelper + outcomeHelpers + marketQuoteHelper + marketPriceHelper + marketStatusHelper + symbols + home + `
    this.html = memberKoinHomeView();
  `, sandbox);
  assert.match(sandbox.html, /Hari Ini · WIB/);
  assert.match(sandbox.html, /5,50 Koin/);
  assert.match(sandbox.html, /Menang Hari Ini<\/small><b>1/);
  assert.match(sandbox.html, /Kalah Hari Ini<\/small><b>1/);
  assert.match(sandbox.html, /Selesai Hari Ini: 2 · Winrate hari ini: 50,00%/);
  assert.doesNotMatch(sandbox.html, /before-midnight|after-today|technical/);
  assert.match(sandbox.html, /today-win/);
  assert.match(sandbox.html, /today-loss/);
});

test('Only MENANG and KALAH settled rounds contribute to Koin net and terminal metrics', () => {
  const numberHelper = blockBetween(ui, 'function memberKoinNumber(value){', 'function memberKoinDurationSeconds(value){');
  const outcomeHelpers = blockBetween(ui, 'function memberKoinIsSettledOutcome(round){', 'function memberKoinMetric(');
  const sandbox = {};
  vm.runInNewContext(numberHelper + outcomeHelpers + `
    this.validWin = memberKoinIsSettledOutcome({status:'SETTLED',outcome:'MENANG'});
    this.validLoss = memberKoinIsSettledOutcome({status:'SETTLED',outcome:'KALAH'});
    this.unknown = memberKoinIsSettledOutcome({status:'SETTLED',outcome:'DRAW'});
    this.processing = memberKoinIsSettledOutcome({status:'PROCESSING',outcome:null});
    this.net = memberKoinNet([
      {status:'SETTLED',outcome:'MENANG',winAmount:'7.50'},
      {status:'SETTLED',outcome:'KALAH',stake:'2.00'},
      {status:'SETTLED',outcome:'DRAW',stake:'99.00'},
      {status:'PROCESSING',stake:'99.00'}
    ]);
  `, sandbox);
  assert.equal(sandbox.validWin, true);
  assert.equal(sandbox.validLoss, true);
  assert.equal(sandbox.unknown, false);
  assert.equal(sandbox.processing, false);
  assert.equal(sandbox.net, 5.5);
});

test('Member statistics and log exclude unknown terminal outcomes and use WIB period boundaries', () => {
  const stats = blockBetween(ui, 'function memberKoinStatsView(){', 'function memberKoinBagView(){');
  const log = blockBetween(ui, 'function memberKoinLogView(){', 'function memberKoinRoundDetailView(){');
  assert.match(stats, /const now=Date\.now\(\),todayStart=memberKoinWibDayStart\(new Date\(now\)\)/);
  assert.match(stats, /const windowMs=\(active==='7d'\?7:30\)\*24\*60\*60\*1000/);
  assert.match(stats, /const since=active==='today'\?todayStart:now-windowMs/);
  assert.match(stats, /settledAt>=since&&settledAt<=now/);
  assert.match(stats, /memberKoinIsSettledOutcome\(round\)/);
  assert.match(log, /filter\(memberKoinIsSettledOutcome\)/);
  assert.doesNotMatch(stats, /status==='SETTLED'&&new Date/);
  assert.doesNotMatch(log, /filter\(round=>round\.status==='SETTLED'\)/);
});

test('Member confirmation contains the exact non-cash Winrate disclosure and effective source', () => {
  const disclosure = blockBetween(ui, 'function memberKoinOutcomeDisclosure(winrate){', 'function memberKoinCanStart(checkDirection=true){');
  const confirm = blockBetween(ui, 'function memberKoinConfirmHtml(direction){', 'function memberKoinOutcomeModalHtml(');
  const sandbox = {
    state: {
      koinPolicy: { policy: { effectiveWinrate: 62.5, source: 'PER_USER' } },
      koinAccount: { provisioned: true, available: '90.00' },
      koinSelectedAmount: '100.00',
      koinSelectedAsset: 'BTC/USDT',
      koinSelectedDuration: '60s',
      koinPreviewDirection: 'up',
      koinBusy: false
    },
    memberKoinCanStart: () => ({ok:true}),
    memberKoinFormat: value => Number(value).toLocaleString('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2}),
    memberKoinDurationSeconds: () => 60,
    esc: value => String(value ?? '')
  };
  vm.runInNewContext(disclosure + confirm + `
    this.html = memberKoinConfirmHtml('up');
  `, sandbox);
  assert.ok(sandbox.html.includes('SIMULASI KOIN NON-TUNAI.'));
  assert.ok(sandbox.html.includes('Winrate efektif akun ini: 62,50% (PER USER).'));
  assert.ok(sandbox.html.includes('Market Reference hanya referensi visual, bukan penentu hasil.'));
  assert.ok(sandbox.html.includes('Konfirmasi &amp; Mulai Ronde'));
  assert.ok(sandbox.html.includes('Batal'));
});

test('Member active-round screen keeps processing records visible as technical recovery states', () => {
  const rounds = blockBetween(ui, 'function memberKoinRoundsView(){', 'function memberKoinLogView(){');
  const card = blockBetween(ui, 'function memberKoinRoundCard(round){', 'async function submitMemberKoinRound(){');
  const detail = blockBetween(ui, 'function memberKoinRoundDetailView(){', 'function memberKoinStatsView(){');
  assert.match(rounds, /filter\(round=>!memberKoinIsSettledOutcome\(round\)\)/);
  assert.match(rounds, /status teknis perlu sinkronisasi/);
  assert.match(card, /'STATUS TEKNIS'/);
  assert.match(detail, /MENUNGGU PEMULIHAN/);
  assert.match(detail, /round\.status/);
});

test('Member navigation and public/auth shell are outside the post-login-only patch', () => {
  assert.match(ui, /function memberNavTarget\(page\)/);
  assert.match(ui, /if\(\['home','arena','results','profile'\]\.includes\(route\)\)return route;/);
  assert.match(ui, /function authView\(\)/);
  assert.match(ui, /function publicLandingView\(\)/);
});
