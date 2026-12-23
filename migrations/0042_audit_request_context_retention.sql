-- BINER v1.1 audit request-context retention.
-- Keep audit_logs as a physical table: existing inserts, indexes, triggers, exports and
-- D1 batch change counts depend on table semantics. Request/IP context is stored separately.
-- Raw request context is retained for 90 days; full audit event retention is unchanged.

DROP TRIGGER IF EXISTS audit_logs_no_update;
DROP TRIGGER IF EXISTS audit_logs_no_delete;

CREATE TABLE audit_log_request_context (
  audit_log_id TEXT PRIMARY KEY REFERENCES audit_logs(id) ON DELETE RESTRICT,
  request_context_json TEXT NOT NULL CHECK (json_valid(request_context_json)),
  recorded_at TEXT NOT NULL
);
CREATE INDEX idx_audit_request_context_recorded
  ON audit_log_request_context(recorded_at ASC);

INSERT OR IGNORE INTO audit_log_request_context(audit_log_id,request_context_json,recorded_at)
SELECT id,json_extract(metadata_json,'$.request'),created_at
FROM audit_logs
WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days')
  AND json_valid(metadata_json)
  AND json_type(metadata_json,'$.request')='object';

UPDATE audit_logs
SET metadata_json=json_remove(metadata_json,'$.request')
WHERE json_valid(metadata_json)=1
  AND json_type(metadata_json,'$.request')='object';

-- Retain legacy INSERT call sites while extracting private request context from the event.
CREATE TRIGGER audit_logs_capture_request_context
AFTER INSERT ON audit_logs
WHEN json_valid(COALESCE(NEW.metadata_json,'{}'))=1
 AND json_type(COALESCE(NEW.metadata_json,'{}'),'$.request')='object'
BEGIN
  INSERT OR IGNORE INTO audit_log_request_context(
    audit_log_id,request_context_json,recorded_at
  ) VALUES(
    NEW.id,
    json_extract(NEW.metadata_json,'$.request'),
    COALESCE(NEW.created_at,strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  );
  UPDATE audit_logs
  SET metadata_json=json_remove(COALESCE(NEW.metadata_json,'{}'),'$.request')
  WHERE id=NEW.id;
END;

-- The only allowed event update is the trigger's one-way removal of $.request.
CREATE TRIGGER audit_logs_no_update
BEFORE UPDATE ON audit_logs
WHEN NOT (
  NEW.id IS OLD.id
  AND NEW.actor_user_id IS OLD.actor_user_id
  AND NEW.action IS OLD.action
  AND NEW.entity_type IS OLD.entity_type
  AND NEW.entity_id IS OLD.entity_id
  AND NEW.created_at IS OLD.created_at
  AND NEW.metadata_json IS (
    CASE
      WHEN json_valid(COALESCE(OLD.metadata_json,'{}'))=1
        THEN json_remove(COALESCE(OLD.metadata_json,'{}'),'$.request')
      ELSE COALESCE(OLD.metadata_json,'{}')
    END
  )
)
BEGIN
  SELECT RAISE(ABORT,'audit log entries are immutable');
END;

CREATE TRIGGER audit_logs_no_delete
BEFORE DELETE ON audit_logs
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
