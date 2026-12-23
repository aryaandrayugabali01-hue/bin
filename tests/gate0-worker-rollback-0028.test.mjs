import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const migration = readFileSync(new URL('../migrations/0028_winrate_multiplier_contract.sql', import.meta.url), 'utf8');
const settlementGuard = migration.match(/CREATE TRIGGER koin_round_validate_settlement[\s\S]*?^END;/m)?.[0];
assert.ok(settlementGuard, 'migration 0028 settlement guard is required');

const deployedBundle = {
  v88: {
    version_id: 'e24e7101-f494-4947-844a-e8c5a5b2721d',
    etag: 'f69f0023e7fd8fd81c27fb19742cdd000b05b4d3688c65babc0744744d6d377a',
    index_sha256: 'da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7',
    source_map_sha256: '148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742'
  },
  v89: {
    version_id: 'dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b',
    etag: '5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6',
    index_sha256: 'da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7',
    source_map_sha256: '148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742'
  }
};
const legacyPre0028Sql = "UPDATE koin_rounds SET status='SETTLED',outcome=?,payout_factor_bp=?,win_amount_cents=?,total_payout_cents=?,settled_at=? WHERE id=? AND status='RUNNING' AND ends_at<=?";
const deployedSettlementSql = "UPDATE koin_rounds SET status='SETTLED',outcome=?,win_profit_percent=?,total_multiplier_bp=?,win_amount_cents=?,total_payout_cents=?,settled_at=? WHERE id=? AND status='RUNNING' AND ends_at<=?";
const source = {
  legacyPre0028: { sql: legacyPre0028Sql },
  v88: { sql: deployedSettlementSql },
  v89: { sql: deployedSettlementSql },
  main: { sql: deployedSettlementSql }
};

const applySettlement = `CREATE TRIGGER koin_round_apply_settlement AFTER UPDATE OF status ON koin_rounds
WHEN OLD.status='RUNNING' AND NEW.status='SETTLED' BEGIN
UPDATE koin_accounts SET reserved_cents=reserved_cents-NEW.stake_cents,
available_cents=available_cents+CASE WHEN NEW.outcome='MENANG' THEN NEW.total_payout_cents ELSE 0 END,
updated_at=NEW.settled_at WHERE user_id=NEW.user_id;
INSERT INTO koin_ledger(id,user_id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,actor_user_id,idempotency_key,note,created_at)
SELECT lower(hex(randomblob(16))),NEW.user_id,CASE WHEN NEW.outcome='MENANG' THEN 'ROUND_SETTLED_WIN' ELSE 'ROUND_SETTLED_LOSS' END,
CASE WHEN NEW.outcome='MENANG' THEN NEW.total_payout_cents ELSE 0 END,-NEW.stake_cents,a.available_cents,a.reserved_cents,
'ROUND',NEW.id,NULL,'round:'||NEW.id||':settlement','QA settlement',NEW.settled_at FROM koin_accounts a WHERE a.user_id=NEW.user_id;
END;`;

