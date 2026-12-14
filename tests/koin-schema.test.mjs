import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const migration = readFileSync(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');

function createDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      status TEXT NOT NULL
    );
    CREATE TABLE wallets (
      user_id TEXT NOT NULL,
      asset TEXT NOT NULL,
      available_units INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, asset)
    );
    CREATE TABLE ledger (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      asset TEXT NOT NULL,
      available_delta INTEGER NOT NULL
    );
    INSERT INTO users(id,role,status) VALUES
      ('member-1','user','ACTIVE'),
      ('member-2','user','FROZEN'),
      ('admin-1','admin','ACTIVE'),
      ('owner-1','owner','ACTIVE');
    INSERT INTO wallets(user_id,asset,available_units) VALUES ('member-1','LEGACY',12345);
    INSERT INTO ledger(id,user_id,asset,available_delta) VALUES ('legacy-1','member-1','LEGACY',12345);
  `);
  db.exec(migration);
  return db;
}

function insertLedger(db, row) {
  db.prepare(`
    INSERT INTO koin_ledger (
      id,user_id,actor_id,actor_role,event_type,
      available_delta_cents,reserved_delta_cents,
      available_before_cents,available_after_cents,
      reserved_before_cents,reserved_after_cents,
      reference_type,reference_id,idempotency_key,reason
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    row.id,row.userId,row.actorId,row.actorRole,row.eventType,
    row.availableDelta,row.reservedDelta,
    row.availableBefore,row.availableAfter,
    row.reservedBefore,row.reservedAfter,
    row.referenceType,row.referenceId,row.idempotencyKey,row.reason
  );
}

function insertGlobalPolicy(db, { version = 1, mode = 'PROBABILITY', batchSize = null } = {}) {
  db.prepare(`
    INSERT INTO admin_winrate_policy_versions (
      id,scope,target_user_id,policy_version,target_winrate_percent,
      policy_state,distribution_mode,batch_size,effective_at,
      actor_user_id,reason,request_id
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    'global-' + version,'GLOBAL',null,version,65,'ACTIVE',mode,batchSize,
    '2026-12-14T00:00:00.000Z','admin-1','Initial policy','global-policy-' + version
  );
}

test('Koin migration creates zeroed accounts and preserves legacy wallet history', () => {
  const db = createDatabase();
  try {
    const accounts = db.prepare('SELECT user_id,available_cents,reserved_cents FROM koin_accounts ORDER BY user_id').all().map(row => ({ ...row }));
    assert.deepEqual(accounts, [
      { user_id: 'member-1', available_cents: 0, reserved_cents: 0 },
      { user_id: 'member-2', available_cents: 0, reserved_cents: 0 }
    ]);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_accounts').get().n, 2);
    assert.equal(db.prepare('SELECT available_units FROM wallets WHERE user_id=?').get('member-1').available_units, 12345);
    assert.equal(db.prepare('SELECT available_delta FROM ledger WHERE id=?').get('legacy-1').available_delta, 12345);
  } finally {
    db.close();
  }
});

test('Koin ledger enforces Admin provisioning rules, idempotency and append-only history', () => {
  const db = createDatabase();
  try {
    insertLedger(db, {
      id:'grant-1',userId:'member-1',actorId:'admin-1',actorRole:'admin',
      eventType:'ADMIN_PROVISION_CREDIT',availableDelta:10000,reservedDelta:0,
      availableBefore:0,availableAfter:10000,reservedBefore:0,reservedAfter:0,
      referenceType:'ADMIN_PROVISION',referenceId:'grant-ref-1',
      idempotencyKey:'grant-request-1',reason:'Initial controlled credit'
    });

    assert.throws(() => db.prepare('UPDATE koin_ledger SET reason=? WHERE id=?').run('changed','grant-1'), /append-only/);
    assert.throws(() => db.prepare('DELETE FROM koin_ledger WHERE id=?').run('grant-1'), /append-only/);
    assert.throws(() => insertLedger(db, {
      id:'grant-duplicate',userId:'member-2',actorId:'admin-1',actorRole:'admin',
      eventType:'ADMIN_PROVISION_CREDIT',availableDelta:10000,reservedDelta:0,
      availableBefore:0,availableAfter:10000,reservedBefore:0,reservedAfter:0,
      referenceType:'ADMIN_PROVISION',referenceId:'grant-ref-2',
      idempotencyKey:'grant-request-1',reason:'Duplicate request'
    }), /UNIQUE constraint failed/);
    assert.deepEqual({ ...db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get('member-1') }, { available_cents:10000,reserved_cents:0 });
    assert.throws(() => db.prepare('UPDATE koin_accounts SET available_cents=999999 WHERE user_id=?').run('member-1'), /only change through the ledger/);
    assert.throws(() => insertLedger(db, {
      id:'grant-invalid',userId:'member-1',actorId:'admin-1',actorRole:'member',
      eventType:'ADMIN_PROVISION_CREDIT',availableDelta:-100,reservedDelta:0,
      availableBefore:10000,availableAfter:9900,reservedBefore:0,reservedAfter:0,
      referenceType:'ADMIN_PROVISION',referenceId:'grant-ref-invalid',
      idempotencyKey:'grant-request-invalid',reason:'bad'
    }), /CHECK constraint failed/);
  } finally {
    db.close();
  }
});

test('Winrate policies preserve Global and Per User scope and immutable versions', () => {
  const db = createDatabase();
  try {
    insertGlobalPolicy(db, { version: 1 });
    insertGlobalPolicy(db, { version: 2, mode: 'BATCH_QUOTA', batchSize: 25000 });

    db.prepare(`
      INSERT INTO admin_winrate_policy_versions (
        id,scope,target_user_id,policy_version,target_winrate_percent,
        policy_state,distribution_mode,batch_size,effective_at,
        actor_user_id,reason,request_id
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      'user-policy-1','PER_USER','member-1',1,25,'ACTIVE',null,null,
      '2026-12-14T00:00:00.000Z','admin-1','User override','user-policy-1'
    );

    assert.throws(() => db.prepare('UPDATE admin_winrate_policy_versions SET target_winrate_percent=99 WHERE id=?').run('global-1'), /immutable/);
    assert.throws(() => db.prepare('DELETE FROM admin_winrate_policy_versions WHERE id=?').run('user-policy-1'), /immutable/);
    assert.throws(() => insertGlobalPolicy(db, { version: 1 }), /UNIQUE constraint failed/);
    assert.equal(db.prepare("SELECT target_winrate_percent FROM admin_winrate_policy_versions WHERE scope='PER_USER' AND target_user_id='member-1'").get().target_winrate_percent, 25);
  } finally {
    db.close();
  }
});

