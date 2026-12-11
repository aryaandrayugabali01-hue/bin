import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { handleKoinAdmin, handleKoinMember } from '../src/koin-engine.js';

const migration = readFileSync(fileURLToPath(new URL('../migrations/0023_koin_core.sql', import.meta.url)), 'utf8');

class FakeStatement {
  constructor(owner, sql) { this.owner = owner; this.sql = sql; this.args = []; }
  bind(...args) { this.args = args; return this; }
  async first() { return this.owner.raw.prepare(this.sql).get(...this.args) || null; }
  async all() { return { results: this.owner.raw.prepare(this.sql).all(...this.args) }; }
  async run() {
    const result = this.owner.raw.prepare(this.sql).run(...this.args);
    return { meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid || 0) } };
  }
}
class FakeD1 {
  constructor() {
    this.raw = new DatabaseSync(':memory:');
    this.raw.exec('PRAGMA foreign_keys=ON');
    this.raw.exec(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, display_name TEXT NOT NULL,
        phone TEXT, role TEXT NOT NULL DEFAULT 'user', status TEXT NOT NULL DEFAULT 'ACTIVE',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE audit_logs (
        id TEXT PRIMARY KEY, actor_user_id TEXT, action TEXT NOT NULL,
        entity_type TEXT NOT NULL, entity_id TEXT,
        metadata_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    this.raw.exec(migration);
  }
  prepare(sql) { return new FakeStatement(this, sql); }
  async batch(statements) {
    this.raw.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map(statement => {
        const result = this.raw.prepare(statement.sql).run(...statement.args);
        return { meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid || 0) } };
      });
      this.raw.exec('COMMIT');
      return results;
    } catch (error) {
      this.raw.exec('ROLLBACK');
      throw error;
    }
  }
  close() { this.raw.close(); }
}
function request(path, method = 'GET', body, idempotencyKey) {
  const headers = new Headers();
  if (body !== undefined) headers.set('content-type', 'application/json');
  if (idempotencyKey) headers.set('Idempotency-Key', idempotencyKey);
  return new Request('https://biner.test' + path, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body)
  });
}
async function call(handler, req, env, user, path) {
  const response = await handler(req, env, user, path, req.method);
  assert.ok(response instanceof Response, 'Koin route must return a Response');
  return { status: response.status, body: await response.json() };
}
function insertUser(db, id, role = 'user') {
  db.raw.prepare('INSERT INTO users(id,email,display_name,phone,role,status) VALUES(?,?,?,?,?,?)')
    .run(id, id + '@test.local', id.toUpperCase(), '08' + id, role, 'ACTIVE');
}
const admin = { id:'admin', role:'admin', status:'ACTIVE' };
const userA = { id:'user-a', role:'user', status:'ACTIVE' };
const userB = { id:'user-b', role:'user', status:'ACTIVE' };

let policyRequestSequence = 0;
async function createPolicy(db, env, body, key) {
  const idempotencyKey = key || 'policy-runtime-test-' + String(++policyRequestSequence).padStart(8,'0');
  return call(handleKoinAdmin, request('/api/admin/koin/winrate','POST',body,idempotencyKey), env, admin, '/api/admin/koin/winrate');
}
async function provision(db, env, userId, amount, key) {
  return call(handleKoinAdmin, request('/api/admin/koin/provision','POST',{userId,amount,reason:'Alokasi uji invariant'},key), env, admin, '/api/admin/koin/provision');
}
async function createRound(env, user, key, stake = '10', durationSeconds = 1) {
  return call(handleKoinMember, request('/api/koin/rounds','POST',{
    symbol:'BTC/USDT',direction:'NAIK',stake,durationSeconds
  },key), env, user, '/api/koin/rounds');
}

