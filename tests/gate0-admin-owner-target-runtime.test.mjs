import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const ADMIN_TOKEN = 'gate0-admin-target-runtime-session';
const OWNER_TOKEN = 'gate0-owner-target-runtime-session';
const hash = token => createHash('sha256').update(token).digest('base64');
const IDS = {
  admin: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  owner: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  memberA: '11111111-1111-4111-8111-111111111111',
  memberB: '22222222-2222-4222-8222-222222222222',
  depositA: '33333333-3333-4333-8333-333333333333',
  depositB: '44444444-4444-4444-8444-444444444444',
  withdrawalA: '55555555-5555-4555-8555-555555555555',
  withdrawalB: '66666666-6666-4666-8666-666666666666',
  mouA: '77777777-7777-4777-8777-777777777777',
  mouB: '88888888-8888-4888-8888-888888888888'
};
const PNG_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/2ioAAAAASUVORK5CYII=';
const PROOF_A = 'data:image/png;base64,proof-a';
const PROOF_B = 'data:image/png;base64,proof-b';

const SCHEMA = `
CREATE TABLE users (
  id TEXT PRIMARY KEY,email TEXT NOT NULL,display_name TEXT NOT NULL,password_hash TEXT NOT NULL,
  role TEXT NOT NULL,status TEXT NOT NULL,phone TEXT,bank TEXT,account_number TEXT,account_name TEXT,
  is_verified INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL,updated_at TEXT NOT NULL
);
CREATE TABLE auth_identities (
  id TEXT PRIMARY KEY,provider TEXT NOT NULL,provider_subject TEXT NOT NULL,user_id TEXT NOT NULL,email TEXT,
  UNIQUE(provider,provider_subject),UNIQUE(provider,user_id)
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT '2026-12-12T00:00:00.000Z'
);
CREATE TABLE system_control(singleton_id INTEGER PRIMARY KEY,is_paused INTEGER NOT NULL DEFAULT 0,reason TEXT,updated_by TEXT,updated_at TEXT);
INSERT INTO system_control(singleton_id,is_paused) VALUES(1,0);
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,actor_user_id TEXT,action TEXT NOT NULL,entity_type TEXT NOT NULL,
  entity_id TEXT,metadata_json TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT '2026-12-12T00:00:00.000Z'
);
CREATE TABLE wallets (
  user_id TEXT NOT NULL,asset TEXT NOT NULL,available_units INTEGER NOT NULL DEFAULT 0,
  locked_units INTEGER NOT NULL DEFAULT 0,updated_at TEXT,PRIMARY KEY(user_id,asset)
);
CREATE TABLE deposit_requests (
  id TEXT PRIMARY KEY,user_id TEXT NOT NULL,asset TEXT NOT NULL,amount_units INTEGER NOT NULL,
  method TEXT NOT NULL DEFAULT 'BANK_TRANSFER',provider_status TEXT,status TEXT NOT NULL,
  proof_data_url TEXT,reviewed_by TEXT,reviewed_at TEXT,review_note TEXT,created_at TEXT NOT NULL
);
CREATE TABLE withdrawal_requests (
  id TEXT PRIMARY KEY,user_id TEXT NOT NULL,asset TEXT NOT NULL,amount_units INTEGER NOT NULL,
  destination TEXT,status TEXT NOT NULL,reviewed_by TEXT,reviewed_at TEXT,review_note TEXT,
  payout_proof_data_url TEXT,payout_proof_uploaded_by TEXT,payout_proof_uploaded_at TEXT,created_at TEXT NOT NULL
);
CREATE TABLE ledger (
  id TEXT PRIMARY KEY,user_id TEXT NOT NULL,asset TEXT NOT NULL,event_type TEXT NOT NULL,
  available_delta INTEGER NOT NULL,locked_delta INTEGER NOT NULL DEFAULT 0,reference_type TEXT,
  reference_id TEXT,idempotency_key TEXT,note TEXT
);
CREATE TABLE mou_documents (
  id TEXT PRIMARY KEY,user_id TEXT NOT NULL,title TEXT NOT NULL,body TEXT NOT NULL,body_sha256 TEXT NOT NULL,
  status TEXT NOT NULL,signature_data_url TEXT,signature_name TEXT,signed_at TEXT,document_number TEXT,
  investor_full_name TEXT,investor_phone TEXT,investor_address TEXT,investment_amount TEXT,tenor TEXT,
  admin_acknowledged_at TEXT,updated_at TEXT
);
`;

