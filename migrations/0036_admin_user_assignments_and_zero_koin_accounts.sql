-- BINER v1.1 Revisi 6
-- Exclusive one-Admin-to-one-Member assignment history and initial zero-Koin accounts.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS admin_user_assignments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  admin_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','RELEASED')),
  assigned_at TEXT NOT NULL,
  released_at TEXT,
  release_reason TEXT,
  released_by_role TEXT,
  released_by_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  CHECK (
    (status='ACTIVE' AND released_at IS NULL AND release_reason IS NULL
      AND released_by_role IS NULL AND released_by_id IS NULL)
    OR
    (status='RELEASED' AND released_at IS NOT NULL AND length(trim(release_reason))>=5
      AND released_by_role='owner' AND released_by_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_admin_user_one_active_assignment
  ON admin_user_assignments(user_id)
  WHERE status='ACTIVE';

CREATE INDEX IF NOT EXISTS ix_admin_user_assignment_admin_status
  ON admin_user_assignments(admin_id,status,user_id);

CREATE INDEX IF NOT EXISTS ix_admin_user_assignment_history
  ON admin_user_assignments(user_id,assigned_at DESC);

CREATE TRIGGER IF NOT EXISTS admin_user_assignment_validate_insert
BEFORE INSERT ON admin_user_assignments
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM users
    WHERE id=NEW.admin_id AND role='admin' AND status='ACTIVE'
  ) THEN RAISE(ABORT,'ADMIN_ASSIGNMENT_ADMIN_INVALID') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM users
    WHERE id=NEW.user_id AND role='user' AND status='ACTIVE'
  ) THEN RAISE(ABORT,'ADMIN_ASSIGNMENT_USER_INVALID') END;
  SELECT CASE WHEN NEW.status<>'ACTIVE'
    THEN RAISE(ABORT,'ADMIN_ASSIGNMENT_MUST_START_ACTIVE') END;
END;

-- Assignment records are history. Only ACTIVE -> RELEASED is allowed.
CREATE TRIGGER IF NOT EXISTS admin_user_assignment_validate_release
BEFORE UPDATE ON admin_user_assignments
WHEN OLD.status<>'ACTIVE'
  OR NEW.status<>'RELEASED'
  OR NEW.id IS NOT OLD.id
  OR NEW.user_id IS NOT OLD.user_id
  OR NEW.admin_id IS NOT OLD.admin_id
  OR NEW.assigned_at IS NOT OLD.assigned_at
  OR NEW.released_at IS NULL
  OR length(trim(COALESCE(NEW.release_reason,'')))<5
  OR NEW.released_by_role IS NOT 'owner'
  OR NEW.released_by_id IS NULL
BEGIN
  SELECT RAISE(ABORT,'ADMIN_ASSIGNMENT_HISTORY_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS admin_user_assignment_no_delete
BEFORE DELETE ON admin_user_assignments
BEGIN
  SELECT RAISE(ABORT,'ADMIN_ASSIGNMENT_HISTORY_IMMUTABLE');
END;

-- A Member starts with a zero-balance Koin account. This is not provisioning
-- or credit; only a positive Admin PROVISION operation can add Koin.
INSERT OR IGNORE INTO koin_accounts(user_id,available_cents,reserved_cents)
SELECT id,0,0 FROM users WHERE role='user';

CREATE TRIGGER IF NOT EXISTS users_create_zero_koin_account
AFTER INSERT ON users
WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO koin_accounts(user_id,available_cents,reserved_cents)
  VALUES(NEW.id,0,0);
END;
