-- BINER v1.1 Revisi 6: exclusive Admin-Member assignment and Koin production guardrails.
-- Existing Members remain UNASSIGNED; historical assignment ownership is not inferred.
-- users.status allows ACTIVE/FROZEN/CLOSED; CLOSED is the logical Admin deactivation state.

CREATE TABLE admin_user_assignments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  admin_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','RELEASED')),
  assigned_at TEXT NOT NULL,
  assigned_by_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  released_at TEXT,
  release_reason TEXT,
  released_by_role TEXT CHECK (released_by_role IS NULL OR released_by_role='owner'),
  released_by_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  CHECK (
    (status='ACTIVE' AND released_at IS NULL AND release_reason IS NULL AND released_by_role IS NULL AND released_by_id IS NULL)
    OR
    (status='RELEASED' AND released_at IS NOT NULL AND length(trim(COALESCE(release_reason,'')))>=5
      AND released_by_role='owner' AND released_by_id IS NOT NULL)
  )
);
CREATE UNIQUE INDEX ux_admin_user_one_active_assignment ON admin_user_assignments(user_id) WHERE status='ACTIVE';
CREATE INDEX ix_admin_user_assignment_admin_status ON admin_user_assignments(admin_id,status,user_id);

CREATE TRIGGER admin_user_assignment_validate_insert
BEFORE INSERT ON admin_user_assignments
BEGIN
  SELECT CASE WHEN NEW.status<>'ACTIVE' OR NEW.assigned_by_id IS NOT NEW.admin_id
    OR NEW.released_at IS NOT NULL OR NEW.release_reason IS NOT NULL
    OR NEW.released_by_role IS NOT NULL OR NEW.released_by_id IS NOT NULL
    THEN RAISE(ABORT,'ASSIGNMENT_CLAIM_INVALID') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM users admin_actor WHERE admin_actor.id=NEW.admin_id AND admin_actor.role='admin' AND admin_actor.status='ACTIVE'
  ) THEN RAISE(ABORT,'ASSIGNMENT_ADMIN_INVALID') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM users member WHERE member.id=NEW.user_id AND member.role='user' AND member.status='ACTIVE'
  ) THEN RAISE(ABORT,'ASSIGNMENT_MEMBER_INVALID') END;
END;

CREATE TRIGGER admin_user_assignment_validate_release
BEFORE UPDATE ON admin_user_assignments
BEGIN
  SELECT CASE WHEN OLD.status<>'ACTIVE' OR NEW.status<>'RELEASED'
    OR NEW.id IS NOT OLD.id OR NEW.user_id IS NOT OLD.user_id
    OR NEW.admin_id IS NOT OLD.admin_id OR NEW.assigned_at IS NOT OLD.assigned_at
    OR NEW.assigned_by_id IS NOT OLD.assigned_by_id
    OR NEW.released_at IS NULL OR length(trim(COALESCE(NEW.release_reason,'')))<5
    OR NEW.released_by_role<>'owner'
    OR NOT EXISTS (
      SELECT 1 FROM users owner_actor JOIN owner_guard g ON g.singleton_id=1 AND g.owner_user_id=owner_actor.id
      WHERE owner_actor.id=NEW.released_by_id AND owner_actor.role='owner' AND owner_actor.status='ACTIVE'
    )
    OR (SELECT COUNT(*) FROM users WHERE role='owner')<>1
    THEN RAISE(ABORT,'ADMIN_ASSIGNMENT_RELEASE_FORBIDDEN') END;
END;

CREATE TRIGGER admin_user_assignment_no_delete
BEFORE DELETE ON admin_user_assignments
BEGIN
  SELECT RAISE(ABORT,'ADMIN_ASSIGNMENT_HISTORY_IMMUTABLE');
END;

-- Koin provisioning is Admin-only and target must remain assigned to that exact Admin.
DROP TRIGGER IF EXISTS koin_admin_operation_validate_user;
CREATE TRIGGER koin_admin_operation_validate_user
BEFORE INSERT ON koin_admin_operations
BEGIN
  SELECT CASE WHEN NEW.actor_role<>'admin' OR NOT EXISTS (
    SELECT 1 FROM users actor WHERE actor.id=NEW.actor_user_id AND actor.role='admin' AND actor.status='ACTIVE'
  ) THEN RAISE(ABORT,'KOIN_ADMIN_ACTOR_INVALID') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM users target WHERE target.id=NEW.target_user_id AND target.role='user' AND target.status='ACTIVE'
  ) THEN RAISE(ABORT,'KOIN_TARGET_USER_INVALID') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM admin_user_assignments a
    WHERE a.user_id=NEW.target_user_id AND a.admin_id=NEW.actor_user_id AND a.status='ACTIVE'
  ) THEN RAISE(ABORT,'KOIN_TARGET_USER_NOT_ASSIGNED') END;
END;

-- Reassert the Revisi 6 new-round ceiling at 50,000 Koin; preserve historical rows.
DROP TRIGGER IF EXISTS koin_round_validate_stake_bounds;
CREATE TRIGGER koin_round_validate_stake_bounds
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 5000000
    THEN RAISE(ABORT,'KOIN_STAKE_OUT_OF_RANGE') END;
END;
