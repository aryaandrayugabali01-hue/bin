import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
test('User login audit stores request context',()=>assert.ok(source.includes("audit(env, user, 'USER_LOGIN', 'USER', user.id, {}, request)")));
test('Password change audit stores request context',()=>assert.ok(source.includes("audit(env, user, 'PASSWORD_CHANGED', 'USER', user.id, {}, request)")));
test('Owner bootstrap audit stores request context inside the atomic session batch',()=>{
 assert.ok(source.includes("auditStatement(env, { ...user, role:'owner' }, 'OWNER_BOOTSTRAPPED', 'USER', user.id, {}, request, true)"));
 assert.ok(source.includes("auditStatement(env, user, 'OWNER_SESSION_RECOVERED', 'USER', user.id, {}, request, true)"));
 assert.ok(source.includes("const details={...metadata,request:auditRequestContext(request)}"));
 assert.ok(source.includes("await env.DB.batch(statements)"));
});
test('Admin Member directory uses the protected minimal account API',()=>{
 assert.ok(source.includes("path === '/api/admin/users'"));assert.ok(source.includes("path==='/api/admin/audit'"));
 const query=source.slice(source.indexOf("if (path === '/api/admin/users'"),source.indexOf("if (path === '/api/admin/deposits'"));
 assert.ok(query.includes('SELECT id,phone,display_name,role,status,created_at,is_verified'));
 assert.doesNotMatch(query,/wallets|account_number|account_name|bank|last_ip/);
 const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
 assert.ok(admin.includes("api('/api/admin/users')"));assert.ok(admin.includes("api('/api/admin/audit')"));
 assert.doesNotMatch(admin,/Rekening Pengguna|Deposit Wallet Lama|Trading Wallet Lama/);
});
test('Admin dashboard totals describe Member accounts and inactive Koin systems',()=>{
 const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
 for(const marker of ['Total anggota','Anggota aktif','Koin Engine','BELUM AKTIF','outcome engine belum tersedia'])assert.ok(admin.includes(marker));
});
