import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';

test('BATCH_QUOTA remains historical-only; new policy, round and batch writes are rejected',async()=>{
  const db=new DatabaseSync(':memory:');
  try{
    db.exec(`
      CREATE TABLE koin_policy_batches(id TEXT PRIMARY KEY,batch_size INTEGER NOT NULL,quota_wins INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'OPEN');
      CREATE TABLE koin_policy_versions(id TEXT PRIMARY KEY,scope TEXT NOT NULL,distribution_mode TEXT,batch_size INTEGER,is_enabled INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE koin_rounds(id TEXT PRIMARY KEY,distribution_mode TEXT NOT NULL,batch_id TEXT,batch_position INTEGER);
      INSERT INTO koin_policy_batches(id,batch_size,quota_wins,status) VALUES('legacy-batch',10,5,'CLOSED');
      INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size,is_enabled) VALUES('legacy-batch-policy','GLOBAL','BATCH_QUOTA',10,0);
    `);
    db.exec(await readFile(new URL('../migrations/0040_retire_batch_quota_write_paths.sql',import.meta.url),'utf8'));
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM koin_policy_batches WHERE id='legacy-batch'").get().count,1);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM koin_policy_versions WHERE id='legacy-batch-policy'").get().count,1);
    assert.throws(()=>db.prepare("UPDATE koin_policy_versions SET is_enabled=1 WHERE id='legacy-batch-policy'").run(),/BATCH_QUOTA_ARCHIVE_IMMUTABLE/);
    assert.throws(()=>db.prepare("UPDATE koin_policy_versions SET distribution_mode='PROBABILITY',batch_size=NULL WHERE id='legacy-batch-policy'").run(),/BATCH_QUOTA_ARCHIVE_IMMUTABLE/);
    assert.doesNotThrow(()=>db.prepare("INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size) VALUES('global-prob','GLOBAL','PROBABILITY',NULL)").run());
    assert.doesNotThrow(()=>db.prepare("INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size) VALUES('user-prob','PER_USER',NULL,NULL)").run());
    assert.throws(()=>db.prepare("INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size) VALUES('global-batch','GLOBAL','BATCH_QUOTA',10)").run(),/BATCH_QUOTA_RETIRED/);
    assert.throws(()=>db.prepare("UPDATE koin_policy_versions SET distribution_mode='BATCH_QUOTA',batch_size=10 WHERE id='global-prob'").run(),/BATCH_QUOTA_RETIRED/);
    assert.doesNotThrow(()=>db.prepare("INSERT INTO koin_rounds(id,distribution_mode,batch_id,batch_position) VALUES('round-prob','PROBABILITY',NULL,NULL)").run());
    assert.throws(()=>db.prepare("INSERT INTO koin_rounds(id,distribution_mode,batch_id,batch_position) VALUES('round-batch','BATCH_QUOTA','legacy-batch',1)").run(),/BATCH_QUOTA_RETIRED/);
    assert.throws(()=>db.prepare("UPDATE koin_rounds SET batch_id='legacy-batch',batch_position=1 WHERE id='round-prob'").run(),/BATCH_QUOTA_RETIRED/);
    assert.throws(()=>db.prepare("INSERT INTO koin_policy_batches(id,batch_size,quota_wins) VALUES('new-batch',10,5)").run(),/BATCH_QUOTA_RETIRED/);
    assert.throws(()=>db.prepare("UPDATE koin_policy_batches SET status='CLOSED' WHERE id='legacy-batch'").run(),/BATCH_QUOTA_RETIRED/);
    assert.throws(()=>db.prepare("DELETE FROM koin_policy_batches WHERE id='legacy-batch'").run(),/BATCH_QUOTA_ARCHIVE_IMMUTABLE/);
  }finally{db.close();}
});
