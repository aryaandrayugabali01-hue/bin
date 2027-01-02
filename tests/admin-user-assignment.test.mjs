import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { webcrypto } from 'node:crypto';
import { claimAdminMember,isMemberAssignedToAdmin } from '../src/admin-member-assignment.js';
import { loadAssignedAdminMemberDetail } from '../src/koin-engine.js';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
class Statement{constructor(db,sql,values=[]){this.db=db;this.sql=sql;this.values=values;}bind(...v){return new Statement(this.db,this.sql,v);}async first(){return this.db.database.prepare(this.sql).get(...this.values)||null;}async all(){return {results:this.db.database.prepare(this.sql).all(...this.values)};}async run(){const r=this.db.database.prepare(this.sql).run(...this.values);return {success:true,meta:{changes:Number(r.changes)}};}}
class D1{constructor(database){this.database=database;this.queue=Promise.resolve();}prepare(sql){return new Statement(this,sql);}async batch(statements){const run=async()=>{this.database.exec('BEGIN IMMEDIATE');try{const out=[];for(const s of statements)out.push(await s.run());this.database.exec('COMMIT');return out;}catch(e){this.database.exec('ROLLBACK');throw e;}};const next=this.queue.then(run,run);this.queue=next.then(()=>undefined,()=>undefined);return next;}}
async function fixture(){const database=new DatabaseSync(':memory:');database.exec(`PRAGMA foreign_keys=ON;
  CREATE TABLE users(id TEXT PRIMARY KEY,role TEXT NOT NULL,status TEXT NOT NULL,auth_epoch INTEGER NOT NULL DEFAULT 0,display_name TEXT NOT NULL DEFAULT '',is_verified INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE owner_guard(singleton_id INTEGER PRIMARY KEY,owner_user_id TEXT NOT NULL);
  CREATE TABLE audit_logs(id TEXT PRIMARY KEY,actor_user_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,metadata_json TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE koin_accounts(user_id TEXT PRIMARY KEY REFERENCES users(id),available_cents INTEGER NOT NULL,reserved_cents INTEGER NOT NULL,created_at TEXT,updated_at TEXT);
  CREATE TABLE koin_ledger(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),event_type TEXT NOT NULL,delta_available_cents INTEGER NOT NULL,delta_reserved_cents INTEGER NOT NULL,reference_id TEXT,actor_user_id TEXT,note TEXT,created_at TEXT NOT NULL);
  CREATE TABLE koin_admin_operations(id TEXT PRIMARY KEY,actor_user_id TEXT,actor_role TEXT,target_user_id TEXT);
  CREATE TABLE koin_policy_versions(id TEXT PRIMARY KEY,actor_user_id TEXT,actor_role TEXT,scope TEXT,target_user_id TEXT);
  CREATE TABLE koin_policy_audit(id TEXT PRIMARY KEY,actor_user_id TEXT,actor_role TEXT,scope TEXT,target_user_id TEXT);
  INSERT INTO users(id,role,status) VALUES('00000000-0000-4000-8000-000000000001','owner','ACTIVE'),('00000000-0000-4000-8000-000000000002','admin','ACTIVE'),('00000000-0000-4000-8000-000000000003','admin','ACTIVE'),('00000000-0000-4000-8000-000000000004','user','ACTIVE'),('00000000-0000-4000-8000-000000000005','user','FROZEN'),('00000000-0000-4000-8000-000000000006','user','ACTIVE');
  INSERT INTO owner_guard VALUES(1,'00000000-0000-4000-8000-000000000001');`);
  database.exec(await readFile(new URL('../migrations/0039_admin_user_assignments.sql',import.meta.url),'utf8'));return {DB:new D1(database),database};}
