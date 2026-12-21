-- Revisi 6 privacy retention: raw IP and User-Agent are retained for 90 days.
-- Audit events remain append-only; the only permitted mutation is deterministic
-- one-way redaction of expired request.ip and request.userAgent metadata.
CREATE TABLE audit_ip_retention_runs (
  id TEXT PRIMARY KEY,
  cutoff_at TEXT NOT NULL,
  redacted_records INTEGER NOT NULL CHECK (redacted_records >= 0),
  executed_at TEXT NOT NULL
);
CREATE INDEX ix_audit_ip_retention_runs_executed
  ON audit_ip_retention_runs(executed_at DESC);

CREATE TRIGGER audit_ip_retention_runs_no_update
BEFORE UPDATE ON audit_ip_retention_runs
BEGIN
  SELECT RAISE(ABORT,'audit IP retention run records are immutable');
END;

CREATE TRIGGER audit_ip_retention_runs_no_delete
BEFORE DELETE ON audit_ip_retention_runs
BEGIN
  SELECT RAISE(ABORT,'audit IP retention run records are immutable');
END;

DROP TRIGGER IF EXISTS audit_logs_no_update;
CREATE TRIGGER audit_logs_no_update
BEFORE UPDATE ON audit_logs
WHEN NOT (
  NEW.id IS OLD.id
  AND NEW.actor_user_id IS OLD.actor_user_id
  AND NEW.action IS OLD.action
  AND NEW.entity_type IS OLD.entity_type
  AND NEW.entity_id IS OLD.entity_id
  AND NEW.created_at IS OLD.created_at
  AND json_valid(OLD.metadata_json)
  AND json_valid(NEW.metadata_json)
  AND (
    json_extract(OLD.metadata_json,'$.request.ip') IS NOT NULL
    OR json_extract(OLD.metadata_json,'$.request.userAgent') IS NOT NULL
  )
  AND OLD.created_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days')
  AND NEW.metadata_json = json_remove(OLD.metadata_json,'$.request.ip','$.request.userAgent')
)
BEGIN
  SELECT RAISE(ABORT,'audit log entries are immutable except expired request metadata redaction');
END;
