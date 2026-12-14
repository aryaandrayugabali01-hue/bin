import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Authenticated Member is routed to the nine Koin-mode screens', () => {
  assert.match(ui, /data-nav="arena"/);
  assert.match(ui, /\['arena','▥','Arena Tantangan'\]/);
  assert.match(ui, /const primary=\['home','results','arena','profile'\]/);
  assert.match(ui, /if\(route==='trade'\)return 'arena'/);
  assert.match(ui, /if\(userArea&&!\['home','results','arena','contracts','profit','sim-wallet','help','profile','account-settings','messages'\]\.includes\(state\.page\)\)state\.page='home'/);
  assert.match(ui, /Object\.assign\(views,\{home:memberKoinHomeView,arena:memberKoinArenaView,contracts:memberKoinRoundsView,results:memberKoinLogView,profit:memberKoinStatsView,'sim-wallet':memberKoinBagView,help:memberKoinHelpView,profile:memberKoinProfileView,messages:memberKoinNotificationsView\}\)/);
  for (const fn of ['memberKoinHomeView','memberKoinArenaView','memberKoinRoundsView','memberKoinLogView','memberKoinStatsView','memberKoinBagView','memberKoinProfileView','memberKoinNotificationsView','memberKoinHelpView']) {
    assert.ok(ui.includes('function '+fn+'()'), 'missing Member screen '+fn);
  }
});

