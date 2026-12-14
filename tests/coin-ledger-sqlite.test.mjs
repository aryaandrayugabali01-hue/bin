import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';

const migration = readFileSync(new URL('../migrations/0023_coin_ledger_foundation.sql', import.meta.url), 'utf8');

function createDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      status TEXT NOT NULL
    );
    CREATE TABLE idempotency_requests (
      user_id TEXT NOT NULL REFERENCES users(id),
      operation TEXT NOT NULL,
      idempotency_key TEXT NOT NULL,
      request_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PROCESSING',
      response_json TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      completed_at TEXT,
      PRIMARY KEY(user_id, operation, idempotency_key)
    );
    CREATE TABLE audit_logs (
      id TEXT PRIMARY KEY,
      actor_user_id TEXT REFERENCES users(id),
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    INSERT INTO users VALUES
      ('admin-1', 'admin', 'ACTIVE'),
      ('member-1', 'user', 'ACTIVE'),
      ('member-2', 'user', 'FROZEN'),
      ('owner-1', 'owner', 'ACTIVE');
  `);
  db.exec(migration);
  return db;
}

function creditStatements(db, {
  admin = 'admin-1',
  target = 'member-1',
  key = 'manual-credit-key-0001',
  amount = 1000,
  reason = 'Test credit',
  hash = 'payload-hash'
} = {}) {
  const creditId = 'credit-' + key;
  const auditId = 'audit-' + key;
  const operation = 'ADMIN_KOIN_CREDIT';
  const now = '2026-12-14T00:00:00.000Z';
  const amountKoin = `${Math.floor(amount / 100)}.${String(amount % 100).padStart(2, '0')}`;
  const statements = [
    db.prepare("INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status) SELECT ?,?,?,?,'PROCESSING' WHERE EXISTS(SELECT 1 FROM users WHERE id=? AND role='admin' AND status='ACTIVE') AND EXISTS(SELECT 1 FROM users WHERE id=? AND role='user' AND status='ACTIVE') AND EXISTS(SELECT 1 FROM coin_accounts WHERE user_id=?)"),
    db.prepare("INSERT INTO coin_ledger(id,user_id,event_type,available_delta_subunits,reserved_delta_subunits,reference_type,reference_id,idempotency_key,actor_user_id,reason,created_at) SELECT ?,?,'ADMIN_CREDIT',?,0,'ADMIN_KOIN_CREDIT',?,?,?,?,? WHERE changes()=1"),
    db.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ADMIN_CREDIT','COIN_ACCOUNT',?,? WHERE changes()=1"),
    db.prepare("UPDATE idempotency_requests SET status='COMPLETED', response_json=(SELECT json_object('ok',json('true'),'credit',json_object('id',?,'memberId',?,'amountKoin',?,'reason',?,'createdAt',?),'account',json_object('availableKoin',CAST(a.available_subunits/100 AS TEXT)||'.'||printf('%02d',a.available_subunits%100),'reservedKoin',CAST(a.reserved_subunits/100 AS TEXT)||'.'||printf('%02d',a.reserved_subunits%100))) FROM coin_accounts a WHERE a.user_id=?), completed_at=? WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING' AND changes()=1 AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=?) AND EXISTS(SELECT 1 FROM audit_logs WHERE id=?)")
  ];
  const params = [
    [admin, operation, key, hash, admin, target, target],
    [creditId, target, amount, creditId, 'ADMIN:' + admin + ':' + key, admin, reason, now],
    [auditId, admin, target, JSON.stringify({ memberId: target, amountSubunits: amount, reason, ledgerId: creditId })],
    [creditId, target, amountKoin, reason, now, target, now, admin, operation, key, creditId, auditId]
  ];
  return { statements, params };
}

function runAtomicBatch(db, batch) {
  db.exec('BEGIN');
  try {
    const results = batch.statements.map((statement, index) => statement.run(...batch.params[index]));
    db.exec('COMMIT');
    return results.map(result => result.changes);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

test('migration provisions all existing Members and future Members at exactly zero', () => {
  const db = createDatabase();
  const accounts = db.prepare('SELECT user_id,available_subunits,reserved_subunits FROM coin_accounts ORDER BY user_id').all();
  assert.deepEqual(accounts.map(row => row.user_id), ['member-1', 'member-2']);
  assert.ok(accounts.every(row => row.available_subunits === 0 && row.reserved_subunits === 0));
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM coin_accounts WHERE user_id='owner-1'").get().count, 0);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM coin_accounts WHERE user_id='admin-1'").get().count, 0);
  db.prepare("INSERT INTO users VALUES ('member-new','user','ACTIVE')").run();
  const created = db.prepare("SELECT available_subunits,reserved_subunits FROM coin_accounts WHERE user_id='member-new'").get();
  assert.equal(created.available_subunits, 0);
  assert.equal(created.reserved_subunits, 0);
  db.close();
});

test('Admin credit SQL batch commits ledger, projection, audit and idempotency together', () => {
  const db = createDatabase();
  const batch = creditStatements(db);
  assert.deepEqual(runAtomicBatch(db, batch), [1, 1, 1, 1]);
  const account = db.prepare("SELECT available_subunits,reserved_subunits FROM coin_accounts WHERE user_id='member-1'").get();
  assert.equal(account.available_subunits, 1000);
  assert.equal(account.reserved_subunits, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM coin_ledger').get().count, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM audit_logs').get().count, 1);
  const saved = db.prepare('SELECT status,response_json FROM idempotency_requests').get();
  assert.equal(saved.status, 'COMPLETED');
  const response = JSON.parse(saved.response_json);
  assert.equal(response.ok, true);
  assert.equal(response.account.availableKoin, '10.00');
  assert.equal(response.account.reservedKoin, '0.00');
  db.close();
});

test('same Admin idempotency key cannot issue a second credit or change its payload', () => {
  const db = createDatabase();
  const first = creditStatements(db);
  runAtomicBatch(db, first);
  const accountBefore = db.prepare("SELECT available_subunits FROM coin_accounts WHERE user_id='member-1'").get().available_subunits;
  assert.throws(() => runAtomicBatch(db, first), /UNIQUE constraint failed/);
  const stored = db.prepare('SELECT request_hash,status FROM idempotency_requests').get();
  assert.equal(stored.request_hash, 'payload-hash');
  assert.equal(stored.status, 'COMPLETED');
  assert.notEqual(stored.request_hash, 'different-payload-hash');
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM coin_ledger').get().count, 1);
  assert.equal(db.prepare("SELECT available_subunits FROM coin_accounts WHERE user_id='member-1'").get().available_subunits, accountBefore);
  db.close();
});

test('round win and loss events preserve available/reserved accounting and reconcile', () => {
  const db = createDatabase();
  runAtomicBatch(db, creditStatements(db));
  const append = db.prepare('INSERT INTO coin_ledger(id,user_id,event_type,available_delta_subunits,reserved_delta_subunits,idempotency_key,reason) VALUES(?,?,?,?,?,?,?)');
  append.run('reserve-win', 'member-1', 'ROUND_RESERVE', -1000, 1000, 'reserve-win', 'reserve');
  append.run('win-principal', 'member-1', 'ROUND_WIN_PRINCIPAL', 1000, -1000, 'win-principal', 'return principal');
  append.run('win-profit', 'member-1', 'ROUND_WIN_PROFIT', 900, 0, 'win-profit', 'winning profit');
  append.run('reserve-loss', 'member-1', 'ROUND_RESERVE', -500, 500, 'reserve-loss', 'reserve');
  append.run('round-loss', 'member-1', 'ROUND_LOSS', 0, -500, 'round-loss', 'loss');
  const account = db.prepare("SELECT available_subunits,reserved_subunits FROM coin_accounts WHERE user_id='member-1'").get();
  assert.equal(account.available_subunits, 1400);
  assert.equal(account.reserved_subunits, 0);
  const reconciliation = db.prepare("SELECT * FROM coin_account_reconciliation WHERE user_id='member-1'").get();
  assert.equal(reconciliation.projected_available_subunits, reconciliation.ledger_available_subunits);
  assert.equal(reconciliation.projected_reserved_subunits, reconciliation.ledger_reserved_subunits);
  db.close();
});

test('ledger rejects overdraft and immutable history cannot be updated or deleted', () => {
  const db = createDatabase();
  runAtomicBatch(db, creditStatements(db));
  const append = db.prepare('INSERT INTO coin_ledger(id,user_id,event_type,available_delta_subunits,reserved_delta_subunits,idempotency_key,reason) VALUES(?,?,?,?,?,?,?)');
  assert.throws(() => append.run('overdraw', 'member-1', 'ROUND_RESERVE', -1001, 1001, 'overdraw', 'must fail'), /coin account missing or balance invariant failed/);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM coin_ledger WHERE id='overdraw'").get().count, 0);
  assert.throws(() => db.prepare("UPDATE coin_ledger SET reason='tampered' WHERE id='credit-manual-credit-key-0001'").run(), /immutable/);
  assert.throws(() => db.prepare("DELETE FROM coin_ledger WHERE id='credit-manual-credit-key-0001'").run(), /immutable/);
  assert.equal(db.prepare("SELECT available_subunits FROM coin_accounts WHERE user_id='member-1'").get().available_subunits, 1000);
  db.close();
});

test('a failed audit insert rolls back the entire manual credit batch', () => {
  const db = createDatabase();
  db.exec("CREATE TRIGGER reject_koin_audit BEFORE INSERT ON audit_logs WHEN NEW.action='KOIN_ADMIN_CREDIT' BEGIN SELECT RAISE(ABORT,'forced audit failure'); END;");
  const batch = creditStatements(db);
  assert.throws(() => runAtomicBatch(db, batch), /forced audit failure/);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM idempotency_requests').get().count, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM coin_ledger').get().count, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM audit_logs').get().count, 0);
  assert.equal(db.prepare("SELECT available_subunits FROM coin_accounts WHERE user_id='member-1'").get().available_subunits, 0);
  db.close();
});


test('subunit storage rejects fractional REAL values in accounts and ledger deltas', () => {
  const db = createDatabase();
  assert.throws(() => db.prepare("UPDATE coin_accounts SET available_subunits=0.5 WHERE user_id='member-1'").run(), /CHECK constraint failed/);
  assert.throws(() => db.prepare("INSERT INTO coin_ledger(id,user_id,event_type,available_delta_subunits,reserved_delta_subunits,idempotency_key,actor_user_id,reason) VALUES('fractional','member-1','ADMIN_CREDIT',0.5,0,'fractional','admin-1','invalid')").run(), /CHECK constraint failed/);
  db.close();
});

test('INSERT OR REPLACE cannot rewrite an existing immutable ledger event', () => {
  const db = createDatabase();
  runAtomicBatch(db, creditStatements(db));
  assert.throws(() => db.prepare("INSERT OR REPLACE INTO coin_ledger(id,user_id,event_type,available_delta_subunits,reserved_delta_subunits,idempotency_key,actor_user_id,reason) VALUES('credit-manual-credit-key-0001','member-1','ADMIN_CREDIT',999999,0,'manual-credit-key-0001','admin-1','replacement')").run(), /duplicate identity or idempotency key/);
  assert.equal(db.prepare("SELECT available_delta_subunits,reason FROM coin_ledger WHERE id='credit-manual-credit-key-0001'").get().available_delta_subunits, 1000);
  assert.equal(db.prepare("SELECT available_subunits FROM coin_accounts WHERE user_id='member-1'").get().available_subunits, 1000);
  db.close();
});

test('Member role promotion removes only an empty Koin account and blocks funded/history accounts', () => {
  const db = createDatabase();
  db.prepare("UPDATE users SET role='owner' WHERE id='member-2'").run();
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM coin_accounts WHERE user_id='member-2'").get().count, 0);
  runAtomicBatch(db, creditStatements(db));
  assert.throws(() => db.prepare("UPDATE users SET role='owner' WHERE id='member-1'").run(), /cannot change Member role while Koin account has balance or ledger history/);
  assert.equal(db.prepare("SELECT role FROM users WHERE id='member-1'").get().role, 'user');
  assert.equal(db.prepare("SELECT available_subunits FROM coin_accounts WHERE user_id='member-1'").get().available_subunits, 1000);
  db.close();
});

test('ledger cannot create an event for an Admin or Owner without a Koin account', () => {
  const db = createDatabase();
  assert.throws(() => db.prepare("INSERT INTO coin_ledger(id,user_id,event_type,available_delta_subunits,reserved_delta_subunits,idempotency_key,actor_user_id,reason) VALUES('admin-ledger','admin-1','ADMIN_CREDIT',100,0,'admin-ledger','admin-1','invalid target')").run(), /FOREIGN KEY constraint failed/);
  db.close();
});