test('Koin round constraints enforce approved stake, duration, snapshots and two terminal outcomes', () => {
  const db = createDatabase();
  try {
    insertGlobalPolicy(db);
    const insertRound = db.prepare(`
      INSERT INTO koin_rounds (
        id,user_id,request_id,asset_symbol,direction,stake_cents,duration_seconds,
        round_state,outcome,planned_outcome,outcome_draw_basis_points,rng_algorithm,
        planned_payout_factor_basis_points,policy_scope,effective_winrate_percent,policy_version,
        global_policy_version,user_policy_version,distribution_mode,batch_id,
        batch_slot_number,outcome_ticket_hash,policy_effective_at,ends_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `);
    insertRound.run(
      'round-1','member-1','request-round-1','XAUUSD','NAIK',10000,15,
      'ACTIVE',null,'KALAH',5000,'WEB_CRYPTO_UNIFORM_10000_V1',null,'GLOBAL',65,1,1,null,'PROBABILITY',null,null,
      'ticket-hash-1','2026-12-14T00:00:00.000Z','2026-12-14T00:00:15.000Z'
    );

    assert.throws(() => insertRound.run(
      'round-invalid-stake','member-1','request-round-invalid','XAUUSD','NAIK',9999,15,
      'ACTIVE',null,'KALAH',5000,'WEB_CRYPTO_UNIFORM_10000_V1',null,'GLOBAL',65,1,1,null,'PROBABILITY',null,null,
      'ticket-hash-invalid','2026-12-14T00:00:00.000Z','2026-12-14T00:00:15.000Z'
    ), /CHECK constraint failed/);
    assert.throws(() => insertRound.run(
      'round-invalid-duration','member-1','request-round-duration','XAUUSD','NAIK',10000,120,
      'ACTIVE',null,'KALAH',5000,'WEB_CRYPTO_UNIFORM_10000_V1',null,'GLOBAL',65,1,1,null,'PROBABILITY',null,null,
      'ticket-hash-duration','2026-12-14T00:00:00.000Z','2026-12-14T00:00:15.000Z'
    ), /CHECK constraint failed/);
    assert.throws(() => insertRound.run(
      'round-invalid-outcome','member-1','request-round-outcome','XAUUSD','NAIK',10000,15,
      'SETTLED','DRAW','KALAH',5000,'WEB_CRYPTO_UNIFORM_10000_V1',null,'GLOBAL',65,1,1,null,'PROBABILITY',null,null,
      'ticket-hash-outcome','2026-12-14T00:00:00.000Z','2026-12-14T00:00:15.000Z'
    ), /CHECK constraint failed/);

    assert.throws(() => db.prepare('UPDATE koin_rounds SET policy_version=2 WHERE id=?').run('round-1'), /Invalid or repeated Koin round state transition|snapshot is immutable/);
    assert.throws(() => db.prepare('DELETE FROM koin_rounds WHERE id=?').run('round-1'), /cannot be deleted/);
  } finally {
    db.close();
  }
});

