
import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

function blockBetween(source,start,end){
 const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
 assert.ok(first>=0&&last>first,'missing source block '+start);
 return source.slice(first,last);
}

test('Public landing and authentication retain the shared navy design system',()=>{
 for(const selector of ['.nx-public-topbar','.nx-public-footer','.nx-public-auth-page','--public-blue','#071629'])assert.ok(APP_HTML.includes(selector),'missing shared public shell '+selector);
 assert.ok(APP_HTML.includes('function publicLandingView()'));
 assert.ok(APP_HTML.includes('function authView()'));
});

test('Member bottom navigation keeps the four approved v1.1 destinations',()=>{
 const nav=APP_HTML.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/)?.[0]||'';
 const entries=Array.from(nav.matchAll(/data-nav="([^"]+)"[\s\S]*?<span>([^<]+)<\/span>/g),m=>[m[1],m[2]]);
 assert.deepEqual(entries,[['home','Home'],['arena','Arena'],['results','Log'],['profile','Profil']]);
 assert.equal((nav.match(/class="navbtn/g)||[]).length,4);
});

test('Authenticated Member renders the Koin v1.1 screens directly',()=>{
 const render=blockBetween(APP_HTML,'function render(){','async function boot(){');
 for(const marker of ['home:memberKoinHomeView','arena:memberKoinArenaView','results:memberKoinLogView','contracts:memberKoinRoundsView','profit:memberKoinStatsView',"'sim-wallet':memberKoinBagView",'profile:memberKoinProfileView','messages:memberKoinNotificationsView'])assert.ok(render.includes(marker),'missing active screen mapping '+marker);
 for(const fn of ['memberKoinHomeView','memberKoinArenaView','memberKoinRoundsView','memberKoinLogView','memberKoinStatsView','memberKoinBagView','memberKoinProfileView','memberKoinAccountView','memberKoinPasswordView','memberKoinVerificationView','memberKoinSettingsView','memberKoinNotificationsView','memberKoinHelpView'])assert.ok(APP_HTML.includes('function '+fn+'('),'missing '+fn);
});

test('Member home, Arena, Log and Profile contain no retired simulator and wallet pages',()=>{
 const screens=[
  blockBetween(APP_HTML,'function memberKoinHomeView(){','function memberKoinArenaView(){'),
  blockBetween(APP_HTML,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){'),
  blockBetween(APP_HTML,'function memberKoinLogView(){','function memberKoinRoundDetailView(){'),
  blockBetween(APP_HTML,'function memberKoinProfileView(){','function memberKoinAccountView(){')
 ];
 for(const page of screens)assert.doesNotMatch(page,/DATA CONTOH|Saldo Simulasi Virtual|Wallet IDR|WALLET AKUN LAMA|LONG \/ SHORT|Margin USDT/i);
 assert.match(screens[1],/Market Reference/);
});

test('Member Koin styling remains mobile-first and respects reduced motion',()=>{
 for(const selector of ['.biner-koin-page','.biner-arena-v11-assets','.biner-profile-v11-identity','.biner-log-v11'])assert.ok(APP_HTML.includes(selector));
 assert.ok(APP_HTML.includes('env(safe-area-inset-bottom)'));
 assert.ok(APP_HTML.includes('prefers-reduced-motion:reduce'));
 assert.ok(APP_HTML.includes('overflow-x:hidden'));
});

test('Retired wallet, simulator and trade layout selectors are physically removed',()=>{
 for(const selector of ['.nx-trade-page','.nx-exchange-page','.nx-profile-hero','.nx-history-tools','.biner-sim-home','.biner-wallet-hero','.biner-contract-prototype','body.trade-page-active','body.trade-sheet-open'])assert.equal(APP_HTML.includes(selector),false,'stale CSS selector remains: '+selector);
 for(const fn of ['tradeView','legacyTradeView','depositView','withdrawView','exchangeView','transactionsView','profitView','simWalletView','profileView','accountSettingsView'])assert.equal(APP_HTML.includes('function '+fn+'('),false,'retired function remains: '+fn);
});

test('Admin and Owner portals retain separate control surfaces',()=>{
 assert.ok(APP_HTML.includes('async function adminView()'));
 assert.ok(APP_HTML.includes('async function ownerView()'));
 assert.ok(APP_HTML.includes('admin-koin-global-form'));
 assert.ok(APP_HTML.includes('admin-koin-user-form'));
 assert.ok(APP_HTML.includes('owner-bottom-nav'));
 assert.ok(APP_HTML.includes('owner-system-form'));
});