function createFixture({ depositBStatus = 'APPROVED', withdrawalBStatus = 'APPROVED' } = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(SCHEMA);
  const now = '2026-12-12T00:00:00.000Z';
  const insertUser = sqlite.prepare(`
    INSERT INTO users(id,email,display_name,password_hash,role,status,phone,created_at,updated_at)
    VALUES(?,?,?,'unused',?,'ACTIVE',?,?,?)
  `);
  insertUser.run(IDS.admin,'admin@gate0.test','QA Admin','admin','081234567801',now,now);
  insertUser.run(IDS.owner,'owner@gate0.test','QA Owner','owner','081234567802',now,now);
  insertUser.run(IDS.memberA,'member-a@gate0.test','Member A','user','081234567803',now,now);
  insertUser.run(IDS.memberB,'member-b@gate0.test','Member B','user','081234567804',now,now);
  const expires = new Date(Date.now()+60*60*1000).toISOString();
  const session = sqlite.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)');
  session.run(hash(ADMIN_TOKEN),IDS.admin,expires);
  session.run(hash(OWNER_TOKEN),IDS.owner,expires);

  const wallet = sqlite.prepare(`INSERT INTO wallets(user_id,asset,available_units,locked_units,updated_at) VALUES(?,'USDT',?,?,?)`);
  wallet.run(IDS.memberA,100,100,now);
  wallet.run(IDS.memberB,200,150,now);

  const deposit = sqlite.prepare(`
    INSERT INTO deposit_requests(id,user_id,asset,amount_units,method,status,proof_data_url,created_at)
    VALUES(?,?,'USDT',?,'BANK_TRANSFER',?,?,?)
  `);
  deposit.run(IDS.depositA,IDS.memberA,100,'PENDING',PROOF_A,now);
  deposit.run(IDS.depositB,IDS.memberB,250,depositBStatus,PROOF_B,now);

  const withdrawal = sqlite.prepare(`
    INSERT INTO withdrawal_requests(id,user_id,asset,amount_units,destination,status,payout_proof_data_url,created_at)
    VALUES(?,?,'USDT',?,'QA DESTINATION',?,?,?)
  `);
  withdrawal.run(IDS.withdrawalA,IDS.memberA,100,'PENDING',null,now);
  withdrawal.run(IDS.withdrawalB,IDS.memberB,150,withdrawalBStatus,withdrawalBStatus==='APPROVED'?PROOF_B:null,now);

  const mou = sqlite.prepare(`
    INSERT INTO mou_documents(id,user_id,title,body,body_sha256,status,signature_data_url,signature_name,signed_at,document_number,investor_full_name,investor_phone,investor_address,investment_amount,tenor,admin_acknowledged_at,updated_at)
    VALUES(?,?,?,'<p>QA MOU</p>','hash','SIGNED','signature-data','QA Member','2026-12-12T00:00:00.000Z',?,'QA Member','081234567890','QA Address','1000000','30',NULL,?)
  `);
  mou.run(IDS.mouA,IDS.memberA,'MOU A','QA-MOU-A',now);
  mou.run(IDS.mouB,IDS.memberB,'MOU B','QA-MOU-B',now);

  const DB = {
    prepare(sql) {
      let args=[];
      return {
        sql,
        get args(){return args;},
        bind(...values){args=values;return this;},
        async first(){return sqlite.prepare(sql).get(...args)||null;},
        async all(){return {results:sqlite.prepare(sql).all(...args)};},
        async run(){const r=sqlite.prepare(sql).run(...args);return {meta:{changes:Number(r.changes)}};}
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results=[];
        for(const statement of statements){
          const r=sqlite.prepare(statement.sql).run(...statement.args);
          results.push({meta:{changes:Number(r.changes)}});
        }
        sqlite.exec('COMMIT');
        return results;
      } catch(error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    }
  };
  return {sqlite,DB};
}

function request(path,{role='admin',method='GET',body}={}) {
  const token=role==='owner'?OWNER_TOKEN:ADMIN_TOKEN;
  const cookie=role==='owner'?'biner_owner_session':'biner_admin_session';
  return new Request('https://biner.my.id'+path,{
    method,
    headers:{
      Cookie:cookie+'='+token,
      ...(body===undefined?{}:{'Content-Type':'application/json'})
    },
    body:body===undefined?undefined:JSON.stringify(body)
  });
}

test('Admin deposit proof ID returns only the exact requested target and records that target in audit', async()=>{
  const {sqlite,DB}=createFixture();
  const response=await app.fetch(request('/api/admin/deposits/'+IDS.depositB+'/proof'),{DB},{});
  const payload=await response.json();
  assert.equal(response.status,200);
  assert.equal(payload.proofDataUrl,PROOF_B);
  assert.equal(sqlite.prepare('SELECT entity_id FROM audit_logs WHERE action=\'DEPOSIT_PROOF_VIEWED\'').get().entity_id,IDS.depositB);
  sqlite.close();
});

