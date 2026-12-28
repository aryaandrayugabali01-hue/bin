import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const seedMigration = await readFile(new URL('../migrations/0031_seed_global_winrate_50.sql', import.meta.url), 'utf8');
const MIGRATION_NAME = '0031_seed_global_winrate_50.sql';

function createDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE users(id TEXT PRIMARY KEY, role TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL);" +
    "CREATE TABLE koin_policy_versions(id TEXT PRIMARY KEY, scope TEXT NOT NULL, target_user_id TEXT, version INTEGER NOT NULL, target_winrate_bp INTEGER NOT NULL, distribution_mode TEXT, batch_size INTEGER, is_enabled INTEGER NOT NULL, effective_at TEXT NOT NULL, expires_at TEXT, reason TEXT NOT NULL, actor_user_id TEXT NOT NULL, actor_role TEXT NOT NULL, request_id TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(scope,target_user_id,version), UNIQUE(actor_user_id,request_id));" +
    "CREATE TABLE koin_policy_audit(id TEXT PRIMARY KEY, event_type TEXT NOT NULL, actor_user_id TEXT NOT NULL, actor_role TEXT NOT NULL, scope TEXT NOT NULL, target_user_id TEXT, version_before INTEGER, version_after INTEGER, before_json TEXT NOT NULL, after_json TEXT NOT NULL, reason TEXT NOT NULL, effective_at TEXT, request_id TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(actor_user_id,request_id));" +
    "CREATE TABLE d1_migrations(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);" +
    "INSERT INTO users(id,role,status,created_at) VALUES('legacy-admin','admin','CLOSED','2026-12-01T00:00:00.000Z');");
  return db;
}

function applyMigrationOnce(db) {
  if (db.prepare('SELECT 1 FROM d1_migrations WHERE name=?').get(MIGRATION_NAME)) return false;
  db.exec(seedMigration);
  db.prepare('INSERT INTO d1_migrations(name) VALUES(?)').run(MIGRATION_NAME);
  return true;
}

test('migration 0031 must run after an active Owner/Admin exists; a no-actor first apply is not self-healing', () => {
  const db = createDatabase();
  try {
    assert.equal(applyMigrationOnce(db), true);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_versions').get().n), 0);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_audit').get().n), 0);
    assert.ok(db.prepare('SELECT 1 FROM d1_migrations WHERE name=?').get(MIGRATION_NAME));
    db.prepare('INSERT INTO users(id,role,status,created_at) VALUES(?,?,?,?)')
      .run('qa-owner-after-migration','owner','ACTIVE','2026-12-28T00:00:00.000Z');
    assert.equal(applyMigrationOnce(db), false, 'the migration runner skips an already-recorded migration');
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_versions').get().n), 0);
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_policy_audit').get().n), 0);
  } finally {
    db.close();
  }
});
