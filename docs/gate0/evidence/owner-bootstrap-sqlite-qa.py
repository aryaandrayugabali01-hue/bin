import sqlite3, tempfile, os, json, threading

# Reproduces the Owner bootstrap SQL from PR #62 against the live production
# sqlite_master schema captured read-only on 2026-12-15. Uses synthetic rows only.
SCHEMA = r'''
PRAGMA foreign_keys=ON;
CREATE TABLE users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL, password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin','owner')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','FROZEN','CLOSED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  phone TEXT, invite_code_used TEXT NOT NULL DEFAULT '', bank TEXT,
  account_number TEXT, account_name TEXT,
  is_verified INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0,1))
);
CREATE TABLE owner_guard (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  owner_user_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY, actor_user_id TEXT REFERENCES users(id),
  action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE auth_attempts (
  key TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at INTEGER NOT NULL, blocked_until INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE auth_identities (user_id TEXT, provider TEXT, email TEXT);
'''

GUARD_SQL = """INSERT INTO owner_guard(singleton_id,owner_user_id)
SELECT 1,? WHERE EXISTS (SELECT 1 FROM users WHERE id=? AND role='user' AND status='ACTIVE')
AND NOT EXISTS (SELECT 1 FROM users WHERE role='owner')
ON CONFLICT(singleton_id) DO NOTHING"""
PROMOTE_SQL = """UPDATE users SET role='owner',updated_at=?
WHERE id=? AND role='user' AND status='ACTIVE'
AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=?)
AND NOT EXISTS (SELECT 1 FROM users WHERE role='owner')"""
SESSION_SQL = """INSERT INTO sessions (token_hash,user_id,expires_at)
SELECT ?,?,? WHERE changes()=1 AND EXISTS (
  SELECT 1 FROM users WHERE id=? AND role='owner' AND status='ACTIVE'
  AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=?)
)"""
AUDIT_SQL = """INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json)
SELECT ?,?,?,?,?,? WHERE changes()=1"""
DELETE_MEMBER_SQL = "DELETE FROM sessions WHERE token_hash=? AND user_id=? AND changes()=1"


def fresh_db():
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript(SCHEMA)
    return db


def add_user(db, uid, role='user'):
    db.execute(
        'INSERT INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,?,?,?)',
        (uid, uid + '@example.invalid', uid, 'qa-hash', role, 'ACTIVE')
    )


def bootstrap(db, uid, member_hash, owner_hash):
    db.commit()
    now = '2026-12-15T00:00:00.000Z'
    expires = '2026-12-15T04:00:00.000Z'
    db.execute('BEGIN IMMEDIATE')
    changes = []
    try:
        db.execute(GUARD_SQL, (uid, uid))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.execute(PROMOTE_SQL, (now, uid, uid))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.execute(SESSION_SQL, (owner_hash, uid, expires, uid, uid))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.execute(AUDIT_SQL, ('audit-' + uid, uid, 'OWNER_BOOTSTRAPPED', 'USER', uid, '{}'))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.execute(DELETE_MEMBER_SQL, (member_hash, uid))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.commit()
        return changes
    except Exception:
        db.rollback()
        raise


def recovery(db, uid, member_hash, owner_hash):
    db.commit()
    db.execute('BEGIN IMMEDIATE')
    changes = []
    try:
        db.execute(SESSION_SQL, (owner_hash, uid, '2026-12-15T04:00:00.000Z', uid, uid))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.execute(AUDIT_SQL, ('recovery-' + uid, uid, 'OWNER_SESSION_RECOVERED', 'USER', uid, '{}'))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.execute(DELETE_MEMBER_SQL, (member_hash, uid))
        changes.append(db.execute('SELECT changes()').fetchone()[0])
        db.commit()
        return changes
    except Exception:
        db.rollback()
        raise


