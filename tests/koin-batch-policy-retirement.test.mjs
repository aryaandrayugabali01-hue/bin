import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { handleKoinRequest } from '../src/koin-engine.js';

const migration = await readFile(new URL('../migrations/0033_retire_batch_policy_writes.sql', import.meta.url), 'utf8');

test('migration 0033 blocks new batch policies while preserving historical batch records', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`
      CREATE TABLE koin_policy_versions (
        id TEXT PRIMARY KEY,
        scope TEXT NOT NULL,
        distribution_mode TEXT,
        batch_size INTEGER
      );
      CREATE TABLE koin_policy_batches (id TEXT PRIMARY KEY);
      INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size)
        VALUES('historic-policy','GLOBAL','BATCH_QUOTA',100);
      INSERT INTO koin_policy_batches(id) VALUES('historic-batch');
    `);
    db.exec(migration);

    assert.equal(
      db.prepare('SELECT distribution_mode,batch_size FROM koin_policy_versions WHERE id=?').get('historic-policy').distribution_mode,
      'BATCH_QUOTA'
    );
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_batches').get().n, 1);
    assert.doesNotThrow(() => db.prepare(
      'INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size) VALUES(?,?,?,?)'
    ).run('new-global-policy','GLOBAL','PROBABILITY',null));
    assert.doesNotThrow(() => db.prepare(
      'INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size) VALUES(?,?,?,?)'
    ).run('new-user-policy','PER_USER',null,null));
    assert.throws(() => db.prepare(
      'INSERT INTO koin_policy_versions(id,scope,distribution_mode,batch_size) VALUES(?,?,?,?)'
    ).run('new-batch-policy','GLOBAL','BATCH_QUOTA',100), /KOIN_POLICY_DISTRIBUTION_RETIRED/);
    assert.throws(() => db.prepare(
      'INSERT INTO koin_policy_batches(id) VALUES(?)'
    ).run('new-batch'), /KOIN_POLICY_BATCHES_RETIRED/);
    assert.throws(() => db.prepare(
      'UPDATE koin_policy_batches SET id=? WHERE id=?'
    ).run('changed-batch','historic-batch'), /KOIN_POLICY_BATCHES_RETIRED/);
    assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
  } finally {
    db.close();
  }
});

test('legacy admin batch listing is permanently decommissioned', async () => {
  const DB = { prepare() { throw new Error('retired endpoint must not query legacy batch storage'); } };
  const response = await handleKoinRequest(
    new Request('https://biner.test/api/admin/koin/batches'),
    { DB },
    { id: 'qa-admin', role: 'admin' }
  );
  assert.equal(response.status, 410);
  const body = await response.json();
  assert.equal(body.error.code, 'LEGACY_FEATURE_DISABLED');
});
