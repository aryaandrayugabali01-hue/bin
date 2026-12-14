import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { adminProvisionKoin, getKoinAccount, listKoinLedger, KoinServiceError } from '../src/koin-service.js';

const migration = readFileSync(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');
const memberId = '00000000-0000-4000-8000-000000000001';
const adminId = '00000000-0000-4000-8000-000000000002';

class LocalD1 {
  constructor(sqlite) { this.sqlite = sqlite; }

  prepare(sql) {
    const db = this;
    let params = [];
    return {
      bind(...values) { params = values; return this; },
      first() { return db.sqlite.prepare(sql).get(...params) || null; },
      all() { return { results: db.sqlite.prepare(sql).all(...params) }; },
      run() {
        const result = db.sqlite.prepare(sql).run(...params);
        return { meta: { changes: Number(result.changes || 0) } };
      }
    };
  }

  async batch(statements) {
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map(statement => statement.run());
      this.sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }
}

function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  sqlite.exec(
    "CREATE TABLE users(id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL, status TEXT NOT NULL);" +
    "INSERT INTO users(id,display_name,role,status) VALUES" +
    "('00000000-0000-4000-8000-000000000001','Member Test','user','ACTIVE')," +
    "('00000000-0000-4000-8000-000000000002','Admin Test','admin','ACTIVE');"
  );
  sqlite.exec(migration);
  return new LocalD1(sqlite);
}

test('Admin provisioning creates one atomic ledger-backed credit with exact cents', async () => {
  const db = setup();
  try {
    const result = await adminProvisionKoin({
      db,
      actor: { id: adminId, role: 'admin' },
      targetUserId: memberId,
      amount: '100.001',
      reason: 'Kredit uji provisioning',
      idempotencyKey: 'admin-provision-test-0001',
      requestId: 'request-provision-0001',
      now: '2026-12-14T02:30:00.000Z'
    });

    assert.equal(result.status, 201);
    assert.equal(result.body.provision.amount, '100.01');
    assert.equal(result.body.provision.availableBalance, '100.01');
    assert.deepEqual(await getKoinAccount(db, memberId), {
      available: '100.01',
      reserved: '0.00',
      total: '100.01',
      updatedAt: '2026-12-14T02:30:00.000Z'
    });

    const ledger = await listKoinLedger(db, memberId, 10);
    assert.equal(ledger.length, 1);
    assert.equal(ledger[0].type, 'ADMIN_PROVISION_CREDIT');
    assert.equal(ledger[0].availableDelta, '100.01');
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_audit_events').first().count, 1);
    assert.equal(db.prepare('SELECT request_state FROM koin_idempotency_requests').first().request_state, 'COMPLETED');
  } finally {
    db.sqlite.close();
  }
});

test('A repeated Admin request replays its receipt without a second credit', async () => {
  const db = setup();
  try {
    const args = {
      db,
      actor: { id: adminId, role: 'admin' },
      targetUserId: memberId,
      amount: '125.00',
      reason: 'Kredit ulang uji idempotency',
      idempotencyKey: 'admin-provision-test-0002'
    };
    const first = await adminProvisionKoin(args);
    const replay = await adminProvisionKoin(args);

    assert.equal(first.status, 201);
    assert.equal(replay.status, 200);
    assert.equal(replay.body.replayed, true);
    assert.equal(replay.body.provision.ledgerId, first.body.provision.ledgerId);
    assert.equal((await getKoinAccount(db, memberId)).available, '125.00');
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').first().count, 1);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_audit_events').first().count, 1);
  } finally {
    db.sqlite.close();
  }
});

test('An idempotency key cannot be reused for a different provisioning payload', async () => {
  const db = setup();
  try {
    const args = {
      db,
      actor: { id: adminId, role: 'admin' },
      targetUserId: memberId,
      amount: '100.00',
      reason: 'Kredit uji perubahan request',
      idempotencyKey: 'admin-provision-test-0003'
    };
    await adminProvisionKoin(args);
    await assert.rejects(
      adminProvisionKoin({ ...args, amount: '101.00' }),
      error => error instanceof KoinServiceError && error.code === 'IDEMPOTENCY_KEY_REUSED'
    );
    assert.equal((await getKoinAccount(db, memberId)).available, '100.00');
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').first().count, 1);
  } finally {
    db.sqlite.close();
  }
});

test('Provisioning rejects non-Admin actors and inactive Member accounts', async () => {
  const db = setup();
  try {
    await assert.rejects(
      adminProvisionKoin({
        db, actor: { id: memberId, role: 'user' }, targetUserId: memberId,
        amount: '10', reason: 'Alasan uji', idempotencyKey: 'admin-provision-test-0004'
      }),
      error => error instanceof KoinServiceError && error.code === 'FORBIDDEN'
    );

    db.sqlite.prepare("UPDATE users SET status='FROZEN' WHERE id=?").run(memberId);
    await assert.rejects(
      adminProvisionKoin({
        db, actor: { id: adminId, role: 'admin' }, targetUserId: memberId,
        amount: '10', reason: 'Alasan uji', idempotencyKey: 'admin-provision-test-0005'
      }),
      error => error instanceof KoinServiceError && error.code === 'MEMBER_NOT_ACTIVE'
    );
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_ledger').first().count, 0);
  } finally {
    db.sqlite.close();
  }
});
