-- Additive system-level controls for Biner.
-- One singleton row is retained for global User transaction pause/resume.
CREATE TABLE IF NOT EXISTS system_control (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK (is_paused IN (0, 1)),
  reason TEXT NOT NULL DEFAULT '',
  updated_by TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

INSERT OR IGNORE INTO system_control (singleton_id, is_paused, reason, updated_by)
VALUES (1, 0, '', NULL);
