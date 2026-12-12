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
  assert.match(ui, /if\(userArea&&state\.page==='trade'\)state\.page='arena'/);
  assert.match(ui, /Object\.assign\(views,\{home:memberKoinHomeView,arena:memberKoinArenaView,contracts:memberKoinRoundsView,results:memberKoinLogView,profit:memberKoinStatsView,'sim-wallet':memberKoinBagView,help:memberKoinHelpView,profile:memberKoinProfileView,messages:memberKoinNotificationsView\}\)/);
  for (const fn of ['memberKoinHomeView','memberKoinArenaView','memberKoinRoundsView','memberKoinLogView','memberKoinStatsView','memberKoinBagView','memberKoinProfileView','memberKoinNotificationsView','memberKoinHelpView']) {
    assert.ok(ui.includes('function '+fn+'()'), 'missing Member screen '+fn);
  }
});

test('Koin Member screens preserve the non-cash boundary and do not show legacy wallet actions', () => {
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
    assert.doesNotMatch(page,/DATA CONTOH|Saldo IDR|Rp\s*\d|Rise\s*\/\s*Fall|Top\s*Up|Deposit|Penarikan|Withdrawal/i,name+' must not show legacy cash or wallet actions');
  }
  const screens=blockBetween(ui,'function memberKoinHeader(','function render(){');
  assert.match(screens,/KOIN INTERNAL · CLOSED-LOOP NON-TUNAI/);
  assert.match(screens,/Koin tidak dapat dibeli dengan uang, dijual, ditarik, ditransfer, diperjualbelikan, atau ditukar menjadi uang maupun manfaat bernilai ekonomi/);
  assert.match(screens,/function memberKoinDataNotice\(\)/);
  assert.match(screens,/DATA KOIN BELUM LENGKAP/);
  assert.match(blockBetween(ui,'async function loadMemberKoinData','function nav(){'),/api\('\/api\/koin\/summary'\)/);
  assert.match(blockBetween(ui,'async function loadMemberKoinData','function nav(){'),/api\('\/api\/koin\/history\?limit=100'\)/);
});

test('Arena shows approved duration choices and keeps round start fail-closed until settlement is ready', () => {
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinModalHtml(kind){');
  const arenaSection=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinModalHtml(kind){');
  assert.match(arenaSection,/durationOptions=\[15,30,45,60,300\]/);
  assert.doesNotMatch(arenaSection,/HYBRID_5M|hybridPending/);
  assert.match(arenaSection,/Semua durasi memakai ADMIN_WINRATE/);
  const modal=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinRoundsView(){');
  assert.match(arena,/data-koin-stage-open/);
  assert.match(arena,/data-koin-preview/);
  assert.match(arena,/data-koin-direction="up"/);
  assert.match(arena,/data-koin-direction="down"/);
  assert.match(arena,/const durationOptions=\[15,30,45,60,300\]/);
  assert.match(arena,/data-koin-duration=/);
  assert.match(arena,/selectedDurationSeconds===seconds/);
  assert.doesNotMatch(arena,/HYBRID_5M|hybridPending/);
  assert.match(arena,/Semua durasi memakai ADMIN_WINRATE/);
  assert.match(arena,/100\.00 sampai 50,000\.00 Koin/);
  assert.match(modal,/role="dialog" aria-modal="true"/);
  assert.match(modal,/data-koin-asset-search/);
  assert.match(modal,/BTC\/USDT/);
  assert.match(modal,/Konfirmasi &amp; Mulai Ronde/);
  assert.match(modal,/const canStart=false/);
  assert.match(modal,/snapshot policy saat ronde diterima/);
  assert.match(modal,/disabled/);
  assert.match(ui,/data-koin-modal-close/);
  assert.match(ui,/if\(b\.hasAttribute\('data-koin-round-confirm'\)\)\{toast\('Ronde baru masih ditahan/);
  assert.doesNotMatch(ui,/api\('\/api\/koin\/rounds',\{method:'POST'/);
  assert.match(ui,/koinDurationLabel\(state\.koinSelectedDurationSeconds\|\|60\)/);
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
  for (const selector of ['.biner-koin-page','.biner-koin-balance-card','.biner-koin-arena-grid','.biner-koin-empty','.biner-koin-modal','.biner-koin-asset-search','.biner-koin-filter-row','.biner-koin-help-search']) {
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

test('Member notifications reuse the authenticated inbox and Help reports the blocked round engine accurately', () => {
  const inbox=blockBetween(ui,'function memberKoinNotificationsView(){','function memberKoinHelpView(){');
  const help=blockBetween(ui,'function memberKoinHelpView(){','function render(){');
  assert.match(inbox,/notificationListHtml\(true\)/);
  assert.match(inbox,/data-koin-notification-filter="all"/);
  assert.match(inbox,/data-koin-notification-filter="round"/);
  assert.match(inbox,/data-koin-notification-filter="system"/);
  assert.match(help,/Koin adalah poin permainan internal dan bersifat non-tunai/);
  assert.match(help,/Saldo Koin, riwayat ledger, Admin credit, dan penyimpanan policy tersedia/);
  assert.match(help,/Pembuatan ronde masih ditahan/);
  assert.match(help,/data-koin-help-search/);
});

test('Member Koin data is server-backed while local filters remain local and round creation is blocked', () => {
  assert.match(ui,/state\.koinSelectedAsset=b\.dataset\.koinAssetSelect/);
  assert.match(ui,/state\.koinSelectedAmount=b\.dataset\.koinAmount/);
  assert.match(ui,/state\.koinSelectedDurationSeconds=Number\(b\.dataset\.koinDuration\)/);
  assert.match(ui,/state\.koinPreviewDirection=b\.dataset\.koinDirection/);
  assert.match(ui,/state\.koinLogFilter=b\.dataset\.koinLogFilter/);
  assert.match(ui,/state\.koinStatsPeriod=b\.dataset\.koinStatsPeriod/);
  assert.match(ui,/state\.koinNotificationFilter=b\.dataset\.koinNotificationFilter/);
  assert.match(ui,/data-koin-help-search/);
  assert.match(ui,/data-koin-asset-search/);
  const modal=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinRoundsView(){');
  assert.match(modal,/Konfirmasi &amp; Mulai Ronde/);
  assert.match(modal,/const canStart=false/);
  assert.match(modal,/snapshot policy saat ronde diterima/);
  assert.doesNotMatch(modal,/api\s*\(/);
  const loader=blockBetween(ui,'async function loadMemberKoinData','function nav(){');
  assert.match(loader,/api\('\/api\/koin\/summary'\)/);
  assert.match(loader,/api\('\/api\/koin\/rounds\?limit=100'\)/);
  assert.match(loader,/api\('\/api\/koin\/history\?limit=100'\)/);
  assert.match(loader,/api\('\/api\/koin\/winrate\/effective'\)/);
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