test('Owner deposit proof is restricted to an approved exact target ID', async()=>{
  const {sqlite,DB}=createFixture();
  const approved=await app.fetch(request('/api/owner/deposits/'+IDS.depositB+'/proof',{role:'owner'}),{DB},{});
  assert.equal(approved.status,200);
  assert.equal((await approved.json()).proofDataUrl,PROOF_B);
  const pending=await app.fetch(request('/api/owner/deposits/'+IDS.depositA+'/proof',{role:'owner'}),{DB},{});
  assert.equal(pending.status,404);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs WHERE action=\'DEPOSIT_PROOF_VIEWED\'').get().n,1);
  sqlite.close();
});

test('Admin deposit approval mutates only the selected Member deposit and wallet', async()=>{
  const {sqlite,DB}=createFixture({depositBStatus:'PENDING'});
  const response=await app.fetch(request('/api/admin/deposits/'+IDS.depositB+'/approve',{method:'POST',body:{note:'QA target B approval'}}),{DB},{});
  assert.equal(response.status,200);
  assert.equal(sqlite.prepare('SELECT status FROM deposit_requests WHERE id=?').get(IDS.depositB).status,'APPROVED');
  assert.equal(sqlite.prepare('SELECT status FROM deposit_requests WHERE id=?').get(IDS.depositA).status,'PENDING');
  assert.equal(sqlite.prepare(`SELECT available_units FROM wallets WHERE user_id=? AND asset='USDT'`).get(IDS.memberB).available_units,450);
  assert.equal(sqlite.prepare(`SELECT available_units FROM wallets WHERE user_id=? AND asset='USDT'`).get(IDS.memberA).available_units,100);
  assert.equal(sqlite.prepare('SELECT user_id,reference_id FROM ledger').get().user_id,IDS.memberB);
  assert.equal(sqlite.prepare('SELECT entity_id FROM audit_logs WHERE action=\'DEPOSIT_APPROVED\'').get().entity_id,IDS.depositB);
  sqlite.close();
});

test('Admin deposit rejection changes only the selected pending deposit and writes no credit', async()=>{
  const {sqlite,DB}=createFixture({depositBStatus:'PENDING'});
  const response=await app.fetch(request('/api/admin/deposits/'+IDS.depositB+'/reject',{method:'POST',body:{note:'QA target B rejection'}}),{DB},{});
  assert.equal(response.status,200);
  assert.equal(sqlite.prepare('SELECT status FROM deposit_requests WHERE id=?').get(IDS.depositB).status,'REJECTED');
  assert.equal(sqlite.prepare('SELECT status FROM deposit_requests WHERE id=?').get(IDS.depositA).status,'PENDING');
  assert.equal(sqlite.prepare(`SELECT available_units FROM wallets WHERE user_id=? AND asset='USDT'`).get(IDS.memberB).available_units,200);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM ledger').get().n,0);
  assert.equal(sqlite.prepare('SELECT entity_id FROM audit_logs WHERE action=\'DEPOSIT_REJECTED\'').get().entity_id,IDS.depositB);
  sqlite.close();
});

test('Admin withdrawal proof read is approved-only and returns the exact requested target', async()=>{
  const {sqlite,DB}=createFixture();
  const approved=await app.fetch(request('/api/admin/withdrawals/'+IDS.withdrawalB+'/proof'),{DB},{});
  assert.equal(approved.status,200);
  assert.equal((await approved.json()).proofDataUrl,PROOF_B);
  const pending=await app.fetch(request('/api/admin/withdrawals/'+IDS.withdrawalA+'/proof'),{DB},{});
  assert.equal(pending.status,404);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs WHERE action=\'WITHDRAWAL_PAYOUT_PROOF_VIEWED\'').get().n,1);
  sqlite.close();
});

test('Admin payout proof upload updates only the selected approved withdrawal ID', async()=>{
  const {sqlite,DB}=createFixture();
  const response=await app.fetch(request('/api/admin/withdrawals/'+IDS.withdrawalB+'/proof',{method:'POST',body:{proofDataUrl:PNG_DATA_URL}}),{DB},{});
  assert.equal(response.status,200);
  assert.equal(sqlite.prepare('SELECT payout_proof_data_url FROM withdrawal_requests WHERE id=?').get(IDS.withdrawalB).payout_proof_data_url,PNG_DATA_URL);
  assert.equal(sqlite.prepare('SELECT payout_proof_data_url FROM withdrawal_requests WHERE id=?').get(IDS.withdrawalA).payout_proof_data_url,null);
  assert.equal(sqlite.prepare('SELECT entity_id FROM audit_logs WHERE action=\'WITHDRAWAL_PAYOUT_PROOF_ATTACHED\'').get().entity_id,IDS.withdrawalB);
  sqlite.close();
});

