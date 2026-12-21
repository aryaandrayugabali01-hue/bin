import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const migration=readFileSync(new URL('../migrations/0036_admin_user_assignment_and_koin_production.sql',import.meta.url),'utf8');
test('Assignment migration enforces exclusive Admin ownership, Owner-only release and Koin scope',()=>{
 const db=new DatabaseSync(':memory:');
 try{
  db.exec(`
   CREATE TABLE users(id TEXT PRIMARY KEY,role TEXT NOT NULL,status TEXT NOT NULL);
   CREATE TABLE owner_guard(singleton_id INTEGER PRIMARY KEY,owner_user_id TEXT NOT NULL);
   CREATE TABLE koin_admin_operations(id TEXT PRIMARY KEY,operation_type TEXT,target_user_id TEXT,amount_cents INTEGER,reason TEXT,actor_user_id TEXT,actor_role TEXT,idempotency_key TEXT,created_at TEXT);
   CREATE TABLE koin_rounds(id TEXT PRIMARY KEY,stake_cents INTEGER);
   INSERT INTO users VALUES('owner-1','owner','ACTIVE'),('admin-a','admin','ACTIVE'),('admin-b','admin','ACTIVE'),('member-a','user','ACTIVE');
   INSERT INTO owner_guard VALUES(1,'owner-1');
  `);
  db.exec(migration);
  db.prepare("INSERT INTO admin_user_assignments VALUES(?,?,?,'ACTIVE',?,?,NULL,NULL,NULL,NULL)")
   .run('assignment-a','member-a','admin-a','2026-12-21T00:00:00.000Z','admin-a');
  assert.throws(()=>db.prepare("INSERT INTO admin_user_assignments VALUES(?,?,?,'ACTIVE',?,?,NULL,NULL,NULL,NULL)")
   .run('assignment-b','member-a','admin-b','2026-12-21T00:01:00.000Z','admin-b'),/UNIQUE constraint failed/);
  assert.throws(()=>db.prepare("INSERT INTO koin_admin_operations VALUES(?,?,?,?,?,?,?,?,?)")
   .run('op-cross','PROVISION','member-a',10000,'cross','admin-b','admin','idem-cross','2026-12-21T00:02:00.000Z'),/KOIN_TARGET_USER_NOT_ASSIGNED/);
  assert.doesNotThrow(()=>db.prepare("INSERT INTO koin_admin_operations VALUES(?,?,?,?,?,?,?,?,?)")
   .run('op-valid','PROVISION','member-a',10000,'valid','admin-a','admin','idem-valid','2026-12-21T00:03:00.000Z'));
  assert.throws(()=>db.prepare('DELETE FROM admin_user_assignments WHERE id=?').run('assignment-a'),/ADMIN_ASSIGNMENT_HISTORY_IMMUTABLE/);
  db.prepare("UPDATE admin_user_assignments SET status='RELEASED',released_at=?,release_reason=?,released_by_role='owner',released_by_id='owner-1' WHERE id=?")
   .run('2026-12-21T00:04:00.000Z','Admin disabled by Owner','assignment-a');
  assert.equal(db.prepare('SELECT status FROM admin_user_assignments WHERE id=?').get('assignment-a').status,'RELEASED');
  db.prepare("INSERT INTO admin_user_assignments VALUES(?,?,?,'ACTIVE',?,?,NULL,NULL,NULL,NULL)")
   .run('assignment-reclaim','member-a','admin-b','2026-12-21T00:05:00.000Z','admin-b');
 }finally{db.close();}
});
test('Assignment migration keeps the 50,000 Koin new-round ceiling',()=>{
 const db=new DatabaseSync(':memory:');
 try{
  db.exec(`
   CREATE TABLE users(id TEXT PRIMARY KEY,role TEXT NOT NULL,status TEXT NOT NULL);
   CREATE TABLE owner_guard(singleton_id INTEGER PRIMARY KEY,owner_user_id TEXT NOT NULL);
   CREATE TABLE koin_admin_operations(id TEXT PRIMARY KEY,operation_type TEXT,target_user_id TEXT,amount_cents INTEGER,reason TEXT,actor_user_id TEXT,actor_role TEXT,idempotency_key TEXT,created_at TEXT);
   CREATE TABLE koin_rounds(id TEXT PRIMARY KEY,stake_cents INTEGER);
  `);
  db.exec(migration);
  assert.doesNotThrow(()=>db.prepare('INSERT INTO koin_rounds VALUES(?,?)').run('round-max',5000000));
  assert.throws(()=>db.prepare('INSERT INTO koin_rounds VALUES(?,?)').run('round-over',5000001),/KOIN_STAKE_OUT_OF_RANGE/);
 }finally{db.close();}
});
