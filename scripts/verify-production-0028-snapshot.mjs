import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const snapshotPath = process.env.BINER_PRODUCTION_D1_SNAPSHOT;
assert.ok(snapshotPath, 'BINER_PRODUCTION_D1_SNAPSHOT must point to the read-only production D1 export');

const migrationDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../migrations');
const expectedLegacyMigrations = readdirSync(migrationDirectory)
  .filter(name => /^\d{4}_.+\.sql$/.test(name))
  .filter(name => Number(name.slice(0, 4)) <= 28)
  .sort();

const db = new DatabaseSync(':memory:');
try {
  db.exec(readFileSync(snapshotPath, 'utf8'));
  db.exec('PRAGMA foreign_keys=ON');

  assert.equal(db.prepare('PRAGMA integrity_check').get()?.integrity_check, 'ok',
    'production backup must pass SQLite integrity_check before candidate migrations');
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0,
    'production backup must pass foreign_key_check before candidate migrations');

  const tables = new Set(
    db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row => row.name)
  );
  for (const name of ['users','sessions','owner_guard','d1_migrations','koin_accounts','koin_ledger','koin_rounds']) {
    assert.ok(tables.has(name), 'production backup is missing expected v89/0028 table: ' + name);
  }

  const migrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  assert.equal(migrations.length, expectedLegacyMigrations.length,
    'production backup must contain exactly the migration files through 0028');
  for (const filename of expectedLegacyMigrations) {
    const id = Number(filename.slice(0, 4));
    assert.ok(migrations.some(row => Number(row.id) === id && row.name === filename),
      'production backup migration history mismatch: ' + filename);
  }
  assert.equal(Number(migrations.at(-1)?.id), 28);
  assert.equal(migrations.at(-1)?.name, '0028_winrate_multiplier_contract.sql');

  const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map(row => row.name));
  const sessionColumns = new Set(db.prepare('PRAGMA table_info(sessions)').all().map(row => row.name));
  assert.ok(!userColumns.has('auth_epoch'), 'v89/0028 source backup must predate users.auth_epoch');
  assert.ok(!sessionColumns.has('auth_epoch'), 'v89/0028 source backup must predate sessions.auth_epoch');

  assert.equal(tables.has('admin_user_assignments'), false,
    'v89/0028 backup must predate Admin–Member assignment schema');
  assert.equal(tables.has('koin_topup_orders'), false,
    'v89/0028 backup must predate Dipay Koin Top Up schema');

  const ownerCount = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='owner'").get().count);
  const guardCount = Number(db.prepare('SELECT COUNT(*) AS count FROM owner_guard').get().count);
  const userCount = Number(db.prepare('SELECT COUNT(*) AS count FROM users').get().count);
  assert.ok(userCount > 0, 'production backup must preserve existing users');
  assert.equal(ownerCount, 0, 'production v89/0028 snapshot is expected to contain no Owner');
  assert.equal(guardCount, 0, 'production v89/0028 snapshot is expected to contain no singleton Owner guard');

  console.log('PRODUCTION_D1_SNAPSHOT_BASELINE_0028: PASS');
  console.log('PRODUCTION_D1_SNAPSHOT_INTEGRITY: PASS');
  console.log('PRODUCTION_D1_SNAPSHOT_FOREIGN_KEYS: PASS');
  console.log('PRODUCTION_D1_SNAPSHOT_MIGRATIONS: 0028');
  console.log('PRODUCTION_D1_SNAPSHOT_AUTH_EPOCH: ABSENT');
  console.log('PRODUCTION_D1_SNAPSHOT_ADMIN_ASSIGNMENTS: ABSENT');
  console.log('PRODUCTION_D1_SNAPSHOT_TOPUP_ORDERS: ABSENT');
  console.log('PRODUCTION_D1_SNAPSHOT_OWNER_COUNT: ' + ownerCount);
  console.log('PRODUCTION_D1_SNAPSHOT_OWNER_GUARD_COUNT: ' + guardCount);
  console.log('PRODUCTION_D1_SNAPSHOT_USER_COUNT: ' + userCount);
  console.log('NOTE: this verifies the exported backup only; it does not connect to or mutate production.');
} finally {
  db.close();
}
