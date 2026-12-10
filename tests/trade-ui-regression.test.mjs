import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

test('Trade market loader is idempotent when render re-enters the loader', () => {
  const start = APP_HTML.indexOf('async function loadTradeMarket(');
  const end = APP_HTML.indexOf('function tradeCandleSvg(', start);
  assert.ok(start >= 0 && end > start, 'Trade market loader must exist');
  const loader = APP_HTML.slice(start, end);
  assert.match(loader, /if\(!force&&state\.tradeMarketKey===key\)return;/);
  assert.ok(loader.indexOf('state.tradeMarketKey=key') < loader.indexOf('render();'));
});

test('re-entering Trade restarts its market refresh without recursive requests', () => {
  assert.match(APP_HTML, /if\(state\.page==='trade'\|\|state\.page==='legacy-trade'\)loadTradeMarket\(!state\.tradeMarketTimer\|\|state\.tradeMarketKey!==state\.symbol\+':'\+state\.tradePeriod\)/);
});

test('Trade opens with Long and Home instrument entry resets the direction to Long', () => {
  assert.match(APP_HTML, /side:'LONG'/);
  assert.match(APP_HTML, /if\(b\.dataset\.symbol\)\{state\.symbol=b\.dataset\.symbol;if\(state\.page==='legacy-trade'\)state\.side='LONG';\}/);
  assert.match(APP_HTML, /data-open-trade-side="LONG"/);
  assert.match(APP_HTML, /data-open-trade-side="SHORT"/);
  assert.match(APP_HTML, /state\.side=b\.getAttribute\('data-open-trade-side'\)/);
  assert.match(APP_HTML, /tradeQuantity:'0\.01'/);
});

test('Trade inputs normalize decimal comma/dot and cap precision at eight decimals', () => {
  assert.match(APP_HTML, /function normalizeTradeDecimalInput\(value\)/);
  assert.match(APP_HTML, /slice\(0,8\)/);
  assert.match(APP_HTML, /state\.tradeQuantity=normalizeTradeDecimalInput\(e\.target\.value\)/);
  assert.match(APP_HTML, /const LEVERAGE_OPTIONS=Object\.freeze\(\[5,10,20,40,80,160\]\)/);
  assert.doesNotMatch(APP_HTML, /tradeManualMultiplier|trade-manual-multiplier|data-trade-multiplier="manual"/);
});

test('Trade submit uses ShariaEarn-compatible endpoint and direction field', () => {
  assert.ok(APP_HTML.includes("api('/api/trade/open'"));
  assert.ok(APP_HTML.includes('direction:state.side.toLowerCase()'));
  assert.ok(worker.includes("if (path === '/api/trade/open') path = '/api/trading/open';"));
});

test('Trade user status never presents an automatic floating P/L or market mark', () => {
  const start = APP_HTML.indexOf('const positionPage=pagedList(state.positions||[],\'user-positions\',\'posisi\'),positionRows=positionPage.items.map(function(p){');
  const end = APP_HTML.indexOf(" }).join('');", start);
  assert.ok(start >= 0 && end > start);
  const rows = APP_HTML.slice(start, end);
  assert.doesNotMatch(rows, /P\/L berjalan|Mark /);
  assert.match(rows, /MENUNGGU SETTLEMENT ADMIN/);
  const positionsStart = worker.indexOf("if (path === '/api/trading/positions' && method === 'GET') {");
  const positionsEnd = worker.indexOf("if (path === '/api/trading/open' && method === 'POST') {", positionsStart);
  assert.ok(positionsStart >= 0 && positionsEnd > positionsStart);
  assert.doesNotMatch(worker.slice(positionsStart, positionsEnd), /getLiveTradeMarketData/);
});

