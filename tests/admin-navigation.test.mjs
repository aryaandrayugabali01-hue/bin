import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Admin console exposes Member, Koin provisioning, Winrate status and audit sections',()=>{
 const admin=APP_HTML.slice(APP_HTML.indexOf('async function adminView(){'),APP_HTML.indexOf('async function ownerView(){'));
 for(const marker of ["nav=[['dashboard','⌂','Ringkasan'],['users','♙','Anggota'],['koin','◈','Koin'],['winrate','％','Winrate'],['audit-log','▤','Audit']]","panel('dashboard',","panel('users',","panel('koin',","panel('winrate',","panel('audit-log',"])assert.ok(admin.includes(marker),'missing Admin section '+marker);
 assert.ok(admin.includes("api('/api/admin/users')"));
 assert.ok(admin.includes("api('/api/admin/audit')"));
 assert.ok(admin.includes('Outcome engine, snapshot ronde, dan settlement belum aktif'));
 assert.ok(admin.includes("api('/api/admin/winrate/policies')"));
 assert.ok(admin.includes('id="admin-winrate-global-form"'));
 assert.ok(admin.includes('id="admin-winrate-user-form"'));
 assert.ok(admin.includes('BATCH_QUOTA belum tersedia'));
 assert.doesNotMatch(admin,/api\('\/api\/admin\/(overview|deposits|withdrawals|positions|trades|accounts)/);
});

test('Admin tab whitelist rejects legacy menu values',()=>{
 assert.ok(APP_HTML.includes("const allowed=['dashboard','users','koin','winrate','audit-log']"));
 assert.ok(APP_HTML.includes("const active=allowed.includes(state.adminTab)?state.adminTab:'dashboard'"));
 assert.ok(APP_HTML.includes("if(['dashboard','users','koin','winrate','audit-log'].includes(requested))"));
});

test('Admin global drawer contains Member, Koin, Winrate status and audit destinations',()=>{
 const start=APP_HTML.indexOf('function globalMenu(){');
 const end=APP_HTML.indexOf('function tradeConfirmationModal(){',start);
 assert.ok(start>=0&&end>start);
 const menu=APP_HTML.slice(start,end);
 const adminStart=menu.indexOf("if(state.portal==='admin'){");
 const ownerStart=menu.indexOf("const label='Owner Console';",adminStart);
 assert.ok(adminStart>=0&&ownerStart>adminStart);
 const adminMenu=menu.slice(adminStart,ownerStart);
 assert.ok(adminMenu.includes("const links=[['dashboard','⌂','Ringkasan'],['users','♙','Anggota'],['koin','◈','Koin'],['winrate','％','Winrate'],['audit-log','▤','Audit']];"));
 assert.doesNotMatch(adminMenu,/deposits|withdrawals|trading|contract-settings|winrate-analytics|risk|payout-config|market-monitor|settlement-monitor|wallet|accounts|invites|mou/);
});
