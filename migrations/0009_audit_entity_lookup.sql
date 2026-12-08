-- Biner migration 0009
-- Support efficient per-transaction lookups for User and Admin request IP/location audit events.
CREATE INDEX IF NOT EXISTS idx_audit_entity_action_created
ON audit_logs(entity_id, action, created_at DESC);
