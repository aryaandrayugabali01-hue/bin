import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const worker=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const koin=readFileSync(new URL('../src/koin-engine.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
const migration=readFileSync(new URL('../migrations/0039_admin_user_assignments.sql',import.meta.url),'utf8');
test('Admin sees assigned Members plus UNASSIGNED queue and claims explicitly',()=>{assert.match(worker,/admin_user_assignments/);assert.match(worker,/adminUserClaim/);assert.match(worker,/MEMBER_NOT_FOUND_OR_NOT_ASSIGNED/);assert.match(ui,/Antrean Member/);assert.match(ui,/UNASSIGNED/);assert.match(ui,/data-admin-claim-user=/);});
test('Cross-Admin Koin access is assignment-scoped and Owner has no Koin operator access',()=>{assert.match(koin,/admin_user_assignments/);assert.match(koin,/user\.role !== 'admin'/);assert.match(koin,/MEMBER_NOT_FOUND_OR_NOT_ASSIGNED/);assert.match(worker,/OWNER_ADMIN_OPERATIONS_FORBIDDEN/);assert.match(migration,/KOIN_TARGET_USER_NOT_ASSIGNED/);assert.match(migration,/KOIN_POLICY_TARGET_NOT_ASSIGNED/);});
test('Admin status changes are assignment-scoped and audited atomically',()=>{
  const start=worker.indexOf('const adminUserStatus=');
  const end=worker.indexOf("if (path === '/api/admin/invites'",start);
  const route=worker.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.match(route,/a\.admin_id=\?/);
  assert.match(route,/env\.DB\.batch\(\[\s*update,\s*auditStatement/);
  assert.doesNotMatch(route,/await audit\(env,user/);
});
test('Owner disable releases assignment history and Owner pause blocks new rounds without changing settlement',()=>{
  assert.match(worker,/released_by_role='owner'/);
  assert.match(koin,/FROM system_control[\s\S]{0,120}is_paused=0/);
  assert.match(koin,/Pembukaan ronde sedang dijeda oleh Owner atau Admin/);
  const settleBlock=koin.slice(koin.indexOf('export async function settleDueRounds'),koin.indexOf('async function startRound'));
  assert.doesNotMatch(settleBlock,/system_control/);
});

test('Admin Koin provisioning verifies its persisted append-only operation row instead of exact D1 change metadata',()=>{
  const start=koin.indexOf('const provision = path.match');
  const end=koin.indexOf('const accountMatch=path.match',start);
  const route=koin.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.match(route,/INSERT INTO koin_admin_operations/);
  assert.match(route,/currentPrivilegedActorPredicate\('actor'\)/);
  assert.match(route,/currentPrivilegedActorBindings\(user\)/);
  const predicateStart=koin.indexOf('function currentPrivilegedActorPredicate(');
  const predicateEnd=koin.indexOf('function currentPrivilegedActorBindings(',predicateStart);
  const predicate=koin.slice(predicateStart,predicateEnd);
  assert.ok(predicateStart>=0&&predicateEnd>predicateStart);
  assert.match(predicate,/\$\{alias\}\.id=\?/);
  assert.match(predicate,/\$\{alias\}\.role=\?/);
  assert.match(predicate,/\$\{alias\}\.status='ACTIVE'/);
  assert.match(predicate,/\$\{alias\}\.auth_epoch=\?/);
  assert.match(route,/SELECT id FROM koin_admin_operations[\s\S]{0,260}actor_user_id=\? AND actor_role='admin'/);
  assert.match(route,/if \(!persistedOperation\) return stalePrivilegedSessionReply\(\)/);
  assert.doesNotMatch(route,/meta\?\.changes/);
});
