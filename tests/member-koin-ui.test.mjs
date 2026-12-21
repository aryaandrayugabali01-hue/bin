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

test('Authenticated Member is routed to the v1.1 Koin-mode screens and detail routes', () => {
  assert.match(ui,/data-nav="arena"/);
  assert.match(ui,/\['arena','▥','Arena'\]/);
  assert.match(ui,/const primary=\['home','results','arena','profile'\]/);
  assert.match(ui,/if\(route==='trade'\)return 'arena'/);
  assert.match(ui,/koin-round-detail/);
  assert.doesNotMatch(ui,/koin-topup-detail|memberKoinTopUpDetailView|data-koin-log-detail/);
  assert.match(ui,/memberKoinRoundDetailView/);
  assert.doesNotMatch(ui,/koin-topup-detail|memberKoinTopUpDetailView|data-koin-log-detail/);
  assert.match(ui,/if\(route==='account-settings'\)return 'profile'/);
  for (const fn of ['memberKoinHomeView','memberKoinArenaView','memberKoinRoundsView','memberKoinLogView','memberKoinRoundDetailView','memberKoinStatsView','memberKoinBagView','memberKoinProfileView','memberKoinNotificationsView','memberKoinHelpView']) {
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
    assert.doesNotMatch(page,/DATA CONTOH|IDR|Rp\s*\d|Rise\s*\/\s*Fall|Deposit|Penarikan/i,name+' must not show legacy financial simulator labels');
    assert.doesNotMatch(page,/\bapi\s*\(/,name+' must not call production APIs');
  }
  const screens=blockBetween(ui,'function memberKoinHeader(','function render(){');
  assert.match(screens,/KOIN INTERNAL · CLOSED-LOOP NON-TUNAI/);
  assert.match(screens,/Koin tidak dapat dibeli dengan uang, dijual, ditarik, ditransfer, diperjualbelikan, atau ditukar menjadi uang maupun manfaat bernilai ekonomi/);
  assert.match(screens,/Akun Koin belum menerima alokasi Admin/);
});

test('Arena asset selection follows the BINER v1.1 symbol-list mockup', () => {
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinModalHtml(kind){');
  for (const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']) {
    assert.ok(arena.includes(symbol), 'missing Arena symbol '+symbol);
  }
  assert.match(arena,/data-koin-symbol-search/);
  assert.match(arena,/data-koin-symbol-select/);
  assert.match(arena,/data-koin-symbol-row/);
  assert.match(arena,/Market Reference belum tersedia/);
  const selector=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinConfirmHtml(direction){');
  for (const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']) assert.ok(selector.includes(symbol),'missing canonical modal symbol '+symbol);
  for (const legacy of ['XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURCAD.vxc','XAGUSD.vxc']) assert.equal(selector.includes(legacy),false,'legacy symbol must not be selectable: '+legacy);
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
  assert.match(arena,/Grafik referensi belum tersedia/);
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

test('Arena stage selector is local-only and preview does not submit a round', () => {
  const modal=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinConfirmHtml(direction){');
  assert.match(modal,/data-koin-asset-search/);
  for (const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']) assert.ok(modal.includes(symbol));
  for (const legacy of ['XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURCAD.vxc','XAGUSD.vxc']) assert.equal(modal.includes(legacy),false);
  assert.match(modal,/Market Reference/);
  assert.doesNotMatch(modal,/api\s*\(/);
  assert.match(ui,/if\(kind==='preview'\)return memberKoinConfirmHtml/);
  const confirm=blockBetween(ui,'function memberKoinConfirmHtml(direction){','function memberKoinOutcomeModalHtml(outcome,result){');
  assert.match(confirm,/data-koin-round-confirm/);
  assert.match(confirm,/1,85x–1,95x termasuk modal/);
});

test('Member Profile follows the v1.1 account, security and preferences hierarchy', () => {
  const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinAccountView(){');
  assert.match(profile,/IDENTITAS MEMBER/);
  assert.match(profile,/Data Akun/);
  assert.match(profile,/Ubah Kata Sandi/);
  assert.match(profile,/Verifikasi Akun/);
  assert.match(profile,/Notifikasi/);
  assert.match(profile,/Pengaturan/);
  assert.match(profile,/Pusat Bantuan/);
  assert.match(profile,/id="logout"/);
  assert.doesNotMatch(profile,/Rekening Wallet Akun Lama|Saldo IDR|Deposit|Withdraw|Exchange|USDT|Rp\\s*\\d/i);
});

test('Member account and password screens keep the existing authenticated form endpoints', () => {
  const account=blockBetween(ui,'function memberKoinAccountView(){','function memberKoinPasswordView(){');
  const password=blockBetween(ui,'function memberKoinPasswordView(){','function memberKoinVerificationView(){');
  assert.match(account,/id="profile-form"/);
  assert.match(account,/profile-display-name/);
  assert.match(account,/memberKoinMaskEmail/);
  assert.match(password,/id="password-form"/);
  assert.match(password,/profile-current-password/);
  assert.match(password,/profile-new-password/);
  assert.match(password,/minlength="10"/);
  assert.ok(ui.includes("f.id==='profile-form'"));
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


test('Member Log mirrors v1.1 Games and Top Up tabs with a shared date filter', () => {
  const log=blockBetween(ui,'function memberKoinLogView(){','function memberKoinRoundDetailView(){');
  assert.match(log,/data-koin-log-date="from"/);
  assert.match(log,/data-koin-log-date="to"/);
  assert.match(log,/data-koin-log-tab="topup"/);
  assert.match(log,/data-koin-log-tab="games"/);
  assert.ok(log.includes("[['all','Semua'],['profit','MENANG'],['loss','KALAH']]"));
  assert.match(log,/Belum ada riwayat permainan/);
  assert.match(log,/Top Up Segera Hadir/);
  assert.match(log,/disabled aria-disabled="true"/);
  assert.ok(ui.includes('state.koinLogFrom=field.value'));
  assert.ok(ui.includes('state.koinLogTo=field.value'));
});

test('Member round detail remains available while Top Up is only an inert disabled placeholder', () => {
  const game=blockBetween(ui,'function memberKoinRoundDetailView(){','function memberKoinStatsView(){');
  const log=blockBetween(ui,'function memberKoinLogView(){','function memberKoinRoundDetailView(){');
  assert.match(game,/Detail Permainan/);
  assert.match(game,/Saldo sebelum/);
  assert.match(game,/Saldo setelah/);
  assert.match(log,/Top Up Segera Hadir/);
  assert.match(log,/disabled aria-disabled="true"/);
  assert.doesNotMatch(ui,/koin-topup-detail|memberKoinTopUpDetailView|data-koin-log-detail/);
  assert.match(ui,/data-koin-round-open=/);
  assert.match(ui,/Top Up belum aktif/);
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

test('Member round flow is server-backed while preview and Top Up remain non-mutating', () => {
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
  assert.match(ui,/Top Up belum aktif/);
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


test('Arena opens the dedicated All Symbols screen and keeps market values unavailable', () => {
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
  const allSymbols=blockBetween(ui,'function memberKoinAllSymbolsView(){','function memberKoinModalHtml(kind){');
  assert.match(arena,/data-koin-all-symbols-open/);
  assert.match(allSymbols,/data-koin-all-symbol-search/);
  assert.match(allSymbols,/data-koin-all-symbol-select/);
  for(const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'])assert.ok(allSymbols.includes(symbol));
  assert.match(allSymbols,/Status Feed/);
  assert.match(allSymbols,/Bid/);
  assert.match(allSymbols,/Ask/);
  assert.match(allSymbols,/UNAVAILABLE/);
  assert.match(ui,/data-koin-all-symbol-empty/);
  assert.match(ui,/memberKoinAllSymbolsView/);
  assert.match(ui,/route==='all-symbols'/);
});

test('Selecting an All Symbols row returns to Arena with the selected asset only', () => {
  assert.ok(ui.includes("if(b.dataset.koinAllSymbolSelect){state.koinSelectedAsset=b.dataset.koinAllSymbolSelect;state.koinArenaMode='trading';memberNavigate('arena');render();return}"));
  assert.match(ui,/data-koin-all-symbol-search/);
  assert.match(ui,/memberKoinFilterSymbols\('all'/);
  assert.match(ui,/memberKoinFilterSymbols\('arena'/);
  assert.match(ui,/memberKoinFilterSymbols\('asset'/);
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

test('All Symbols and result presentation remain scoped to authenticated Member UI', () => {
  assert.ok(ui.includes('body.user-portal-active .biner-all-symbols-page'));
  assert.ok(ui.includes('body.user-portal-active .biner-koin-result-backdrop'));
  assert.match(ui,/koinLastResult:null/);
  assert.match(ui,/data-koin-result-modal/);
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

test('Member Market Reference uses the canonical 12 symbols and does not enable price-based outcome',()=>{
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
  const all=blockBetween(ui,'function memberKoinAllSymbolsView(){','function memberKoinModalHtml(kind){');
  for(const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']){assert.ok(arena.includes(symbol));assert.ok(all.includes(symbol));}
  assert.match(arena,/harga tidak menentukan hasil ronde/);
  assert.match(arena,/data-koin-symbol-search/);
  assert.match(arena,/data-koin-arena-category/);
  assert.match(arena,/UNAVAILABLE/);
  assert.match(arena,/5m[\s\S]*?disabled/);
  assert.match(ui,/Market hanya referensi visual/);
});

test('Member catalogue exposes only the 12 approved symbols and category filters across all pickers',()=>{
  const approved=['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
  const all=blockBetween(ui,'function memberKoinAllSymbolsView(){','function memberKoinModalHtml(kind){');
  const modal=blockBetween(ui,'function memberKoinModalHtml(kind){','function memberKoinConfirmHtml(direction){');
  for(const symbol of approved){assert.ok(arena.includes(symbol)||ui.includes("'"+symbol+"'"));assert.ok(all.includes(symbol)||ui.includes("'"+symbol+"'"));assert.ok(modal.includes(symbol)||ui.includes("'"+symbol+"'"));}
  for(const item of ['METALS','FOREX','CRYPTO','UNAVAILABLE'])assert.ok(ui.includes(item));
  for(const attr of ['data-koin-arena-category','data-koin-all-category','data-koin-asset-category'])assert.ok(ui.includes(attr));
  assert.ok(ui.includes('memberKoinFilterSymbols'));
});

test('Member UI blocks unsupported 5-minute rounds and discloses the active probability resolver',()=>{
  const arena=blockBetween(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
  const confirm=blockBetween(ui,'function memberKoinConfirmHtml(direction){','function memberKoinOutcomeModalHtml(outcome,result){');
  assert.ok(arena.includes('data-koin-duration="5m" disabled'));
  assert.ok(arena.includes('Resolution Feed Hybrid 2 pip'));
  assert.ok(confirm.includes('snapshot PROBABILITY'));
  assert.ok(confirm.includes('Winrate efektif'));
  assert.ok(ui.includes('memberKoinDurationSeconds(state.koinSelectedDuration)===300'));
});

test('Home daily metric uses Jakarta dates and labels account-wide aggregate separately',()=>{
  const home=blockBetween(ui,'function memberKoinHomeView(){','function memberKoinArenaView(){');
  assert.ok(home.includes('memberKoinJakartaDate(round.settledAt||round.createdAt)'));
  assert.ok(home.includes('Statistik Akun'));
  assert.ok(home.includes('Winrate akun'));
  assert.ok(ui.includes('function memberKoinJakartaDate('));
});

test('Tas Koin is reachable from Profile and unprovisioned account displays zero balance',()=>{
  const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinAccountView(){');
  const bag=blockBetween(ui,'function memberKoinBagView(){','function memberKoinLedgerDetailView(){');
  assert.ok(profile.includes('data-page="sim-wallet"'));
  assert.ok(profile.includes('Tas Koin'));
  assert.ok(bag.includes("loaded?memberKoinFormat(account.total??0):'—'"));
  assert.ok(bag.includes('Saldo awal 0,00 Koin'));
});

test('Authenticated Member accent uses navy and cyan with no orange leftovers in scoped styles',()=>{
  const start=ui.indexOf('/* BINER Member · Koin internal visual-first');
  const end=ui.indexOf('</style>',start);
  const css=ui.slice(start,end);
  assert.ok(css.includes('body.user-portal-active{--gold:#00d5e8'));
  assert.ok(!css.includes('#ff6b2c')&&!css.includes('#ff8a3d')&&!css.includes('#ffb38f')&&!css.includes('255,107,44'));
});
