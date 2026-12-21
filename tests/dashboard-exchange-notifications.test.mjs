import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');

function blockBetween(source,start,end){
 const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
 assert.ok(first>=0&&last>first,'missing source block '+start);
 return source.slice(first,last);
}

test('Member Home prioritizes the authenticated Koin account and live round summary',()=>{
 const home=blockBetween(ui,'function memberKoinHomeView(){','function memberKoinArenaView(){');
 assert.match(home,/biner-home-balance/);
 assert.match(home,/TOTAL KOIN GAME/);
 assert.match(home,/Ronde Aktif/);
 assert.match(home,/Saldo dihitung dari ledger akun/);
 assert.doesNotMatch(home,/Saldo Simulasi Virtual|Ringkasan Simulasi|Wallet IDR|data-page="deposit"|data-page="withdraw"|data-page="exchange"/);
});

test('Member notification bell stays in the global header and refreshes the inbox',()=>{
 assert.match(ui,/id="global-notification-slot"/);
 assert.match(ui,/id="global-notifications-root"/);
 assert.match(ui,/bellSlot\.innerHTML=userArea\?notificationBell\(\):''/);
 assert.match(ui,/if\(!userArea&&state\.user\)bellSlot\.innerHTML=globalNotificationControl\(\)/);
 assert.match(ui,/async function pollUserNotifications\(\)/);
 assert.match(ui,/api\('\/api\/notifications'\)/);
 assert.match(ui,/memberKoinNotificationsView\(\)/);
 assert.match(ui,/state\.notificationsUnread>previous/);
});

test('Member Log and inbox use game history and notification ledger rather than legacy transaction history',()=>{
 const log=blockBetween(ui,'function memberKoinLogView(){','function memberKoinRoundDetailView(){');
 const inbox=blockBetween(ui,'function memberKoinNotificationsView(){','function memberKoinHelpView(){');
 assert.match(log,/Permainan/);
 assert.match(log,/\(state\.koinRounds\|\|\[\]\)\.filter\(round=>round\.status==='SETTLED'\)/);
 assert.match(inbox,/notificationListHtml\(true\)/);
 assert.match(ui,/data-koin-notification-open/);
 assert.doesNotMatch(log,/IDR|Deposit|Penarikan|Exchange|USDT/);
});

test('Member pages do not expose legacy money movement forms or client API calls',()=>{
 for(const form of ['id="deposit-form"','id="withdraw-form"','id="exchange-form"','id="dipay-form"'])assert.equal(ui.includes(form),false,'legacy form remains '+form);
 for(const route of ["api('/api/deposits'","api('/api/withdrawals'","api('/api/exchange'","api('/api/dipay/invoices'"])assert.equal(ui.includes(route),false,'legacy Member request remains '+route);
 const start=worker.indexOf('function isLegacyFinancialApiRoute('),end=worker.indexOf('async function routeApi(',start);
 assert.ok(start>=0&&end>start);
 const guard=worker.slice(start,end);
 for(const marker of ["path === '/api/dipay/callback'","path === '/api/dipay/invoices'","LEGACY_DISABLED_API_ROUTES.has(method + ' ' + path)",'/api/trading/positions/','/api/admin/withdrawals/','/api/public/mous/'])assert.ok(guard.includes(marker),'missing legacy guard '+marker);
 const routes=worker.slice(worker.indexOf('const LEGACY_DISABLED_API_ROUTES'),start);
 for(const marker of ['POST /api/deposits','POST /api/withdrawals','POST /api/exchange','GET /api/wallet','GET /api/transactions'])assert.ok(routes.includes(marker),'missing retired route '+marker);
 assert.match(worker,/LEGACY_FEATURE_DISABLED/);
});
