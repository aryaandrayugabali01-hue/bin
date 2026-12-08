-- Extend existing MOU records with the investor fields and drawn-signature evidence.
ALTER TABLE mou_documents ADD COLUMN investor_full_name TEXT;
ALTER TABLE mou_documents ADD COLUMN investor_phone TEXT;
ALTER TABLE mou_documents ADD COLUMN investor_address TEXT;
ALTER TABLE mou_documents ADD COLUMN investment_amount TEXT;
ALTER TABLE mou_documents ADD COLUMN tenor TEXT;
ALTER TABLE mou_documents ADD COLUMN signature_data_url TEXT;
ALTER TABLE mou_documents ADD COLUMN signature_sha256 TEXT;
ALTER TABLE mou_documents ADD COLUMN admin_acknowledged_at TEXT;

CREATE INDEX IF NOT EXISTS idx_mou_documents_admin_response
  ON mou_documents(status,admin_acknowledged_at,created_at DESC);
