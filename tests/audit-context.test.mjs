import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
test('User login audit stores request context',()=>assert.ok(source.includes("audit(env, user, 'USER_LOGIN', 'USER', user.id, {}, request)")));
test('Password change audit stores request context',()=>assert.ok(source.includes("audit(env, user, 'PASSWORD_CHANGED', 'USER', user.id, {}, request)")));
test('Owner bootstrap audit stores request context inside the atomic batch',()=>{assert.ok(source.includes("auditStatement(env, { ...user, role:'owner' }, 'OWNER_BOOTSTRAPPED', 'USER', user.id, {}, request, true)"));assert.match(source,/auditStatement\(env,[\s\S]{0,800}request,[\s\S]{0,80}true\)/);});
test('Admin Member directory uses the protected minimal account API',()=>{
 assert.ok(source.includes("path === '/api/admin/users'"));assert.ok(source.includes("path==='/api/admin/audit'"));
 const start=source.indexOf("if (path === '/api/admin/users'");
 const end=source.indexOf("if (path === '/api/admin/invites'",start);
 const query=source.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.match(query,/SELECT u\.id,u\.phone,u\.display_name,u\.role,u\.status,u\.created_at,u\.is_verified/);
 assert.match(query,/admin_user_assignments/);
 assert.doesNotMatch(query,/wallets|account_number|account_name|bank|last_ip/);
 const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
 assert.ok(admin.includes("api('/api/admin/users')"));assert.ok(admin.includes("api('/api/admin/audit')"));
 assert.doesNotMatch(admin,/Rekening Pengguna|Deposit Wallet Lama|Trading Wallet Lama/);
});
test('Admin dashboard totals describe Member accounts and inactive Koin systems',()=>{
 const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
 for(const marker of ['Member ditangani','Antrean UNASSIGNED','Akun Koin','Ronde selesai','WINRATE GLOBAL BELUM DISETEL'])assert.ok(admin.includes(marker));
});