test('runtime: provisioning is zero-seeded, idempotent and isolated from legacy wallet', async () => {
  const db = new FakeD1();
  try {
    insertUser(db,'admin','admin'); insertUser(db,'user-a'); insertUser(db,'user-b');
    const env = { DB: db };
    const before = db.raw.prepare('SELECT available_cents,reserved_cents FROM koin_wallets WHERE user_id=?').get('user-a');
    assert.deepEqual({ available:before.available_cents, reserved:before.reserved_cents },{available:0,reserved:0});
    const first = await provision(db,env,'user-a','1250.50','provision-user-a-000001');
    assert.equal(first.status,201);
    assert.equal(first.body.wallet.available,'1250.50');
    const replay = await provision(db,env,'user-a','1250.50','provision-user-a-000001');
    assert.equal(replay.status,200);
    assert.equal(replay.body.replayed,true);
    assert.equal(replay.body.wallet.available,'1250.50');
    const conflict = await provision(db,env,'user-a','1251.00','provision-user-a-000001');
    assert.equal(conflict.status,409);
    const ledger = db.raw.prepare('SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=?').get('user-a');
    assert.equal(ledger.count,1);
    assert.throws(() => db.raw.prepare('UPDATE koin_ledger SET note=? WHERE user_id=?').run('tamper','user-a'),/KOIN_LEDGER_APPEND_ONLY/);
    assert.throws(() => db.raw.prepare('DELETE FROM koin_ledger WHERE user_id=?').run('user-a'),/KOIN_LEDGER_APPEND_ONLY/);
    const legacy = db.raw.prepare('SELECT COUNT(*) AS count FROM sqlite_master WHERE type=? AND name=?').get('table','wallets');
    assert.equal(legacy.count,0);
  } finally { db.close(); }
});

test('runtime: Admin policy writes are idempotent and Per User inherits the Global schedule', async () => {
  const db = new FakeD1();
  try {
    insertUser(db,'admin','admin'); insertUser(db,'user-a');
    const env={DB:db};
    const globalBody={scope:'GLOBAL',targetWinrate:'60',distributionMode:'PROBABILITY',status:'ACTIVE',reason:'Policy global idempotency test'};
    const key='policy-save-idempotency-000001';
    const first=await createPolicy(db,env,globalBody,key);
    assert.equal(first.status,201);
    const replay=await createPolicy(db,env,globalBody,key);
    assert.equal(replay.status,200);
    assert.equal(replay.body.replayed,true);
    assert.equal(replay.body.policy.id,first.body.policy.id);
    const conflict=await createPolicy(db,env,{...globalBody,targetWinrate:'61'},key);
    assert.equal(conflict.status,409);
    assert.equal(db.raw.prepare("SELECT COUNT(*) AS total FROM koin_policy_versions WHERE scope='GLOBAL'").get().total,1);
    assert.equal(db.raw.prepare('SELECT COUNT(*) AS total FROM koin_policy_audit').get().total,1);

    const perUser=await createPolicy(db,env,{
      scope:'PER_USER',targetUserId:'user-a',targetWinrate:'75',status:'ACTIVE',
      effectiveAt:'2027-01-01T00:00:00.000Z',expiresAt:'2027-02-01T00:00:00.000Z',
      reason:'Override inherits Global schedule'
    });
    assert.equal(perUser.status,201);
    const saved=db.raw.prepare("SELECT effective_at,expires_at,distribution_mode,batch_size FROM koin_policy_versions WHERE scope='PER_USER' AND target_user_id='user-a'").get();
    assert.equal(saved.effective_at,perUser.body.policy.createdAt);
    assert.equal(saved.expires_at,null);
    assert.equal(saved.distribution_mode,null);
    assert.equal(saved.batch_size,null);
  } finally { db.close(); }
});

