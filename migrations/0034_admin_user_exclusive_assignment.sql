-- BINER v1.1 Revisi 6: exclusive Admin-to-User ownership with retained history.
CREATE TABLE IF NOT EXISTS admin_user_assignments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  admin_id TEXT NOT NULL REFERENCES users(id),
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','RELEASED')),
  assigned_at TEXT NOT NULL,
  released_at TEXT,
  release_reason TEXT,
  released_by_role TEXT,
  released_by_id TEXT,
  CHECK ((status='ACTIVE' AND released_at IS NULL) OR (status='RELEASED' AND released_at IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_admin_user_one_active_assignment
  ON admin_user_assignments(user_id) WHERE status='ACTIVE';
CREATE INDEX IF NOT EXISTS ix_admin_user_assignment_admin_status
  ON admin_user_assignments(admin_id,status,user_id);