def owner_session_allowed(db, token_hash):
    return db.execute("""SELECT u.id FROM sessions s JOIN users u ON u.id=s.user_id
      WHERE s.token_hash=? AND s.expires_at>? AND u.status='ACTIVE'
      AND (u.role<>'owner' OR EXISTS (
        SELECT 1 FROM owner_guard g WHERE g.singleton_id=1 AND g.owner_user_id=u.id
      ))""", (token_hash, '2026-12-14T23:59:59.999Z')).fetchone() is not None


def admit_dual(db, keys, now):
    sources = ' UNION ALL '.join(['SELECT ? AS key' for _ in keys])
    placeholders = ','.join(['?' for _ in keys])
    sql = ("INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until) "
      f"SELECT key,1,?,0 FROM ({sources}) "
      f"WHERE NOT EXISTS (SELECT 1 FROM auth_attempts WHERE key IN ({placeholders}) "
      "AND (blocked_until > ? OR (window_started_at >= ? - 900 AND attempts >= 8))) "
      "ON CONFLICT(key) DO UPDATE SET "
      "attempts=CASE WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN 1 ELSE auth_attempts.attempts+1 END, "
      "window_started_at=CASE WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN excluded.window_started_at ELSE auth_attempts.window_started_at END, "
      "blocked_until=CASE WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN 0 WHEN auth_attempts.attempts+1 >= 8 THEN excluded.window_started_at+900 ELSE auth_attempts.blocked_until END "
      "WHERE auth_attempts.blocked_until <= excluded.window_started_at "
      "AND (excluded.window_started_at-auth_attempts.window_started_at > 900 OR auth_attempts.attempts < 8) "
      "RETURNING key,attempts,blocked_until")
    return {row[0] for row in db.execute(sql, [now, *keys, *keys, now, now]).fetchall()}


results = {}

# 1. Happy path: singleton, promotion, Owner session, audit, Member session rotation.
db = fresh_db()
add_user(db, 'member-a')
db.execute('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)',
           ('member-a-cookie', 'member-a', '2026-12-16T00:00:00Z'))
changes = bootstrap(db, 'member-a', 'member-a-cookie', 'owner-a-cookie')
assert db.execute("SELECT role FROM users WHERE id='member-a'").fetchone()[0] == 'owner'
assert db.execute("SELECT owner_user_id FROM owner_guard WHERE singleton_id=1").fetchone()[0] == 'member-a'
assert db.execute("SELECT COUNT(*) FROM sessions WHERE token_hash='owner-a-cookie'").fetchone()[0] == 1
assert db.execute("SELECT COUNT(*) FROM sessions WHERE token_hash='member-a-cookie'").fetchone()[0] == 0
assert db.execute("SELECT COUNT(*) FROM audit_logs WHERE action='OWNER_BOOTSTRAPPED'").fetchone()[0] == 1
assert owner_session_allowed(db, 'owner-a-cookie')
results['happy_path'] = {'PASS': True, 'statement_changes': changes}

# 2. A second Member loses the singleton race and keeps the original Member session.
db = fresh_db()
add_user(db, 'member-a')
add_user(db, 'member-b')
for uid in ('member-a', 'member-b'):
    db.execute('INSERT INTO sessions VALUES(?,?,?,CURRENT_TIMESTAMP)',
               (uid + '-cookie', uid, '2026-12-16T00:00:00Z'))
bootstrap(db, 'member-a', 'member-a-cookie', 'owner-a-cookie')
changes = bootstrap(db, 'member-b', 'member-b-cookie', 'owner-b-cookie')
assert db.execute("SELECT COUNT(*) FROM users WHERE role='owner'").fetchone()[0] == 1
assert db.execute("SELECT owner_user_id FROM owner_guard WHERE singleton_id=1").fetchone()[0] == 'member-a'
assert db.execute("SELECT role FROM users WHERE id='member-b'").fetchone()[0] == 'user'
assert db.execute("SELECT COUNT(*) FROM sessions WHERE token_hash='member-b-cookie'").fetchone()[0] == 1
assert db.execute("SELECT COUNT(*) FROM sessions WHERE token_hash='owner-b-cookie'").fetchone()[0] == 0
results['race_loser'] = {'PASS': True, 'statement_changes': changes}

