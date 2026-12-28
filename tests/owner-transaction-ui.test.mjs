import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
test('legacy finance notification pollers are physically removed',()=>{
 for(const name of ['pollAdminTransactionNotifications','pollOwnerTransactionNotifications','pollDipayInvoice'])assert.equal(ui.includes(name),false);
 assert.match(ui,/pollUserNotifications\(\)/);
});
test('Owner keeps Admin access, system controls and audit without legacy transaction panels',()=>{
 const view=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
 for(const marker of ["api('/api/owner/system')","api('/api/owner/admins')","api('/api/owner/audit')",'owner-admin-create-form','owner-system-form','Catatan Operasional'])assert.ok(view.includes(marker));
 for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(view.includes(route),false);
});
test('Owner transaction proof and IP columns are not rendered',()=>{
 const view=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
 for(const marker of ['userIp','adminIp','owner-data-city','owner-data-ip','Lihat Bukti'])assert.equal(view.includes(marker),false);
});
test('Trade chart refresh remains incremental',()=>{
 assert.match(ui,/const backgroundUpdate=Boolean\(force&&sameMarket\)/);
 assert.match(ui,/if\(!backgroundUpdate\)render\(\)/);
 assert.match(ui,/if\(backgroundUpdate\)updateTradeMarketElements\(\);else render\(\)/);
});
