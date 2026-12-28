-- Additive MOU workflow: immutable document content and auditable user signature.
CREATE TABLE IF NOT EXISTS mou_documents (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_by_admin_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  document_number TEXT,
  effective_date TEXT,
  body TEXT NOT NULL,
  body_sha256 TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING_SIGNATURE','SIGNED','CANCELLED')),
  signature_name TEXT,
  signed_at TEXT,
  signed_ip TEXT,
  signed_user_agent TEXT,
  signature_hash TEXT,
  created_at TEXT NOT NULL,
  sent_at TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_mou_documents_user_created
  ON mou_documents(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mou_documents_status_created
  ON mou_documents(status,created_at DESC);
