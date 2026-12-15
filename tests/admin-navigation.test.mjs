import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Admin console exposes Member/Koin, Global and Per User Winrate, pause controls and audit',()=>{
 const admin=APP_HTML.slice(APP_HTML.indexOf('async function adminView(){'),APP_HTML.indexOf('async function ownerView(){'));
 for(const marker of ["nav=[['dashboard','⌂','Ringkasan'],['users','♙','Anggota'],['winrate','％','Winrate'],['audit-log','▤','Audit']]","panel('dashboard',","panel('users',","panel('winrate',","panel('audit-log',"])assert.ok(admin.includes(marker),'missing Admin section '+marker);
 for(const marker of ["api('/api/admin/users')","api('/api/admin/audit')","api('/api/admin/koin/overview')","api('/api/admin/koin/policies')","api('/api/admin/koin/accounts')","api('/api/admin/koin/audit?limit=30')","admin-koin-global-form","admin-koin-user-form","admin-koin-provision-form","admin-koin-pause-form"])assert.ok(admin.includes(marker),'missing Admin Koin control '+marker);
 assert.match(admin,/Pengali hasil MENANG: 1,85x–1,95x/);
 assert.match(admin,/bukan pengaturan Admin/);
 assert.doesNotMatch(admin,/Payout Global|admin-koin-payout-form|name="payoutMultiplier"/i);
 assert.doesNotMatch(admin,/api\('\/api\/admin\/(overview|deposits|withdrawals|positions|trades|accounts)/);
});

test('Admin tab whitelist rejects legacy menu values',()=>{
 assert.ok(APP_HTML.includes("const allowed=['dashboard','users','winrate','audit-log']"));
 assert.ok(APP_HTML.includes("const active=allowed.includes(state.adminTab)?state.adminTab:'dashboard'"));
 assert.ok(APP_HTML.includes("if(['dashboard','users','winrate','audit-log'].includes(requested))"));
});

test('Admin global drawer contains only active Member, Winrate status and audit destinations',()=>{
 const start=APP_HTML.indexOf('function globalMenu(){');
 const end=APP_HTML.indexOf('function tradeConfirmationModal(){',start);
 assert.ok(start>=0&&end>start);
 const menu=APP_HTML.slice(start,end);
 const adminStart=menu.indexOf("if(state.portal==='admin'){");
 const ownerStart=menu.indexOf("const label='Owner Console';",adminStart);
 assert.ok(adminStart>=0&&ownerStart>adminStart);
 const adminMenu=menu.slice(adminStart,ownerStart);
 assert.ok(adminMenu.includes("const links=[['dashboard','⌂','Ringkasan'],['users','♙','Anggota'],['winrate','％','Winrate'],['audit-log','▤','Audit']];"));
 assert.doesNotMatch(adminMenu,/deposits|withdrawals|trading|contract-settings|winrate-analytics|risk|payout-config|market-monitor|settlement-monitor|wallet|accounts|invites|mou/);
});