# 3. Audit failure aborts the complete transaction and preserves the Member session.
db = fresh_db()
add_user(db, 'member-a')
db.execute('INSERT INTO sessions VALUES(?,?,?,CURRENT_TIMESTAMP)',
           ('member-a-cookie', 'member-a', '2026-12-16T00:00:00Z'))
db.executescript("CREATE TRIGGER fail_audit BEFORE INSERT ON audit_logs BEGIN SELECT RAISE(ABORT,'synthetic audit failure'); END;")
try:
    bootstrap(db, 'member-a', 'member-a-cookie', 'owner-a-cookie')
    raise AssertionError('audit failure did not abort transaction')
except sqlite3.IntegrityError:
    pass
assert db.execute("SELECT role FROM users WHERE id='member-a'").fetchone()[0] == 'user'
assert db.execute('SELECT COUNT(*) FROM owner_guard').fetchone()[0] == 0
assert db.execute("SELECT COUNT(*) FROM sessions WHERE token_hash='member-a-cookie'").fetchone()[0] == 1
assert db.execute("SELECT COUNT(*) FROM sessions WHERE token_hash='owner-a-cookie'").fetchone()[0] == 0
assert db.execute('SELECT COUNT(*) FROM audit_logs').fetchone()[0] == 0
results['audit_failure_atomic_rollback'] = {'PASS': True, 'guard_rows': 0, 'member_session_retained': True}

# 4. Owner session lookup requires the exact singleton guard binding.
db = fresh_db()
add_user(db, 'owner-a', 'owner')
add_user(db, 'owner-b', 'owner')
db.execute('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)', ('owner-b',))
for uid in ('owner-a', 'owner-b'):
    db.execute('INSERT INTO sessions VALUES(?,?,?,CURRENT_TIMESTAMP)',
               (uid + '-cookie', uid, '2026-12-16T00:00:00Z'))
assert not owner_session_allowed(db, 'owner-a-cookie')
assert owner_session_allowed(db, 'owner-b-cookie')
results['owner_guard_binding'] = {'PASS': True, 'mismatched_owner_rejected': True}

# 5. A guarded Owner can recover a new Owner cookie from a surviving Member-cookie session.
db = fresh_db()
add_user(db, 'owner-a', 'owner')
db.execute('INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?)', ('owner-a',))
db.execute('INSERT INTO sessions VALUES(?,?,?,CURRENT_TIMESTAMP)',
           ('member-cookie-after-promotion', 'owner-a', '2026-12-16T00:00:00Z'))
changes = recovery(db, 'owner-a', 'member-cookie-after-promotion', 'owner-recovered-cookie')
assert owner_session_allowed(db, 'owner-recovered-cookie')
assert db.execute("SELECT COUNT(*) FROM sessions WHERE token_hash='member-cookie-after-promotion'").fetchone()[0] == 0
assert db.execute("SELECT COUNT(*) FROM audit_logs WHERE action='OWNER_SESSION_RECOVERED'").fetchone()[0] == 1
results['owner_session_recovery'] = {'PASS': True, 'statement_changes': changes}

# 6. Two independent SQLite connections race concurrently; only one Member is promoted.
fd, db_path = tempfile.mkstemp(prefix='biner-owner-race-', suffix='.sqlite')
os.close(fd)
setup = sqlite3.connect(db_path)
setup.execute('PRAGMA foreign_keys=ON')
setup.executescript(SCHEMA)
add_user(setup, 'member-a')
add_user(setup, 'member-b')
for uid in ('member-a', 'member-b'):
    setup.execute('INSERT INTO sessions VALUES(?,?,?,CURRENT_TIMESTAMP)',
                  (uid + '-cookie', uid, '2026-12-16T00:00:00Z'))
setup.commit()
setup.close()
barrier = threading.Barrier(2)
concurrent_results = []
errors = []


