import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';

const migration = await readFile(new URL('../migrations/0031_seed_global_winrate_50.sql', import.meta.url), 'utf8');

function seed(users) {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users(id TEXT PRIMARY KEY, role TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE koin_policy_versions(
      id TEXT PRIMARY KEY, scope TEXT NOT NULL, target_user_id TEXT, version INTEGER NOT NULL,
      target_winrate_bp INTEGER NOT NULL, distribution_mode TEXT, batch_size INTEGER,
      is_enabled INTEGER NOT NULL, effective_at TEXT NOT NULL, expires_at TEXT, reason TEXT NOT NULL,
      actor_user_id TEXT NOT NULL, actor_role TEXT NOT NULL, request_id TEXT NOT NULL, created_at TEXT NOT NULL,
      UNIQUE(scope,target_user_id,version), UNIQUE(actor_user_id,request_id)
    );
    CREATE TABLE koin_policy_audit(
      id TEXT PRIMARY KEY, event_type TEXT NOT NULL, actor_user_id TEXT NOT NULL, actor_role TEXT NOT NULL,
      scope TEXT NOT NULL, target_user_id TEXT, version_before INTEGER, version_after INTEGER,
      before_json TEXT NOT NULL, after_json TEXT NOT NULL, reason TEXT NOT NULL, effective_at TEXT,
      request_id TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(actor_user_id,request_id)
    );
  `);
  const insert = db.prepare('INSERT INTO users(id,role,status,created_at) VALUES(?,?,?,?)');
  for (const user of users) insert.run(user.id,user.role,user.status,user.createdAt);
  db.exec(migration);
  return db;
}

test('Global 50.00% seed is attributed only to an active Admin', () => {
  const ownerOnly = seed([{id:'owner-1',role:'owner',status:'ACTIVE',createdAt:'2026-01-01'}]);
  try {
    assert.equal(Number(ownerOnly.prepare('SELECT COUNT(*) AS n FROM koin_policy_versions').get().n),0);
    assert.equal(Number(ownerOnly.prepare('SELECT COUNT(*) AS n FROM koin_policy_audit').get().n),0);
  } finally { ownerOnly.close(); }

  const noActiveAdmin = seed([
    {id:'admin-frozen',role:'admin',status:'FROZEN',createdAt:'2026-01-01'},
    {id:'owner-1',role:'owner',status:'ACTIVE',createdAt:'2026-01-02'}
  ]);
  try {
    assert.equal(Number(noActiveAdmin.prepare('SELECT COUNT(*) AS n FROM koin_policy_versions').get().n),0);
  } finally { noActiveAdmin.close(); }

  const adminAndOwner = seed([
    {id:'owner-1',role:'owner',status:'ACTIVE',createdAt:'2026-01-01'},
    {id:'admin-1',role:'admin',status:'ACTIVE',createdAt:'2026-01-02'},
    {id:'admin-2',role:'admin',status:'ACTIVE',createdAt:'2026-01-03'}
  ]);
  try {
    const policy = adminAndOwner.prepare('SELECT target_winrate_bp,actor_user_id,actor_role,distribution_mode FROM koin_policy_versions').get();
    const audit = adminAndOwner.prepare('SELECT actor_user_id,actor_role FROM koin_policy_audit').get();
    assert.equal(Number(policy.target_winrate_bp),5000);
    assert.equal(policy.actor_user_id,'admin-1');
    assert.equal(policy.actor_role,'admin');
    assert.equal(policy.distribution_mode,'PROBABILITY');
    assert.equal(audit.actor_user_id,'admin-1');
    assert.equal(audit.actor_role,'admin');
  } finally { adminAndOwner.close(); }
});