test('runtime: Global and Per User policy, round idempotency, reservation, settlement and recovery', async () => {
  const db = new FakeD1();
  try {
    insertUser(db,'admin','admin'); insertUser(db,'user-a'); insertUser(db,'user-b');
    const env = { DB: db };
    const global = await createPolicy(db,env,{
      scope:'GLOBAL',targetWinrate:'100',distributionMode:'PROBABILITY',status:'ACTIVE',
      reason:'Policy global untuk tes'
    });
    assert.equal(global.status,201);
    const perUser = await createPolicy(db,env,{
      scope:'PER_USER',targetUserId:'user-a',targetWinrate:'0',status:'ACTIVE',
      reason:'Override user A untuk tes'
    });
    assert.equal(perUser.status,201);
    assert.equal((await provision(db,env,'user-a','1000','provision-user-a-000002')).status,201);
    assert.equal((await provision(db,env,'user-b','500','provision-user-b-000001')).status,201);

    const roundA = await createRound(env,userA,'round-user-a-idem-00001','100',1);
    assert.equal(roundA.status,201);
    assert.equal(roundA.body.round.status,'ACTIVE');
    assert.equal('outcome' in roundA.body.round,false,'outcome must remain hidden until settlement');
    assert.equal(roundA.body.wallet.available,'900.00');
    assert.equal(roundA.body.wallet.reserved,'100.00');
    assert.equal(roundA.body.round.policy.scope,'PER_USER');
    assert.equal(roundA.body.round.policy.targetWinrate,0);

    const replayA = await createRound(env,userA,'round-user-a-idem-00001','100',1);
    assert.equal(replayA.status,200);
    assert.equal(replayA.body.replayed,true);
    assert.equal(replayA.body.round.id,roundA.body.round.id);
    assert.equal(replayA.body.wallet.available,'900.00');
    const conflictA = await createRound(env,userA,'round-user-a-idem-00001','99',1);
    assert.equal(conflictA.status,409);

    const roundB = await createRound(env,userB,'round-user-b-idem-00001','50',1);
    assert.equal(roundB.status,201);
    assert.equal(roundB.body.round.policy.scope,'GLOBAL');
    assert.equal(roundB.body.round.policy.targetWinrate,100);

    await new Promise(resolve => setTimeout(resolve,1100));
    const settledA = await call(handleKoinMember,request('/api/koin/rounds/'+roundA.body.round.id),env,userA,'/api/koin/rounds/'+roundA.body.round.id);
    const settledB = await call(handleKoinMember,request('/api/koin/rounds/'+roundB.body.round.id),env,userB,'/api/koin/rounds/'+roundB.body.round.id);
    assert.equal(settledA.body.round.status,'SETTLED');
    assert.equal(settledA.body.round.outcome,'KALAH');
    assert.equal(settledB.body.round.status,'SETTLED');
    assert.equal(settledB.body.round.outcome,'MENANG');
    assert.ok([0.89,0.90,0.91,0.92,0.93,0.94,0.95].includes(settledB.body.round.factor));

    const walletA = await call(handleKoinMember,request('/api/koin/state'),env,userA,'/api/koin/state');
    const walletB = await call(handleKoinMember,request('/api/koin/state'),env,userB,'/api/koin/state');
    assert.equal(walletA.body.wallet.available,'900.00');
    assert.equal(walletA.body.wallet.reserved,'0.00');
    assert.equal(walletB.body.wallet.reserved,'0.00');
    assert.ok(Number(walletB.body.wallet.available) > 450);

    for (const id of ['user-a','user-b']) {
      const wallet = db.raw.prepare('SELECT available_cents,reserved_cents FROM koin_wallets WHERE user_id=?').get(id);
      const sums = db.raw.prepare('SELECT SUM(available_delta_cents) AS available,SUM(reserved_delta_cents) AS reserved FROM koin_ledger WHERE user_id=?').get(id);
      assert.equal(wallet.available_cents,Number(sums.available));
      assert.equal(wallet.reserved_cents,Number(sums.reserved));
    }

    const paused = await createPolicy(db,env,{
      scope:'GLOBAL',targetWinrate:'100',distributionMode:'PROBABILITY',status:'ACTIVE',paused:true,
      reason:'Jeda global tes invariant'
    });
    assert.equal(paused.status,201);
    const rejected = await createRound(env,userB,'round-user-b-after-pause-0001','10',1);
    assert.equal(rejected.status,423);
  } finally { db.close(); }
});