def concurrent_bootstrap(uid):
    conn = sqlite3.connect(db_path, timeout=10, isolation_level=None)
    conn.execute('PRAGMA foreign_keys=ON')
    try:
        barrier.wait(timeout=5)
        conn.execute('BEGIN IMMEDIATE')
        now = '2026-12-15T00:00:00.000Z'
        expires = '2026-12-15T04:00:00.000Z'
        conn.execute(GUARD_SQL, (uid, uid))
        guard_changes = conn.execute('SELECT changes()').fetchone()[0]
        conn.execute(PROMOTE_SQL, (now, uid, uid))
        promote_changes = conn.execute('SELECT changes()').fetchone()[0]
        conn.execute(SESSION_SQL, ('owner-' + uid + '-cookie', uid, expires, uid, uid))
        session_changes = conn.execute('SELECT changes()').fetchone()[0]
        conn.execute(AUDIT_SQL, ('audit-' + uid, uid, 'OWNER_BOOTSTRAPPED', 'USER', uid, '{}'))
        audit_changes = conn.execute('SELECT changes()').fetchone()[0]
        conn.execute(DELETE_MEMBER_SQL, (uid + '-cookie', uid))
        delete_changes = conn.execute('SELECT changes()').fetchone()[0]
        conn.commit()
        concurrent_results.append({'user': uid, 'changes': [
            guard_changes, promote_changes, session_changes, audit_changes, delete_changes
        ]})
    except Exception as exc:
        conn.rollback()
        errors.append(str(exc))
    finally:
        conn.close()


threads = [threading.Thread(target=concurrent_bootstrap, args=(uid,))
           for uid in ('member-a', 'member-b')]
for thread in threads:
    thread.start()
for thread in threads:
    thread.join()
check = sqlite3.connect(db_path)
owners = check.execute("SELECT id FROM users WHERE role='owner'").fetchall()
guard = check.execute('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1').fetchone()
owner_sessions = check.execute("SELECT COUNT(*) FROM sessions WHERE token_hash LIKE 'owner-%-cookie'").fetchone()[0]
losing_members = check.execute("SELECT COUNT(*) FROM sessions WHERE user_id IN ('member-a','member-b') AND token_hash LIKE 'member-%-cookie'").fetchone()[0]
assert not errors, errors
assert len(owners) == 1 and guard[0] == owners[0][0]
assert owner_sessions == 1 and losing_members == 1
results['concurrent_two_member_bootstrap'] = {
    'PASS': True, 'owner_count': 1, 'guard_matches_owner': True,
    'owner_sessions': owner_sessions, 'losing_member_sessions_retained': losing_members
}
check.close()
os.unlink(db_path)

# 7. The exact dual IP+Member rate-limit SQL admits 8, blocks the 9th, and resets after 15m.
db = fresh_db()
keys = ['owner-bootstrap:ip:192.0.2.1', 'owner-bootstrap:user:member-a']
for attempt in range(8):
    assert set(keys).issubset(admit_dual(db, keys, 1000 + attempt))
assert admit_dual(db, keys, 1008) == set()
assert admit_dual(db, ['owner-bootstrap:ip:192.0.2.99', keys[1]], 1009) == set()
assert set(keys).issubset(admit_dual(db, keys, 1908))
rate_rows = db.execute('SELECT key,attempts,blocked_until FROM auth_attempts ORDER BY key').fetchall()
assert all(row[1] == 1 and row[2] == 0 for row in rate_rows)
results['dual_ip_member_rate_limit'] = {
    'PASS': True, 'first_eight_admitted': True, 'ninth_blocked': True,
    'ip_rotation_blocked_by_member_key': True, 'window_reset_after_900s': True
}

print(json.dumps({
    'schema_source': 'live production sqlite_master DDL captured via SELECT-only',
    'database': 'local SQLite QA only; no production connection',
    'tests': results,
    'passed': len(results),
    'failed': 0,
    'production_rows_written': 0,
    'production_changed_db': False
}, indent=2))