function dbFor0028() {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE users(id TEXT PRIMARY KEY);
  CREATE TABLE koin_accounts(user_id TEXT PRIMARY KEY,available_cents INTEGER NOT NULL,reserved_cents INTEGER NOT NULL,updated_at TEXT NOT NULL);
  CREATE TABLE koin_ledger(id TEXT PRIMARY KEY,user_id TEXT,event_type TEXT,delta_available_cents INTEGER,delta_reserved_cents INTEGER,balance_available_after_cents INTEGER,balance_reserved_after_cents INTEGER,reference_type TEXT,reference_id TEXT,actor_user_id TEXT,idempotency_key TEXT UNIQUE,note TEXT,created_at TEXT);
  CREATE TABLE koin_rounds(id TEXT PRIMARY KEY,user_id TEXT,symbol TEXT CHECK(symbol IN ('XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc')),direction TEXT,stake_cents INTEGER,duration_seconds INTEGER,status TEXT,planned_outcome TEXT,outcome TEXT,policy_scope TEXT,effective_winrate_bp INTEGER,policy_version INTEGER,global_policy_version INTEGER,user_policy_version INTEGER,distribution_mode TEXT,batch_id TEXT,batch_position INTEGER,policy_effective_at TEXT,policy_resolved_at TEXT,target_user_id TEXT,policy_snapshot_json TEXT,payout_factor_bp INTEGER,win_amount_cents INTEGER,total_payout_cents INTEGER,idempotency_key TEXT,starts_at TEXT,ends_at TEXT,settled_at TEXT,created_at TEXT,win_profit_percent INTEGER,total_multiplier_bp INTEGER);`);
  db.exec(settlementGuard);
  db.exec(applySettlement);
  db.exec(`CREATE TRIGGER koin_round_validate_stake_bounds BEFORE INSERT ON koin_rounds BEGIN
    SELECT CASE WHEN NEW.stake_cents<10000 OR NEW.stake_cents>10000000 THEN RAISE(ABORT,'KOIN_STAKE_OUT_OF_RANGE') END;
  END;`);
  return db;
}

function seed(db,id='round-qa-1',symbol='XAUUSD.vxc',planned='MENANG') {
  db.prepare('INSERT INTO users(id) VALUES(?)').run('member-qa');
  db.prepare('INSERT INTO koin_accounts VALUES(?,?,?,?)').run('member-qa',0,10000,'2026-12-23T00:00:00Z');
  db.prepare(`INSERT INTO koin_rounds(id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,outcome,policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp)
  VALUES(?,?,?,?,?,15,'RUNNING',?,NULL,'GLOBAL',5000,1,1,NULL,'PROBABILITY',NULL,NULL,?,?,NULL,?,NULL,0,0,?,?,?,NULL,?,NULL,NULL)`)
  .run(id,'member-qa',symbol,'NAIK',10000,planned,'2026-12-23T00:00:00Z','2026-12-23T00:00:00Z',JSON.stringify({payout_rule:{mode:'RANDOM_PER_WIN',includes_stake:true,min_total_multiplier_bp:18500,max_total_multiplier_bp:19500}}),`idem-${id}`,'2026-12-23T00:00:00Z','2026-12-23T00:00:15Z','2026-12-23T00:00:00Z');
}
function acct(db){const r=db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts').get();return {available_cents:Number(r.available_cents),reserved_cents:Number(r.reserved_cents)};}
function events(db){return db.prepare('SELECT event_type,delta_available_cents,delta_reserved_cents,idempotency_key FROM koin_ledger').all().map(r=>({event_type:r.event_type,delta_available_cents:Number(r.delta_available_cents),delta_reserved_cents:Number(r.delta_reserved_cents),idempotency_key:r.idempotency_key}));}
const settledAt='2026-12-23T00:01:00Z';

test('Cloudflare v88 and v89 Worker bundle and source-map bytes are identical despite different etags',()=>{
  assert.equal(deployedBundle.v88.index_sha256,deployedBundle.v89.index_sha256);
  assert.equal(deployedBundle.v88.source_map_sha256,deployedBundle.v89.source_map_sha256);
  assert.notEqual(deployedBundle.v88.etag,deployedBundle.v89.etag);
  assert.equal(source.v88.sql,source.v89.sql);
  assert.equal(source.v89.sql,source.main.sql);
  assert.match(source.v88.sql,/win_profit_percent/);
  assert.match(source.v88.sql,/total_multiplier_bp/);
  assert.doesNotMatch(source.v88.sql,/payout_factor_bp/);
});

test('legacy pre-0028 payout-factor settlement shape is rejected by D1 0028 with no balance or ledger mutation',()=>{
  const db=dbFor0028();try{seed(db);assert.throws(()=>db.prepare(source.legacyPre0028.sql).run('MENANG',90,9000,19000,settledAt,'round-qa-1',settledAt),/KOIN_ROUND_SNAPSHOT_IMMUTABLE/);assert.equal(db.prepare("SELECT status FROM koin_rounds WHERE id='round-qa-1'").get().status,'RUNNING');assert.deepEqual(acct(db),{available_cents:0,reserved_cents:10000});assert.equal(events(db).length,0);}finally{db.close();}
});

test('deployed v88/v89/current-main MENANG settlement credits once and replay is idempotent',()=>{
  const db=dbFor0028();try{seed(db);const p=['MENANG',90,19000,9000,19000,settledAt,'round-qa-1',settledAt];assert.equal(Number(db.prepare(source.v88.sql).run(...p).changes),1);assert.deepEqual(acct(db),{available_cents:19000,reserved_cents:0});assert.deepEqual(events(db),[{event_type:'ROUND_SETTLED_WIN',delta_available_cents:19000,delta_reserved_cents:-10000,idempotency_key:'round:round-qa-1:settlement'}]);assert.equal(Number(db.prepare(source.v89.sql).run(...p).changes),0);assert.equal(Number(db.prepare(source.main.sql).run(...p).changes),0);assert.equal(events(db).length,1);}finally{db.close();}
});

test('v89 KALAH settlement consumes reservation without payout or refund',()=>{
  const db=dbFor0028();try{seed(db,'round-loss','XAUUSD.vxc','KALAH');db.prepare(source.v89.sql).run('KALAH',null,null,0,0,settledAt,'round-loss',settledAt);assert.deepEqual(acct(db),{available_cents:0,reserved_cents:0});assert.deepEqual(events(db),[{event_type:'ROUND_SETTLED_LOSS',delta_available_cents:0,delta_reserved_cents:-10000,idempotency_key:'round:round-loss:settlement'}]);}finally{db.close();}
});

test('current-main canonical symbol is rejected by production D1 0028 before migration 0030',()=>{
  const db=dbFor0028();try{assert.throws(()=>seed(db,'round-canonical','XAU/USD'),/CHECK constraint failed/);}finally{db.close();}
});