test('Koin reservation and round can reach only one terminal settlement', () => {
  const db = createDatabase();
  try {
    insertGlobalPolicy(db);
    insertLedger(db, {
      id:'provision-before-round',userId:'member-1',actorId:'admin-1',actorRole:'admin',
      eventType:'ADMIN_PROVISION_CREDIT',availableDelta:10000,reservedDelta:0,
      availableBefore:0,availableAfter:10000,reservedBefore:0,reservedAfter:0,
      referenceType:'ADMIN_PROVISION',referenceId:'provision-round-1',
      idempotencyKey:'provision-before-round-1',reason:'Round test balance'
    });

    db.prepare(`
      INSERT INTO koin_rounds (
        id,user_id,request_id,asset_symbol,direction,stake_cents,duration_seconds,
        round_state,outcome,planned_outcome,outcome_draw_basis_points,rng_algorithm,
        planned_payout_factor_basis_points,policy_scope,effective_winrate_percent,policy_version,
        global_policy_version,user_policy_version,distribution_mode,batch_id,
        batch_slot_number,outcome_ticket_hash,policy_effective_at,ends_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      'round-settle','member-1','request-settle-1','XAUUSD','TURUN',10000,15,
      'ACTIVE',null,'MENANG',6500,'WEB_CRYPTO_UNIFORM_10000_V1',9000,'GLOBAL',65,1,1,null,'PROBABILITY',null,null,
      'ticket-hash-settle','2026-12-14T00:00:00.000Z','2026-12-14T00:00:15.000Z'
    );

    db.prepare(`
      INSERT INTO koin_reservations(id,round_id,user_id,amount_cents,reservation_state)
      VALUES ('reservation-1','round-settle','member-1',10000,'RESERVED')
    `).run();
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_reservations').get().count, 1, 'reservation insert persists');

    insertLedger(db, {
      id:'reserve-ledger-1',userId:'member-1',actorId:'member-1',actorRole:'member',
      eventType:'ROUND_RESERVATION',availableDelta:-10000,reservedDelta:10000,
      availableBefore:10000,availableAfter:0,reservedBefore:0,reservedAfter:10000,
      referenceType:'ROUND',referenceId:'round-settle',
      idempotencyKey:'round-settle-reserve',reason:''
    });

    insertLedger(db, {
      id:'settlement-ledger-1',userId:'member-1',actorId:'system',actorRole:'system',
      eventType:'ROUND_SETTLEMENT_WIN',availableDelta:19000,reservedDelta:-10000,
      availableBefore:0,availableAfter:19000,reservedBefore:10000,reservedAfter:0,
      referenceType:'ROUND',referenceId:'round-settle',
      idempotencyKey:'round-settle-win',reason:''
    });
    db.prepare(`
      UPDATE koin_reservations
      SET reservation_state='RELEASED',terminal_ledger_id=?,settled_at=?
      WHERE id=?
    `).run('settlement-ledger-1','2026-12-14T00:00:15.000Z','reservation-1');
    db.prepare(`
      UPDATE koin_rounds
      SET round_state='SETTLED',outcome='MENANG',payout_factor_basis_points=9000,
          win_value_cents=9000,payout_cents=19000,settled_at=?,settlement_ledger_id=?
      WHERE id=?
    `).run('2026-12-14T00:00:15.000Z','settlement-ledger-1','round-settle');
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_reservations').get().count, 1);
    assert.deepEqual({ ...db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get('member-1') }, { available_cents:19000,reserved_cents:0 });

    const settled = db.prepare('SELECT round_state,outcome,payout_cents FROM koin_rounds WHERE id=?').get('round-settle');
    assert.deepEqual({ ...settled }, { round_state:'SETTLED',outcome:'MENANG',payout_cents:19000 });
    const reservations = db.prepare('SELECT id,round_id,reservation_state FROM koin_reservations').all();
    assert.equal(reservations.length, 1);
    assert.equal(reservations[0].id, 'reservation-1');
    assert.equal(reservations[0].reservation_state, 'RELEASED');
    const reservationTrigger = db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_reservations_terminal_locked'").get();
    assert.ok(reservationTrigger?.sql);
    assert.throws(() => db.exec("UPDATE koin_reservations SET reservation_state='CONSUMED',terminal_ledger_id='settlement-ledger-1',settled_at='2026-12-14T00:00:16.000Z' WHERE round_id='round-settle'"), /Koin reservation terminal state is immutable/);
    assert.throws(() => db.prepare("UPDATE koin_rounds SET outcome='KALAH' WHERE id=?").run('round-settle'), /Koin round settlement is immutable/);
  } finally {
    db.close();
  }
});
