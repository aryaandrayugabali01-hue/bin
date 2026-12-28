import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_HTML } from '../src/ui.js';
test('shared pagination caps rows and clamps stale page indexes',()=>{
 assert.match(APP_HTML,/function pagedList\(items,key,label='data'\)/);
 assert.match(APP_HTML,/pageSize=10/);
 assert.match(APP_HTML,/rows\.slice\(start,end\)/);
 assert.match(APP_HTML,/data-list-page-key=/);
 assert.match(APP_HTML,/data-list-page-action="prev"/);
 assert.match(APP_HTML,/data-list-page-action="next"/);
 assert.match(APP_HTML,/if\(b\.dataset\.listPageKey\)/);
});
test('active Admin and Owner views use the intended Member and audit APIs',()=>{
 const admin=APP_HTML.slice(APP_HTML.indexOf('async function adminView(){'),APP_HTML.indexOf('async function ownerView(){'));
 const owner=APP_HTML.slice(APP_HTML.indexOf('async function ownerView(){'),APP_HTML.indexOf('function maskPrivateValue('));
 assert.ok(admin.includes("api('/api/admin/users')"));assert.ok(admin.includes("api('/api/admin/audit')"));
 assert.ok(owner.includes("api('/api/owner/admins')"));assert.ok(owner.includes("api('/api/owner/audit')"));
 assert.doesNotMatch(admin,/api\('\/api\/admin\/(deposits|withdrawals|trades|overview)/);
 assert.doesNotMatch(owner,/api\('\/api\/owner\/(activity|wallets|deposits|withdrawals)/);
});
