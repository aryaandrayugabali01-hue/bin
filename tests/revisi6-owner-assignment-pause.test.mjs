import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const worker=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const koin=readFileSync(new URL('../src/koin-engine.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');

test('Admin Member list and status handler are assignment-scoped with no shadowing legacy handlers',()=>{
  assert.doesNotMatch(worker,/FROM users WHERE role='user' ORDER BY created_at DESC LIMIT 200/);
  assert.doesNotMatch(worker,/SELECT id,role,status FROM users WHERE id=\? LIMIT 1/);
  assert.match(worker,/a\.user_id=u\.id AND a\.admin_id=\? AND a\.status='ACTIVE'/);
  assert.match(worker,/adminUserClaim=path\.match/);
  assert.match(worker,/adminUserStatus=path\.match/);
  assert.match(worker,/USER_NOT_FOUND_OR_NOT_ASSIGNED/);
});

test('Owner monitoring endpoints expose approved transactions only with aggregate reconciliation',()=>{
  assert.match(worker,/path===['"]\/api\/owner\/overview['"]&&method===['"]GET['"]/);
  assert.match(worker,/path===['"]\/api\/owner\/transactions['"]&&method===['"]GET['"]/);
  assert.match(worker,/WHERE d\.status='APPROVED'/);
  assert.match(worker,/WHERE w\.status='APPROVED'/);
  assert.doesNotMatch(worker,/d\.status IN \('PENDING','APPROVED'\)/);
  assert.doesNotMatch(worker,/w\.status IN \('PENDING','APPROVED'\)/);
  assert.match(worker,/approvedTransactions:/);
  assert.match(worker,/member_ip/);
  assert.match(worker,/admin_ip/);
  assert.match(worker,/mismatchCount/);
  assert.ok(worker.includes("json_extract(a.metadata_json,'$.request.city')"));
});
test('Owner console has exactly the four Revisi 6 navigation tabs',()=>{
  const start=ui.indexOf('async function ownerView(){');
  const end=ui.indexOf('function maskPrivateValue(',start);
  const view=ui.slice(start,end);
  assert.ok(start>=0&&end>start);
  for(const label of ["['home','⌂','Home']","['transactions','⇄','Transaksi']","['admins','♙','Kelola Admin']","['system','⚙','Kontrol Sistem']"])assert.ok(view.includes(label),label);
  assert.ok(view.includes("api('/api/owner/transactions?limit=200')"));
  assert.match(view,/api\('\s*\/api\/owner\/overview'\)/);
});

test('Owner pause blocks business writes but preserves read-only API and page access',()=>{
  assert.match(worker,/UPDATE koin_policy_control SET is_paused=/);
  assert.match(koin,/Pause dan Resume global hanya dapat dijalankan Owner/);
  assert.match(koin,/SELECT is_paused FROM system_control WHERE singleton_id=1/);
  assert.match(koin,/AND EXISTS \(SELECT 1 FROM system_control WHERE singleton_id=1 AND is_paused=0\)/);
  assert.match(worker,/businessWriteMethod=\['POST','PUT','PATCH','DELETE'\]\.includes\(method\)/);
  assert.doesNotMatch(worker,/if\(paused&&!path\.startsWith\('\/api\/owner\/'\)\)/);
  assert.doesNotMatch(worker,/pageControl/);
  assert.match(koin,/status='RUNNING' AND ends_at<=\?[\s\S]{0,180}system_control/);
});
test('Admin audit is scoped to current assignments and strips private request context',()=>{
  assert.ok(worker.includes("WHERE a.actor_user_id=? OR ("));
  assert.ok(worker.includes("a.entity_type='USER' AND EXISTS"));
  assert.ok(worker.includes("assigned.user_id=a.entity_id AND assigned.admin_id=? AND assigned.status='ACTIVE'"));
  assert.ok(worker.includes("json_remove(a.metadata_json,'$.request')"));
});
test('Owner approved transaction monitor supports date and keyword filters',()=>{
  assert.match(ui,/owner-transaction-filter-form/);
  assert.match(ui,/ownerTransactionSearch/);
  assert.match(ui,/ownerTransactionFrom/);
  assert.match(ui,/ownerTransactionTo/);
  assert.match(ui,/data-owner-transaction-reset/);
  assert.match(ui,/api\('\/api\/owner\/transactions\?limit=200'\)/);
  assert.match(ui,/reviewed_at\|\|item\.created_at/);
});
test('Owner transaction monitor separates Member and Admin locations',()=>{
  for(const name of ['member_city','member_region','member_country','admin_city','admin_region','admin_country'])assert.ok(worker.includes('AS '+name));
  assert.match(ui,/Lokasi Member/);
  assert.match(ui,/Lokasi Admin/);
});

test('Admin Koin overview aggregates only Members assigned to the current Admin',()=>{
  const start=koin.indexOf("if (path === '/api/admin/koin/overview' && method === 'GET')");
  const end=koin.indexOf("if (path === '/api/admin/koin/policies' && method === 'GET')",start);
  const overview=koin.slice(start,end);
  assert.ok(start>=0&&end>start,'Admin Koin overview handler must exist');
  assert.match(overview,/FROM koin_accounts a WHERE EXISTS \(SELECT 1 FROM admin_user_assignments assigned\s+WHERE assigned\.user_id=a\.user_id AND assigned\.admin_id=\? AND assigned\.status='ACTIVE'\)/);
  assert.match(overview,/FROM koin_rounds r\s+WHERE EXISTS \(SELECT 1 FROM admin_user_assignments assigned\s+WHERE assigned\.user_id=r\.user_id AND assigned\.admin_id=\? AND assigned\.status='ACTIVE'\)/);
  assert.match(overview,/FROM koin_policy_audit policy_audit\s+WHERE policy_audit\.scope='GLOBAL' OR \(policy_audit\.scope='PER_USER' AND EXISTS/);
  assert.match(overview,/assigned\.user_id=policy_audit\.target_user_id AND assigned\.admin_id=\? AND assigned\.status='ACTIVE'/);
});

test('Admin Koin UI exposes balance and ledger only through the assignment-scoped Member endpoint',()=>{
  const start=koin.indexOf('const accountMatch = path.match(');
  const end=koin.indexOf("if (path === '/api/admin/koin/audit' && method === 'GET')",start);
  const endpoint=koin.slice(start,end);
  assert.ok(start>=0&&end>start,'per-Member Koin account endpoint must exist');
  assert.match(endpoint,/a\.user_id=u\.id AND a\.admin_id=\? AND a\.status='ACTIVE'/);
  assert.match(endpoint,/ORDER BY created_at DESC LIMIT 50/);
  assert.match(ui,/data-admin-koin-account=/);
  assert.match(ui,/api\('\/api\/admin\/koin\/accounts\/'\+encodeURIComponent\(id\)\)/);
  assert.match(ui,/Saldo &amp; Ledger/);
  assert.match(ui,/Belum ada provisioning\. Saldo awal 0\.00 Koin\./);
});
