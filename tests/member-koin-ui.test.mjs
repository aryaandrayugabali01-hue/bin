import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const [ui, authority] = await Promise.all([readFile(new URL('../src/ui.js', import.meta.url), 'utf8'), readFile(new URL('../docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md', import.meta.url), 'utf8')]);
const marketCatalog = await readFile(new URL('../src/config/catalog.js', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Authenticated Member is routed to the v1.1 Koin-mode screens and detail routes', () => {
  assert.match(ui,/data-nav="arena"/);
  assert.match(ui,/\['arena','▥','Arena'\]/);
  assert.match(ui,/const primary=\['home','results','arena','profile'\]/);
  const navTarget=blockBetween(ui,'function memberNavTarget(page){','function memberKoinHeader(');
  assert.match(navTarget,/if\(\['home','arena','results','profile'\]\.includes\(route\)\)return route;/);
  assert.match(navTarget,/return '';/);
  for(const page of ['trade','legacy-trade','all-symbols','koin-round-detail','koin-notification-detail','koin-ledger-detail']) {
    assert.doesNotMatch(navTarget,new RegExp("route==='"+page+"'"));
  }
  assert.match(ui,/koin-round-detail/);
  assert.match(ui,/koin-topup-detail/);
  assert.match(ui,/function memberKoinTopupDetailView/);
  assert.match(ui,/memberKoinRoundDetailView/);
  assert.match(ui,/koin-topup-detail/);
  assert.match(ui,/function memberKoinTopupDetailView/);
  assert.match(ui,/if\(\['account-settings','koin-password','koin-sessions','koin-verification','koin-settings','koin-about','messages','help','koin-notification-detail'\]\.includes\(route\)\)return 'profile'/);
  for (const fn of ['memberKoinHomeView','memberKoinArenaView','memberKoinRoundsView','memberKoinLogView','memberKoinRoundDetailView','memberKoinStatsView','memberKoinBagView','memberKoinProfileView','memberKoinNotificationsView','memberKoinHelpView']) {
    assert.ok(ui.includes('function '+fn+'()'), 'missing Member screen '+fn);
  }
});

