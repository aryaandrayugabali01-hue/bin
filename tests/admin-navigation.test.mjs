import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Admin console exposes only Member, Winrate status and audit sections',()=>{
 const admin=APP_HTML.slice(APP_HTML.indexOf('async function adminView(){'),APP_HTML.indexOf('function mouDocumentHtml('));
 for(const marker of ["nav=[['dashboard','⌂','Ringkasan'],['users','♙','Anggota'],['winrate','％','Winrate'],['audit-log','▤','Audit']]","panel('dashboard',","panel('users',","panel('winrate',","panel('audit-log',"])assert.ok(admin.includes(marker),'missing Admin section '+marker);
 assert.ok(admin.includes("api('/api/admin/users')"));
 assert.ok(admin.includes("api('/api/admin/audit')"));
 assert.ok(admin.includes('BELUM AKTIF'));
 assert.doesNotMatch(admin,/api\('\/api\/admin\/(overview|deposits|withdrawals|positions|trades|accounts)/);
});

test('Admin tab whitelist rejects legacy menu values',()=>{
 assert.ok(APP_HTML.includes("const allowed=['dashboard','users','winrate','audit-log']"));
 assert.ok(APP_HTML.includes("const active=allowed.includes(state.adminTab)?state.adminTab:'dashboard'"));
 assert.ok(APP_HTML.includes("if(['dashboard','users','winrate','audit-log'].includes(requested))"));
});
