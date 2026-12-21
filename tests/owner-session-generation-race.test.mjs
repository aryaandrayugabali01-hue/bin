import assert from 'node:assert/strict';
import test from 'node:test';
import { readdir, readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, webcrypto } from 'node:crypto';
import worker from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

class SqliteD1Statement {
  constructor(adapter, sql, values = []) { this.adapter=adapter; this.sql=sql; this.values=values; }
  bind(...values) { return new SqliteD1Statement(this.adapter, this.sql, values); }
  async first() { return this.adapter.database.prepare(this.sql).get(...this.values) || null; }
  async all() { return { results: this.adapter.database.prepare(this.sql).all(...this.values) }; }
  async run() {
    const result = this.adapter.database.prepare(this.sql).run(...this.values);
    return { success:true, meta:{changes:Number(result.changes)} };
  }
}
class SqliteD1 {
  constructor(database) { this.database=database; this.beforeBatch=null; }
  prepare(sql) { return new SqliteD1Statement(this, sql); }
  async batch(statements) {
    if (this.beforeBatch) {
      const hook=this.beforeBatch;
      this.beforeBatch=null;
      await hook();
    }
    this.database.exec('BEGIN IMMEDIATE');
    try {
      const results=[];
      for (const statement of statements) results.push(await statement.run());
      this.database.exec('COMMIT');
      return results;
    } catch (error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }
}
async function makeEnvironment(extra = {}) {
  const database = new DatabaseSync(':memory:');
  const names = (await readdir(new URL('../migrations/', import.meta.url)))
    .filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
  for (const name of names) database.exec(await readFile(new URL('../migrations/'+name, import.meta.url), 'utf8'));
  return { database, env:{ DB:new SqliteD1(database), ...extra } };
}
async function tokenHash(token) {
  const digest = await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Buffer.from(digest).toString('base64');
}
function insertUser(database, id, role, email) {
  database.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified,auth_epoch)
    VALUES(?,?,?,'fixture',?,'ACTIVE',1,0)`).run(id,email,role.toUpperCase(),role);
}
async function insertSession(database, token, userId) {
  database.prepare('INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(?,?,?,0)')
    .run(await tokenHash(token),userId,'2099-01-01T00:00:00.000Z');
}
function ownerRequest(path, token, body, method='POST') {
  return new Request('https://biner.test'+path,{
    method,
    headers:{
      Cookie:'biner_owner_session='+encodeURIComponent(token),
      Origin:'https://biner.test',
      'Sec-Fetch-Site':'same-origin',
      'Content-Type':'application/json'
    },
    body:JSON.stringify(body)
  });
}
function memberRequest(path, token, body) {
  return new Request('https://biner.test'+path,{
    method:'POST',
    headers:{
      Cookie:'biner_session='+encodeURIComponent(token),
      Origin:'https://biner.test',
      'Sec-Fetch-Site':'same-origin',
      'Content-Type':'application/json'
    },
    body:JSON.stringify(body)
  });
}

function adminRequest(path, token, body) {
  return new Request('https://biner.test'+path,{
    method:'POST',
    headers:{
      Cookie:'biner_admin_session='+encodeURIComponent(token),
      Origin:'https://biner.test',
      'Sec-Fetch-Site':'same-origin',
      'Content-Type':'application/json'
    },
    body:JSON.stringify(body)
  });
}
const context = { waitUntil(){} };

test('revoked Owner generation cannot disable an Admin after currentUser has resolved', async t => {
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const ownerId=randomUUID(), adminId=randomUUID(), otherAdminId=randomUUID();
  const ownerToken='owner-race-token-00000000000000000000000000000001';
  const adminToken='admin-session-token-00000000000000000000000000000001';
  insertUser(database,ownerId,'owner','owner@biner.test');
  insertUser(database,adminId,'admin','admin-a@biner.test');
  insertUser(database,otherAdminId,'admin','admin-b@biner.test');
  database.prepare('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)').run(ownerId);
  await insertSession(database,ownerToken,ownerId);
  await insertSession(database,adminToken,adminId);

  // Simulate a password/session-generation change after currentUser() has read
  // the valid Owner session but before the privileged D1 batch starts.
  env.DB.beforeBatch=async()=>{
    database.prepare('UPDATE users SET auth_epoch=auth_epoch+1 WHERE id=?').run(ownerId);
    database.prepare('DELETE FROM sessions WHERE user_id=?').run(ownerId);
  };
  const response=await worker.fetch(
    ownerRequest('/api/owner/admins/'+adminId,ownerToken,{},'DELETE'),
    env,context
  );
  const body=await response.json();
  assert.equal(response.status,401,JSON.stringify(body));
  assert.equal(body.error?.code,'SESSION_GENERATION_CHANGED');
  assert.equal(database.prepare('SELECT status FROM users WHERE id=?').get(adminId).status,'ACTIVE');
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='ADMIN_DISABLED'").get().count),0);
  assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM sessions WHERE user_id=?').get(adminId).count),1);
});

test('revoked Member generation cannot bootstrap Owner after currentUser has resolved', async t => {
  const bootstrapKey=randomBytes(32).toString('hex');
  const {database,env}=await makeEnvironment({BINER_BOOTSTRAP_KEY:bootstrapKey});
  t.after(()=>database.close());
  const memberId=randomUUID(), memberToken='member-bootstrap-race-token-0000000000000001';
  insertUser(database,memberId,'user','member@biner.test');
  await insertSession(database,memberToken,memberId);
  env.DB.beforeBatch=async()=>{
    database.prepare('UPDATE users SET auth_epoch=auth_epoch+1 WHERE id=?').run(memberId);
    database.prepare('DELETE FROM sessions WHERE user_id=?').run(memberId);
  };
  const response=await worker.fetch(
    memberRequest('/api/owner/bootstrap',memberToken,{bootstrapKey}),
    env,context
  );
  const body=await response.json();
  assert.equal(response.status,401,JSON.stringify(body));
  assert.equal(body.error?.code,'SESSION_GENERATION_CHANGED');
  assert.equal(database.prepare('SELECT role FROM users WHERE id=?').get(memberId).role,'user');
  assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM owner_guard').get().count),0);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='OWNER_BOOTSTRAPPED'").get().count),0);
  assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM sessions WHERE user_id=?').get(memberId).count),0);
});

test('revoked Owner generation cannot recover a new Owner session', async t => {
  const bootstrapKey=randomBytes(32).toString('hex');
  const {database,env}=await makeEnvironment({BINER_BOOTSTRAP_KEY:bootstrapKey});
  t.after(()=>database.close());
  const ownerId=randomUUID(), ownerToken='owner-recovery-race-token-0000000000000001';
  insertUser(database,ownerId,'owner','owner@biner.test');
  database.prepare('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)').run(ownerId);
  await insertSession(database,ownerToken,ownerId);
  env.DB.beforeBatch=async()=>{
    database.prepare('UPDATE users SET auth_epoch=auth_epoch+1 WHERE id=?').run(ownerId);
    database.prepare('DELETE FROM sessions WHERE user_id=?').run(ownerId);
  };
  const response=await worker.fetch(
    ownerRequest('/api/owner/bootstrap',ownerToken,{bootstrapKey}),
    env,context
  );
  const body=await response.json();
  assert.equal(response.status,401,JSON.stringify(body));
  assert.equal(body.error?.code,'SESSION_GENERATION_CHANGED');
  assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM sessions WHERE user_id=?').get(ownerId).count),0);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='OWNER_SESSION_RECOVERED'").get().count),0);
});

test('revoked Admin generation cannot change Member status after currentUser has resolved', async t => {
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const adminId=randomUUID(), memberId=randomUUID();
  const adminToken='admin-status-race-token-000000000000000000000001';
  insertUser(database,adminId,'admin','admin-race@biner.test');
  insertUser(database,memberId,'user','member-race@biner.test');
  database.prepare("INSERT INTO admin_user_assignments(id,user_id,admin_id,status,assigned_at,assigned_by_id) VALUES(?,?,?,'ACTIVE',?,?)")
    .run(randomUUID(),memberId,adminId,new Date().toISOString(),adminId);
  await insertSession(database,adminToken,adminId);

  // Revoke the Admin after currentUser() has resolved but before its write batch.
  env.DB.beforeBatch=async()=>{
    database.prepare('UPDATE users SET auth_epoch=auth_epoch+1 WHERE id=?').run(adminId);
    database.prepare('DELETE FROM sessions WHERE user_id=?').run(adminId);
  };
  const response=await worker.fetch(
    adminRequest('/api/admin/users/'+memberId+'/status',adminToken,{status:'FROZEN'}),
    env,context
  );
  const body=await response.json();
  assert.equal(response.status,401,JSON.stringify(body));
  assert.equal(body.error?.code,'SESSION_GENERATION_CHANGED');
  assert.equal(database.prepare('SELECT status FROM users WHERE id=?').get(memberId).status,'ACTIVE');
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='USER_FROZEN'").get().count),0);
  assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM sessions WHERE user_id=?').get(adminId).count),0);
});


test('Admin audit endpoint returns only own and assigned-Member events without IP/location metadata', async t => {
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const adminA=randomUUID(),adminB=randomUUID(),memberA=randomUUID(),memberB=randomUUID();
  const token='admin-audit-scope-token-0000000000000000000001';
  insertUser(database,adminA,'admin','admin-audit-a@biner.test');
  insertUser(database,adminB,'admin','admin-audit-b@biner.test');
  insertUser(database,memberA,'user','member-audit-a@biner.test');
  insertUser(database,memberB,'user','member-audit-b@biner.test');
  const now=new Date().toISOString();
  const addAssignment=database.prepare(`INSERT INTO admin_user_assignments(id,user_id,admin_id,status,assigned_at,assigned_by_id)
    VALUES(?,?,?,'ACTIVE',?,?)`);
  addAssignment.run(randomUUID(),memberA,adminA,now,adminA);
  addAssignment.run(randomUUID(),memberB,adminB,now,adminB);
  await insertSession(database,token,adminA);
  const addAudit=database.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at)
    VALUES(?,?,?,?,?,?,?)`);
  const privateMetadata=JSON.stringify({reason:'QA scope check',request:{ip:'198.51.100.77',city:'Medan',region:'North Sumatra',country:'ID'}});
  addAudit.run(randomUUID(),adminA,'ADMIN_LOGIN','CONTROL_ACCOUNT',adminA,privateMetadata,now);
  addAudit.run(randomUUID(),adminB,'USER_FROZEN','USER',memberA,privateMetadata,now);
  addAudit.run(randomUUID(),memberB,'USER_LOGIN','USER',memberB,privateMetadata,now);
  addAudit.run(randomUUID(),adminB,'ADMIN_LOGIN','CONTROL_ACCOUNT',adminB,privateMetadata,now);
  const response=await worker.fetch(new Request('https://biner.test/api/admin/audit',{
    method:'GET',headers:{Cookie:'biner_admin_session='+encodeURIComponent(token)}
  }),env,context);
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.deepEqual(body.logs.map(row=>row.action).sort(),['ADMIN_LOGIN','USER_FROZEN']);
  assert.ok(body.logs.every(row=>row.actor_user_id===adminA||row.entity_id===memberA));
  const serialized=JSON.stringify(body);
  assert.equal(serialized.includes('198.51.100.77'),false);
  assert.equal(serialized.includes('Medan'),false);
  for(const row of body.logs)assert.equal(Object.hasOwn(JSON.parse(row.metadata_json||'{}'),'request'),false);
});
