import assert from 'node:assert/strict';
import test from 'node:test';
import { readdir, readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID, webcrypto } from 'node:crypto';
import worker, { redactExpiredAuditIps } from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

class SqliteD1Statement {
  constructor(database, sql, values = []) { this.database = database; this.sql = sql; this.values = values; }
  bind(...values) { return new SqliteD1Statement(this.database, this.sql, values); }
  async first() { return this.database.prepare(this.sql).get(...this.values) || null; }
  async all() { return { results: this.database.prepare(this.sql).all(...this.values) }; }
  async run() {
    const result = this.database.prepare(this.sql).run(...this.values);
    return { success: true, meta: { changes: Number(result.changes) } };
  }
}
class SqliteD1 {
  constructor(database) { this.database = database; }
  prepare(sql) { return new SqliteD1Statement(this.database, sql); }
  async batch(statements) {
    this.database.exec('BEGIN IMMEDIATE');
    try {
      const results = [];
      for (const statement of statements) results.push(await statement.run());
      this.database.exec('COMMIT');
      return results;
    } catch (error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }
}
async function digestToken(token) {
  const value = await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Buffer.from(value).toString('base64');
}
function addUser(database, id, role, email) {
  database.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified,auth_epoch)
    VALUES(?,?,?,'fixture',?,'ACTIVE',1,0)`).run(id, email, role.toUpperCase(), role);
}
async function addSession(database, token, userId) {
  database.prepare('INSERT INTO sessions(token_hash,user_id,expires_at,auth_epoch) VALUES(?,?,?,0)')
    .run(await digestToken(token), userId, '2099-01-01T00:00:00.000Z');
}
test('Admin audit endpoint scopes Member events to active assignment and removes private request context', async t => {
  const database = new DatabaseSync(':memory:');
  t.after(() => database.close());
  const migrations = (await readdir(new URL('../migrations/', import.meta.url)))
    .filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
  for (const name of migrations) {
    database.exec(await readFile(new URL('../migrations/' + name, import.meta.url), 'utf8'));
  }
  const env = { DB: new SqliteD1(database) };
  const adminA = randomUUID(), adminB = randomUUID();
  const memberA = randomUUID(), memberB = randomUUID();
  const token = 'admin-audit-scope-token-0000000000000000000001';
  addUser(database, adminA, 'admin', 'admin-a@biner.test');
  addUser(database, adminB, 'admin', 'admin-b@biner.test');
  addUser(database, memberA, 'user', 'member-a@biner.test');
  addUser(database, memberB, 'user', 'member-b@biner.test');
  const now = new Date().toISOString();
  const assignment = database.prepare(`INSERT INTO admin_user_assignments
    (id,user_id,admin_id,status,assigned_at,assigned_by_id) VALUES(?,?,?,'ACTIVE',?,?)`);
  assignment.run(randomUUID(), memberA, adminA, now, adminA);
  assignment.run(randomUUID(), memberB, adminB, now, adminB);
  await addSession(database, token, adminA);
  const audit = database.prepare(`INSERT INTO audit_logs
    (id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,?,?,?,?,?,?)`);
  const metadata = JSON.stringify({
    reason: 'assignment privacy regression',
    request: { ip: '198.51.100.77', city: 'Medan', region: 'North Sumatra', country: 'ID' }
  });
  audit.run(randomUUID(), adminA, 'ADMIN_LOGIN', 'CONTROL_ACCOUNT', adminA, metadata, now);
  audit.run(randomUUID(), adminB, 'USER_FROZEN', 'USER', memberA, metadata, now);
  audit.run(randomUUID(), adminB, 'NON_MEMBER_ENTITY_EVENT', 'DEPOSIT', memberA, metadata, now);
  audit.run(randomUUID(), memberB, 'USER_LOGIN', 'USER', memberB, metadata, now);
  audit.run(randomUUID(), adminB, 'ADMIN_LOGIN', 'CONTROL_ACCOUNT', adminB, metadata, now);
  const response = await worker.fetch(new Request('https://biner.test/api/admin/audit', {
    method: 'GET',
    headers: { Cookie: 'biner_admin_session=' + encodeURIComponent(token) }
  }), env, { waitUntil() {} });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.deepEqual(body.logs.map(row => row.action).sort(), ['ADMIN_LOGIN', 'USER_FROZEN']);
  assert.ok(body.logs.every(row => row.actor_user_id === adminA || row.entity_id === memberA));
  const serialized = JSON.stringify(body);
  assert.equal(serialized.includes('198.51.100.77'), false);
  assert.equal(serialized.includes('Medan'), false);
  for (const row of body.logs) {
    assert.equal(Object.hasOwn(JSON.parse(row.metadata_json || '{}'), 'request'), false);
  }
});


test('Owner overview contains aggregate counters only and never returns Member assignment identifiers', async t => {
  const database=new DatabaseSync(':memory:');
  t.after(()=>database.close());
  const migrations=(await readdir(new URL('../migrations/',import.meta.url)))
    .filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
  for(const name of migrations)database.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
  const ownerId=randomUUID(),adminId=randomUUID(),memberId=randomUUID();
  const token='owner-overview-scope-token-00000000000000000001';
  addUser(database,ownerId,'owner','owner@biner.test');
  addUser(database,adminId,'admin','admin-overview@biner.test');
  addUser(database,memberId,'user','member-overview@biner.test');
  database.prepare('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)').run(ownerId);
  const now=new Date().toISOString();
  database.prepare(`INSERT INTO admin_user_assignments
    (id,user_id,admin_id,status,assigned_at,assigned_by_id) VALUES(?,?,?,'ACTIVE',?,?)`)
    .run(randomUUID(),memberId,adminId,now,adminId);
  await addSession(database,token,ownerId);
  const response=await worker.fetch(new Request('https://biner.test/api/owner/overview',{
    method:'GET',headers:{Cookie:'biner_owner_session='+encodeURIComponent(token)}
  }),{DB:new SqliteD1(database)},{waitUntil(){}});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.deepEqual(Object.keys(body.overview).sort(),['admins','approvedTransactions','koin']);
  assert.equal(body.overview.approvedTransactions.totalCount,0);
  assert.equal(body.overview.admins.active,1);
  const serialized=JSON.stringify(body);
  assert.equal(serialized.includes(ownerId),false);
  assert.equal(serialized.includes(adminId),false);
  assert.equal(serialized.includes(memberId),false);
  for(const forbidden of ['assignments','unassignedMembers','rounds','policies'])assert.equal(Object.hasOwn(body.overview,forbidden),false);
});
test('Owner audit feed includes important Koin Admin actions without exposing raw request or policy metadata',async t=>{
  const database=new DatabaseSync(':memory:');
  t.after(()=>database.close());
  const migrations=(await readdir(new URL('../migrations/',import.meta.url)))
    .filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
  for(const name of migrations)database.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
  const ownerId=randomUUID(),adminId=randomUUID(),memberId=randomUUID();
  const token='owner-audit-safe-feed-token-00000000000000000001';
  addUser(database,ownerId,'owner','owner-audit@biner.test');
  addUser(database,adminId,'admin','admin-audit@biner.test');
  addUser(database,memberId,'user','member-audit@biner.test');
  database.prepare('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)').run(ownerId);
  const now=new Date().toISOString();
  const insert=database.prepare(`INSERT INTO audit_logs
    (id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,?,?,?,?,?,?)`);
  insert.run(randomUUID(),adminId,'KOIN_PROVISIONED','KOIN_OPERATION','operation-001',JSON.stringify({
    targetUserId:memberId,amountKoin:'500.00',reason:'Owner feed regression',requestId:'provision-001',
    request:{ip:'198.51.100.88',city:'Medan',userAgent:'private-test-agent'}
  }),now);
  insert.run(randomUUID(),adminId,'PER_USER_WINRATE_UPDATED','WINRATE_POLICY','PER_USER',JSON.stringify({
    scope:'PER_USER',targetUserId:memberId,version:2,targetWinrate:75,reason:'Owner feed regression',
    request:{ip:'198.51.100.89',city:'Medan',userAgent:'private-test-agent'}
  }),now);
  await addSession(database,token,ownerId);
  const response=await worker.fetch(new Request('https://biner.test/api/owner/audit',{
    method:'GET',headers:{Cookie:'biner_owner_session='+encodeURIComponent(token)}
  }),{DB:new SqliteD1(database)},{waitUntil(){}});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.deepEqual(body.logs.map(row=>row.action).sort(),['KOIN_PROVISIONED','PER_USER_WINRATE_UPDATED']);
  assert.ok(body.logs.every(row=>row.actor_email==='ADMIN'));
  const serialized=JSON.stringify(body);
  assert.equal(serialized.includes('198.51.100.88'),false);
  assert.equal(serialized.includes('198.51.100.89'),false);
  assert.equal(serialized.includes('private-test-agent'),false);
  const provisionLog=body.logs.find(row=>row.action==='KOIN_PROVISIONED');
  const provisionMeta=JSON.parse(provisionLog.metadata_json);
  assert.equal(provisionMeta.targetUserId,memberId,'Owner can identify the Member target of an important Admin action');
  assert.equal(provisionMeta.amountKoin,'500.00');
  assert.equal(Object.hasOwn(provisionMeta,'request'),false,'raw IP and User-Agent must be removed from Owner metadata');
  const policyLog=body.logs.find(row=>row.action==='PER_USER_WINRATE_UPDATED');
  const policyMeta=JSON.parse(policyLog.metadata_json);
  assert.equal(policyMeta.scope,'PER_USER');
  assert.equal(policyMeta.targetUserId,memberId);
  assert.equal(Object.hasOwn(policyMeta,'targetWinrate'),false,'Owner audit summary must not disclose Winrate control values');
});
test('Owner transaction monitor includes pending records, historical Member/Admin locations and audits the read',async t=>{
  const database=new DatabaseSync(':memory:');
  t.after(()=>database.close());
  const migrations=(await readdir(new URL('../migrations/',import.meta.url)))
    .filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
  for(const name of migrations)database.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
  const ownerId=randomUUID(),adminId=randomUUID(),memberId=randomUUID();
  const token='owner-transaction-monitor-token-000000001';
  addUser(database,ownerId,'owner','owner-tx@biner.test');
  addUser(database,adminId,'admin','admin-tx@biner.test');
  addUser(database,memberId,'user','member-tx@biner.test');
  database.prepare('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)').run(ownerId);
  const now=new Date().toISOString(),depositId=randomUUID(),pendingDepositId=randomUUID(),withdrawalId=randomUUID();
  database.prepare(`INSERT INTO deposit_requests(id,user_id,asset,amount_units,status,created_at)
    VALUES(?,?,'IDR',250000,'APPROVED',?)`).run(depositId,memberId,now);
  database.prepare(`INSERT INTO deposit_requests(id,user_id,asset,amount_units,status,created_at)
    VALUES(?,?,'IDR',100000,'PENDING',?)`).run(pendingDepositId,memberId,now);
  database.prepare(`INSERT INTO withdrawal_requests(id,user_id,asset,amount_units,destination,status,reviewed_by,reviewed_at,created_at)
    VALUES(?,?,'IDR',100000,'QA BANK','APPROVED',?,?,?)`).run(withdrawalId,memberId,adminId,now,now);
  database.prepare('UPDATE deposit_requests SET proof_data_url=? WHERE id=?')
    .run('data:image/png;base64,aGVsbG8=',depositId);
  database.prepare('UPDATE withdrawal_requests SET payout_proof_data_url=? WHERE id=?')
    .run('data:image/png;base64,aGVsbG8=',withdrawalId);
  const audit=database.prepare(`INSERT INTO audit_logs
    (id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,?,?,?,?,?,?)`);
  audit.run(randomUUID(),memberId,'DEPOSIT_REQUESTED','DEPOSIT',depositId,JSON.stringify({
    request:{city:'Majalaya',region:'West Java',country:'ID'}
  }),now);
  audit.run(randomUUID(),memberId,'WITHDRAWAL_REQUESTED','WITHDRAWAL',withdrawalId,JSON.stringify({
    request:{city:'Majalaya',region:'West Java',country:'ID'}
  }),now);
  audit.run(randomUUID(),adminId,'WITHDRAWAL_APPROVED','WITHDRAWAL',withdrawalId,JSON.stringify({
    request:{city:'Bandung',region:'West Java',country:'ID'}
  }),now);
  await addSession(database,token,ownerId);
  const response=await worker.fetch(new Request('https://biner.test/api/owner/transactions',{
    method:'GET',headers:{Cookie:'biner_owner_session='+encodeURIComponent(token)}
  }),{DB:new SqliteD1(database)},{waitUntil(){}});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.deepEqual(body.deposits.map(row=>row.id),[depositId]);
  assert.deepEqual(body.deposits.map(row=>row.status),['APPROVED']);
  assert.deepEqual(body.withdrawals.map(row=>row.status),['APPROVED']);
  assert.equal(body.deposits.some(row=>row.id===pendingDepositId),false);
  assert.equal(body.deposits[0].member_city,'Majalaya');
  assert.equal(body.withdrawals[0].member_city,'Majalaya');
  assert.equal(body.withdrawals[0].admin_city,'Bandung');
  const viewAudit=database.prepare(`SELECT action,entity_type,entity_id,metadata_json FROM audit_logs
    WHERE actor_user_id=? AND action='OWNER_TRANSACTION_MONITOR_VIEWED' ORDER BY created_at DESC LIMIT 1`).get(ownerId);
  assert.ok(viewAudit,'opening the location-bearing transaction monitor must be audited');
  assert.equal(viewAudit.entity_type,'TRANSACTION_MONITOR');
  assert.equal(viewAudit.entity_id,'LEGACY_DEPOSIT_WITHDRAWAL');
  assert.equal(JSON.parse(viewAudit.metadata_json).includesHistoricalLocation,true);
  const depositProofResponse=await worker.fetch(new Request('https://biner.test/api/owner/deposits/'+depositId+'/proof',{
    method:'GET',headers:{Cookie:'biner_owner_session='+encodeURIComponent(token)}
  }),{DB:new SqliteD1(database)},{waitUntil(){}});
  assert.equal(depositProofResponse.status,200);
  assert.equal((await depositProofResponse.json()).proofDataUrl,'data:image/png;base64,aGVsbG8=');
  const withdrawalProofResponse=await worker.fetch(new Request('https://biner.test/api/owner/withdrawals/'+withdrawalId+'/proof',{
    method:'GET',headers:{Cookie:'biner_owner_session='+encodeURIComponent(token)}
  }),{DB:new SqliteD1(database)},{waitUntil(){}});
  assert.equal(withdrawalProofResponse.status,200);
  assert.equal((await withdrawalProofResponse.json()).proofDataUrl,'data:image/png;base64,aGVsbG8=');
  const pendingProofResponse=await worker.fetch(new Request('https://biner.test/api/owner/deposits/'+pendingDepositId+'/proof',{
    method:'GET',headers:{Cookie:'biner_owner_session='+encodeURIComponent(token)}
  }),{DB:new SqliteD1(database)},{waitUntil(){}});
  assert.equal(pendingProofResponse.status,404);
  const proofAuditCount=database.prepare("SELECT COUNT(*) AS count FROM audit_logs WHERE actor_user_id=? AND action='OWNER_TRANSACTION_PROOF_VIEWED'").get(ownerId).count;
  assert.equal(proofAuditCount,2,'each approved proof view is audited');
});

test('90-day audit retention removes expired raw IP and User-Agent while preserving immutable audit data',async t=>{
  const database=new DatabaseSync(':memory:');
  t.after(()=>database.close());
  const migrations=(await readdir(new URL('../migrations/',import.meta.url)))
    .filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
  for(const name of migrations)database.exec(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
  const adminId=randomUUID();
  addUser(database,adminId,'admin','retention-admin@biner.test');
  const now=new Date(),oldAt=new Date(now.getTime()-91*24*60*60*1000).toISOString();
  const recentAt=new Date(now.getTime()-30*24*60*60*1000).toISOString();
  const oldId=randomUUID(),recentId=randomUUID();
  const insert=database.prepare(`INSERT INTO audit_logs
    (id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,?,?,?,?,?,?)`);
  const metadata=id=>JSON.stringify({
    reason:'Retain operational context',request:{ip:'198.51.100.101',userAgent:'retention-test-agent',city:'Majalaya',region:'West Java',country:'ID'},
    correlationId:id
  });
  insert.run(oldId,adminId,'KOIN_PROVISIONED','KOIN_OPERATION','old-operation',metadata('old'),oldAt);
  insert.run(recentId,adminId,'KOIN_PROVISIONED','KOIN_OPERATION','recent-operation',metadata('recent'),recentAt);
  const userAgentOnlyId=randomUUID();
  insert.run(userAgentOnlyId,adminId,'ADMIN_LOGIN','CONTROL_ACCOUNT','agent-only',JSON.stringify({
    request:{ip:null,userAgent:'agent-only-retained-until-day-90',city:'Bandung'}
  }),oldAt);
  const redacted=await redactExpiredAuditIps({DB:new SqliteD1(database)},now);
  assert.equal(redacted,2);
  const oldRow=database.prepare('SELECT action,entity_id,metadata_json,created_at FROM audit_logs WHERE id=?').get(oldId);
  const oldMetadata=JSON.parse(oldRow.metadata_json);
  assert.equal(oldRow.action,'KOIN_PROVISIONED');
  assert.equal(oldRow.entity_id,'old-operation');
  assert.equal(oldMetadata.reason,'Retain operational context');
  assert.equal(oldMetadata.request.ip,undefined);
  assert.equal(oldMetadata.request.userAgent,undefined);
  assert.equal(oldMetadata.request.city,'Majalaya');
  assert.equal(oldMetadata.request.region,'West Java');
  assert.equal(oldMetadata.correlationId,'old');
  const userAgentOnly=JSON.parse(database.prepare('SELECT metadata_json FROM audit_logs WHERE id=?').get(userAgentOnlyId).metadata_json);
  assert.equal(userAgentOnly.request.ip,undefined);
  assert.equal(userAgentOnly.request.userAgent,undefined,'user-agent-only events must also be redacted after 90 days');
  assert.equal(userAgentOnly.request.city,'Bandung');
  const recentMetadata=JSON.parse(database.prepare('SELECT metadata_json FROM audit_logs WHERE id=?').get(recentId).metadata_json);
  assert.equal(recentMetadata.request.ip,'198.51.100.101','records younger than 90 days retain IP until expiry');
  assert.equal(recentMetadata.request.userAgent,'retention-test-agent');
  const report=database.prepare('SELECT cutoff_at,redacted_records,executed_at FROM audit_ip_retention_runs ORDER BY executed_at DESC LIMIT 1').get();
  assert.equal(Number(report.redacted_records),2);
  assert.ok(report.cutoff_at&&report.executed_at);
  assert.throws(()=>database.prepare("UPDATE audit_logs SET action='TAMPERED' WHERE id=?").run(oldId),/audit log entries are immutable/);
  assert.throws(()=>database.prepare('DELETE FROM audit_logs WHERE id=?').run(oldId),/audit log entries are immutable/);
  assert.throws(()=>database.prepare('UPDATE audit_ip_retention_runs SET redacted_records=0').run(),/audit IP retention run records are immutable/);
  database.prepare('UPDATE system_control SET is_paused=1 WHERE singleton_id=1').run();
  const scheduledTasks=[];
  const midnightUtc=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());
  worker.scheduled({scheduledTime:midnightUtc},{DB:new SqliteD1(database)},{waitUntil(task){scheduledTasks.push(task);}});
  await Promise.all(scheduledTasks);
  const reportCount=Number(database.prepare('SELECT COUNT(*) AS count FROM audit_ip_retention_runs').get().count);
  assert.equal(reportCount,2,'the midnight UTC scheduled handler must execute the daily retention job');
  const noOpRuns=Number(database.prepare('SELECT COUNT(*) AS count FROM audit_ip_retention_runs WHERE redacted_records=0').get().count);
  assert.equal(noOpRuns,1,'a no-op daily retention run must still record its completion');
});
