-- BINER v1.1 audit request-context retention.
-- Audit events remain append-only. Request/IP-derived context is separated so it can
-- be accessed by Owner only and purged after the approved 90-day raw-IP retention.
-- Full event retention is not changed by this migration.

DROP TRIGGER IF EXISTS audit_logs_no_update;
DROP TRIGGER IF EXISTS audit_logs_no_delete;
ALTER TABLE audit_logs RENAME TO audit_log_events;

CREATE TABLE audit_log_request_context (
  audit_log_id TEXT PRIMARY KEY REFERENCES audit_log_events(id) ON DELETE RESTRICT,
  request_context_json TEXT NOT NULL CHECK (json_valid(request_context_json)),
  recorded_at TEXT NOT NULL
);
CREATE INDEX idx_audit_request_context_recorded
  ON audit_log_request_context(recorded_at ASC);

-- Preserve request context only for audit events still inside the 90-day window.
INSERT OR IGNORE INTO audit_log_request_context(audit_log_id,request_context_json,recorded_at)
SELECT id,json_extract(metadata_json,'$.request'),created_at
FROM audit_log_events
WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days')
  AND json_valid(metadata_json)
  AND json_type(metadata_json,'$.request')='object';

-- Remove network context from the immutable event payload for all historical records.
UPDATE audit_log_events
SET metadata_json=json_remove(metadata_json,'$.request')
WHERE json_valid(metadata_json)=1;

CREATE TRIGGER audit_log_events_no_update
BEFORE UPDATE ON audit_log_events
BEGIN
  SELECT RAISE(ABORT,'audit log entries are immutable');
END;
CREATE TRIGGER audit_log_events_no_delete
BEFORE DELETE ON audit_log_events
BEGIN
  SELECT RAISE(ABORT,'audit log entries are immutable');
END;

CREATE TRIGGER audit_log_request_context_no_update
BEFORE UPDATE ON audit_log_request_context
BEGIN
  SELECT RAISE(ABORT,'audit request context is immutable');
END;
CREATE TRIGGER audit_log_request_context_delete_expired_only
BEFORE DELETE ON audit_log_request_context
WHEN OLD.recorded_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days')
BEGIN
  SELECT RAISE(ABORT,'audit request context retention period has not expired');
END;

-- Preserve existing INSERT call sites while storing request metadata separately.
CREATE VIEW audit_logs AS
SELECT id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at
FROM audit_log_events;

CREATE TRIGGER audit_logs_insert
INSTEAD OF INSERT ON audit_logs
BEGIN
  INSERT INTO audit_log_events(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at)
  VALUES(
    NEW.id,NEW.actor_user_id,NEW.action,NEW.entity_type,NEW.entity_id,
    CASE WHEN json_valid(COALESCE(NEW.metadata_json,'{}'))=1
      THEN json_remove(COALESCE(NEW.metadata_json,'{}'),'$.request')
      ELSE COALESCE(NEW.metadata_json,'{}') END,
    COALESCE(NEW.created_at,strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  );

  INSERT INTO audit_log_request_context(audit_log_id,request_context_json,recorded_at)
  SELECT NEW.id,json_extract(NEW.metadata_json,'$.request'),
    COALESCE(NEW.created_at,strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  WHERE json_valid(COALESCE(NEW.metadata_json,'{}'))=1
    AND json_type(NEW.metadata_json,'$.request')='object';
END;
