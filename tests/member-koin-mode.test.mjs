import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { APP_HTML } from '../src/ui.js';
import { MEMBER_KOIN_CSS, MEMBER_KOIN_SCRIPT } from '../src/member-koin-ui.js';

function createContext(){
 const listeners={};
 const context={
  state:{user:{role:'user',display_name:'Norman',phone:'081234567890',is_verified:1,status:'ACTIVE'},portal:'user',page:'home',symbol:'BTC',tradePeriod:'1m',tradeChartType:'candles',tradeMarket:{price:100,change:1.2,source:'Market Feed',updatedAt:Date.now(),candles:[]},tradeMarketLoading:false,tradeMarketError:'',notifications:[],notificationsUnread:0,listPages:{},notificationFilter:'all'},
  document:{addEventListener:(name,fn)=>{(listeners[name]??=[]).push(fn)},body:{classList:{toggle(){}}},getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[]},
  window:{},
  esc:value=>String(value??''),
  coinLogo:(symbol,cls)=>'<span class="'+cls+'">'+symbol+'</span>',
  maskPhone:value=>String(value),
  money:value=>String(value),
  tradeLineSvg:()=>'<svg></svg>',
  tradeCandleSvg:()=>'<svg></svg>',
  pagedList:items=>({items,pagination:''}),
  loadTradeMarket:()=>{context.marketLoads=(context.marketLoads||0)+1},
  render:()=>{context.baseRenderCalls=(context.baseRenderCalls||0)+1},
  memberNavigate:page=>{context.lastNavigation=page},
  $:()=>null,
  $$:()=>[],
  listeners
 };
 vm.runInNewContext(MEMBER_KOIN_SCRIPT,context);
 return context;
}

test('Member Koin module parses as executable browser JavaScript',()=>{
 assert.doesNotThrow(()=>new vm.Script(MEMBER_KOIN_SCRIPT));
});

test('APP_HTML includes the Koin Member layer and scoped responsive styles',()=>{
 assert.ok(APP_HTML.includes('BINER · GAME MODE'));
 assert.ok(APP_HTML.includes('body.user-portal-active #app .biner-koin-page'));
 assert.ok(APP_HTML.includes('data-arena-preview'));
 assert.ok(APP_HTML.includes('@media(max-width:390px)'));
 assert.ok(APP_HTML.includes('@media(min-width:761px)'));
 assert.ok(APP_HTML.lastIndexOf('function homeView(){')>APP_HTML.indexOf('function homeView(){'));
});

test('Member Home shows placeholders instead of fabricated balances or cash actions',()=>{
 const c=createContext(),html=c.homeView();
 assert.match(html,/BINER · GAME MODE/);
 assert.match(html,/Koin internal/);
 assert.match(html,/Alokasi Koin belum tersedia/);
 assert.match(html,/Ronde berjalan/);
 assert.doesNotMatch(html,/Rp\s?[\d.]+|IDR|Top Up|Deposit|Penarikan|Saldo Simulasi Virtual|DATA CONTOH/i);
});

test('Arena preview is local-only, discloses Admin winrate and keeps start disabled',()=>{
 const c=createContext();
 c.state.arenaPreview='UP';
 const html=c.arenaPreviewMarkup();
 assert.match(html,/DISCLOSURE HASIL SIMULASI/);
 assert.match(html,/profil winrate yang dikonfigurasi Admin/);
 assert.match(html,/bukan settlement berdasarkan harga pasar/);
 assert.match(html,/disabled aria-disabled="true"/);
 assert.match(html,/NAIK/);
 assert.doesNotMatch(html,/api\(|\/api\/trade\/open|deposit|withdraw|settlement request/i);
});

test('Member pages use explicit empty states and no sample IDR figures',()=>{
 const c=createContext();
 for(const name of ['contractsView','resultsView','profitView','simWalletView']){
  const html=c[name]();
  assert.match(html,/Belum ada|Belum tersedia|NONAKTIF|—/);
  assert.doesNotMatch(html,/Rp\s?[\d.]+|IDR|DATA CONTOH|Saldo Simulasi Virtual/i);
 }
});

test('Profile separates account security from legacy wallet operations',()=>{
 const c=createContext(),html=c.profileView();
 assert.match(html,/Profil &amp; Keamanan/);
 assert.match(html,/Data Akun/);
 assert.match(html,/Kata Sandi/);
 assert.match(html,/Tas Koin/);
 assert.match(html,/Keluar dari Akun/);
 assert.doesNotMatch(html,/bank|rekening|deposit|withdraw|penarikan|wallet akun/i);
});

test('Legacy cash routes are redirected to Home before the Member renderer runs',()=>{
 const c=createContext();
 c.state.page='deposit';
 c.render();
 assert.equal(c.state.page,'home');
 assert.equal(c.baseRenderCalls,1);
 c.memberNavigate('withdraw');
 assert.equal(c.lastNavigation,'home');
});

test('Arena instrument selector only refreshes the market reference feed',()=>{
 const c=createContext();
 const handlers=c.listeners.change||[];
 assert.ok(handlers.length>0);
 const event={target:{matches:selector=>selector==='[data-arena-symbol-select]',value:'ETH'}};
 handlers.forEach(fn=>fn(event));
 assert.equal(c.state.symbol,'ETH');
 assert.equal(c.marketLoads,1);
});

test('CSS is restricted to authenticated Member scope and includes mobile breakpoints',()=>{
 assert.match(MEMBER_KOIN_CSS,/body\.user-portal-active/);
 assert.match(MEMBER_KOIN_CSS,/@media\(max-width:760px\)/);
 assert.match(MEMBER_KOIN_CSS,/@media\(max-width:390px\)/);
 assert.match(MEMBER_KOIN_CSS,/@media\(min-width:761px\)/);
 assert.doesNotMatch(MEMBER_KOIN_CSS,/^body\s*\{/m);
});

test('Member UI layer contains no money-write or real-order endpoint calls',()=>{
 assert.doesNotMatch(MEMBER_KOIN_SCRIPT,/\/api\/(?:trade\/open|deposit|withdraw|exchange|wallet\/transfer)/i);
 assert.doesNotMatch(MEMBER_KOIN_SCRIPT,/api\(\s*['"]\/api\/(?:trade|deposit|withdraw|exchange)/i);
});
