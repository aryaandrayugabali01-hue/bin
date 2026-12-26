import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID, webcrypto } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import worker from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

class SqliteD1Statement {
  constructor(adapter, sql, values = []) { this.adapter=adapter; this.sql=sql; this.values=values; }
  bind(...values) { return new SqliteD1Statement(this.adapter, this.sql, values); }
  async first() { return this.adapter.database.prepare(this.sql).get(...this.values) || null; }
  async all() { return { results:this.adapter.database.prepare(this.sql).all(...this.values) }; }
  async run() {
    const result=this.adapter.database.prepare(this.sql).run(...this.values);
    return { success:true, meta:{ changes:Number(result.changes) } };
  }
}

class SqliteD1 {
  constructor(database) { this.database=database; this.queue=Promise.resolve(); }
  prepare(sql) { return new SqliteD1Statement(this,sql); }
  async batch(statements) {
    const run=async()=>{
      this.database.exec('BEGIN IMMEDIATE');
      try {
        const results=[];
        for (const statement of statements) results.push(await statement.run());
        this.database.exec('COMMIT');
        return results;
      } catch(error) {
        this.database.exec('ROLLBACK');
        throw error;
      }
    };
    const next=this.queue.then(run,run);
    this.queue=next.then(()=>undefined,()=>undefined);
    return next;
  }
}

async function makeEnvironment() {
  const database=new DatabaseSync(':memory:');
  const restoredSnapshotPath=String(process.env.BINER_RESTORED_D1_SQL||'').trim();
  if(restoredSnapshotPath) {
    const restoredSql=await readFile(restoredSnapshotPath,'utf8');
    assert.ok(restoredSql.trim().length>0,'Restored D1 snapshot export must not be empty.');
    database.exec(restoredSql);
    const tables=new Set(database.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row=>row.name));
    for(const name of ['users','sessions','admin_user_assignments','audit_logs','system_control','koin_topup_orders']) {
      assert.ok(tables.has(name),'Restored D1 clone is missing required table: '+name);
    }
    const unpaused=database.prepare('UPDATE system_control SET is_paused=0 WHERE singleton_id=1').run();
    assert.equal(Number(unpaused.changes),1,'Only the isolated restored clone is opened for HTTP QA.');
  } else {
    const migrationNames=(await readdir(new URL('../migrations/',import.meta.url)))
      .filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
    for(const name of migrationNames) {
      database.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
    }
  }
  database.exec('PRAGMA foreign_keys=ON');
  return { database, env:{ DB:new SqliteD1(database) } };
}

async function tokenHash(token) {
  const digest=await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  return Buffer.from(digest).toString('base64');
}

