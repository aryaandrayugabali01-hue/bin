-- Biner migration 0006
-- First bank-account binding remains unverified until Admin approves the first deposit.
-- Audit records are append-only at the database layer.

CREATE TRIGGER IF NOT EXISTS deposit_first_pending_not_verified
AFTER INSERT ON deposit_requests
WHEN NEW.status = 'PENDING'
 AND (SELECT COUNT(*) FROM deposit_requests WHERE user_id = NEW.user_id) = 1
BEGIN
  UPDATE users
     SET is_verified = 0,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
   WHERE id = NEW.user_id
     AND bank IS NOT NULL AND trim(bank) <> ''
     AND account_number IS NOT NULL AND trim(account_number) <> ''
     AND account_name IS NOT NULL AND trim(account_name) <> '';
END;

CREATE TRIGGER IF NOT EXISTS deposit_approval_verifies_bound_account
AFTER UPDATE OF status ON deposit_requests
WHEN OLD.status = 'PENDING' AND NEW.status = 'APPROVED'
BEGIN
  UPDATE users
     SET is_verified = 1,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
   WHERE id = NEW.user_id
     AND bank IS NOT NULL AND trim(bank) <> ''
     AND account_number IS NOT NULL AND trim(account_number) <> ''
     AND account_name IS NOT NULL AND trim(account_name) <> '';
END;

CREATE TRIGGER IF NOT EXISTS audit_logs_no_update
BEFORE UPDATE ON audit_logs
BEGIN
  SELECT RAISE(ABORT, 'audit log entries are immutable');
END;

CREATE TRIGGER IF NOT EXISTS audit_logs_no_delete
BEFORE DELETE ON audit_logs
BEGIN
  SELECT RAISE(ABORT, 'audit log entries are immutable');
END;
