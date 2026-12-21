import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
test('legacy finance notification pollers are physically removed',()=>{
 for(const name of ['pollAdminTransactionNotifications','pollOwnerTransactionNotifications','pollDipayInvoice'])assert.equal(ui.includes(name),false);
 assert.match(ui,/pollUserNotifications\(\)/);
});
test('Owner keeps Admin access, system controls and audit without legacy transaction panels',()=>{
 const start=ui.indexOf('async function ownerView(){'),end=ui.indexOf('function applyAdminTab()',start);
 const view=ui.slice(start,end);
 assert.ok(start>=0&&end>start);
 for(const marker of ["api('/api/owner/system')","api('/api/owner/admins')","api('/api/owner/audit')",'owner-admin-create-form','owner-system-form','Catatan Operasional'])assert.ok(view.includes(marker));
 for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(view.includes(route),false);
});
test('Owner transaction proof and IP columns are not rendered',()=>{
 const start=ui.indexOf('async function ownerView(){'),end=ui.indexOf('function applyAdminTab()',start);
 const view=ui.slice(start,end);
 for(const marker of ['userIp','adminIp','owner-data-city','owner-data-ip','Lihat Bukti'])assert.equal(view.includes(marker),false);
});
test('Member Koin confirmation uses a stable accessible dialog rather than legacy Trade sheets',()=>{
 const start=ui.indexOf('function memberKoinConfirmHtml(direction){'),end=ui.indexOf('function memberKoinOutcomeModalHtml(',start);
 const confirm=ui.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.match(confirm,/role="dialog" aria-modal="true"/);
 assert.match(confirm,/data-koin-round-confirm/);
 assert.match(confirm,/snapshot policy server/);
 assert.match(confirm,/data-koin-modal-close/);
 assert.doesNotMatch(ui,/nx-trade-sheet-backdrop|data-trade-confirm|tradeMarketTimer/);
});