function insertUser(database,id,role,email) {
  database.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified,auth_epoch)
    VALUES(?,?,?,'fixture',?,'ACTIVE',1,0)`).run(id,email,role.toUpperCase(),role);
}

async function insertSession(database,token,userId) {
  database.prepare('INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(?,?,?,0)')
    .run(await tokenHash(token),userId,'2099-01-01T00:00:00.000Z');
}

function seedAssignment(database,memberId,adminId) {
  database.prepare(`INSERT INTO admin_user_assignments(id,user_id,admin_id,status,assigned_at,assigned_by_id)
    VALUES(?,?,?,'ACTIVE',?,?)`).run(randomUUID(),memberId,adminId,new Date().toISOString(),adminId);
}

function adminRequest(path,token,body,method=body===undefined?'GET':'POST') {
  const headers={
    Cookie:'biner_admin_session='+encodeURIComponent(token),
    Origin:'https://biner.test',
    'Sec-Fetch-Site':'same-origin'
  };
  if(body!==undefined) headers['Content-Type']='application/json';
  const options={method,headers};
  if(body!==undefined) options.body=JSON.stringify(body);
  return new Request('https://biner.test'+path,options);
}

async function callAdmin(env,path,token,body,method) {
  const response=await worker.fetch(adminRequest(path,token,body,method),env,{waitUntil(){}});
  return {response,body:await response.json()};
}

function fixtureIds() {
  return {
    adminA:randomUUID(), adminB:randomUUID(), memberA:randomUUID(),
    memberB:randomUUID(), unassigned:randomUUID()
  };
}

async function seedPair(database,ids) {
  insertUser(database,ids.adminA,'admin','admin-a@biner.test');
  insertUser(database,ids.adminB,'admin','admin-b@biner.test');
  insertUser(database,ids.memberA,'user','member-a@biner.test');
  insertUser(database,ids.memberB,'user','member-b@biner.test');
  insertUser(database,ids.unassigned,'user','unassigned@biner.test');
  seedAssignment(database,ids.memberA,ids.adminA);
  seedAssignment(database,ids.memberB,ids.adminB);
  database.prepare("UPDATE users SET created_at='0001-01-01T00:00:00.000Z' WHERE id IN (?,?,?)")
    .run(ids.memberA,ids.memberB,ids.unassigned);
}

async function seedAdminSessions(database,ids) {
  const tokenA='http-admin-a-'+randomUUID();
  const tokenB='http-admin-b-'+randomUUID();
  await insertSession(database,tokenA,ids.adminA);
  await insertSession(database,tokenB,ids.adminB);
  return {tokenA,tokenB};
}

test('HTTP GET /api/admin/users returns only each Admin assignment and a safe UNASSIGNED queue',async t=>{
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const ids=fixtureIds();
  await seedPair(database,ids);
  const {tokenA,tokenB}=await seedAdminSessions(database,ids);

  const a=await callAdmin(env,'/api/admin/users',tokenA);
  assert.equal(a.response.status,200,JSON.stringify(a.body));
  assert.deepEqual(a.body.users.map(row=>row.id),[ids.memberA]);
  const aQueueMember=a.body.unassigned.find(row=>row.id===ids.unassigned);
  assert.ok(aQueueMember,'Admin A must see the unassigned test Member in its claim queue.');
  assert.equal(a.body.users.some(row=>row.id===ids.memberB),false);
  assert.equal(a.body.unassigned.some(row=>row.id===ids.memberB),false);
  assert.equal('phone' in aQueueMember,false);
  assert.equal('is_verified' in aQueueMember,false);

  const b=await callAdmin(env,'/api/admin/users',tokenB);
  assert.equal(b.response.status,200,JSON.stringify(b.body));
  assert.deepEqual(b.body.users.map(row=>row.id),[ids.memberB]);
  assert.ok(b.body.unassigned.some(row=>row.id===ids.unassigned));
  assert.equal(b.body.users.some(row=>row.id===ids.memberA),false);

  const unauthenticated=await worker.fetch(new Request('https://biner.test/api/admin/users'),env,{waitUntil(){}});
  assert.equal(unauthenticated.status,401);
});

test('HTTP POST /claim binds ownership to the authenticated Admin and rejects the other Admin without leakage',async t=>{
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const ids=fixtureIds();
  insertUser(database,ids.adminA,'admin','admin-a@biner.test');
  insertUser(database,ids.adminB,'admin','admin-b@biner.test');
  insertUser(database,ids.unassigned,'user','claim-target@biner.test');
  const {tokenA,tokenB}=await seedAdminSessions(database,ids);

  const claim=await callAdmin(env,`/api/admin/users/${ids.unassigned}/claim`,tokenA,{admin_id:ids.adminB,assigned_admin_id:ids.adminB});
  assert.equal(claim.response.status,201,JSON.stringify(claim.body));
  assert.equal(claim.body.claimed,true);
  assert.equal(claim.body.assignment.adminId,ids.adminA);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='ADMIN_MEMBER_ASSIGNED' AND actor_user_id=? AND entity_id=?").get(ids.adminA,ids.unassigned).count),1);

  const denied=await callAdmin(env,`/api/admin/users/${ids.unassigned}/claim`,tokenB,{});
  assert.equal(denied.response.status,404,JSON.stringify(denied.body));
  assert.equal(denied.body.error?.code,'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');
  const active=database.prepare("SELECT admin_id FROM admin_user_assignments WHERE user_id=? AND status='ACTIVE'").get(ids.unassigned);
  assert.equal(active.admin_id,ids.adminA);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='ADMIN_MEMBER_ASSIGNED' AND entity_id=?").get(ids.unassigned).count),1);
});

test('concurrent HTTP Admin A/B claims produce exactly one assignment and one audit event',async t=>{
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const ids=fixtureIds();
  insertUser(database,ids.adminA,'admin','admin-a@biner.test');
  insertUser(database,ids.adminB,'admin','admin-b@biner.test');
  insertUser(database,ids.unassigned,'user','claim-race@biner.test');
  const {tokenA,tokenB}=await seedAdminSessions(database,ids);

  const outcomes=await Promise.all([
    callAdmin(env,`/api/admin/users/${ids.unassigned}/claim`,tokenA,{}),
    callAdmin(env,`/api/admin/users/${ids.unassigned}/claim`,tokenB,{})
  ]);
  assert.deepEqual(outcomes.map(item=>item.response.status).sort((a,b)=>a-b),[201,404]);
  const active=database.prepare("SELECT admin_id FROM admin_user_assignments WHERE user_id=? AND status='ACTIVE'").all(ids.unassigned);
  assert.equal(active.length,1);
  assert.ok([ids.adminA,ids.adminB].includes(active[0].admin_id));
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='ADMIN_MEMBER_ASSIGNED' AND entity_id=?").get(ids.unassigned).count),1);
});

test('HTTP POST /status denies cross-Admin writes and atomically freezes, revokes Member sessions and audits for the assigned Admin',async t=>{
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const ids=fixtureIds();
  await seedPair(database,ids);
  const {tokenA,tokenB}=await seedAdminSessions(database,ids);
  const memberToken='status-member-'+randomUUID();
  await insertSession(database,memberToken,ids.memberA);

  const denied=await callAdmin(env,`/api/admin/users/${ids.memberA}/status`,tokenB,{status:'FROZEN'});
  assert.equal(denied.response.status,404,JSON.stringify(denied.body));
  assert.equal(denied.body.error?.code,'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');
  assert.equal(database.prepare('SELECT status,auth_epoch FROM users WHERE id=?').get(ids.memberA).status,'ACTIVE');
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='USER_FROZEN' AND entity_id=?").get(ids.memberA).count),0);
  assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM sessions WHERE user_id=?').get(ids.memberA).count),1);

  const invalid=await callAdmin(env,`/api/admin/users/${ids.memberA}/status`,tokenA,{status:'DISABLED'});
  assert.equal(invalid.response.status,400);
  assert.equal(invalid.body.error?.code,'INVALID_USER_STATUS');

  const allowed=await callAdmin(env,`/api/admin/users/${ids.memberA}/status`,tokenA,{status:'FROZEN'});
  assert.equal(allowed.response.status,200,JSON.stringify(allowed.body));
  assert.equal(allowed.body.status,'FROZEN');
  assert.equal(allowed.body.changed,true);
  const frozen=database.prepare('SELECT status,auth_epoch FROM users WHERE id=?').get(ids.memberA);
  assert.equal(frozen.status,'FROZEN');
  assert.equal(Number(frozen.auth_epoch),1);
  assert.equal(Number(database.prepare('SELECT COUNT(*) AS count FROM sessions WHERE user_id=?').get(ids.memberA).count),0);
  assert.equal(Number(database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE action='USER_FROZEN' AND actor_user_id=? AND entity_id=?").get(ids.adminA,ids.memberA).count),1);
});

test('HTTP status endpoint rejects an invalid Admin role cookie namespace',async t=>{
  const {database,env}=await makeEnvironment();
  t.after(()=>database.close());
  const ids=fixtureIds();
  insertUser(database,ids.adminA,'admin','admin-a@biner.test');
  insertUser(database,ids.memberA,'user','member-a@biner.test');
  seedAssignment(database,ids.memberA,ids.adminA);
  const memberToken='member-cookie-'+randomUUID();
  await insertSession(database,memberToken,ids.adminA);
  const response=await worker.fetch(new Request('https://biner.test/api/admin/users/'+ids.memberA+'/status',{
    method:'POST',
    headers:{Cookie:'biner_session='+encodeURIComponent(memberToken),Origin:'https://biner.test','Sec-Fetch-Site':'same-origin','Content-Type':'application/json'},
    body:JSON.stringify({status:'FROZEN'})
  }),env,{waitUntil(){}});
  assert.equal(response.status,401);
  assert.equal(database.prepare('SELECT status FROM users WHERE id=?').get(ids.memberA).status,'ACTIVE');
});