test('Owner withdrawal proof is restricted to an approved exact target ID', async()=>{
  const {sqlite,DB}=createFixture();
  const approved=await app.fetch(request('/api/owner/withdrawals/'+IDS.withdrawalB+'/proof',{role:'owner'}),{DB},{});
  assert.equal(approved.status,200);
  assert.equal((await approved.json()).proofDataUrl,PROOF_B);
  const pending=await app.fetch(request('/api/owner/withdrawals/'+IDS.withdrawalA+'/proof',{role:'owner'}),{DB},{});
  assert.equal(pending.status,404);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM audit_logs WHERE action=\'WITHDRAWAL_PAYOUT_PROOF_VIEWED\'').get().n,1);
  sqlite.close();
});

test('Admin withdrawal approval changes only the selected Member lock and writes one settlement journal', async()=>{
  const {sqlite,DB}=createFixture({withdrawalBStatus:'PENDING'});
  const response=await app.fetch(request('/api/admin/withdrawals/'+IDS.withdrawalB+'/approve',{method:'POST',body:{note:'QA target B approval'}}),{DB},{});
  assert.equal(response.status,200);
  assert.equal(sqlite.prepare('SELECT status FROM withdrawal_requests WHERE id=?').get(IDS.withdrawalB).status,'APPROVED');
  assert.equal(sqlite.prepare('SELECT status FROM withdrawal_requests WHERE id=?').get(IDS.withdrawalA).status,'PENDING');
  assert.equal(sqlite.prepare(`SELECT locked_units FROM wallets WHERE user_id=? AND asset='USDT'`).get(IDS.memberB).locked_units,0);
  assert.equal(sqlite.prepare(`SELECT locked_units FROM wallets WHERE user_id=? AND asset='USDT'`).get(IDS.memberA).locked_units,100);
  assert.equal(sqlite.prepare('SELECT user_id,reference_id FROM ledger').get().user_id,IDS.memberB);
  assert.equal(sqlite.prepare('SELECT entity_id FROM audit_logs WHERE action=\'WITHDRAWAL_APPROVED\'').get().entity_id,IDS.withdrawalB);
  sqlite.close();
});

test('Admin withdrawal rejection releases only the selected Member lock', async()=>{
  const {sqlite,DB}=createFixture({withdrawalBStatus:'PENDING'});
  const response=await app.fetch(request('/api/admin/withdrawals/'+IDS.withdrawalB+'/reject',{method:'POST',body:{note:'QA target B rejection'}}),{DB},{});
  assert.equal(response.status,200);
  assert.equal(sqlite.prepare('SELECT status FROM withdrawal_requests WHERE id=?').get(IDS.withdrawalB).status,'REJECTED');
  assert.equal(sqlite.prepare('SELECT status FROM withdrawal_requests WHERE id=?').get(IDS.withdrawalA).status,'PENDING');
  const memberB=sqlite.prepare(`SELECT available_units,locked_units FROM wallets WHERE user_id=? AND asset='USDT'`).get(IDS.memberB);
  assert.equal(memberB.available_units,350);
  assert.equal(memberB.locked_units,0);
  assert.equal(sqlite.prepare(`SELECT locked_units FROM wallets WHERE user_id=? AND asset='USDT'`).get(IDS.memberA).locked_units,100);
  assert.equal(sqlite.prepare('SELECT entity_id FROM audit_logs WHERE action=\'WITHDRAWAL_REJECTED\'').get().entity_id,IDS.withdrawalB);
  sqlite.close();
});

test('Admin MOU detail and acknowledgement operate only on the requested document ID', async()=>{
  const {sqlite,DB}=createFixture();
  const detail=await app.fetch(request('/api/admin/mous/'+IDS.mouB),{DB},{});
  assert.equal(detail.status,200);
  assert.equal((await detail.json()).document.id,IDS.mouB);
  const ack=await app.fetch(request('/api/admin/mous/'+IDS.mouB+'/acknowledge',{method:'POST'}),{DB},{});
  assert.equal(ack.status,200);
  assert.ok(sqlite.prepare('SELECT admin_acknowledged_at FROM mou_documents WHERE id=?').get(IDS.mouB).admin_acknowledged_at);
  assert.equal(sqlite.prepare('SELECT admin_acknowledged_at FROM mou_documents WHERE id=?').get(IDS.mouA).admin_acknowledged_at,null);
  assert.equal(sqlite.prepare('SELECT entity_id FROM audit_logs WHERE action=\'MOU_ADMIN_ACKNOWLEDGED\'').get().entity_id,IDS.mouB);
  sqlite.close();
});
