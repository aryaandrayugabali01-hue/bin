-- Biner migration 0007
-- Server-side invitation registry. Only SHA-256 digests are stored.
-- The five issued invitation codes are active and reusable for User registration.

CREATE TABLE IF NOT EXISTS invite_codes (
  id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL UNIQUE,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  use_count INTEGER NOT NULL DEFAULT 0 CHECK (use_count >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_used_at TEXT
);

INSERT OR IGNORE INTO invite_codes(id, code_hash, is_active) VALUES
  ('invite-0001', 'MC9y6tbPkNH2u9DljbNaKrcB92a/lHQvmwLTei2p6DA=', 1),
  ('invite-0002', 'WFwGEX3CBQ21jJZEhVAhCaw310IZs19D4ajYSRkNrMs=', 1),
  ('invite-0003', 'VSj0a+to3cupkctBzcU55IpxpruJLf0wvdyZk0YuWU8=', 1),
  ('invite-0004', 'Q0RKRjqVl2Q6DaUTUu45gtXBXbZt60HUanVAqByD1oQ=', 1),
  ('invite-0005', '+TxZSL6pzwcH2EVyueyaDlzw12C0sQ5wwYZC3K8hFFU=', 1);