test('Koin Member screens do not render legacy IDR, trading or sample-balance content', () => {
  const names = [
    ['home','function memberKoinHomeView(){','function memberKoinArenaView(){'],
    ['arena','function memberKoinArenaView(){','function memberKoinModalHtml(kind){'],
    ['rounds','function memberKoinRoundsView(){','function memberKoinLogView(){'],
    ['log','function memberKoinLogView(){','function memberKoinStatsView(){'],
    ['stats','function memberKoinStatsView(){','function memberKoinBagView(){'],
    ['bag','function memberKoinBagView(){','function memberKoinProfileView(){'],
    ['profile','function memberKoinProfileView(){','function memberKoinNotificationsView(){'],
    ['help','function memberKoinHelpView(){','function render(){']
  ];
  for (const [name,start,end] of names) {
    const page=blockBetween(ui,start,end);
    assert.doesNotMatch(page,/DATA CONTOH|IDR|Rp\s*\d|Rise\s*\/\s*Fall|Top\s*Up|Deposit|Penarikan/i,name+' must not show legacy financial simulator labels');
    assert.doesNotMatch(page,/\bapi\s*\(/,name+' must not call production APIs');
  }
  const screens=blockBetween(ui,'function memberKoinHeader(','function render(){');
  assert.match(screens,/KOIN INTERNAL · CLOSED-LOOP NON-TUNAI/);
  assert.match(screens,/Koin tidak dapat dibeli dengan uang, dijual, ditarik, ditransfer, diperjualbelikan, atau ditukar menjadi uang maupun manfaat bernilai ekonomi/);
  assert.match(screens,/Saldo Koin belum dapat dimuat/);
  const refresh=blockBetween(ui,'async function refresh(options={}){','function nav(){');
  assert.ok(refresh.includes("api('/api/koin/account')"));
  assert.ok(refresh.includes("api('/api/koin/ledger?limit=30')"));
  assert.ok(refresh.includes("api('/api/koin/rounds?limit=50')"));
});

test('Member Arena collects approved round parameters and exposes an accessible server confirmation', () => {
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinModalHtml(kind){');
  const modal=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinLogoutConfirmHtml(){');
  assert.match(arena,/data-koin-stage-open/);
  assert.match(arena,/data-koin-preview/);
  assert.match(arena,/data-koin-amount-input min="100" max="50000" step="0.01"/);
  assert.match(ui,/amount>=100&&amount<=50000/);
  assert.match(arena,/const durations=\[15,30,45,60,300\]/);
  assert.match(arena,/data-koin-duration="/);
  assert.match(arena,/data-koin-direction="up"/);
  assert.match(arena,/data-koin-direction="down"/);
  assert.match(modal,/role="dialog" aria-modal="true"/);
  assert.match(modal,/data-koin-asset-search/);
  assert.match(modal,/PAXG \/ Gold/);
  assert.match(modal,/Konfirmasi &amp; Mulai Ronde/);
  assert.match(modal,/Winrate Global berlaku sebagai default/);
  assert.match(modal,/harga aset bukan penentu hasil/);
  assert.match(modal,/data-koin-round-start/);
  assert.match(ui,/api\('\/api\/koin\/rounds'/);
  assert.match(ui,/idemFor\('koin-round-create',payload\)/);
  assert.match(ui,/durationSeconds:Number\(state\.koinSelectedDuration\|\|0\)/);
  assert.match(ui,/state\.page='contracts'/);
  assert.match(ui,/document\.querySelector\('\.biner-koin-modal-backdrop'\)\?\.remove\(\)/);
  assert.match(ui,/if\(e\.key==='Escape'\)document\.querySelector\('\.biner-koin-modal-backdrop'\)/);
});


test('Member profile no longer exposes the legacy wallet, bank account or cash actions', () => {
  const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinNotificationsView(){');
  assert.doesNotMatch(profile,/Rekening Wallet Akun Lama|Saldo IDR|Deposit|Withdraw|Exchange|USDT|Rp\s*\d/i);
  assert.match(profile,/Data Akun &amp; Kata Sandi/);
  assert.match(profile,/Perangkat &amp; Sesi · belum tersedia/);
  assert.match(profile,/Verifikasi Akun · /);
  assert.match(profile,/id="logout"/);
});

test('Koin Member layout is scoped and includes the requested phone and desktop breakpoints', () => {
  const start=ui.indexOf('/* BINER Member · Koin internal visual-first');
  const end=ui.indexOf('</style>',start);
  assert.ok(start>=0&&end>start);
  const css=ui.slice(start,end);
  for (const selector of ['.biner-koin-page','.biner-koin-balance-card','.biner-koin-arena-grid','.biner-koin-empty','.biner-koin-modal','.biner-koin-asset-search','.biner-koin-filter-row','.biner-koin-help-search','.biner-koin-round-card','.biner-koin-duration-options']) {
    assert.ok(css.includes(selector),'missing Koin visual component '+selector);
  }
  assert.match(css,/@media\(max-width:360px\)/);
  assert.match(css,/@media\(max-width:390px\)/);
  assert.match(css,/@media\(min-width:391px\) and \(max-width:430px\)/);
  assert.match(css,/@media\(min-width:761px\)/);
  assert.doesNotMatch(css,/\.nx-public-landing|body\.landing-screen/);
  assert.equal((css.match(/\.biner-koin-asset-option\{/g)||[]).length,1);
  assert.equal((css.match(/\.biner-koin-modal-footer\{/g)||[]).length,1);
  assert.equal((css.match(/@media\(max-width:390px\)/g)||[]).length,1);
  assert.equal((css.match(/@media\(max-width:360px\)/g)||[]).length,1);
});

test('Member notifications reuse the authenticated inbox and Help explains the non-cash game boundary', () => {
  const inbox=blockBetween(ui,'function memberKoinNotificationsView(){','function memberKoinHelpView(){');
  const help=blockBetween(ui,'function memberKoinHelpView(){','function render(){');
  assert.match(inbox,/notificationListHtml\(true\)/);
  assert.match(inbox,/data-koin-notification-filter="all"/);
  assert.match(inbox,/data-koin-notification-filter="round"/);
  assert.match(inbox,/data-koin-notification-filter="system"/);
  assert.match(help,/Koin adalah poin permainan internal dan bersifat non-tunai/);
  assert.match(help,/pembacaan daftar ronde memicu recovery dan settlement/);
  assert.match(help,/server memvalidasi policy Winrate dan saldo serta mencatat reservation/);
  assert.match(help,/Server menentukan outcome sesuai policy Admin/);
  assert.match(help,/data-koin-help-search/);
});

test('Member round list and log consume server round snapshots; local filters remain presentation-only', () => {
  assert.match(ui,/state\.koinSelectedAsset=b\.dataset\.koinAssetSelect/);
  assert.match(ui,/state\.koinSelectedAmount=b\.dataset\.koinAmount/);
  assert.match(ui,/state\.koinSelectedDuration=duration/);
  assert.match(ui,/state\.koinPreviewDirection=b\.dataset\.koinDirection/);
  assert.match(ui,/state\.koinLogFilter=b\.dataset\.koinLogFilter/);
  assert.match(ui,/state\.koinStatsPeriod=b\.dataset\.koinStatsPeriod/);
  assert.match(ui,/state\.koinNotificationFilter=b\.dataset\.koinNotificationFilter/);
  assert.match(ui,/data-koin-help-search/);
  assert.match(ui,/data-koin-asset-search/);
  const rounds=blockBetween(ui,'function memberKoinRoundsView(){','function memberKoinLogView(){');
  const log=blockBetween(ui,'function memberKoinLogView(){','function memberKoinStatsView(){');
  assert.match(rounds,/state\.koinRounds/);
  assert.match(rounds,/row\.state==='ACTIVE'/);
  assert.match(rounds,/data-koin-round-refresh/);
  assert.match(log,/row\.state==='SETTLED'/);
  assert.match(log,/row\.outcome==='MENANG'/);
  assert.match(log,/row\.outcome==='KALAH'/);
  assert.match(ui,/api\('\/api\/koin\/rounds\?limit=50'\)/);
  assert.match(ui,/api\('\/api\/koin\/rounds'/);
});

test('Member email contact is masked when no phone number is available', () => {
  const helper=blockBetween(ui,'function memberKoinMaskEmail(email){','function memberKoinProfileView(){');
  assert.match(helper,/value\.slice\(0,1\)\+\'\*\*\*\'\+value\.slice\(at\)/);
  const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinNotificationsView(){');
  assert.match(profile,/memberKoinMaskEmail\(user\.email\|\|''\)/);
});

test('Member logout requires explicit confirmation before calling the session endpoint', () => {
  const start=ui.indexOf("if(b.id==='logout'){");
  const end=ui.indexOf("if(b.hasAttribute('data-koin-logout-confirm'))",start);
  assert.ok(start>=0&&end>start);
  const initial=ui.slice(start,end);
  assert.match(initial,/memberKoinLogoutConfirmHtml\(\)/);
  assert.doesNotMatch(initial,/api\s*\(/);
  assert.match(ui,/data-koin-logout-confirm/);
  assert.match(ui,/function memberKoinLogoutConfirmHtml\(\)/);
});

test('Member notifications exclude legacy financial notifications and retain Ronde/Sistem filters', () => {
  const start=ui.indexOf('function notificationListHtml(inbox=false){');
  const end=ui.indexOf('\nfunction ',start+10);
  assert.ok(start>=0&&end>start);
  const fn=ui.slice(start,end);
  assert.match(fn,/const isRound=\/ronde\|round\//);
  assert.match(fn,/const isSystem=\/sistem\|system\|keamanan\|security\|password\|verifikasi\//);
  assert.match(fn,/return filter==='round'\?isRound:filter==='system'\?isSystem:\(isRound\|\|isSystem\)/);
});