test('Koin Member screens do not render legacy IDR, trading or sample-balance content', () => {
  const names = [
    ['home','function memberKoinHomeView(){','function memberKoinArenaView(){'],
    ['arena','function memberKoinArenaView(){','function memberKoinModalHtml(kind){'],
    ['rounds','function memberKoinRoundsView(){','function memberKoinLogView(){'],
    ['stats','function memberKoinStatsView(){','function memberKoinBagView(){'],
    ['bag','function memberKoinBagView(){','function memberKoinProfileView(){'],
    ['profile','function memberKoinProfileView(){','function memberKoinAccountView(){'],
    ['help','function memberKoinHelpView(){','function render(){']
  ];
  for (const [name,start,end] of names) {
    const page=blockBetween(ui,start,end);
    assert.doesNotMatch(page,/DATA CONTOH|IDR|Rp\s*\d|Rise\s*\/\s*Fall|Deposit|Penarikan/i,name+' must not show legacy financial simulator labels');
    assert.doesNotMatch(page,/\bapi\s*\(/,name+' must not call production APIs');
  }
  const screens=blockBetween(ui,'function memberKoinHeader(','function render(){');
  assert.match(screens,/KOIN INTERNAL · TOP UP QRIS DIPAY/);
  assert.match(screens,/Top Up Koin dibayar melalui QRIS Dipay. Setelah status pembayaran live terverifikasi, Koin masuk ke saldo dan ledger akun. Koin tetap poin internal dan tidak dapat dijual, ditarik, ditransfer, atau ditukar kembali menjadi uang maupun manfaat bernilai ekonomi./);
  assert.match(screens,/Akun Koin belum menerima alokasi Admin/);
});

test('Arena asset selection follows the final 12-symbol Market Watch contract',()=>{
 const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
 const picker=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinConfirmHtml(direction){');
 for(const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'])assert.ok(marketCatalog.includes("symbol: '"+symbol+"'"),'missing final symbol '+symbol);
 assert.match(arena,/memberKoinMarketRowsHtml\('arena'\)/);
 assert.match(arena,/data-koin-symbol-search/);
 assert.match(ui,/data-koin-symbol-select/);
 assert.match(ui,/data-koin-symbol-row/);
 assert.match(arena,/UNAVAILABLE/);
 assert.match(picker,/memberKoinVisibleSymbols\(\)\.map/);
 assert.match(ui,/if\(b\.dataset\.koinSymbolSelect\)/);
});

test('Arena trading layout follows the v1.1 25:75 balance and wager arrangement', () => {
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinModalHtml(kind){');
  const css=ui.slice(ui.indexOf('/* BINER v1.1 Arena mockup — phase 2 */'),ui.indexOf('</style>'));
  for (const duration of ['15s','30s','45s','60s','5m']) assert.ok(arena.includes(duration));
  assert.match(arena,/data-koin-duration/);
  assert.match(arena,/data-koin-wager-input/);
  assert.match(arena,/data-koin-wager-step/);
  assert.match(css,/grid-template-columns:25% 75%/);
  assert.match(arena,/data-koin-direction="up"/);
  assert.match(arena,/data-koin-direction="down"/);
  assert.match(arena,/Pengali total otomatis 1,85x–1,95x saat MENANG/);
  assert.match(arena,/biner-arena-v11-market-chart/);
  assert.match(arena,/chartMarkup/);
  assert.match(arena,/chartDisclosure/);
});

test('UP and DOWN open an accessible server-backed confirmation sheet', () => {
  const confirm=blockBetween(ui,'function memberKoinConfirmHtml(direction){','function memberKoinOutcomeModalHtml(outcome,result){');
  assert.match(confirm,/role="dialog" aria-modal="true"/);
  assert.match(confirm,/Periksa Ronde/);
  assert.match(confirm,/data-koin-modal-direction="up"/);
  assert.match(confirm,/data-koin-modal-direction="down"/);
  assert.match(confirm,/1,85x–1,95x termasuk modal/);
  assert.match(confirm,/data-koin-round-confirm/);
  assert.match(confirm,/snapshot policy server/);
  assert.match(ui,/submitMemberKoinRound\(\)/);
});

test('Arena stage selector uses the final catalog and preview does not submit a round',()=>{
 const modal=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinConfirmHtml(direction){');
 assert.match(modal,/data-koin-asset-search/);
 assert.match(modal,/memberKoinVisibleSymbols\(\)\.map/);
 assert.match(modal,/UNAVAILABLE/);
 assert.doesNotMatch(modal,/XAUUSD\.vxc|BTCUSD\.vxc|CADJPY\.vxc|EURCAD\.vxc|XAGUSD\.vxc/);
 assert.doesNotMatch(modal,/api\s*\(/);
 assert.match(ui,/if\(kind==='preview'\)return memberKoinConfirmHtml/);
 const confirm=blockBetween(ui,'function memberKoinConfirmHtml(direction){','function memberKoinOutcomeModalHtml(outcome,result){');
 assert.match(confirm,/data-koin-round-confirm/);
 assert.match(confirm,/1,85x–1,95x termasuk modal/);
});

test('Member Profile follows the v1.1 account, security and preferences hierarchy', () => {
  const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinAccountView(){');
  assert.match(profile,/Profil &amp; Keamanan/);
  assert.match(profile,/biner-profile-v11-member-id/);
  assert.match(profile,/user\.id/);
  assert.match(profile,/Data Akun/);
  assert.match(profile,/Keamanan Akun/);
  assert.match(profile,/data-page=\"koin-password\"/);
  assert.match(profile,/Perangkat &amp; Sesi/);
  assert.match(profile,/data-page=\"koin-sessions\"/);
  assert.match(profile,/Notifikasi/);
  assert.match(profile,/Pusat Bantuan/);
  assert.match(profile,/Tentang BINER/);
  assert.match(profile,/data-page=\"koin-about\"/);
  assert.match(profile,/id="logout"/);
  assert.match(profile,/Keluar dari Akun/);
  assert.doesNotMatch(profile,/memberKoinNotice\(\)/);
  assert.doesNotMatch(profile,/Rekening Wallet Akun Lama|Saldo IDR|Deposit|Withdraw|Exchange|USDT|Rp\s*\d/i);
});

test('Member Data Akun follows the read-only identity reference and Keamanan Akun keeps password endpoints', () => {
  const account=blockBetween(ui,'function memberKoinAccountView(){','async function loadMemberSessions');
  const password=blockBetween(ui,'function memberKoinPasswordView(){','function memberKoinVerificationView(){');
  for(const field of ['Nama tampilan','Username','Email','ID Anggota','Status akun','Winrate efektif'])assert.ok(account.includes(field),'missing account field '+field);
  assert.match(account,/memberKoinMaskEmail\(rawEmail\)/);
  assert.match(account,/maskPhone\(user\.phone\)/);
  assert.match(account,/internal\.biner\.invalid/);
  assert.match(account,/memberKoinPolicyText\(\)/);
  assert.match(account,/data-member-back/);
  assert.match(account,/Kembali/);
  assert.doesNotMatch(account,/<form|profile-form|profile-display-name/);
  assert.match(account,/Username','Belum tersedia/);
  assert.match(password,/id="password-form"/);
  assert.match(password,/profile-current-password/);
  assert.match(password,/profile-new-password/);
  assert.match(password,/minlength="10"/);
  assert.ok(ui.includes("f.id==='password-form'"));
});

test('Member verification and settings reflect only supported account state', () => {
  const verification=blockBetween(ui,'function memberKoinVerificationView(){','function memberKoinSettingsView(){');
  const settings=blockBetween(ui,'function memberKoinSettingsView(){','function memberKoinNotificationsView(){');
  assert.ok(verification.includes('user.is_verified'));
  assert.match(verification,/BELUM TERSEDIA/);
  assert.match(verification,/disabled aria-disabled="true"/);
  assert.doesNotMatch(verification,/<input[^>]+type="file"/i);
  assert.ok(settings.includes('Tampilan gelap BINER v1.1'));
  assert.match(settings,/INDONESIA/);
  assert.match(settings,/data-page="messages"/);
  assert.match(settings,/data-page="koin-verification"/);
  assert.match(settings,/preferensi yang membutuhkan penyimpanan server/);
});

test('Member Drawer follows v1.1 destinations and preserves local drawer state', () => {
  const menu=blockBetween(ui,'function globalMenu(){','function tradeConfirmationModal(){');
  for(const route of ['home','arena','results','profile','account-settings','koin-password','koin-verification','messages','koin-settings','help']){
    assert.ok(menu.includes("['"+route+"'"),'drawer route missing: '+route);
  }
  assert.ok(ui.includes('state.globalMenuOpen=!state.globalMenuOpen'));
  assert.match(ui,/data-global-nav/);
  assert.ok(ui.includes('body.user-portal-active .nx-user-navigation-drawer'));
});


test('Member Log exposes working Games and Dipay Top Up tabs with invoice history', () => {
  const log=blockBetween(ui,'function memberKoinLogView(){','async function openMemberKoinTopup(id){');
  assert.match(log,/data-koin-log-date="from"/);
  assert.match(log,/data-koin-log-date="to"/);
  assert.match(log,/data-koin-log-tab="topup"/);
  assert.match(log,/data-koin-log-tab="games"/);
  assert.ok(log.includes("[['all','Semua'],['profit','MENANG'],['loss','KALAH']]"));
  assert.match(log,/topupReady=Boolean\(topupConfig&&topupConfig.enabled&&topupConfig.ready&&topupMinimumKoin>0\)/);
  assert.match(log,/schemaReady/);
  assert.match(log,/Struktur D1 Top Up 0041 belum diterapkan/);
  assert.match(ui,/api\('\/api\/config'\)/);
  assert.match(log,/id="koin-topup-form"/);
  assert.match(log,/data-koin-topup-amount/);
  assert.match(log,/data-koin-topup-open=/);
  assert.match(log,/minimum '\+money\(topupMinimumKoin\)\+' Koin/);
  assert.match(log,/API key .*belum terpasang pada Worker/);
  assert.doesNotMatch(log,/Top Up Segera Hadir|disabled aria-disabled="true"/);
  assert.ok(ui.includes("state.koinLogFrom=field.value"));
  assert.ok(ui.includes("state.koinLogTo=field.value"));
});

test('Member round detail remains available and Top Up opens an invoice detail route', () => {
  const game=blockBetween(ui,'function memberKoinRoundDetailView(){','function memberKoinStatsView(){');
  assert.match(game,/Detail Permainan/);
  assert.match(game,/Saldo sebelum/);
  assert.match(game,/Saldo setelah/);
  assert.match(game,/data-koin-countdown=/);
  assert.match(game,/Versi Policy/);
  assert.match(game,/memberKoinMarketCandleSvg/);
  assert.match(game,/Market Reference UNAVAILABLE/);
  assert.match(ui,/function memberKoinTopupDetailView/);
  assert.match(ui,/data-koin-topup-check/);
  assert.match(ui,/memberNavigate\('koin-topup-detail'\)/);
  assert.ok(ui.includes("api('/api/koin/topups'"));
  assert.match(ui,/data-koin-round-open=/);
  assert.ok(ui.includes("memberNavigate('koin-round-detail')"));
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

test('Member notifications reuse the authenticated inbox and Help explains the non-cash game boundary', () => {
  const inbox=blockBetween(ui,'function memberKoinNotificationsView(){','function memberKoinHelpView(){');
  const help=blockBetween(ui,'function memberKoinHelpView(){','function render(){');
  assert.match(inbox,/notificationListHtml\(true\)/);
  assert.match(inbox,/data-koin-notification-filter="all"/);
  assert.match(inbox,/data-koin-notification-filter="round"/);
  assert.match(inbox,/data-koin-notification-filter="system"/);
  assert.match(help,/Koin adalah poin permainan internal dan bersifat non-tunai/);
  assert.match(help,/Saldo, ronde, hasil, dan riwayat diambil dari backend/);
  assert.match(help,/data-koin-help-search/);
});

test('Member round flow is server-backed and Top Up credits only after verified payment', () => {
  assert.match(ui,/state\.koinSelectedAsset=b\.dataset\.koinAssetSelect/);
  assert.match(ui,/state\.koinSelectedAmount=b\.dataset\.koinAmount/);
  assert.match(ui,/state\.koinPreviewDirection=b\.dataset\.koinDirection/);
  assert.match(ui,/state\.koinLogFilter=b\.dataset\.koinLogFilter/);
  assert.match(ui,/state\.koinStatsPeriod=b\.dataset\.koinStatsPeriod/);
  assert.match(ui,/api\('\/api\/koin\/policy'\)/);
  assert.match(ui,/api\('\/api\/koin\/account'\)/);
  assert.match(ui,/api\('\/api\/koin\/rounds\?status=all'\)/);
  assert.match(ui,/api\('\/api\/koin\/ledger\?limit=100'\)/);
  assert.match(ui,/api\('\/api\/koin\/rounds'/);
  assert.match(ui,/idem:true,idemKey/);
  assert.match(ui,/data-koin-round-confirm/);
  assert.match(ui,/api\('\/api\/koin\/topups'/);
  assert.match(ui,/data-koin-topup-check/);
});

test('Member email contact is masked when no phone number is available', () => {
  const helper=blockBetween(ui,'function memberKoinMaskEmail(email){','function memberKoinProfileView(){');
  assert.match(helper,/value\.slice\(0,1\)\+\'\*\*\*\'\+value\.slice\(at\)/);
  const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinAccountView(){');
  const account=blockBetween(ui,'function memberKoinAccountView(){','async function loadMemberSessions');
  assert.match(account,/memberKoinMaskEmail\(rawEmail\)/);
  assert.match(account,/maskPhone\(user\.phone\)/);
  assert.doesNotMatch(profile,/memberKoinMaskEmail/);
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

test('Official BINER v1.1 Member bottom navigation uses Home, Arena, Log, Profil order', () => {
  const nav = ui.match(/<nav id="bottom" class="bottom"[\s\S]*?<\/nav>/)?.[0] || '';
  const order = [...nav.matchAll(/data-nav="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(order, ['home', 'arena', 'results', 'profile']);
  assert.match(nav, /data-nav="home"[\s\S]*?<span>Home<\/span>/);
  assert.match(nav, /data-nav="arena"[\s\S]*?<span>Arena<\/span>/);
  assert.match(nav, /data-nav="results"[\s\S]*?<span>Log<\/span>/);
  assert.match(nav, /data-nav="profile"[\s\S]*?<span>Profil<\/span>/);
});

test('Phase 1 Member visual styles are scoped to authenticated Member pages', () => {
  assert.match(ui, /body\.user-portal-active \.nx-global-header/);
  assert.match(ui, /body\.user-portal-active #bottom\.bottom/);
  assert.match(ui, /BINER v1\.1 official Member mockup — phase 1/);
  assert.match(ui, /Data Koin untuk akun ini belum tersedia/);
});


test('Arena opens the dedicated All Symbols screen and keeps all 12 values unavailable', () => {
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
  const allSymbols=blockBetween(ui,'function memberKoinAllSymbolsView(){','function memberKoinModalHtml(kind){');
  const rows=blockBetween(ui,'function memberKoinMarketRowsHtml(destination=','function memberKoinApplyMarketFilters(');
  assert.match(arena,/data-koin-all-symbols-open/);
  assert.match(allSymbols,/data-koin-all-symbol-search/);
  assert.match(allSymbols,/memberKoinMarketRowsHtml\('all'\)/);
  assert.match(rows,/data-koin-all-symbol-select/);
  for(const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'])assert.ok(marketCatalog.includes("symbol: '"+symbol+"'"));
  assert.match(rows,/UNAVAILABLE/);
  assert.match(allSymbols,/Status semua feed saat ini UNAVAILABLE/);
  assert.match(ui,/data-koin-all-symbol-empty/);
  const navTarget=blockBetween(ui,'function memberNavTarget(page){','function memberKoinHeader(');
  assert.doesNotMatch(navTarget,/route==='all-symbols'/);
  assert.match(navTarget,/return '';/);
});

test('Selecting an All Symbols row returns to Arena with the selected asset only', () => {
  assert.ok(ui.includes("if(b.dataset.koinAllSymbolSelect){state.koinSelectedAsset=b.dataset.koinAllSymbolSelect;state.koinArenaMode='trading';memberNavigate('arena');render();return}"));
  assert.ok(ui.includes("const selectAttribute=destination==='all'?'data-koin-all-symbol-select':'data-koin-symbol-select'"));
  assert.match(ui,/data-koin-all-symbol-search/);
});

test('Win and Loss result overlays are rendered only for a matching authoritative result state', () => {
  const modal=blockBetween(ui,'function memberKoinOutcomeModalHtml(outcome,result){','function memberKoinLogoutConfirmHtml(){');
  for (const field of ['result.outcome',"status==='WIN'","status==='LOSS'","value('symbol')","value('direction')","value('amount')","value('multiplier')","value('result')","value('balance_after')",'MENANG','KALAH','data-koin-result-close']) {
    assert.ok(modal.includes(field), 'missing result modal contract: '+field);
  }
  assert.ok(ui.includes('state.koinLastResult=null'));
  assert.ok(ui.includes("['WIN','LOSS'].includes(outcome)"));
  for (const mockValue of ['10.000','8.600','133.600','115.000','0,86','0,92']) assert.ok(!modal.includes(mockValue));
});

test('All Symbols and result presentation remain scoped to authenticated Member UI', () => {
  assert.ok(ui.includes('body.user-portal-active .biner-all-symbols-page'));
  assert.ok(ui.includes('body.user-portal-active .biner-koin-result-backdrop'));
  assert.ok(ui.includes('koinLastResult:null'));
  assert.ok(ui.includes('data-koin-result-modal'));
});


test('Member Koin backend identity is session-derived and round requests do not send user IDs', () => {
  const start=blockBetween(ui,'async function submitMemberKoinRound(){','async function openMemberKoinRound(roundId){');
  assert.match(start,/api\('\/api\/koin\/rounds'/);
  assert.match(start,/idem:true,idemKey/);
  assert.doesNotMatch(start,/userId\s*:/);
  assert.match(ui,/api\('\/api\/koin\/rounds\/'\+encodeURIComponent\(id\)\)/);
  assert.match(ui,/updateMemberKoinPolling\(userArea\)/);
});

test('An uncertain Member round request reuses its original payload and idempotency key', () => {
  const submit=blockBetween(ui,'async function submitMemberKoinRound(){','async function openMemberKoinRound(roundId){');
  assert.match(submit,/stored\.pending===true/);
  assert.match(submit,/payload=stored\.payload/);
  assert.match(submit,/idemKey=stored\.key/);
  assert.match(submit,/sessionStorage\.setItem\(storageKey,JSON\.stringify\(record\)\)/);
  assert.match(submit,/error\.status===409&&\['INSUFFICIENT_KOIN','KOIN_ACCOUNT_NOT_PROVISIONED'\]/);
  assert.match(ui,/error\.status=r\.status/);
  assert.match(submit,/Keep the original pending key\/payload after uncertain network or server failures/);
});

test('Member Market Watch uses the final 12 symbols and does not fabricate market outcomes',()=>{
 const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
 const all=blockBetween(ui,'function memberKoinAllSymbolsView(){','function memberKoinModalHtml(kind){');
 for(const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'])assert.ok(marketCatalog.includes("symbol: '"+symbol+"'"));
 assert.match(arena,/UNAVAILABLE/);
 assert.match(arena,/Market Watch BINER/);
 assert.match(all,/Katalog tetap 12 instrumen/);
});


test('Member Market Watch keeps the final symbol order, category filters and per-account favorites',()=>{
 const expected=['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];
 const start=marketCatalog.indexOf('const catalogRows = ['),end=marketCatalog.indexOf('];',start);
 assert.ok(start>=0&&end>start);
 const catalog=marketCatalog.slice(start,end);
 const actual=[...catalog.matchAll(/symbol: '([A-Z]+)'/g)].map(match=>match[1]);
 assert.deepEqual(actual,expected);
 for(const category of ['METALS','FOREX','CRYPTO'])assert.ok(catalog.includes("category: '"+category+"'"));
 assert.match(ui,/IMMUTABLE_INSTRUMENTS\.map/);
 assert.match(ui,/memberKoinToggleFavorite/);
 assert.match(ui,/localStorage\.setItem\(key,JSON\.stringify\(state\.koinFavorites\)\)/);
 assert.match(ui,/data-koin-favorite-toggle/);
 assert.match(ui,/memberKoinApplyMarketFilters/);
});

test('Member Arena search input and category filters update the visible symbol rows',()=>{
 assert.match(ui,/data-koin-symbol-search/);
 assert.match(ui,/data-koin-all-symbol-search/);
 assert.match(ui,/marketSearch=e\.target\.closest\('\[data-koin-symbol-search\],\[data-koin-all-symbol-search\]'\)/);
 assert.match(ui,/state\.koinSymbolCategoryFilter=b\.dataset\.koinCategoryFilter/);
 assert.match(ui,/state\.koinSymbolSearch=String\(marketSearch\.value\|\|''\)/);
});

test('Member initial balance is shown as 0.00 only after backend account data loads',()=>{
 const home=blockBetween(ui,'function memberKoinHomeView(){','function memberKoinArenaView(){');
 const bag=blockBetween(ui,'function memberKoinBagView(){','function memberKoinLedgerDetailView(){');
 assert.match(home,/accountLoaded\?memberKoinFormat\(account\.total\?\?0\):'—'/);
 assert.match(home,/Saldo awal 0,00 Koin/);
 assert.match(bag,/accountLoaded\?memberKoinFormat\(account\.total\?\?0\):'—'/);
 assert.match(bag,/accountLoaded\?memberKoinFormat\(account\.available\?\?0\):'—'/);
});

test('Member market filters are reapplied after route renders so category and search state stay in sync',()=>{
 assert.match(ui,/app\.innerHTML=\(views\[state\.page\]\|\|homeView\)\(\);updateMemberKoinCountdown\(userArea\);[\s\S]*?memberKoinApplyMarketFilters\(app\)/);
 assert.ok(ui.includes('row.hidden=!(categoryMatch&&searchMatch)'));
 assert.match(ui,/data-market-symbol-row/);
});

test('Member Home calculates daily P/L from the settled timestamp in the Asia/Jakarta calendar',()=>{
 const home=blockBetween(ui,'function memberKoinHomeView(){','function memberKoinArenaView(){');
 assert.match(home,/const now=Date\.now\(\),today=memberKoinWibDate\(new Date\(now\)\)/);
 assert.ok(home.includes('memberKoinWibDate(round.settledAt||round.createdAt)===today'));
 assert.doesNotMatch(home,/String\(round.createdAt\|\|'\'\)\.slice\(0,10\)/);
});

test('Member Home Market Watch clearly distinguishes a four-item preview from the full 12-symbol catalog',()=>{
 const home=blockBetween(ui,'function memberKoinHomeView(){','function memberKoinArenaView(){');
 assert.ok(home.includes('<h2>Market Watch</h2>'));
 assert.match(home,/Pratinjau 4 dari 12 instrumen/);
 assert.match(home,/UNAVAILABLE/);
 assert.match(home,/data-page="arena"/);
});


test('Member notification polling refreshes the Koin inbox renderer and never uses legacy transaction wording',()=>{
 const start=ui.indexOf('async function pollUserNotifications()');
 const end=ui.indexOf("document.addEventListener('submit'",start);
 assert.ok(start>=0&&end>start);
 const poller=ui.slice(start,end);
 assert.match(poller,/messageApp\.innerHTML=memberKoinNotificationsView\(\)/);
 assert.doesNotMatch(poller,/messageApp\.innerHTML=messagesView\(\)/);
 assert.match(poller,/pemberitahuan baru/);
 assert.match(poller,/Ada pemberitahuan yang belum dibaca/);
 assert.doesNotMatch(poller,/transaksi\/trading|notifikasi transaksi/);
});


test('Member Arena discloses the exact Hybrid five-minute exception and current blocked state',()=>{
 const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
 const disclosure=blockBetween(ui,'function memberKoinOutcomeDisclosure(winrate){','function memberKoinCanStart(checkDirection=true){');
 assert.match(disclosure,/15s, 30s, 45s, dan 60s/);
 assert.match(disclosure,/perubahan mencapai 2 pip/);
 assert.match(disclosure,/hasil mengikuti Winrate PROBABILITY/);
 assert.match(disclosure,/NONAKTIF karena feed resolusi belum lulus QA/);
 assert.match(disclosure,/Winrate efektif akun ini/);
 assert.match(arena,/memberKoinOutcomeDisclosure\(winrate\)/);
 const help=blockBetween(ui,'function memberKoinHelpView(){','function render(){');
 assert.match(help,/snapshot Winrate PROBABILITY/);
});


test('Round confirmation discloses PROBABILITY, the Hybrid threshold and unavailable feed state',()=>{
 const helper=blockBetween(ui,'function memberKoinOutcomeDisclosure(winrate){','function memberKoinCanStart(checkDirection=true){');
 assert.match(helper,/15s, 30s, 45s, dan 60s/);
 assert.match(helper,/perubahan mencapai 2 pip/);
 assert.match(helper,/hasil mengikuti Winrate PROBABILITY/);
 assert.match(helper,/Market Reference hanya referensi visual/);
 assert.match(helper,/NONAKTIF karena feed resolusi belum lulus QA/);
 const confirm=blockBetween(ui,'function memberKoinConfirmHtml(direction){','function memberKoinOutcomeModalHtml(outcome,result){');
 assert.match(confirm,/memberKoinOutcomeDisclosure\(policyText\)/);
});

test('Member Stats uses WIB midnight for Hari Ini and rolling 7/30-day windows',()=>{
 const stats=blockBetween(ui,'function memberKoinStatsView(){','function memberKoinBagView(){');
 assert.match(stats,/const now=Date\.now\(\),todayStart=memberKoinWibDayStart\(new Date\(now\)\)/);
 assert.match(stats,/const windowMs=\(active==='7d'\?7:30\)\*24\*60\*60\*1000/);
 assert.match(stats,/const since=active==='today'\?todayStart:now-windowMs/);
 assert.match(stats,/settledAt>=since&&settledAt<=now/);
 assert.match(stats,/memberKoinIsSettledOutcome\(round\)/);
});

test('Member round readiness accepts only symbols from the final Market Watch registry',()=>{
 const ready=blockBetween(ui,'function memberKoinCanStart(checkDirection=true){','function memberKoinOutcomeRecord(round){');
 assert.match(ready,/memberKoinVisibleSymbols\(\)\.some/);
 assert.doesNotMatch(ready,/Katalog 12 simbol final belum tersambung/);
 assert.match(ready,/Ronde 5 menit belum aktif/);
 const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
 assert.ok(arena.includes('15s/30s/45s/60s memakai Winrate PROBABILITY'));
 assert.match(arena,/Ronde 5 menit tetap nonaktif sampai Hybrid 2 pip lulus QA/);
});

test('Member active rounds expose a server-end-time countdown and wait for server settlement',()=>{
 const rounds=blockBetween(ui,'function memberKoinRoundsView(){','function memberKoinLogView(){');
 const card=blockBetween(ui,'function memberKoinRoundCard(round){','async function submitMemberKoinRound(){');
 assert.match(rounds,/sisa waktu berdasarkan record server/);
 assert.match(card,/data-koin-countdown=/);
 assert.match(card,/round\.endsAt/);
 assert.match(card,/memberKoinCountdownLabel\(round\.endsAt\)/);
 assert.match(card,/Menunggu hasil server/);
 assert.match(ui,/function updateMemberKoinCountdown\(userArea\)/);
 assert.match(ui,/window\.setInterval\(update,1000\)/);
});

test('Member performance curve is cumulative from the same settled round records as Log',()=>{
 const chart=blockBetween(ui,'function memberKoinProgressChart(rounds){','function memberKoinStatsView(){');
 const stats=blockBetween(ui,'function memberKoinStatsView(){','function memberKoinBagView(){');
 assert.match(chart,/filter\(memberKoinIsSettledOutcome\)/);
 assert.match(chart,/sort\(\(a,b\)=>a\.timestamp-b\.timestamp\)/);
 assert.match(chart,/memberKoinNet\(\[item\.round\]\)/);
 assert.match(chart,/<polyline points=/);
 assert.match(chart,/biner-koin-progress-grid/);
 assert.match(chart,/markers=points\.map/);
 assert.match(stats,/memberKoinProgressChart\(rounds\)/);
 assert.match(stats,/TOTAL RONDE/);
 assert.match(stats,/memberKoinNumber\(round\.winAmount\)/);
 assert.match(stats,/— dihitung dari ledger/);
 assert.doesNotMatch(stats,/memberKoinNumber\(round\.stake\)/);
 assert.match(stats,/Winrate aktual merupakan hasil ronde Member/);
 assert.match(stats,/memberKoinWibDayStart\(new Date\(now\)\)/);
});

test('Member device and session screen reads own sessions and offers revoke-others only',()=>{
 const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinAccountView(){');
 const sessions=blockBetween(ui,'async function loadMemberSessions(force=false){','function memberKoinPasswordView(){');
 assert.match(profile,/data-page=\"koin-sessions\"/);
 assert.match(sessions,/api\('\/api\/profile\/sessions'\)/);
 assert.match(sessions,/data-koin-sessions-revoke/);
 assert.match(sessions,/Nama, model, serta lokasi perangkat belum direkam/);
 assert.match(ui,/'koin-sessions':memberKoinSessionsView/);
 assert.match(ui,/api\('\/api\/profile\/sessions\/revoke-others'/);
 assert.match(ui,/state\.koinCountdownTimer/);
});


test('Member profile about page is mapped to a real secondary route',()=>{
 const about=blockBetween(ui,'function memberKoinAboutView(){','function memberKoinSettingsView(){');
 assert.match(about,/Tentang BINER/);
 assert.match(about,/BINER Member v1\.1/);
 assert.match(ui,/'koin-about':memberKoinAboutView/);
 assert.match(ui,/koin-about/);
});

test('Member top navigation matches five reference destinations without replacing bottom navigation',()=>{
 const top=ui.match(/<nav id="member-top-nav" class="biner-member-top-nav" aria-label="Navigasi anggota" hidden><\/nav>/);
 assert.ok(top,'secondary Member navigation shell must exist');
 const helper=blockBetween(ui,'function memberTopNavTarget(page){','function memberNavTarget(page){');
 for(const pair of [
  "['arena','A','Arena']","['sim-wallet','K','Tas Koin']","['contracts','R','Ronde']",
  "['profit','S','Statistik']","['profile','P','Profil']"
 ])assert.ok(ui.includes(pair),'missing secondary navigation destination '+pair);
 assert.match(helper,/'contracts':'contracts'/);
 assert.match(helper,/'profit':'profit'/);
 assert.match(ui,/memberTopNav\.innerHTML=userArea\?memberTopNavMarkup\(\):''/);
 assert.match(ui,/memberTopNav\.hidden=!userArea/);
 const bottom=ui.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/)?.[0]||'';
 assert.match(bottom,/data-nav="home"/);
 assert.match(bottom,/data-nav="results"/);
 assert.match(bottom,/data-nav="arena"/);
 assert.match(bottom,/data-nav="profile"/);
});


test('Member empty states use reference copy and route to the correct recovery action',()=>{
 const helper=blockBetween(ui,'function memberKoinEmptyState(','function memberKoinHomeView(){');
 const rounds=blockBetween(ui,'function memberKoinRoundsView(){','function memberKoinLogView(){');
 const log=blockBetween(ui,'function memberKoinLogView(){','async function openMemberKoinTopup(id){');
 const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
 assert.match(helper,/data-koin-data-refresh/);
 assert.match(helper,/is-warning/);
 assert.match(helper,/is-error/);
 assert.match(rounds,/Belum Ada Ronde Aktif/);
 assert.match(rounds,/Mulai ronde pertama dari Arena/);
 assert.match(rounds,/Data Belum Tersedia/);
 assert.match(rounds,/Coba Lagi/);
 assert.match(log,/Log Masih Kosong/);
 assert.match(log,/Ronde selesai akan tercatat di sini/);
 assert.match(log,/Ke Arena/);
 assert.match(arena,/Koin Tidak Cukup/);
 assert.match(arena,/Saldo tersedia belum cukup untuk modal ini/);
 assert.match(arena,/Lihat Tas Koin/);
 assert.match(ui,/if\(b\.hasAttribute\('data-koin-data-refresh'\)\)/);
 assert.match(ui,/loadMemberKoinData\(\{includeLedger:state\.page==='sim-wallet'\|\|state\.page==='results'\}\)/);
});

test('Member empty/error cards match the reference layout and semantic color variants',()=>{
 const css=ui.slice(ui.indexOf('<style>'),ui.indexOf('</style>'));
 assert.match(css,/\.biner-koin-empty\{display:flex;min-height:246px/);
 assert.match(css,/\.biner-koin-empty\.is-warning/);
 assert.match(css,/\.biner-koin-empty\.is-error/);
});


test('Member UI product decisions match the current BOS authority', () => {
  assert.match(authority,/AC-1[\\s\\S]*QRIS Dipay/);
  assert.match(authority,/AC-2[\\s\\S]*12 approved symbols/);
  assert.match(authority,/XAGUSD[\\s\\S]*LTCUSD/);
  assert.match(authority,/AC-5[\\s\\S]*five Market Reference chart timeframes/);
  assert.match(authority,/1m[\\s\\S]*5m[\\s\\S]*15m[\\s\\S]*30m[\\s\\S]*1H/);
  assert.match(authority,/1 Koin = Rp100/);
  assert.match(authority,/Koin account remains closed-loop/);
});

test('Member Koin QRIS payment view shows only the payment amount and QR, without provider identity', () => {
  const detail=blockBetween(ui,'function memberKoinTopupDetailView(){','function memberKoinRoundDetailView(){');
  assert.match(detail,/Pembayaran QRIS/);
  assert.match(detail,/Total pembayaran/);
  assert.match(detail,/alt="Kode QR pembayaran"/);
  assert.doesNotMatch(detail,/Dipay|Invoice Dipay|Kode Referensi|Biaya|payUrl|Buka halaman pembayaran/);
  assert.match(detail,/data-koin-topup-check/);
});