test('User navigation remains visible while Trade actions stay in normal page flow', () => {
  assert.match(APP_HTML, /class="nx-user-navigation-drawer"/);
  assert.match(APP_HTML, /data-global-menu-close/);
  assert.match(APP_HTML, /body\.nx-user-drawer-open #global-menu-panel/);
  assert.match(APP_HTML, /body\.nx-user-drawer-open:before/);
  assert.match(APP_HTML, /owner-bottom-nav/);
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-action-footer\{\s*position:relative!important/);
  assert.match(APP_HTML, /body\.trade-page-active \.main\{padding-bottom:calc\(92px \+ env\(safe-area-inset-bottom\)\)!important\}/);
  assert.match(APP_HTML, /body\.trade-sheet-open \.nx-trade-action-footer\{/);
  assert.match(APP_HTML, /data-trade-confirm/);
  assert.match(APP_HTML, /data-trade-cancel/);
});
test('final Trade redesign keeps market, leverage, quantity, margin, and modal contracts', () => {
  assert.ok(APP_HTML.includes("const assets=[['PAXG','Paxos Gold'],['BTC','Bitcoin'],['ETH','Ethereum'],['BNB','BNB'],['SOL','Solana'],['XRP','XRP'],['GOLD','Gold · PAXG proxy']]"));
  assert.ok(APP_HTML.includes("data-trade-symbol=\"'+item[0]+'\""));
  for (const period of ['1m','5m','15m','1H','4H','1D']) assert.ok(APP_HTML.includes("data-trade-period=\"'+p+'\""));
  for (const multiplier of [5,10,20,40,80,160]) assert.ok(APP_HTML.includes("data-trade-multiplier=\"'+v+'\""));
  assert.match(APP_HTML, /data-open-trade-side="LONG"/);
  assert.match(APP_HTML, /data-open-trade-side="SHORT"/);
  assert.match(APP_HTML, /id="trade-quantity" type="text" inputmode="decimal"/);
  assert.match(APP_HTML, /placeholder="0,01"/);
  assert.match(APP_HTML, /aria-describedby="trade-quantity-hint"/);
  assert.match(APP_HTML, /id="trade-quantity-hint"/);
  assert.ok(APP_HTML.includes("Ketik angka manual atau gunakan tombol + / -"));
  assert.ok(APP_HTML.includes("function normalizeTradeDecimalInput"));
  assert.ok(APP_HTML.includes(String.raw`replace(/\./g,',').replace(/[^\d,]/g,'')`));
  assert.match(APP_HTML, /data-trade-qty-step="-"/);
  assert.match(APP_HTML, /data-trade-qty-step="\+"/);
  assert.match(APP_HTML, /id="trade-margin-preview"/);
  assert.match(APP_HTML, /id="trade-quantity-preview"/);
  assert.match(APP_HTML, /id="trade-required"/);
  assert.match(APP_HTML, /data-trade-confirm/);
  assert.match(APP_HTML, /data-trade-cancel/);
  assert.match(APP_HTML, /data-trade-result-close/);
  assert.match(APP_HTML, /data-trade-chart-mode="candles"/);
  assert.match(APP_HTML, /data-trade-chart-mode="line"/);
  assert.match(APP_HTML, /data-trade-fullscreen/);
  assert.doesNotMatch(APP_HTML.slice(APP_HTML.indexOf('function tradeView(){'),APP_HTML.indexOf('function assetPrice(')), /nx-trade-book-details|nx-trade-positions/);
  const tradeStart=APP_HTML.indexOf('function tradeView(){');
  const tradeEnd=APP_HTML.indexOf('function assetPrice(',tradeStart);
  const tradeMarkup=APP_HTML.slice(tradeStart,tradeEnd);
  assert.doesNotMatch(tradeMarkup, /m\.asks|m\.bids|nx-trade-book-details/);
  assert.match(APP_HTML, /tradeCandleSvg\(m\?\.candles,price\)/);
  assert.match(APP_HTML, /Saldo minimum 5 USDT/);
  assert.equal((APP_HTML.match(/id="open-trade"/g)||[]).length,0);
  assert.equal((APP_HTML.match(/data-open-trade-side="(?:LONG|SHORT)"/g)||[]).length,2);
  assert.ok(APP_HTML.includes("api('/api/trade/open'"));
});

test('BINER global header and bottom nav remain one shared responsive shell', () => {
  assert.match(APP_HTML, /class="top nx-global-header"/);
  assert.match(APP_HTML, /class="nx-global-menu-toggle" data-global-menu-toggle/);
  assert.match(APP_HTML, /class="nx-global-profile" data-global-profile/);
  assert.match(APP_HTML, /id="global-notification-slot"/);
  assert.match(APP_HTML, /id="global-menu-panel"/);
  const bottomStart=APP_HTML.indexOf('<nav id="bottom"');
  const bottomEnd=APP_HTML.indexOf('</nav>',bottomStart);
  const bottomNav=APP_HTML.slice(bottomStart,bottomEnd+6);
  assert.deepEqual([...bottomNav.matchAll(/data-nav="([^"]+)"/g)].map(match=>match[1]),['home','trade','results','sim-wallet','profile']);
  assert.equal((bottomNav.match(/class="navbtn/g)||[]).length,5);
  assert.ok(APP_HTML.includes('body.user-portal-active #bottom .bottomin{grid-template-columns:repeat(5,minmax(0,1fr))!important}'));
  assert.match(APP_HTML, /data-global-nav/);
  assert.match(APP_HTML, /nx-global-menu-toggle:hover/);
  assert.match(APP_HTML, /nx-trade-asset:hover/);
  assert.match(APP_HTML, /navbtn.active/);
});

test('Legacy Trade page preserves compact reference proportions and fixed LONG/SHORT action order', () => {
  const start=APP_HTML.indexOf('function legacyTradeView(){');
  const end=APP_HTML.indexOf('function assetPrice(',start);
  const view=APP_HTML.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.ok(view.indexOf('nx-trade-assets')<view.indexOf('nx-trade-quote'));
  assert.ok(view.indexOf('nx-trade-quote')<view.indexOf('nx-trade-chart-panel'));
  assert.ok(view.indexOf('nx-trade-chart-panel')<view.indexOf('nx-trade-balance-strip'));
  assert.ok(view.indexOf('nx-trade-balance-strip')<view.indexOf('Pilih Leverage'));
  assert.ok(view.indexOf('Pilih Leverage')<view.indexOf('Jumlah Tangan'));
  assert.ok(view.indexOf('Jumlah Tangan')<view.indexOf('Estimasi Margin'));
  assert.ok(view.indexOf('nx-trade-hint')<view.indexOf('nx-trade-action-footer'));
  assert.ok(view.indexOf('data-open-trade-side="LONG"')<view.indexOf('data-open-trade-side="SHORT"'));
  assert.doesNotMatch(view,/Pilih Posisi|Posisi Terbuka|nx-trade-book-details|id="open-trade"/);
  assert.ok(view.includes('class="nx-trade-pair-title"><b>'));
  assert.doesNotMatch(view,/coinLogo\(state\.symbol,'nx-trade-symbol-logo'\)/);
});

test('live Trade refresh keeps price chart type, sparkline, chart price, Order Book status and margin synchronized', () => {
  const start=APP_HTML.indexOf('function updateTradeMarketElements(){');
  const end=APP_HTML.indexOf('function applyAdminTab()',start);
  const updater=APP_HTML.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.ok(updater.includes("state.tradeChartType==='line'?tradeLineSvg"));
  assert.ok(updater.includes("nx-trade-quote-spark"));
  assert.ok(updater.includes("nx-trade-chart-foot b"));
  assert.ok(updater.includes("nx-trade-book-details summary small"));
  assert.ok(updater.includes("updateTradeOpenButton()"));
  assert.ok(APP_HTML.includes('id="trade-margin-summary"'));
  assert.ok(APP_HTML.includes("marginSummary.textContent=money(required,4)"));
});

test('live candlestick chart adds market-derived MA overlays, price scale, local time axis and volume bars', () => {
  const start=APP_HTML.indexOf('function tradeCandleSvg(');
  const end=APP_HTML.indexOf('function notificationIconSvg()',start);
  const chart=APP_HTML.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.ok(chart.includes("movingAverage(9,'#ffe02f')"));
  assert.ok(chart.includes("movingAverage(21,'#1da7ff')"));
  assert.ok(chart.includes('candle.t'));
  assert.ok(chart.includes("timeZone:'Asia/Jakarta'"));
  assert.ok(chart.includes('maxVol'));
  assert.ok(chart.includes('money(value,2)'));
  assert.ok(chart.includes('nx-trade-candlestick-svg'));
});


test('Trade blocks new submissions during quote refresh, stale data and market errors', () => {
  assert.ok(APP_HTML.includes("ready=Boolean(state.tradeMarket&&!state.tradeMarket.stale&&!state.tradeMarketLoading&&!state.tradeMarketError)"));
  assert.ok(APP_HTML.includes("state.tradeMarketLoading=true;\n updateTradeOpenButton();"));
  assert.ok(APP_HTML.includes("!state.tradeMarketLoading&&!state.tradeMarketError"));
  assert.ok(APP_HTML.includes("if(!market||market.stale||!Number.isFinite(price)||price<=0)"));
});

test('Trade order book preserves BTC and ETH quantity precision and rejects unknown lot sizes', () => {
  assert.ok(APP_HTML.includes("function tradeTanganSize(symbol){return ({PAXG:0.20,BTC:0.001,ETH:0.01,BNB:0.01,SOL:0.1,XRP:10,GOLD:0.01})[symbol]||0}"));
  assert.ok(APP_HTML.includes("function tradeOrderQtyDigits(symbol){return symbol==='BTC'?8:symbol==='ETH'?6:symbol==='XRP'?2:4}"));
  assert.ok(APP_HTML.includes("money(x.qty,tradeOrderQtyDigits(state.symbol))"));
  assert.ok(APP_HTML.includes("money(row.qty,tradeOrderQtyDigits(state.symbol))"));
});

test('Trade chart sparkline and line mode include the latest market ticker price', () => {
  const sparkStart=APP_HTML.indexOf('function tradeMiniSparkline(');
  const sparkEnd=APP_HTML.indexOf('function tradeView()',sparkStart);
  const spark=APP_HTML.slice(sparkStart,sparkEnd);
  assert.ok(spark.includes("points.push('100.0,'"));
  const lineStart=APP_HTML.indexOf('function tradeLineSvg(');
  const lineEnd=APP_HTML.indexOf('function tradeMiniSparkline(',lineStart);
  const line=APP_HTML.slice(lineStart,lineEnd);
  assert.ok(line.includes("points.push({x:886"));
});

test('GOLD Trade instrument discloses the PAXG proxy instead of claiming spot gold pricing', () => {
  assert.ok(APP_HTML.includes("['GOLD','Gold · PAXG proxy']"));
  assert.ok(APP_HTML.includes("'GOLD':'Gold · PAXG proxy'"));
  const marketSource=worker.slice(worker.indexOf("const INTEGRATION_STATUS"));
  assert.ok(marketSource.includes("getLiveTradeMarketData"));
});


test('Trade page reserves viewport space for the fixed direction dock and bottom navigation', () => {
  assert.ok(APP_HTML.includes("body.trade-page-active .main{padding-bottom:calc(174px + env(safe-area-inset-bottom))!important}"));
  assert.ok(APP_HTML.includes("body.trade-page-active .nx-trade-page{padding-bottom:0!important}"));
  assert.ok(APP_HTML.includes("bottom:calc(94px + env(safe-area-inset-bottom))!important"));
  assert.ok(APP_HTML.includes("body.trade-page-active .nx-trade-action-footer{bottom:calc(84px + env(safe-area-inset-bottom))!important"));
});

test('Trade coin logos stay contained across desktop and mobile and quote remains compact', () => {
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-assets \.nx-coin-badge\{[^}]*width:32px!important/);
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-pair-title \.nx-coin-badge,body\.trade-page-active \.nx-trade-symbol-logo\{display:none!important/);
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-assets \.nx-coin-badge\{width:27px!important/);
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-chart\{height:clamp\(205px,60vw,270px\)!important;min-height:205px!important\}/);
});

test('Trade direction dock is portaled to body and fixed above the persistent bottom navigation', () => {
  assert.match(APP_HTML, /function syncTradeOverlays\(\)/);
  assert.match(APP_HTML, /const inAppDock=app\?\.querySelector\('\.nx-trade-action-footer'\)/);
  assert.match(APP_HTML, /inAppDock\.dataset\.tradeDockRoot='true'/);
  assert.match(APP_HTML, /document\.body\.appendChild\(inAppDock\)/);
  assert.match(APP_HTML, /app\?\.querySelector\(selector\)/);
  assert.match(APP_HTML, /overlay\.dataset\.tradeOverlayRoot='true'/);
  assert.match(APP_HTML, /document\.body\.appendChild\(overlay\)/);
  assert.match(APP_HTML, /app\.innerHTML=\(views\[state\.page\]\|\|homeView\)\(\);syncTradeOverlays\(\)/);
  assert.match(APP_HTML, /app\.innerHTML=authView\(\);syncTradeOverlays\(\);return/);
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-action-footer\{\s*position:fixed!important;left:50%!important/);
  assert.match(APP_HTML, /bottom:calc\(94px \+ env\(safe-area-inset-bottom\)\)!important/);
  assert.match(APP_HTML, /z-index:79!important/);
  assert.match(APP_HTML, /\.nx-trade-sheet-backdrop,\.nx-trade-modal-backdrop\{\s*position:fixed!important;inset:0!important;z-index:20000!important/);
});

test('Trade quantity input keeps full decimal value visible on narrow phones', () => {
  assert.match(APP_HTML, /body\.trade-page-active #app \.nx-trade-quantity-card\{\s*grid-template-columns:minmax\(0,\.78fr\) minmax\(0,1\.22fr\)!important/);
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-quantity\{\s*min-width:0!important;\s*grid-template-columns:36px minmax\(0,1fr\) 36px!important/);
  assert.match(APP_HTML, /body\.trade-page-active \.nx-trade-quantity input\{\s*min-width:0!important;\s*padding:0 1px!important;\s*font-size:clamp\(16px,4\.7vw,20px\)!important/);
  assert.match(APP_HTML, /@media\(max-width:360px\)[\s\S]*?grid-template-columns:minmax\(0,\.72fr\) minmax\(0,1\.28fr\)!important/);
});

test('Dashboard popular crypto markets can all open their matching Trade pair', () => {
  for (const symbol of ['PAXG', 'BTC', 'ETH', 'BNB', 'SOL', 'XRP']) {
    assert.ok(APP_HTML.includes(symbol));
  }
  assert.match(APP_HTML, /data-symbol=.*symbol/);
  assert.match(APP_HTML, /data-trade-symbol=.*item\[0\]/);
  assert.match(APP_HTML, /BNB:0\.01,SOL:0\.1,XRP:10/);
});


test('Trade quantity starts at 0.01 hands and resets to the same default after an order', () => {
  assert.match(APP_HTML, /tradeQuantity:'0\.01'/);
  assert.match(APP_HTML, /id="trade-quantity"[^>]*placeholder="0,01"/);
  assert.match(APP_HTML, /state\.tradeQuantity='0\.01'/);
});

test('Trade asset selector shows four cards per row and pages through all seven instruments', () => {
  assert.match(APP_HTML, /nx-trade-assets-viewport/);
  assert.match(APP_HTML, /data-trade-assets-scroll="prev"/);
  assert.match(APP_HTML, /data-trade-assets-scroll="next"/);
  assert.match(APP_HTML, /flex:0 0 calc\(\(100% - 24px\)\/4\)!important/);
  for (const symbol of ['PAXG','BTC','ETH','BNB','SOL','XRP','GOLD']) assert.ok(APP_HTML.includes("['"+symbol+"'"));
  assert.match(APP_HTML, /\['PAXG','BTC','ETH','BNB','SOL','XRP','GOLD'\]\.includes\(selected\)/);
});

test('First approved deposit verifies account and synchronizes display name to registered account holder', () => {
  assert.match(worker, /UPDATE users SET display_name=CASE WHEN trim\(COALESCE\(account_name,''\)\)<>'' THEN account_name ELSE display_name END,is_verified=CASE WHEN trim\(COALESCE\(bank,''\)\)<>'' AND trim\(COALESCE\(account_number,''\)\)<>'' AND trim\(COALESCE\(account_name,''\)\)<>'' THEN 1 ELSE is_verified END/);
  assert.match(worker, /batch\[4\]\?\.meta\?\.changes > 0/);
  assert.match(APP_HTML, /<small>IDENTITAS AKUN<\/small>/);
  assert.match(APP_HTML, /isVerified&&user\.account_name\?user\.account_name/);
});

test('Admin portal keeps the mobile bottom navigation and vertical hamburger sidebar', () => {
  assert.match(APP_HTML, /class="nx-admin-bottom"/);
  assert.match(APP_HTML, /data-admin-more-toggle/);
  assert.match(APP_HTML, /\.nx-global-menu-admin \.nx-admin-hamburger-grid\{display:flex!important;flex-direction:column!important/);
  assert.match(APP_HTML, /#app\{display:block!important;width:min\(100%,430px\)!important;max-width:430px!important/);
  assert.match(APP_HTML, /\.nx-admin-console \.grid\{display:grid!important;grid-template-columns:minmax\(0,1fr\)!important/);
});

test('Admin pending summary and live notification polling include open Trade settlements', () => {
  assert.match(APP_HTML, /pendingDepositCount\+pendingWithdrawalCount\+pendingTradeCount/);
  assert.match(APP_HTML, /api\('\/api\/admin\/trades'\)/);
  assert.match(APP_HTML, /tradeResponse\.trades\|\|\[\]/);
  assert.match(APP_HTML, /Trade · perlu settlement Admin/);
  assert.match(APP_HTML, /data-admin-panel="trading"[^]*adminTradeSettlementMarkup\(t\.trades\|\|\[\]\)/);
});

test('Admin Trade settlement form remains connected to the idempotent settlement API', () => {
  assert.ok(APP_HTML.includes("id=\"admin-trade-settle-\'+esc(x.id)+'-form\""));
  assert.match(APP_HTML, /f\.id\.startsWith\('admin-trade-settle-'\)/);
  assert.ok(APP_HTML.includes("api('/api/admin/trades/'+data.positionId+'/settle'"));
  assert.match(worker, /TRADE_SETTLEMENT/);
  assert.match(worker, /TRADE_SETTLED/);
});

test('Admin restores the mobile bottom navigation and exposes focused primary and secondary portal menus', () => {
  assert.match(APP_HTML, /class="nx-admin-bottom"/);
  for (const tab of ['dashboard','users','settlement-monitor','winrate']) {
    assert.ok(APP_HTML.includes('data-admin-tab="'+tab+'"'));
  }
  for (const tab of ['deposits','withdrawals','trading','contract-settings','winrate-analytics','risk','payout-config','market-monitor','audit-log','system-settings','wallet','accounts','invites','mou']) {
    assert.ok(APP_HTML.includes("['"+tab+"'"));
  }
  assert.ok(APP_HTML.includes(String.raw`data-admin-tab="'+item[0]+'`));
  assert.match(APP_HTML, /data-admin-more-toggle/);
  assert.match(APP_HTML, /id="nx-admin-more-menu"/);
});test('Admin settlement form explains the existing profit and loss limits and stays compact on mobile', () => {
  assert.match(APP_HTML, /Profit maksimum/);
  assert.match(APP_HTML, /Tidak dibatasi sistem/);
  assert.match(APP_HTML, /Kerugian maksimum/);
  assert.match(APP_HTML, /Kerugian maksimum.*Tidak dibatasi sistem/);
  assert.ok(!APP_HTML.includes("min=\"-'+maxLoss+'\""));
  assert.match(APP_HTML, /Tidak ada batas nominal tetap/);
  assert.doesNotMatch(worker, /LOSS_EXCEEDS_MARGIN/);
  assert.match(APP_HTML, /nx-admin-trade-coin/);
  assert.match(APP_HTML, /nx-admin-settlement-limits/);
  assert.match(APP_HTML, /nx-admin-settlement-form/);
  assert.match(APP_HTML, /Keep Admin trade asset artwork inside its compact logo slot/);
  assert.match(APP_HTML, /max-width:22px!important;max-height:22px!important/);
});

test('Admin hamburger opens a vertical sidebar with a close button', () => {
  assert.match(APP_HTML, /class="nx-global-menu-close" data-global-menu-close/);
  assert.match(APP_HTML, /data-global-menu-close/);
  assert.match(APP_HTML, /\.nx-global-menu-panel:has\(\.nx-global-menu-admin\)[\s\S]*?position:fixed!important/);
  assert.match(APP_HTML, /\.nx-global-menu-admin \.nx-admin-hamburger-grid\{display:flex!important;flex-direction:column!important/);
  assert.match(APP_HTML, /\.nx-global-menu-admin \.nx-global-menu-close/);
});

test('Admin Trading displays the balance snapshot captured atomically when the position opened', () => {
  assert.match(worker, /balance_before_units/);
  assert.match(worker, /SELECT available_units\+locked_units FROM wallets WHERE user_id=\? AND asset='USDT'/);
  assert.match(APP_HTML, /Saldo saat trading/);
  assert.match(APP_HTML, /balance_before_units/);
});

test('Admin Users replaces internal user ID with last recorded IP and approximate address', () => {
  assert.match(worker, /AS last_ip/);
  assert.match(worker, /AS last_city/);
  assert.match(worker, /AS last_region/);
  assert.match(worker, /AS last_country/);
  assert.match(APP_HTML, /<th>IP \/ Alamat<\/th>/);
  assert.match(APP_HTML, /x\.last_ip\|\|'Belum tercatat'/);
  assert.match(APP_HTML, /x\.last_city,x\.last_region,x\.last_country/);
  assert.doesNotMatch(APP_HTML, /<th>ID Pengguna<\/th>/);
});

test('User transaction history renders each transaction as a collapsed accessible accordion', () => {
  const start = APP_HTML.indexOf('function transactionHistoryRows()');
  const end = APP_HTML.indexOf('function depositView()', start);
  assert.ok(start >= 0 && end > start, 'User transaction renderer must exist');
  const renderer = APP_HTML.slice(start, end);
  assert.match(renderer, /<details class="nx-history-card">/);
  assert.match(renderer, /<summary class="nx-history-summary">/);
  assert.match(renderer, /nx-history-accordion-body/);
  assert.match(APP_HTML, /\.nx-history-card\[open\] \.nx-history-expand-label i/);
  assert.match(renderer, /nx-history-summary-foot/);
});

test('Owner login immediately activates the Owner-only header layout', () => {
  const start=APP_HTML.indexOf("if(f.id==='control-form'){");
  const end=APP_HTML.indexOf("if(f.id==='auth-form')",start);
  const login=APP_HTML.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.ok(login.includes("document.body.classList.toggle('owner-portal-active',state.portal==='owner'&&res.user.role==='owner')"));
  assert.ok(APP_HTML.replaceAll(String.fromCharCode(10), '').replaceAll(' ', '').includes('body.owner-portal-active.nx-global-menu-toggle,body.owner-portal-active.nx-global-profile{display:none!important}'));
});

test('User transaction cards enforce compact rows and 18px coin logos on the live results container', () => {
  assert.ok(APP_HTML.includes('#app #tx-results .nx-history-card{width:100%!important;min-height:0!important;height:auto!important;margin:0!important;overflow:hidden!important}'));
  assert.ok(APP_HTML.includes('#app #tx-results .nx-history-summary{display:block!important;min-height:0!important;height:auto!important;padding:9px 11px!important}'));
  assert.ok(APP_HTML.includes('#app #tx-results .nx-history-asset-label .nx-coin-badge.nx-history-coin{'));
  assert.ok(APP_HTML.includes('flex:0 0 18px!important;'));
  assert.ok(APP_HTML.includes('width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;'));
});

test('Trade confirmation uses one consistent bottom-sheet layout and colour system', () => {
  const start=APP_HTML.indexOf('function tradeConfirmationModal()');
  const end=APP_HTML.indexOf('function tradeResultModal()',start);
  assert.ok(start>=0&&end>start);
  const modal=APP_HTML.slice(start,end);
  assert.match(modal,/class="nx-trade-sheet-backdrop"/);
  assert.match(modal,/class="nx-trade-modal nx-trade-sheet"/);
  assert.ok(APP_HTML.includes('.nx-trade-sheet-backdrop,.nx-trade-modal-backdrop{\n position:fixed!important;inset:0!important;z-index:20000!important;isolation:isolate!important'));
  assert.match(APP_HTML, /\.nx-trade-sheet\{\s*display:flex!important;flex-direction:column!important;box-sizing:border-box!important;/);
  assert.ok(APP_HTML.includes('width:min(100%,620px)!important;max-width:620px!important;max-height:min(88dvh,760px)!important;'));
  assert.ok(APP_HTML.includes('overflow-y:auto!important;overscroll-behavior:contain!important'));
  assert.ok(APP_HTML.includes('.nx-trade-sheet .nx-trade-modal-details{display:flex!important;flex-direction:column!important;gap:12px!important;margin:0!important;padding:14px!important;border:1px solid rgba(119,173,210,.22)!important;border-radius:16px!important;background:#071a2b!important}'));
});
