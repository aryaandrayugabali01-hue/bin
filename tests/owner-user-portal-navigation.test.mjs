import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Owner console is split into summary, Admin access and system controls',()=>{
 const start=APP_HTML.indexOf('async function ownerView(){'),end=APP_HTML.indexOf('function applyAdminTab()',start);
 const owner=APP_HTML.slice(start,end);
 const tabs=['home','admins','system'];
 assert.ok(start>=0&&end>start);
 assert.ok(owner.includes("nav=[['home','⌂','Ringkasan'],['admins','♙','Kelola Admin'],['system','⚙','Kontrol Sistem']]"));
 const quote=String.fromCharCode(39);
 assert.ok(owner.includes('data-owner-tab="'+quote+'+item[0]+'+quote+'"'));
 assert.ok(owner.includes('data-owner-panel="'+quote+'+name+'+quote+'"'));
 for(const tab of tabs)assert.ok(owner.includes("'"+tab+"'"),'missing Owner tab: '+tab);
 assert.match(owner,/owner-admin-create-form/);
 assert.match(owner,/owner-system-form/);
 assert.ok(owner.includes("api('/api/owner/audit')"));
 for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(owner.includes(route),false);
 assert.ok(APP_HTML.includes("if(['home','admins','system'].includes(selected))"));
});

test('User menu is a fixed vertical navigation drawer with close and backdrop behavior',()=>{
 assert.match(APP_HTML,/class="nx-user-navigation-drawer"/);
 assert.match(APP_HTML,/data-global-menu-close/);
 assert.match(APP_HTML,/nx-user-navigation-links/);
 assert.match(APP_HTML,/body\.nx-user-drawer-open #global-menu-panel/);
 assert.match(APP_HTML,/body\.nx-user-drawer-open:before/);
 assert.match(APP_HTML,/body\.nx-user-drawer-open\{overflow:hidden!important;overscroll-behavior:none!important\}/);
 assert.match(APP_HTML,/body\.nx-user-drawer-open \.nx-global-header\{z-index:131!important\}/);
 assert.match(APP_HTML,/body\.nx-user-drawer-open #global-menu-panel\{z-index:132!important;pointer-events:auto!important;touch-action:pan-y\}/);
 assert.match(APP_HTML,/document\.addEventListener\('keydown'/);
});

test('Koin confirmation remains a stable accessible round dialog',()=>{
 const start=APP_HTML.indexOf('function memberKoinConfirmHtml(direction){'),end=APP_HTML.indexOf('function memberKoinOutcomeModalHtml(',start);
 const confirm=APP_HTML.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.match(confirm,/role="dialog" aria-modal="true"/);
 assert.match(confirm,/data-koin-round-confirm/);
 assert.match(confirm,/snapshot policy server/);
 assert.match(confirm,/1,85x–1,95x termasuk modal/);
});

test('Member Log uses the Games and Top Up tabs with a shared date filter',()=>{
 const start=APP_HTML.indexOf('function memberKoinLogView(){'),end=APP_HTML.indexOf('function memberKoinRoundDetailView(){',start);
 const log=APP_HTML.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.match(log,/data-koin-log-date="from"/);
 assert.match(log,/data-koin-log-date="to"/);
 assert.match(log,/data-koin-log-tab="topup"/);
 assert.match(log,/data-koin-log-tab="games"/);
 assert.match(log,/Belum ada riwayat permainan/);
 assert.match(log,/Top Up Segera Hadir/);
 assert.match(log,/disabled aria-disabled="true"/);
});
