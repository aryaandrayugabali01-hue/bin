
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const ui=APP_HTML;
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');

function blockBetween(source,start,end){
 const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
 assert.ok(first>=0&&last>first,'missing source block '+start);
 return source.slice(first,last);
}

test('Retired Member trading and legacy finance views are removed from the UI bundle',()=>{
 for(const name of ['tradeView','legacyTradeView','transactionsView','depositView','withdrawView','exchangeView','profitView','simWalletView','profileView','accountSettingsView','loadTradeMarket','updateTradeOpenButton','tradeCandleSvg','tradeLineSvg','tradeMiniSparkline','tradeConfirmationModal','tradeResultModal'])assert.equal(ui.includes('function '+name+'('),false,'legacy function remains: '+name);
 for(const marker of ['data-open-trade-side','data-trade-confirm','tradeMarketTimer','LEVERAGE_OPTIONS','id="dipay-form"','id="withdraw-form"','id="exchange-form"'])assert.equal(ui.includes(marker),false,'legacy interaction remains: '+marker);
});

test('Member renderer has one active Koin route map with no overwritten legacy view map',()=>{
 const render=blockBetween(ui,'function render(){','async function boot(){');
 assert.ok(render.includes('const views=userArea?{'));
 assert.ok(render.includes('home:memberKoinHomeView'));
 assert.ok(render.includes('arena:memberKoinArenaView'));
 assert.ok(render.includes('results:memberKoinLogView'));
 assert.ok(render.includes('profile:memberKoinProfileView'));
 assert.doesNotMatch(render,/Object\.assign\(views/);
 assert.doesNotMatch(render,/home:homeView|trade:tradeView|deposit:depositView/);
});

test('Arena submission uses the authenticated Koin endpoint and idempotency key',()=>{
 const submit=blockBetween(ui,'async function submitMemberKoinRound(){','async function openMemberKoinRound(');
 assert.ok(submit.includes("api('/api/koin/rounds'"));
 assert.ok(submit.includes('idem:true,idemKey'));
 assert.doesNotMatch(submit,/userId\s*:/);
 assert.ok(ui.includes("if(b.hasAttribute('data-koin-round-confirm'))"));
});

test('Legacy money movement and trading APIs remain retired at the Worker boundary',()=>{
 assert.ok(worker.includes('isLegacyFinancialApiRoute'));
 assert.ok(worker.includes('LEGACY_FEATURE_DISABLED'));
 for(const marker of ["'POST /api/deposits'","'POST /api/withdrawals'","'POST /api/exchange'","'POST /api/trading/open'","'GET /api/wallet'","'GET /api/transactions'"])assert.ok(worker.includes(marker),'missing retirement guard '+marker);
});

test('Admin and Owner navigation remains present after Member cleanup',()=>{
 assert.ok(ui.includes('data-admin-tab="'));
 assert.ok(ui.includes('data-owner-tab="'));
 assert.ok(ui.includes('admin-koin-global-form'));
 assert.ok(ui.includes('admin-koin-user-form'));
 assert.ok(ui.includes('owner-system-form'));
 assert.ok(ui.includes('owner-admin-create-form'));
});

test('Public landing and account authentication stay available',()=>{
 assert.ok(ui.includes('function publicLandingView()'));
 assert.ok(ui.includes('function authView()'));
 assert.ok(ui.includes("api('/api/auth/me')"));
 assert.ok(ui.includes("api('/api/auth/register'"));
 assert.ok(ui.includes("api('/api/auth/login'"));
});
