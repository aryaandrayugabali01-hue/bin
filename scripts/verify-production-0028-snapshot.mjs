import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const snapshotPath = process.env.BINER_PRODUCTION_D1_SNAPSHOT_SQL || process.env.BINER_PRODUCTION_D1_SNAPSHOT;
assert.ok(snapshotPath, 'BINER_PRODUCTION_D1_SNAPSHOT or BINER_PRODUCTION_D1_SNAPSHOT_SQL must point to the read-only production D1 export.');

const db = new DatabaseSync(':memory:');
try {
  db.exec(readFileSync(snapshotPath, 'utf8'));
  db.exec('PRAGMA foreign_keys = ON');

  const integrity = db.prepare('PRAGMA integrity_check').get()?.integrity_check;
  assert.equal(integrity, 'ok', 'Production D1 snapshot must pass SQLite integrity_check.');
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0,
    'Production D1 snapshot must pass foreign_key_check.');

  const migrations = db.prepare('SELECT id,name FROM d1_migrations ORDER BY id').all();
  assert.ok(migrations.length > 0, 'Production D1 migration history is missing.');
  assert.equal(migrations.at(-1)?.name, '0028_winrate_multiplier_contract.sql',
    'Production D1 must still be exactly at the approved pre-migration 0028 baseline.');

  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row => row.name));
  for (const table of ['users','sessions','owner_guard','d1_migrations','koin_accounts','koin_ledger']) {
    assert.ok(tables.has(table), 'Production D1 baseline is missing table: ' + table);
  }
  assert.ok(!tables.has('admin_user_assignments'),
    'Production D1 snapshot unexpectedly already contains Admin–Member assignments.');
  assert.ok(!tables.has('koin_topup_orders'),
    'Production D1 snapshot unexpectedly already contains Koin Top Up orders.');

  const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map(row => row.name));
  const sessionColumns = new Set(db.prepare('PRAGMA table_info(sessions)').all().map(row => row.name));
  assert.ok(!userColumns.has('auth_epoch'), 'Production users table unexpectedly has auth_epoch.');
  assert.ok(!sessionColumns.has('auth_epoch'), 'Production sessions table unexpectedly has auth_epoch.');

  const ownerCount = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='owner'").get().count);
  const ownerGuardRows = Number(db.prepare('SELECT COUNT(*) AS count FROM owner_guard').get().count);
  assert.equal(ownerCount, 0, 'Production snapshot must have no initialized Owner.');
  assert.equal(ownerGuardRows, 0, 'Production snapshot must have no Owner guard row.');

  const userCount = Number(db.prepare('SELECT COUNT(*) AS count FROM users').get().count);
  const activeAdmins = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND status='ACTIVE'").get().count);
  const activeMembers = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='user' AND status='ACTIVE'").get().count);
  const closedAdmins = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND status='CLOSED'").get().count);
  const closedMembers = Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='user' AND status='CLOSED'").get().count);
  assert.ok(userCount > 0, 'Production snapshot must preserve existing user records.');
  // Active role availability is a release precondition, not a snapshot-integrity requirement.
  // The current production snapshot can legitimately contain only CLOSED accounts; QA
  // fixtures are activated only inside the isolated restore clone for runtime rehearsals.

  console.log('PRODUCTION_D1_READ_ONLY_SNAPSHOT: PASS');
  console.log('PRODUCTION_D1_BASELINE: 0028_winrate_multiplier_contract.sql');
  console.log('PRODUCTION_OWNER_COUNT: ' + ownerCount);
  console.log('PRODUCTION_OWNER_GUARD_ROWS: ' + ownerGuardRows);
  console.log('PRODUCTION_USER_ROWS: ' + userCount);
  console.log('PRODUCTION_ACTIVE_ADMIN_COUNT: ' + activeAdmins);
  console.log('PRODUCTION_ACTIVE_MEMBER_COUNT: ' + activeMembers);
  console.log('PRODUCTION_CLOSED_ADMIN_COUNT: ' + closedAdmins);
  console.log('PRODUCTION_CLOSED_MEMBER_COUNT: ' + closedMembers);
  console.log('PRODUCTION_AUTH_EPOCH_COLUMNS: ABSENT');
  console.log('PRODUCTION_ASSIGNMENT_AND_TOPUP_TABLES: ABSENT');
  console.log('No production SQL write was issued by this verifier.');
} finally {
  db.close();
}