test('Admin claims are exclusive and legacy Members remain UNASSIGNED until claimed',async()=>{const {DB,database}=await fixture();try{
  const adminA={id:'00000000-0000-4000-8000-000000000002',role:'admin',sessionAuthEpoch:0},adminB={id:'00000000-0000-4000-8000-000000000003',role:'admin',sessionAuthEpoch:0},owner={id:'00000000-0000-4000-8000-000000000001',role:'owner'};
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='00000000-0000-4000-8000-000000000006' AND status='ACTIVE'").get().count),0);
  const outcomes=await Promise.all([claimAdminMember({DB},adminA,'00000000-0000-4000-8000-000000000004'),claimAdminMember({DB},adminB,'00000000-0000-4000-8000-000000000004')]);
  assert.equal(outcomes.filter(x=>x.ok).length,1);assert.equal(outcomes.filter(x=>!x.ok&&x.status===404).length,1);
  const winner=outcomes.find(x=>x.ok),loser=outcomes.find(x=>!x.ok);assert.ok(['00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003'].includes(winner.assignment.adminId));
  assert.equal(loser.code,'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');
  assert.equal(await isMemberAssignedToAdmin({DB},winner.assignment.adminId,'00000000-0000-4000-8000-000000000004'),true);
  assert.equal(await isMemberAssignedToAdmin({DB},winner.assignment.adminId==='00000000-0000-4000-8000-000000000002'?'00000000-0000-4000-8000-000000000003':'00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000004'),false);
  const frozen=await claimAdminMember({DB},adminA,'00000000-0000-4000-8000-000000000005');assert.equal(frozen.ok,true);
  const ownerClaim=await claimAdminMember({DB},owner,'00000000-0000-4000-8000-000000000006');assert.equal(ownerClaim.ok,false);assert.equal(ownerClaim.status,403);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='00000000-0000-4000-8000-000000000006' AND status='ACTIVE'").get().count),0);
}finally{database.close();}});
test('stale Admin session cannot claim after freeze and reactivation increments auth_epoch',async()=>{const {DB,database}=await fixture();try{
  const admin={id:'00000000-0000-4000-8000-000000000002',role:'admin',sessionAuthEpoch:0};
  database.prepare("UPDATE users SET status='FROZEN',auth_epoch=auth_epoch+1 WHERE id=?").run(admin.id);
  database.prepare("UPDATE users SET status='ACTIVE',auth_epoch=auth_epoch+1 WHERE id=?").run(admin.id);
  const stale=await claimAdminMember({DB},admin,'00000000-0000-4000-8000-000000000004');
  assert.equal(stale.ok,false);assert.equal(stale.status,401);assert.equal(stale.code,'SESSION_GENERATION_CHANGED');
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='00000000-0000-4000-8000-000000000004' AND status='ACTIVE'").get().count),0);
  const fresh=await claimAdminMember({DB},{...admin,sessionAuthEpoch:2},'00000000-0000-4000-8000-000000000004');
  assert.equal(fresh.ok,true);assert.equal(fresh.assignment.adminId,admin.id);
}finally{database.close();}});
test('Koin provisioning and Per User policy writes are limited to the assigned Admin',async()=>{const {DB,database}=await fixture();try{
  const adminA={id:'00000000-0000-4000-8000-000000000002',role:'admin',sessionAuthEpoch:0},adminB={id:'00000000-0000-4000-8000-000000000003',role:'admin',sessionAuthEpoch:0};await claimAdminMember({DB},adminA,'00000000-0000-4000-8000-000000000004');
  assert.throws(()=>database.prepare('INSERT INTO koin_admin_operations(id,actor_user_id,actor_role,target_user_id) VALUES(?,?,?,?)').run('op-cross','00000000-0000-4000-8000-000000000003','admin','00000000-0000-4000-8000-000000000004'),/KOIN_TARGET_USER_NOT_ASSIGNED/);
  assert.throws(()=>database.prepare('INSERT INTO koin_admin_operations(id,actor_user_id,actor_role,target_user_id) VALUES(?,?,?,?)').run('op-owner','00000000-0000-4000-8000-000000000001','owner','00000000-0000-4000-8000-000000000004'),/KOIN_ADMIN_ACTOR_INVALID/);
  assert.doesNotThrow(()=>database.prepare('INSERT INTO koin_admin_operations(id,actor_user_id,actor_role,target_user_id) VALUES(?,?,?,?)').run('op-valid','00000000-0000-4000-8000-000000000002','admin','00000000-0000-4000-8000-000000000004'));
  assert.throws(()=>database.prepare('INSERT INTO koin_policy_versions(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('policy-cross','00000000-0000-4000-8000-000000000003','admin','PER_USER','00000000-0000-4000-8000-000000000004'),/KOIN_POLICY_TARGET_NOT_ASSIGNED/);
  assert.doesNotThrow(()=>database.prepare('INSERT INTO koin_policy_versions(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('policy-valid','00000000-0000-4000-8000-000000000002','admin','PER_USER','00000000-0000-4000-8000-000000000004'));
  assert.throws(()=>database.prepare('INSERT INTO koin_policy_audit(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('audit-cross','00000000-0000-4000-8000-000000000003','admin','PER_USER','00000000-0000-4000-8000-000000000004'),/KOIN_POLICY_AUDIT_TARGET_NOT_ASSIGNED/);
  assert.doesNotThrow(()=>database.prepare('INSERT INTO koin_policy_audit(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('audit-global','00000000-0000-4000-8000-000000000003','admin','GLOBAL',null));
}finally{database.close();}});
test('Assignment release rejects NULL released_by_role as well as a non-owner role',async()=>{const {DB,database}=await fixture();try{
  const adminA={id:'00000000-0000-4000-8000-000000000002',role:'admin',sessionAuthEpoch:0};await claimAdminMember({DB},adminA,'00000000-0000-4000-8000-000000000004');
  assert.throws(()=>database.prepare(`UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason='ADMIN_DISABLED',released_by_role=NULL,released_by_id='00000000-0000-4000-8000-000000000001' WHERE user_id='00000000-0000-4000-8000-000000000004' AND status='ACTIVE'`).run('2026-12-22T00:00:00.000Z'),/ADMIN_ASSIGNMENT_RELEASE_FORBIDDEN/);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='00000000-0000-4000-8000-000000000004' AND status='ACTIVE'").get().count),1);
  assert.throws(()=>database.prepare(`UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason='ADMIN_DISABLED',released_by_role='admin',released_by_id='00000000-0000-4000-8000-000000000002' WHERE user_id='00000000-0000-4000-8000-000000000004' AND status='ACTIVE'`).run('2026-12-22T00:00:00.000Z'),/ADMIN_ASSIGNMENT_RELEASE_FORBIDDEN/);
}finally{database.close();}});
test('Owner-only release preserves assignment history and allows another Admin to claim',async()=>{const {DB,database}=await fixture();try{
  const adminA={id:'00000000-0000-4000-8000-000000000002',role:'admin',sessionAuthEpoch:0},adminB={id:'00000000-0000-4000-8000-000000000003',role:'admin',sessionAuthEpoch:0};await claimAdminMember({DB},adminA,'00000000-0000-4000-8000-000000000004');
  assert.throws(()=>database.prepare(`UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason='ADMIN_DISABLED',released_by_role='admin',released_by_id='00000000-0000-4000-8000-000000000003' WHERE user_id='00000000-0000-4000-8000-000000000004' AND status='ACTIVE'`).run('2026-12-22T00:00:00.000Z'),/ADMIN_ASSIGNMENT_RELEASE_FORBIDDEN/);
  database.prepare(`UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason='ADMIN_DISABLED',released_by_role='owner',released_by_id='00000000-0000-4000-8000-000000000001' WHERE user_id='00000000-0000-4000-8000-000000000004' AND status='ACTIVE'`).run('2026-12-22T00:00:00.000Z');
  const reclaimed=await claimAdminMember({DB},adminB,'00000000-0000-4000-8000-000000000004');assert.equal(reclaimed.ok,true);assert.equal(reclaimed.assignment.adminId,'00000000-0000-4000-8000-000000000003');
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='00000000-0000-4000-8000-000000000004' AND status='RELEASED'").get().count),1);
  assert.throws(()=>database.prepare("DELETE FROM admin_user_assignments WHERE user_id='00000000-0000-4000-8000-000000000004'").run(),/ADMIN_ASSIGNMENT_HISTORY_IMMUTABLE/);
}finally{database.close();}});

test('Admin Member detail reads are bound to the active assignment in one query',async()=>{const {DB,database}=await fixture();try{
  const adminA='00000000-0000-4000-8000-000000000002';
  const adminB='00000000-0000-4000-8000-000000000003';
  const member='00000000-0000-4000-8000-000000000004';
  const owner='00000000-0000-4000-8000-000000000001';
  await claimAdminMember({DB},{id:adminA,role:'admin',sessionAuthEpoch:0},member);
  database.prepare('INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at) VALUES(?,?,?,?,?)')
    .run(member,1234,500,'2026-12-23T00:00:00.000Z','2026-12-23T00:00:00.000Z');
  database.prepare('INSERT INTO koin_ledger(id,user_id,event_type,delta_available_cents,delta_reserved_cents,reference_id,actor_user_id,note,created_at) VALUES(?,?,?,?,?,?,?,?,?)')
    .run('ledger-1',member,'ROUND_RESERVED',-1000,1000,'round-1',member,'QA reservation','2026-12-23T00:01:00.000Z');
  const assigned=await loadAssignedAdminMemberDetail({DB},adminA,member);
  assert.equal(assigned.user.id,member);
  assert.equal(assigned.account.available,'12.34');
  assert.equal(assigned.account.inUse,'5.00');
  assert.equal(assigned.ledger.length,1);
  assert.equal(assigned.ledger[0].reference_id,'round-1');
  assert.equal(await loadAssignedAdminMemberDetail({DB},adminB,member),null);
  database.prepare(`UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason='OWNER_RELEASE',released_by_role='owner',released_by_id=?
    WHERE user_id=? AND status='ACTIVE'`).run('2026-12-23T00:02:00.000Z',owner,member);
  assert.equal(await loadAssignedAdminMemberDetail({DB},adminA,member),null);
}finally{database.close();}});