test('runtime: Batch Quota has exact rounded counts and isolated per-user batches', async () => {
  const db = new FakeD1();
  try {
    insertUser(db,'admin','admin'); insertUser(db,'user-a'); insertUser(db,'user-b');
    const env = { DB: db };
    assert.equal((await createPolicy(db,env,{
      scope:'GLOBAL',targetWinrate:'60',distributionMode:'BATCH_QUOTA',batchSize:5,status:'ACTIVE',
      reason:'Policy batch global test'
    })).status,201);
    assert.equal((await createPolicy(db,env,{
      scope:'PER_USER',targetUserId:'user-a',targetWinrate:'0',status:'ACTIVE',
      reason:'Override user A batch test'
    })).status,201);
    assert.equal((await provision(db,env,'user-a','100','provision-user-a-batch-0001')).status,201);
    assert.equal((await provision(db,env,'user-b','100','provision-user-b-batch-0001')).status,201);
    for (let i=0;i<5;i++) {
      assert.equal((await createRound(env,userA,'round-user-a-batch-'+String(i).padStart(4,'0'),'1',30)).status,201);
      assert.equal((await createRound(env,userB,'round-user-b-batch-'+String(i).padStart(4,'0'),'1',30)).status,201);
    }
    const a = db.raw.prepare("SELECT SUM(outcome='MENANG') AS wins,COUNT(*) AS total,COUNT(DISTINCT batch_id) AS batches FROM koin_rounds WHERE user_id='user-a' AND distribution_mode='BATCH_QUOTA'").get();
    const b = db.raw.prepare("SELECT SUM(outcome='MENANG') AS wins,COUNT(*) AS total,COUNT(DISTINCT batch_id) AS batches FROM koin_rounds WHERE user_id='user-b' AND distribution_mode='BATCH_QUOTA'").get();
    assert.deepEqual({wins:a.wins,total:a.total,batches:a.batches},{wins:0,total:5,batches:1});
    assert.deepEqual({wins:b.wins,total:b.total,batches:b.batches},{wins:3,total:5,batches:1});
    const batchScopes = db.raw.prepare('SELECT scope_key,COUNT(*) AS count FROM koin_batches GROUP BY scope_key ORDER BY scope_key').all();
    assert.deepEqual(batchScopes.map(x => x.scope_key).sort(),['GLOBAL','USER:user-a'].sort());
  } finally { db.close(); }
});

test('runtime: role boundaries and snapshot immutability are enforced', async () => {
  const db = new FakeD1();
  try {
    insertUser(db,'admin','admin'); insertUser(db,'user-a');
    const env={DB:db};
    const deniedMember=await call(handleKoinMember,request('/api/koin/state'),env,admin,'/api/koin/state');
    assert.equal(deniedMember.status,403);
    const deniedAdmin=await call(handleKoinAdmin,request('/api/admin/koin/winrate'),env,userA,'/api/admin/koin/winrate');
    assert.equal(deniedAdmin.status,403);
    const saved = await createPolicy(db,env,{scope:'GLOBAL',targetWinrate:'60',distributionMode:'PROBABILITY',status:'ACTIVE',reason:'Policy untuk uji immutability'});
    assert.equal(saved.status,201);
    const policyId = db.raw.prepare("SELECT id FROM koin_policy_versions WHERE scope='GLOBAL'").get().id;
    assert.throws(() => db.raw.prepare("UPDATE koin_policy_versions SET status='INACTIVE' WHERE id=?").run(policyId),/KOIN_POLICY_VERSION_IMMUTABLE/);
    assert.throws(() => db.raw.prepare("DELETE FROM koin_policy_audit").run(),/KOIN_POLICY_AUDIT_APPEND_ONLY/);
  } finally { db.close(); }
});
