import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { renderLegalPage } from '../src/legal-pages.js';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const stage1Audit = await readFile(new URL('../docs/STAGE1_VISUAL_FIRST_AUDIT.md', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}


test('Public landing follows the deep navy design system and scales beyond the mobile canvas', () => {
  assert.match(ui, /body\.landing-screen\{background:#071629!important/);
  assert.match(ui, /\.nx-public-landing\{width:100%!important;max-width:1180px!important/);
  assert.match(ui, /\.nx-public-hero\{[\s\S]*?linear-gradient\(112deg,#071629 0%,#0d223a 58%,#173a5c 100%\)/);
  assert.match(ui, /\.nx-public-feature\{[\s\S]*?linear-gradient\(145deg,#102b48,#0a1d33\)/);
  assert.match(ui, /@media\(min-width:761px\)/);
  assert.match(ui, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)!important/);
  assert.match(ui, /@media\(max-width:760px\)/);
});

test('Privacy Policy and Terms use the same dark navy public design tokens', () => {
  for (const kind of ['privacy', 'terms']) {
    const html = renderLegalPage(kind);
    assert.match(html, /body class="nx-public-document"/);
    assert.match(html, /#071629/);
    assert.match(html, /#0d223a/);
    assert.match(html, /#173a5c/);
    assert.match(html, /#00d5e8/);
    assert.match(html, /#ff6b2c/);
    assert.match(html, /background:linear-gradient\(150deg,#102b48,#0a1d33\)/);
  }
  assert.match(renderLegalPage('privacy'), /Kebijakan Privasi/);
  assert.match(renderLegalPage('terms'), /Syarat dan Ketentuan/);
});

test('Stage 1 audit log records the reconciled local simulator fixtures and open access gate', () => {
  assert.match(stage1Audit, /Rekonsiliasi fixture Member, Results, Profit, dan Dompet/);
  assert.match(stage1Audit, /Rp12\.697\.500/);
  assert.match(stage1Audit, /Rp12\.622\.500/);
  assert.match(stage1Audit, /ADMIN_PASSWORD/);
  assert.match(stage1Audit, /Tahap 2 belum dimulai/);
});

test('Member and public styles prevent page-level horizontal overflow and respect reduced motion', () => {
  assert.match(ui, /html,body\{width:100%;min-width:0;max-width:100%;overflow-x:hidden/);
  assert.match(ui, /\.biner-prototype-table-wrap\{max-width:100%;overflow-x:auto/);
  assert.match(ui, /@media\(prefers-reduced-motion:reduce\)/);
});

test('Stage 1 uses one canonical BINER v1.1 design-token root and mobile breakpoints', () => {
  assert.equal((ui.match(/:root\s*\{/g) || []).length, 1);
  assert.match(ui, /--bg:#071629/);
  assert.match(ui, /--panel:#0d223a/);
  assert.match(ui, /--panel2:#173a5c/);
  assert.match(ui, /--blue:#00d5e8/);
  assert.match(ui, /--gold:#ff6b2c/);
  assert.match(ui, /--green:#20b981/);
  assert.match(ui, /--red:#ef5b63/);
  assert.match(ui, /--soft:rgba\(130,164,197,\.10\)/);
  assert.match(ui, /--neon:#00d5e8/);
  assert.match(ui, /@media\(max-width:760px\)/);
  assert.match(ui, /@media\(max-width:390px\)/);
  assert.match(ui, /prefers-reduced-motion:reduce/);
  assert.doesNotMatch(ui, /--bg:#030b18/);
  assert.doesNotMatch(ui, /--bg:#050b18/);
});

test('Profit dashboard is registered and its fixture is clearly labelled as sample IDR data', () => {
  const profit = blockBetween(ui, 'const PROFIT_FIXTURE_ROWS=[', 'function memberPrototypeHeader(');
  assert.match(ui, /profit:profitView/);
  assert.match(ui, /\['profit','▤','Statistik & Performa'\]/);
  assert.match(profit, /DATA CONTOH/);
  assert.match(profit, /IDR virtual/);
  assert.match(profit, /Kurva Performa/);
  assert.match(profit, /Riwayat Hasil/);
  assert.match(profit, /biner-profit-range/);
  assert.match(profit, /biner-profit-symbol/);
  assert.match(profit, /biner-profit-filter-summary/);
  assert.match(profit, /PROFIT_FIXTURE_ROWS/);
  assert.match(profit, /profitFilteredRows\(range,symbol,now=new Date\(\)\)/);
  assert.match(profit, /updateProfitPreview\(\)/);
  assert.match(profit, /biner-profit-metrics/);
  assert.match(profit, /biner-profit-chart/);
  assert.match(profit, /biner-profit-history/);
  assert.doesNotMatch(profit, /\bapi\s*\(/);
});

test('Member simulator sample balances and recent results reconcile with Profit fixtures', () => {
  const fixtureMatch = ui.match(/const PROFIT_FIXTURE_ROWS=(\[[\s\S]*?\]);/);
  assert.ok(fixtureMatch, 'profit fixture rows must remain a local literal');
  const rows = vm.runInNewContext(fixtureMatch[1]);
  const net30 = rows.reduce((sum, row) => sum + row.pnl, 0);
  const todayPnl = rows.filter(row => Number.isFinite(row.hoursAgo)).reduce((sum, row) => sum + row.pnl, 0);
  assert.equal(net30, 197500);
  assert.equal(todayPnl, 17500);
  const total = 12500000 + net30;
  const locked = 75000;
  const available = total - locked;
  assert.equal(total, 12697500);
  assert.equal(available, 12622500);

  const home = blockBetween(ui, 'function homeView(){', 'function transactionsView(){');
  assert.match(home, /simulatorSampleWalletSummary\(\)/);
  assert.match(home, /simulatorSampleFormatIdr\(wallet\.todayPnl,true\)/);
  assert.match(home, /REF-DEMO-001/);
  assert.match(home, /REF-DEMO-002/);
  assert.doesNotMatch(home, /DEMO-OPEN-001/);

  const results = blockBetween(ui, 'function resultsView(){', 'function simWalletView(){');
  assert.match(results, /profitFixtureTimeLabel/);

  const wallet = blockBetween(ui, 'function simWalletView(){', 'function helpView(){');
  assert.match(wallet, /simulatorSampleWalletSummary\(\)/);
  assert.match(wallet, /Saldo Tersedia/);
  assert.match(wallet, /wallet\.available/);
  assert.match(wallet, /wallet\.locked/);
  assert.match(wallet, /REF-DEMO-002 · LOSS/);
  assert.match(wallet, /DEMO-OPEN-001/);
  assert.match(wallet, /DEMO-OPEN-002/);

  const metrics = blockBetween(ui, 'function profitMetricsMarkup(rows){', 'function profitHistoryMarkup');
  assert.match(metrics, /simulatorSampleWalletSummary\(\)/);
  assert.match(metrics, /wallet\.total/);
});

test('Rise/Fall workspace is a disabled prototype with no order API or wallet mutation', () => {
  const panel = blockBetween(ui, 'function riseFallPrototypePanel(currentPrice,quoteCurrency){', 'function tradeView(){');
  assert.match(panel, /PROTOTYPE · NONAKTIF/);
  assert.match(panel, /RISE/);
  assert.match(panel, /FALL/);
  assert.match(panel, /disabled/);
  assert.match(panel, /tidak mengirim transaksi/);
  assert.match(panel, /distribusi hasil menggunakan profil winrate yang dikonfigurasi Admin/);
  assert.match(panel, /bukan settlement berdasarkan harga pasar/);
  assert.match(panel, /Ringkasan &amp; Konfirmasi/);
  assert.doesNotMatch(panel, /\bapi\s*\(/);
  assert.doesNotMatch(panel, /data-open-trade-side/);
});

test('Existing LONG/SHORT trading module remains available and keeps its USDT margin disclosure', () => {
  const trade = blockBetween(ui, 'function legacyTradeView(){', 'function assetPrice(');
  assert.match(trade, /SIMULASI INTERNAL/);
  assert.match(trade, /Margin didebit dari saldo USDT Wallet BINER/);
  assert.match(trade, /MODUL TRADING LAMA · LONG \/ SHORT · USDT/);
  assert.match(trade, /data-open-trade-side/);
  assert.match(ui, /async function loadTradeMarket\(/);
});

test('Winrate Control exposes the full Stage 1 configuration surface without persistence calls', () => {
  const adminPanels = blockBetween(ui, 'function adminStage1Panels(){', 'async function adminView(){');
  assert.match(adminPanels, /data-admin-panel="winrate"/);
  for (const field of [
    'biner-winrate-target', 'biner-winrate-mode', 'Cakupan Grafik', 'Cakupan Durasi Ronde',
    'biner-winrate-duration', 'biner-winrate-pause', 'Jeda ronde baru',
    'Kelompok Pemain', 'Periode Mulai', 'Periode Selesai',
    'Jadwal', 'biner-winrate-batch', 'Versi Kebijakan',
    'Pratinjau Pengaturan', 'Riwayat Perubahan', 'Admin Contoh'
  ]) assert.ok(adminPanels.includes(field), 'missing Winrate Control field: ' + field);
  const winrateHistory = adminPanels.slice(adminPanels.indexOf('Riwayat Perubahan'));
  assert.match(winrateHistory, /<th>Scope<\/th>/);
  assert.match(winrateHistory, /Game Koin · semua grafik · semua durasi ronde/);
  assert.match(adminPanels, /min="0" max="100"/);
  assert.match(adminPanels, /Simpan konfigurasi · belum aktif/);
  assert.match(adminPanels, /Koin internal non-tunai/);
  for (const id of [
    'biner-winrate-target', 'biner-winrate-mode', 'biner-winrate-scope',
    'biner-winrate-group', 'biner-winrate-duration', 'biner-winrate-pause',
    'biner-winrate-start', 'biner-winrate-end',
    'biner-winrate-schedule', 'biner-winrate-batch', 'biner-winrate-status'
  ]) assert.ok(adminPanels.includes('id="' + id + '"'), 'missing local preview control: ' + id);
  assert.match(adminPanels, /AKTIF · pratinjau saja/);
  assert.match(adminPanels, /NONAKTIF · pratinjau saja/);
  assert.match(adminPanels, /id="biner-winrate-reason"/);
  assert.match(adminPanels, /Simpan konfigurasi · belum aktif/);
  assert.match(adminPanels, /jumlah ronde tercapai dibulatkan ke bilangan bulat terdekat/);
  assert.match(adminPanels, /Jeda hanya menghentikan ronde baru/);
  assert.doesNotMatch(adminPanels, /\bapi\s*\(/);
  const preview = blockBetween(ui, 'function updateWinratePreview(){', '\nasync function adminView(){');
  assert.doesNotMatch(preview, /\bapi\s*\(/);
});

test('Admin prototype panels cover settings, analytics, risk, payout, market, settlement, audit and system', () => {
  for (const panel of [
    'contract-settings', 'winrate-analytics', 'risk', 'payout-config',
    'market-monitor', 'settlement-monitor', 'audit-log', 'system-settings'
  ]) assert.ok(ui.includes('data-admin-panel="' + panel + '"'), 'missing Admin panel ' + panel);
  const adminView = blockBetween(ui, 'async function adminView(){', 'function mouDocumentHtml(');
  for (const tab of ['dashboard', 'users', 'settlement-monitor', 'winrate']) {
    assert.ok(adminView.includes('data-admin-tab="' + tab + '"'), 'missing primary Admin navigation ' + tab);
  }
  for (const entry of [
    "['deposits','Deposit Wallet Lama']", "['withdrawals','Penarikan Wallet Lama']",
    "['trading','Trading Wallet Lama']", "['contract-settings','Pengaturan Kontrak']",
    "['winrate-analytics','Winrate Analytics']", "['risk','Risk Management']",
    "['payout-config','Payout Configuration']", "['market-monitor','Market Data']",
    "['audit-log','Audit Log']", "['system-settings','System Settings']"
  ]) assert.ok(adminView.includes(entry), 'missing secondary Admin menu item ' + entry);
});

test('The four-item Member bottom navigation follows the latest game-mode plan', () => {
  const match = ui.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/);
  assert.ok(match);
  const entries = Array.from(match[0].matchAll(/data-nav="([^"]+)"[\s\S]*?<span>([^<]+)<\/span>/g), item => [item[1], item[2]]);
  assert.deepEqual(entries, [
    ['home', 'Beranda'],
    ['results', 'Log'],
    ['arena', 'Arena'],
    ['profile', 'Profil']
  ]);
  assert.equal((match[0].match(/class="navbtn/g) || []).length, 4);
  assert.ok(ui.includes('grid-template-columns:repeat(4,minmax(0,1fr))!important'));
});


test('Destructive buttons stay red and inactive member navigation stays neutral', () => {
  const stage1Css = ui.slice(ui.indexOf('/* BINER Stage 1 Visual-First'), ui.indexOf('</style>'));
  assert.ok(stage1Css.includes('button.danger{'));
  assert.ok(stage1Css.includes('background:linear-gradient(115deg,#ef5b63,#d94a55)!important'));
  assert.ok(stage1Css.includes('.bottom button.navbtn:not(.active){'));
  assert.ok(stage1Css.includes('background:transparent!important'));
  assert.ok(stage1Css.includes('.bottom button.navbtn.active{'));
  assert.ok(stage1Css.includes('background:rgba(0,213,232,.09)!important'));
});


test('Member drawer exposes the nine game-mode pages without legacy money destinations', () => {
  const menu = blockBetween(ui, 'function globalMenu(){', "if(state.portal==='admin'){");
  for (const entry of [
    "['home','⌂','Beranda Gim']",
    "['results','⌁','Log Ronde']",
    "['arena','▥','Arena Tantangan']",
    "['contracts','◷','Ronde Berjalan']",
    "['profit','▤','Statistik & Performa']",
    "['sim-wallet','◈','Tas Koin']",
    "['profile','◉','Profil & Keamanan']",
    "['messages','✉','Notifikasi']",
    "['help','?','Pusat Bantuan']"
  ]) assert.ok(menu.includes(entry), 'missing Member menu entry ' + entry);
  assert.doesNotMatch(menu, /legacy-trade|transactions|deposit|withdraw|exchange/);
  for (const route of ['contracts:contractsView','results:resultsView',"'sim-wallet':simWalletView",'help:helpView']) {
    assert.ok(ui.includes(route), 'missing Member route ' + route);
  }
});

test('Open Contracts, Results, Simulated Wallet and Help are sample-only pages without production API calls', () => {
  const contracts = blockBetween(ui, 'function contractsView(){', 'function resultsView(){');
  const results = blockBetween(ui, 'function resultsView(){', 'function simWalletView(){');
  const wallet = blockBetween(ui, 'function simWalletView(){', 'function helpView(){');
  const help = blockBetween(ui, 'function helpView(){', 'function readProofDataUrl(blob){');
  for (const [name, page] of [['contracts',contracts],['results',results],['wallet',wallet],['help',help]]) {
    assert.match(page, /DATA CONTOH|PANDUAN/);
    assert.equal(page.includes('api('), false, name + ' must not call production APIs');
  }
  assert.match(contracts, /DEMO-OPEN-001/);
  assert.match(contracts, /Referensi Pasar Awal/);
  assert.match(contracts, /Sisa Waktu/);
  assert.match(results, /Referensi Pasar Akhir/);
  assert.match(results, /REF-DEMO-001/);
  assert.match(results, /Payout/);
  assert.match(results, /Durasi/);
  assert.match(contracts, /memberPrototypeHeader/);
  const header = blockBetween(ui, 'function memberPrototypeHeader(', 'function memberPrototypeNotice(');
  assert.match(header, /PROTOTYPE/);
  assert.match(results, /Hasil \/ Results/);
  assert.match(results, /DATA CONTOH/);
  assert.match(wallet, /Dompet Simulasi IDR/);
  assert.match(wallet, /tidak memiliki nilai ekonomi/);
  assert.match(wallet, /tidak terhubung ke wallet akun lama/i);
  assert.match(help, /Informasi kontak belum diketahui/);
});

test('Member Dashboard separates the virtual IDR sample portfolio from the existing account wallet', () => {
  const home = blockBetween(ui, 'function homeView(){', 'function transactionsView(){');
  assert.match(home, /BINER SIMULATOR · MEMBER AREA/);
  assert.match(home, /Saldo Simulasi Virtual/);
  assert.match(home, /simulatorSampleWalletSummary\(\)/);
  assert.match(home, /simulatorSampleFormatIdr\(wallet\.total\)/);
  assert.match(home, /REF-DEMO-001/);
  assert.match(home, /REF-DEMO-002/);
  assert.doesNotMatch(home, /DEMO-OPEN-001/);
  assert.match(home, /data-page="sim-wallet"/);
  assert.doesNotMatch(home, /WALLET AKUN LAMA|Wallet akun lama|data-page="deposit"|data-page="withdraw"|data-page="exchange"/);
  assert.match(home, /P\/L hari ini/);
  assert.match(home, /Instrumen Favorit/);
  assert.match(home, /Aktivitas Simulasi Terakhir/);
});




test('Desktop viewport releases the mobile-only 430px canvas and restores responsive page layouts', () => {
  const start = ui.indexOf('/* BINER responsive desktop canvas: release the 430px mobile shell above the mobile breakpoint. */');
  assert.ok(start >= 0, 'desktop canvas override is present');
  const desktop = ui.slice(start, ui.indexOf('</style>', start));
  assert.match(desktop, /@media\(min-width:761px\)/);
  assert.match(desktop, /body\.landing-screen #app\{[\s\S]*?max-width:1180px!important/);
  assert.match(desktop, /body\.landing-screen #app \.nx-public-landing\{[\s\S]*?max-width:1180px!important/);
  assert.match(desktop, /#app\{[\s\S]*?width:min\(100%,1180px\)!important;[\s\S]*?max-width:1180px!important/);
  assert.match(desktop, /#app \.grid\{grid-template-columns:repeat\(12,minmax\(0,1fr\)\)!important\}/);
  assert.match(desktop, /#app \.formgrid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important\}/);
  for (const selector of ['#app .nx-public-landing', '#app .nx-admin-console', '#app .nx-trade-page', '#app .nx-user-mou', '.nx-global-header .topin']) {
    assert.ok(desktop.includes(selector), 'desktop width is restored for ' + selector);
  }
  assert.match(ui, /@media\(max-width:760px\)/);
});


test('Public login and registration text retains readable contrast after shared shell CSS', () => {
  const title = ui.indexOf('body.auth-screen.auth-user-screen #app .nx-public-auth-page .auth-user .title');
  const labels = ui.indexOf('body.auth-screen.auth-user-screen #app .nx-public-auth-page .auth-user .auth-form label');
  const subtitle = ui.indexOf('body.auth-screen.auth-user-screen #app .nx-public-auth-page .auth-user .auth-subtitle');
  const shell = ui.indexOf('PUBLIC_SHELL_CSS}');
  assert.ok(title > shell, 'auth title override follows public shell CSS');
  assert.ok(labels > shell, 'auth label override follows public shell CSS');
  assert.ok(subtitle > shell, 'auth subtitle override follows public shell CSS');
  assert.match(ui.slice(title, title + 180), /color:#0b1e40!important/);
  assert.match(ui.slice(labels, labels + 200), /color:#244261!important/);
  assert.match(ui.slice(subtitle, subtitle + 190), /color:#536985!important/);
  assert.match(ui, /auth-google/);
});

test('Profile clearly separates the legacy account wallet from the non-cash IDR simulation wallet', () => {
  const profile = blockBetween(ui, 'function profileView(){', 'function showOwnerProofModal(');
  assert.match(profile, /Profil &amp; Keamanan/);
  assert.match(profile, /DOMPET SIMULASI IDR/);
  assert.match(profile, /data-page="sim-wallet"/);
  assert.match(profile, /DATA CONTOH · non-tunai · tidak terhubung ke wallet akun lama/);
  assert.match(profile, /WALLET AKUN LAMA · SALDO AKUN/);
  assert.match(profile, /WALLET AKUN LAMA · TOTAL ESTIMASI ASET/);
  assert.match(profile, /Rekening Wallet Akun Lama/);
  assert.match(profile, /AKSI WALLET AKUN LAMA/);
  for (const action of ['deposit', 'withdraw', 'exchange']) {
    assert.ok(profile.includes('data-page="' + action + '"'), 'legacy wallet action remains available: ' + action);
  }
  assert.doesNotMatch(profile, /\bapi\s*\(/);
  const wallet = blockBetween(ui, 'function simWalletView(){', 'function helpView(){');
  assert.match(wallet, /tidak terhubung ke wallet akun lama/i);
  assert.match(wallet, /tidak memiliki nilai ekonomi/);
});

test('Legacy transaction history is distinguished from the separate simulation results page', () => {
  const history = blockBetween(ui, 'function transactionsView(){', 'function profitView(){');
  assert.match(history, /WALLET AKUN LAMA/);
  assert.match(history, /aktivitas wallet akun/);
  assert.match(history, /Hasil kontrak simulasi IDR berada di halaman terpisah/);
  assert.match(history, /data-page="results"/);
  for (const filter of ['all', 'deposit', 'withdraw', 'trade', 'exchange']) {
    assert.ok(history.includes("['" + filter + "'"), 'missing legacy transaction filter: ' + filter);
  }
});

test('Member dashboard is focused on non-cash IDR simulation and keeps legacy wallet off its primary path', () => {
  const home = blockBetween(ui, 'function homeView(){', 'function transactionsView(){');
  assert.match(home, /BINER SIMULATOR · MEMBER AREA/);
  assert.match(home, /Saldo Simulasi Virtual/);
  assert.match(home, /Ringkasan Simulasi/);
  assert.match(home, /Instrumen Favorit/);
  assert.match(home, /Aktivitas Simulasi Terakhir/);
  assert.doesNotMatch(home, /nx-home-accountbar|Akses cepat|Pasar Populer|data-page="deposit"|data-page="withdraw"|data-page="exchange"/);
});

test('Primary Trading page is the Rise/Fall simulator workspace; legacy LONG/SHORT remains isolated', () => {
  const sim = blockBetween(ui, 'function tradeView(){', 'function legacyTradeView(){');
  const legacy = blockBetween(ui, 'function legacyTradeView(){', 'function assetPrice(');
  assert.match(sim, /Trading Rise \/ Fall/);
  assert.match(sim, /MARKET REFERENCE/);
  assert.match(sim, /riseFallPrototypePanel\(currentPrice,quoteCurrency\)/);
  assert.doesNotMatch(sim, /LEVERAGE_OPTIONS|data-open-trade-side|Margin|LONG \/ SHORT/);
  assert.match(legacy, /MODUL TRADING LAMA · LONG \/ SHORT · USDT/);
  assert.match(legacy, /Margin didebit dari saldo USDT Wallet BINER/);
  assert.match(legacy, /data-open-trade-side/);
  assert.match(ui, /'legacy-trade':legacyTradeView/);
});

test('Member Profile prioritizes identity, simulator navigation and security over the legacy wallet', () => {
  const profile = blockBetween(ui, 'function profileView(){', 'function showOwnerProofModal(');
  assert.ok(profile.indexOf('IDENTITAS AKUN') < profile.indexOf('DOMPET SIMULASI IDR'));
  assert.ok(profile.indexOf('DOMPET SIMULASI IDR') < profile.indexOf('Menu Simulasi'));
  assert.ok(profile.indexOf('Menu Simulasi') < profile.indexOf('Modul Wallet Akun Lama'));
  assert.match(profile, /<details class="biner-legacy-wallet-details">/);
  assert.match(profile, /AKSI WALLET AKUN LAMA/);
  assert.match(profile, /Keamanan Akun/);
  assert.match(ui, /\.biner-legacy-wallet-details>summary/);
});



test('Official BINER wide wordmark is contained without cropping in the shared mobile header', () => {
  const patch = ui.slice(ui.indexOf('/* BINER Stage 1 mobile acceptance patch · v1.1 */'), ui.indexOf('</style>'));
  assert.ok(patch.length > 0);
  assert.ok(patch.includes('object-fit:contain!important'));
  assert.ok(patch.includes('object-position:center center!important'));
  assert.ok(patch.includes('aspect-ratio:280/77!important'));
  assert.equal(patch.includes('object-fit:cover!important'), false);
});

test('Results provides complete stacked mobile cards while preserving the detailed desktop history table', () => {
  const results = blockBetween(ui, 'function resultsView(){', 'function simWalletView(){');
  for (const field of ['biner-results-mobile','biner-results-desktop','Referensi Pasar Awal','Referensi Pasar Akhir','Durasi','Payout','DATA CONTOH']) {
    assert.ok(results.includes(field), 'missing responsive Results field: ' + field);
  }
  assert.ok(results.includes('REF-DEMO-001'));
  assert.ok(results.includes('REF-DEMO-002'));
  assert.ok(results.includes('REF-DEMO-003'));
  assert.equal(results.includes('api('), false);
  const patch = ui.slice(ui.indexOf('/* BINER Stage 1 mobile acceptance patch · v1.1 */'), ui.indexOf('</style>'));
  assert.ok(patch.includes('.biner-results-mobile{display:grid;gap:9px}'));
  assert.ok(patch.includes('.biner-results-desktop{display:none!important}'));
});

test('Results desktop table uses the same relative WIB fixture timestamps as mobile cards', () => {
  const results = blockBetween(ui, 'function resultsView(){', 'function simWalletView(){');
  const sandbox = {
    memberPrototypeHeader: () => '',
    memberPrototypeNotice: () => '',
    profitFixtureTimeLabel: row => row.hoursAgo === 1
      ? '10 Des 2026 · 19:00'
      : row.hoursAgo === 3
        ? '10 Des 2026 · 17:00'
        : '09 Des 2026 · 12:00',
    esc: value => String(value ?? '')
  };
  vm.runInNewContext(results + '\nthis.renderResults = resultsView;', sandbox);
  const html = sandbox.renderResults();
  for (const timestamp of ['10 Des 2026 · 19:00', '10 Des 2026 · 17:00', '09 Des 2026 · 12:00']) {
    assert.equal(html.split(timestamp).length - 1, 2, 'timestamp must appear once in mobile and once in desktop');
  }
  for (const reference of ['REF-DEMO-001', 'REF-DEMO-002', 'REF-DEMO-003']) {
    assert.equal(html.split(reference).length - 1, 2, 'reference must be shared by mobile and desktop');
  }
  assert.doesNotMatch(html, /09 Des 2026 · 14:32|09 Des 2026 · 13:58|09 Des 2026 · 11:14/);
});

test('Member prototype pages retain readable mobile side gutters', () => {
  const patch = ui.slice(ui.indexOf('/* BINER Stage 1 mobile acceptance patch · v1.1 */'), ui.indexOf('</style>'));
  assert.ok(patch.includes('body.user-portal-active #app .biner-member-page{padding-left:12px!important;padding-right:12px!important}'));
});

test('Contract confirmation table wraps long policy text instead of clipping the mobile viewport', () => {
  const patch = ui.slice(ui.indexOf('/* BINER Stage 1 mobile acceptance patch · v1.1 */'), ui.indexOf('</style>'));
  assert.ok(patch.includes('biner-contract-confirm-preview .biner-prototype-table{width:100%!important;min-width:0!important;table-layout:fixed!important}'));
  assert.ok(patch.includes('white-space:normal!important;overflow-wrap:anywhere!important'));
  const panel = blockBetween(ui, 'function riseFallPrototypePanel(', 'function tradeView(){');
  assert.ok(panel.includes('Ringkasan &amp; Konfirmasi'));
  assert.ok(panel.includes('biner-prototype-table'));
});

test('Trading pair label and simulated ticket denomination follow the selected market provider', () => {
  const trade = blockBetween(ui, 'function tradeView(){', 'function legacyTradeView(){');
  const ticket = blockBetween(ui, 'function riseFallPrototypePanel(', 'function tradeView(){');
  assert.ok(trade.includes("const quoteCurrency=String(m?.source||'').toLowerCase().includes('kraken')?'USD':'USDT';"));
  assert.ok(trade.includes("esc(state.symbol)+'/'+quoteCurrency"));
  assert.ok(trade.includes("riseFallPrototypePanel(currentPrice,quoteCurrency)"));
  assert.ok(ticket.includes("quoteCurrency==='USD'?'USD':'USDT'"));
  assert.ok(ticket.includes("esc(state.symbol)+'/'+quoteUnit"));
  assert.ok(ticket.includes("currentPrice+' '+quoteUnit"));
});


test('Admin and Owner login portals use the v1.1 dark control shell and the matching official dark logo', () => {
  assert.ok(ui.includes("path==='/admin/login'"));
  assert.ok(ui.includes("state.portal==='admin'?'/api/admin/login'"));
  assert.match(ui, /Admin Console/);
  assert.match(ui, /const authBrandHtml = isControl \?/);
  const patch = ui.slice(ui.indexOf('/* BINER Admin/Owner control portal · v1.1 dark operational shell */'), ui.indexOf('</style>'));
  assert.ok(patch.length > 0, 'Admin portal v1.1 CSS is present');
  for (const token of ['#071629','#0d223a','#173a5c','#00d5e8','#ff6b2c','object-fit:contain!important','auth-control-back']) {
    assert.ok(patch.includes(token), 'missing Admin portal visual token: ' + token);
  }
  assert.match(ui, /async function adminView\(\)/);
  assert.match(ui, /data-admin-panel="winrate"/);
  assert.match(ui, /data-admin-panel="winrate-analytics"/);
});


test('Admin overview prioritizes simulator policy and separates legacy wallet operations', () => {
  const admin = blockBetween(ui, 'async function adminView(){', 'function mouDocumentHtml(');
  assert.match(admin, /biner-admin-sim-overview/);
  assert.match(admin, /Ringkasan Simulator/);
  assert.match(admin, /POLICY PRATINJAU · NONAKTIF/);
  assert.match(admin, /WINRATE-PROTOTYPE-0\.1 · TARGET 60%/);
  assert.match(admin, /OPERASIONAL AKUN LAMA/);
  assert.match(admin, /Buka Winrate Control/);
});

test('Admin primary navigation opens Overview, Members, Contract Monitor and Winrate Control first', () => {
  const admin = blockBetween(ui, 'async function adminView(){', 'function mouDocumentHtml(');
  const start = admin.indexOf('<nav class="nx-admin-bottom"');
  const end = admin.indexOf('</nav>', start);
  const nav = admin.slice(start, end);
  const tabs = Array.from(nav.matchAll(/data-admin-tab="([^"]+)"/g), match => match[1]);
  assert.deepEqual(tabs, ['dashboard', 'users', 'settlement-monitor', 'winrate']);
  assert.match(admin, /Deposit Wallet Lama/);
  assert.match(admin, /Trading Wallet Lama/);
  assert.match(admin, /Penyesuaian Saldo Lama/);
});

test('Admin Winrate Analytics distinguishes configured target from actual results by period, instrument and duration', () => {
  const panels = blockBetween(ui, 'function adminStage1Panels(){', 'function updateWinratePreview(){');
  const analytics = blockBetween(panels, 'data-admin-panel="winrate-analytics"', 'data-admin-panel="risk"');
  for (const field of ['Target winrate', 'Winrate aktual', 'Selisih target', 'Target vs Winrate Aktual', 'Periode', 'Instrumen', 'Durasi', 'Kontrak', 'Menang', 'Kalah']) {
    assert.ok(analytics.includes(field), 'missing Winrate Analytics field: ' + field);
  }
  assert.match(analytics, /60,0%/);
  assert.match(analytics, /63,2%/);
  assert.match(analytics, /DATA CONTOH/);
  assert.equal(analytics.includes('api('), false);
});

test('Winrate Control uses contract counts for batch size and keeps policy application inactive in Stage 1', () => {
  const panels = blockBetween(ui, 'function adminStage1Panels(){', 'function updateWinratePreview(){');
  const control = blockBetween(panels, 'data-admin-panel="winrate"', 'data-admin-panel="winrate-analytics"');
  const preview = blockBetween(ui, 'function updateWinratePreview(){', 'async function adminView(){');
  assert.match(control, /Ukuran Batch \(jumlah kontrak\)/);
  assert.match(control, /batch contoh 100 kontrak/);
  assert.match(control, /Simpan konfigurasi · belum aktif/);
  assert.match(preview, /kontrak per batch/);
  assert.match(control, /jumlah ronde tercapai dibulatkan ke bilangan bulat terdekat/);
  assert.equal(preview.includes('api('), false);
});

test('Risk preview includes simulator exposure, contract caps, cooldown and auto-pause controls', () => {
  const panels = blockBetween(ui, 'function adminStage1Panels(){', 'function updateWinratePreview(){');
  const risk = blockBetween(panels, 'data-admin-panel="risk"', 'data-admin-panel="payout-config"');
  for (const field of ['Batas eksposur harian', 'Nilai kontrak maksimum', 'Jumlah kontrak aktif maksimum', 'Cooldown antar kontrak', 'Jeda otomatis jika', 'Scope risiko', 'Status auto-pause']) {
    assert.ok(risk.includes(field), 'missing Risk Control field: ' + field);
  }
  assert.match(risk, /disabled/);
  assert.match(risk, /Kontrak yang sudah dibuat tetap mengikuti snapshot policy/);
});

test('Contract Monitor shows contract state together with batch and policy identifiers', () => {
  const panels = blockBetween(ui, 'function adminStage1Panels(){', 'function updateWinratePreview(){');
  const monitor = blockBetween(panels, 'data-admin-panel="settlement-monitor"', 'data-admin-panel="audit-log"');
  for (const field of ['Contract ID', 'Instrumen', 'Durasi', 'Batch ID', 'Policy Version', 'Status', 'Hasil']) {
    assert.ok(monitor.includes(field), 'missing Contract Monitor field: ' + field);
  }
  assert.match(monitor, /DATA CONTOH/);
  assert.equal(monitor.includes('api('), false);
});

test('Winrate audit preview records actor, time, scope, before/after, reason and policy version', () => {
  const panels = blockBetween(ui, 'function adminStage1Panels(){', 'function updateWinratePreview(){');
  const audit = blockBetween(panels, 'data-admin-panel="audit-log"', 'data-admin-panel="system-settings"');
  for (const field of ['Waktu', 'Admin', 'Tindakan', 'Scope', 'Sebelum', 'Sesudah', 'Alasan', 'Policy Version']) {
    assert.ok(audit.includes(field), 'missing audit field: ' + field);
  }
  assert.match(audit, /Admin Contoh/);
  assert.match(audit, /0\.1-PROTOTYPE/);
});

test('Admin simulator layout is responsive and its new visual rules stay scoped to authenticated Admin components', () => {
  const css = ui.slice(ui.lastIndexOf('/* BINER Stage 1 · authenticated Admin visual completion only */'), ui.indexOf('</style>'));
  assert.ok(css.length > 0);
  for (const selector of ['.biner-admin-sim-overview', '.biner-admin-sim-metrics', '.biner-admin-policy-strip', '.biner-admin-legacy-label']) {
    assert.ok(css.includes(selector), 'missing Admin style ' + selector);
  }
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /@media\(max-width:390px\)/);
  assert.equal(css.includes('.nx-public-landing'), false);
  assert.equal(css.includes('body.landing-screen'), false);
});


test('Only four Member primary pages highlight the bottom navigation; secondary pages stay neutral', () => {
  const helper = blockBetween(ui, 'function memberNavTarget(page){', 'function render(){');
  assert.ok(helper.includes("if(['home','results','arena','profile'].includes(route))return route;"));
  assert.ok(helper.includes("if(route==='trade')return 'arena';"));
  assert.ok(helper.includes("if(route==='account-settings')return 'profile';"));
  assert.ok(helper.includes("return '';"));
  for (const page of ['contracts','profit','help','messages','sim-wallet','transactions','deposit','withdraw','exchange','mou','legacy-trade']) {
    assert.ok(!helper.includes("route==='" + page + "'"), page + ' must remain a secondary route');
  }
  assert.ok(ui.includes('function memberNavigate(page)'));
  assert.ok(ui.includes('function memberBack()'));
  assert.ok(ui.includes('data-member-back'));
  assert.ok(ui.includes("setAttribute('aria-current','page')"));
  assert.ok(ui.includes("removeAttribute('aria-current')"));
});

test('Member contract and result screens disclose that market reference prices do not determine simulated outcomes', () => {
  const contracts = blockBetween(ui, 'function contractsView(){', 'function resultsView(){');
  const results = blockBetween(ui, 'function resultsView(){', 'function simWalletView(){');
  assert.match(contracts, /Harga pasar hanya referensi tampilan/);
  assert.match(contracts, /hasil kontrak mengikuti profil winrate Admin/);
  assert.match(contracts, /Referensi Pasar Awal/);
  assert.match(results, /referensi awal\/akhir hanya informasi dan tidak menentukan hasil/i);
  assert.match(results, /profil winrate Admin yang diungkapkan sebelum kontrak/i);
  assert.match(results, /Referensi Pasar Awal/);
  assert.match(results, /Referensi Pasar Akhir/);
});

test('Virtual wallet labels the opening balance as an allocation rather than a deposit', () => {
  const wallet = blockBetween(ui, 'function simWalletView(){', 'function helpView(){');
  assert.match(wallet, /Alokasi awal virtual/);
  assert.doesNotMatch(wallet, /Deposit virtual/);
  assert.match(wallet, /tidak dapat disetor, ditarik, ditransfer, atau ditukar/);
});


test('Authenticated Admin console uses BINER v1.1 deep-navy surfaces at mobile and desktop without touching public styles', () => {
  const start = ui.lastIndexOf('/* BINER v1.1 · authenticated Admin console dark navy alignment */');
  const css = ui.slice(start, ui.indexOf('</style>', start));
  assert.ok(start >= 0, 'authenticated Admin theme override is present');
  for (const token of ['body:has(.nx-admin-console)', '#071629', 'color-scheme:dark', '.nx-admin-console .card', '#0d223a', '.nx-admin-console .biner-admin-prototype', '#f3f7fb']) {
    assert.ok(css.includes(token), 'missing authenticated Admin theme token: ' + token);
  }
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /@media\(max-width:390px\)/);
  assert.match(css, /@media\(min-width:761px\)/);
  assert.equal(css.includes('.nx-public-landing'), false);
  assert.equal(css.includes('body.landing-screen'), false);
});


test('Profit sample analytics use relative dates and exclude future fixture rows', () => {
  const start = ui.indexOf('function profitFixtureDate(row,now=new Date()){');
  const end = ui.indexOf('function profitChartMarkup(rows){', start);
  assert.ok(start >= 0 && end > start, 'profit fixture date and filter helpers must exist');
  const filter = ui.slice(start, end);
  assert.match(ui, /\{hoursAgo:1,symbol:'EUR\/USD'/);
  assert.match(ui, /\{daysAgo:12,symbol:'EUR\/USD'/);
  assert.match(filter, /Number\.isFinite\(row\.hoursAgo\)/);
  assert.match(filter, /row\.daysAgo/);
  assert.match(filter, /function profitFilteredRows\(range,symbol,now=new Date\(\)\)/);
  assert.match(filter, /new Date\(row\.date\)<=now/);
  assert.doesNotMatch(filter, /2026-12-10/);
});

test('Profit period boundaries use the Asia/Jakarta calendar independently of device timezone', () => {
  const start = ui.indexOf('const PROFIT_FIXTURE_ROWS=[');
  const end = ui.indexOf('function profitChartMarkup(rows){', start);
  assert.ok(start >= 0 && end > start, 'WIB profit calendar helpers must exist');
  const helpers = ui.slice(start, end);
  class UtcDeviceDate extends Date {
    getFullYear() { return this.getUTCFullYear(); }
    getMonth() { return this.getUTCMonth(); }
    getDate() { return this.getUTCDate(); }
  }
  const result = vm.runInNewContext(helpers + `
    const now = new Date('2026-12-10T20:30:00.000Z');
    ({
      fixtureDate: profitFixtureDate({ daysAgo: 0 }, now).toISOString(),
      todaySymbols: profitFilteredRows('today', 'all', now).map(row => row.symbol)
    });
  `, { Date: UtcDeviceDate, Intl });
  assert.equal(result.fixtureDate, '2026-12-11T05:00:00.000Z');
  assert.deepEqual(Array.from(result.todaySymbols), ['BTC/USD', 'EUR/USD']);
});

test('Winrate Control schedule defaults follow the current WIB date and preview timestamps are explicitly WIB', () => {
  const panels = blockBetween(ui, 'function adminStage1Panels(){', 'function updateWinratePreview(){');
  assert.match(panels, /const wibNow=new Date\(Date\.now\(\)\+7\*60\*60\*1000\)/);
  assert.match(panels, /const wibDate=offsetDays=>new Date\(Date\.UTC\(wibYear,wibMonth-1,wibDay\+offsetDays\)\)\.toISOString\(\)\.slice\(0,10\)/);
  assert.match(panels, /winrateStartDefault=wibDate\(0\)\+'T00:00'/);
  assert.match(panels, /winrateEndDefault=wibDate\(7\)\+'T23:59'/);
  assert.doesNotMatch(panels, /2026-12-09T00:00|2026-12-16T23:59/);
  const preview = blockBetween(ui, 'function updateWinratePreview(){', 'async function adminView(){');
  assert.match(preview, /parseWibDateTime/);
  assert.match(preview, /Date\.UTC\(year,month-1,day,hour,minute\)-7\*60\*60\*1000/);
  assert.ok(preview.includes("timeZone:'Asia/Jakarta'"));
  assert.match(preview, /startTime>endTime/);
});


test('Winrate preview validates whole-number batch size and WIB date range before calculating distributions', () => {
  const adminPanels = blockBetween(ui, 'function adminStage1Panels(){', 'async function adminView(){');
  assert.match(adminPanels, /type="number" min="1" max="10000" step="1" inputmode="numeric"/);
  assert.match(adminPanels, /id="biner-winrate-validation" class="tiny" role="status" aria-live="polite"/);
  const preview = blockBetween(ui, 'function updateWinratePreview(){', '\nasync function adminView(){');
  const ids = [
    'biner-winrate-target','biner-winrate-batch','biner-winrate-mode','biner-winrate-duration',
    'biner-winrate-pause','biner-winrate-schedule','biner-winrate-status','biner-winrate-start',
    'biner-winrate-end','biner-winrate-scope','biner-winrate-group','biner-winrate-target-output',
    'biner-winrate-preview-pct','biner-winrate-preview-win','biner-winrate-preview-loss',
    'biner-winrate-preview-note','biner-winrate-validation'
  ];
  const values = {
    'biner-winrate-target':'60','biner-winrate-batch':'0','biner-winrate-mode':'quota',
    'biner-winrate-duration':'1m','biner-winrate-pause':'running','biner-winrate-schedule':'daily',
    'biner-winrate-status':'inactive','biner-winrate-start':'2026-12-10T00:00',
    'biner-winrate-end':'2026-12-17T23:59','biner-winrate-scope':'all','biner-winrate-group':'all'
  };
  const elements = Object.fromEntries(ids.map(id => [id, {
    value:values[id]||'',textContent:'',selectedOptions:[{textContent:'Contoh'}],attributes:{},
    setAttribute(name,value){this.attributes[name]=value;},
    removeAttribute(name){delete this.attributes[name];}
  }]));
  const document = { getElementById(id){ return elements[id] || null; } };
  vm.runInNewContext(preview + '\nupdateWinratePreview();', {document});
  assert.equal(elements['biner-winrate-batch'].attributes['aria-invalid'],'true');
  assert.equal(elements['biner-winrate-preview-win'].textContent,'—');
  assert.match(elements['biner-winrate-validation'].textContent,/bilangan bulat antara 1 dan 10\.000/);
  elements['biner-winrate-batch'].value='100';
  vm.runInNewContext(preview + '\nupdateWinratePreview();', {document});
  assert.equal(elements['biner-winrate-preview-win'].textContent,'60');
  assert.equal(elements['biner-winrate-preview-loss'].textContent,'40');
  assert.equal(elements['biner-winrate-validation'].textContent,'');
  assert.equal(elements['biner-winrate-batch'].attributes['aria-invalid'],undefined);
  elements['biner-winrate-start'].value='2026-12-18T00:00';
  vm.runInNewContext(preview + '\nupdateWinratePreview();', {document});
  assert.equal(elements['biner-winrate-start'].attributes['aria-invalid'],'true');
  assert.equal(elements['biner-winrate-end'].attributes['aria-invalid'],'true');
  assert.equal(elements['biner-winrate-preview-win'].textContent,'—');
  assert.match(elements['biner-winrate-validation'].textContent,/Periode selesai harus sama dengan atau setelah periode mulai/);
  assert.doesNotMatch(preview, /\bapi\s*\(/);
});

 
test('Admin Koin dashboard and Winrate Analytics use round terminology while legacy operations remain separated', () => {
  const adminView = blockBetween(ui, 'async function adminView(){', 'function mouDocumentHtml(');
  assert.match(adminView, /Ringkasan Game Koin/);
  assert.match(adminView, /Ronde selesai/);
  assert.match(adminView, /Akurasi tantangan/);
  assert.match(adminView, /120 tercapai \/ 70 terlewat/);
  assert.match(adminView, /100 ronde · Semua grafik · Semua durasi ronde/);
  assert.match(adminView, /OPERASIONAL AKUN LAMA/);
  const panels = blockBetween(ui, 'function adminStage1Panels(){', 'function updateWinratePreview(){');
  const winrate = panels.slice(panels.indexOf('data-admin-panel="winrate"'), panels.indexOf('data-admin-panel="winrate-analytics"'));
  assert.match(winrate, /BTC\/USDT/);
  assert.match(winrate, /ETH\/USDT/);
  assert.match(winrate, /XAU\/USD/);
  assert.match(winrate, /EUR\/USD/);
  assert.match(winrate, /disabled>1 menit · acuan visual, belum disahkan/);
  assert.match(winrate, /tidak memengaruhi transaksi uang, manfaat ekonomi, atau hasil ronde yang sudah dimulai/);
  assert.match(winrate, /Simpan konfigurasi · belum aktif/);
  assert.doesNotMatch(winrate, /\bapi\s*\(/);
  const analytics = panels.slice(panels.indexOf('data-admin-panel="winrate-analytics"'), panels.indexOf('data-admin-panel="risk"'));
  assert.match(analytics, /Grafik Referensi/);
  assert.match(analytics, /Durasi Ronde/);
  assert.match(analytics, /BTC\/USDT/);
  assert.match(analytics, /ETH\/USDT/);
  assert.match(analytics, /XAU\/USD/);
  assert.doesNotMatch(analytics, /BTC\/USD|GOLD\/USD|5 menit|15 menit/);
});
