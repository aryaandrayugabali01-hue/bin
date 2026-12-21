import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { webcrypto } from 'node:crypto';
import { claimAdminMember,isMemberAssignedToAdmin } from '../src/admin-member-assignment.js';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
class Statement{constructor(db,sql,values=[]){this.db=db;this.sql=sql;this.values=values;}bind(...v){return new Statement(this.db,this.sql,v);}async first(){return this.db.database.prepare(this.sql).get(...this.values)||null;}async all(){return {results:this.db.database.prepare(this.sql).all(...this.values)};}async run(){const r=this.db.database.prepare(this.sql).run(...this.values);return {success:true,meta:{changes:Number(r.changes)}};}}
class D1{constructor(database){this.database=database;this.queue=Promise.resolve();}prepare(sql){return new Statement(this,sql);}async batch(statements){const run=async()=>{this.database.exec('BEGIN IMMEDIATE');try{const out=[];for(const s of statements)out.push(await s.run());this.database.exec('COMMIT');return out;}catch(e){this.database.exec('ROLLBACK');throw e;}};const next=this.queue.then(run,run);this.queue=next.then(()=>undefined,()=>undefined);return next;}}
async function fixture(){const database=new DatabaseSync(':memory:');database.exec(`PRAGMA foreign_keys=ON;
  CREATE TABLE users(id TEXT PRIMARY KEY,role TEXT NOT NULL,status TEXT NOT NULL);
  CREATE TABLE owner_guard(singleton_id INTEGER PRIMARY KEY,owner_user_id TEXT NOT NULL);
  CREATE TABLE audit_logs(id TEXT PRIMARY KEY,actor_user_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,metadata_json TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE koin_admin_operations(id TEXT PRIMARY KEY,actor_user_id TEXT,actor_role TEXT,target_user_id TEXT);
  CREATE TABLE koin_policy_versions(id TEXT PRIMARY KEY,actor_user_id TEXT,actor_role TEXT,scope TEXT,target_user_id TEXT);
  CREATE TABLE koin_policy_audit(id TEXT PRIMARY KEY,actor_user_id TEXT,actor_role TEXT,scope TEXT,target_user_id TEXT);
  INSERT INTO users VALUES('owner-1','owner','ACTIVE'),('admin-a','admin','ACTIVE'),('admin-b','admin','ACTIVE'),('member-a','user','ACTIVE'),('member-b','user','FROZEN'),('member-c','user','ACTIVE');
  INSERT INTO owner_guard VALUES(1,'owner-1');`);
  database.exec(await readFile(new URL('../migrations/0039_admin_user_assignments.sql',import.meta.url),'utf8'));return {DB:new D1(database),database};}
test('Admin claims are exclusive and legacy Members remain UNASSIGNED until claimed',async()=>{const {DB,database}=await fixture();try{
  const adminA={id:'admin-a',role:'admin'},adminB={id:'admin-b',role:'admin'},owner={id:'owner-1',role:'owner'};
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='member-c' AND status='ACTIVE'").get().count),0);
  const outcomes=await Promise.all([claimAdminMember({DB},adminA,'member-a'),claimAdminMember({DB},adminB,'member-a')]);
  assert.equal(outcomes.filter(x=>x.ok).length,1);assert.equal(outcomes.filter(x=>!x.ok&&x.status===404).length,1);
  const winner=outcomes.find(x=>x.ok),loser=outcomes.find(x=>!x.ok);assert.ok(['admin-a','admin-b'].includes(winner.assignment.adminId));
  assert.equal(loser.code,'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');
  assert.equal(await isMemberAssignedToAdmin({DB},winner.assignment.adminId,'member-a'),true);
  assert.equal(await isMemberAssignedToAdmin({DB},winner.assignment.adminId==='admin-a'?'admin-b':'admin-a','member-a'),false);
  const frozen=await claimAdminMember({DB},adminA,'member-b');assert.equal(frozen.ok,true);
  const ownerClaim=await claimAdminMember({DB},owner,'member-c');assert.equal(ownerClaim.ok,false);assert.equal(ownerClaim.status,403);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='member-c' AND status='ACTIVE'").get().count),0);
}finally{database.close();}});
test('Koin provisioning and Per User policy writes are limited to the assigned Admin',async()=>{const {DB,database}=await fixture();try{
  const adminA={id:'admin-a',role:'admin'},adminB={id:'admin-b',role:'admin'};await claimAdminMember({DB},adminA,'member-a');
  assert.throws(()=>database.prepare('INSERT INTO koin_admin_operations(id,actor_user_id,actor_role,target_user_id) VALUES(?,?,?,?)').run('op-cross','admin-b','admin','member-a'),/KOIN_TARGET_USER_NOT_ASSIGNED/);
  assert.throws(()=>database.prepare('INSERT INTO koin_admin_operations(id,actor_user_id,actor_role,target_user_id) VALUES(?,?,?,?)').run('op-owner','owner-1','owner','member-a'),/KOIN_ADMIN_ACTOR_INVALID/);
  assert.doesNotThrow(()=>database.prepare('INSERT INTO koin_admin_operations(id,actor_user_id,actor_role,target_user_id) VALUES(?,?,?,?)').run('op-valid','admin-a','admin','member-a'));
  assert.throws(()=>database.prepare('INSERT INTO koin_policy_versions(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('policy-cross','admin-b','admin','PER_USER','member-a'),/KOIN_POLICY_TARGET_NOT_ASSIGNED/);
  assert.doesNotThrow(()=>database.prepare('INSERT INTO koin_policy_versions(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('policy-valid','admin-a','admin','PER_USER','member-a'));
  assert.throws(()=>database.prepare('INSERT INTO koin_policy_audit(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('audit-cross','admin-b','admin','PER_USER','member-a'),/KOIN_POLICY_AUDIT_TARGET_NOT_ASSIGNED/);
  assert.doesNotThrow(()=>database.prepare('INSERT INTO koin_policy_audit(id,actor_user_id,actor_role,scope,target_user_id) VALUES(?,?,?,?,?)').run('audit-global','admin-b','admin','GLOBAL',null));
}finally{database.close();}});
test('Owner-only release preserves assignment history and allows another Admin to claim',async()=>{const {DB,database}=await fixture();try{
  const adminA={id:'admin-a',role:'admin'},adminB={id:'admin-b',role:'admin'};await claimAdminMember({DB},adminA,'member-a');
  assert.throws(()=>database.prepare(`UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason='ADMIN_DISABLED',released_by_role='admin',released_by_id='admin-b' WHERE user_id='member-a' AND status='ACTIVE'`).run('2026-12-22T00:00:00.000Z'),/ADMIN_ASSIGNMENT_RELEASE_FORBIDDEN/);
  database.prepare(`UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason='ADMIN_DISABLED',released_by_role='owner',released_by_id='owner-1' WHERE user_id='member-a' AND status='ACTIVE'`).run('2026-12-22T00:00:00.000Z');
  const reclaimed=await claimAdminMember({DB},adminB,'member-a');assert.equal(reclaimed.ok,true);assert.equal(reclaimed.assignment.adminId,'admin-b');
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM admin_user_assignments WHERE user_id='member-a' AND status='RELEASED'").get().count),1);
  assert.throws(()=>database.prepare("DELETE FROM admin_user_assignments WHERE user_id='member-a'").run(),/ADMIN_ASSIGNMENT_HISTORY_IMMUTABLE/);
}finally{database.close();}});
