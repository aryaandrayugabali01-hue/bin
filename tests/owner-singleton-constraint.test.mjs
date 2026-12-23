import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSql = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');

async function databaseWithOwnerConstraint() {
  const db = new DatabaseSync(':memory:');
  db.exec(await readSql('migrations/0001_initial.sql'));
  db.exec(await readSql('migrations/0041_owner_singleton_constraint.sql'));
  return db;
}

test('database allows at most one Owner while allowing multiple Admins and Members', async () => {
  const db = await databaseWithOwnerConstraint();
  try {
    const insert = db.prepare(
      "INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,?,?,'ACTIVE')"
    );

    insert.run('owner-1', 'owner1@example.test', 'Owner 1', 'hash', 'owner');
    insert.run('admin-1', 'admin1@example.test', 'Admin 1', 'hash', 'admin');
    insert.run('admin-2', 'admin2@example.test', 'Admin 2', 'hash', 'admin');
    insert.run('member-1', 'member1@example.test', 'Member 1', 'hash', 'user');

    assert.throws(
      () => insert.run('owner-2', 'owner2@example.test', 'Owner 2', 'hash', 'owner'),
      /UNIQUE constraint failed: users\.role/
    );

    assert.throws(
      () => db.prepare("UPDATE users SET role='owner' WHERE id='admin-1'").run(),
      /UNIQUE constraint failed: users\.role/
    );

    assert.equal(
      Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='owner'").get().count),
      1
    );
    assert.equal(
      Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin'").get().count),
      2
    );
  } finally {
    db.close();
  }
});

test('inactive Owner still occupies the singleton identity slot', async () => {
  const db = await databaseWithOwnerConstraint();
  try {
    db.prepare(
      "INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES('owner-1','owner1@example.test','Owner','hash','owner','FROZEN')"
    ).run();

    assert.throws(
      () => db.prepare(
        "INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES('owner-2','owner2@example.test','Owner 2','hash','owner','ACTIVE')"
      ).run(),
      /UNIQUE constraint failed: users\.role/
    );

    assert.equal(
      Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='owner'").get().count),
      1
    );
  } finally {
    db.close();
  }
});

test('owner singleton migration is idempotent and retains the existing owner_guard key', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(await readSql('migrations/0001_initial.sql'));
    const migration = await readSql('migrations/0041_owner_singleton_constraint.sql');
    db.exec(migration);
    db.exec(migration);

    db.prepare(
      "INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES('owner-1','owner1@example.test','Owner','hash','owner','ACTIVE')"
    ).run();
    db.prepare('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)').run('owner-1');

    assert.throws(
      () => db.prepare('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)').run('owner-1'),
      /UNIQUE constraint failed: owner_guard\.singleton_id/
    );

    const index = db.prepare(
      "SELECT sql FROM sqlite_master WHERE type='index' AND name='ux_users_single_owner_role'"
    ).get();
    assert.match(index.sql, /UNIQUE INDEX/i);
    assert.match(index.sql, /WHERE role = 'owner'/);
  } finally {
    db.close();
  }
});

test('migration fails closed on legacy duplicate Owners without changing their records', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(await readSql('migrations/0001_initial.sql'));
    const insert = db.prepare(
      "INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,'hash','owner','ACTIVE')"
    );
    insert.run('owner-1', 'owner1@example.test', 'Owner 1');
    insert.run('owner-2', 'owner2@example.test', 'Owner 2');

    const migration = await readSql('migrations/0041_owner_singleton_constraint.sql');
    assert.throws(
      () => db.exec(migration),
      /UNIQUE constraint failed/
    );

    assert.equal(
      Number(db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='owner'").get().count),
      2
    );
  } finally {
    db.close();
  }
});
