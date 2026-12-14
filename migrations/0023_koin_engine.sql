-- BINER Koin engine v1.1.
-- This migration creates a separate Koin domain. Legacy wallets/ledger remain untouched.
-- All Koin amounts use integer hundredths: 1 Koin = 100 koin_cents.

CREATE TABLE IF NOT EXISTS koin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  available_cents INTEGER NOT NULL DEFAULT 0 CHECK (available_cents >= 0),
  reserved_cents INTEGER NOT NULL DEFAULT 0 CHECK (reserved_cents >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Existing Member accounts receive a zero-only Koin account. No legacy wallet data is converted.
INSERT OR IGNORE INTO koin_accounts (user_id)
SELECT id FROM users WHERE role = 'user';

CREATE TABLE IF NOT EXISTS koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('member','admin','owner','system')),
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ADMIN_PROVISION_CREDIT',
    'ROUND_RESERVATION',
    'ROUND_SETTLEMENT_WIN',
    'ROUND_SETTLEMENT_LOSS',
    'SYSTEM_RECONCILIATION'
  )),
  available_delta_cents INTEGER NOT NULL,
  reserved_delta_cents INTEGER NOT NULL,
  available_before_cents INTEGER NOT NULL CHECK (available_before_cents >= 0),
  available_after_cents INTEGER NOT NULL CHECK (available_after_cents >= 0),
  reserved_before_cents INTEGER NOT NULL CHECK (reserved_before_cents >= 0),
  reserved_after_cents INTEGER NOT NULL CHECK (reserved_after_cents >= 0),
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL CHECK (length(idempotency_key) BETWEEN 8 AND 180),
  reason TEXT NOT NULL DEFAULT '',
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (available_after_cents = available_before_cents + available_delta_cents),
  CHECK (reserved_after_cents = reserved_before_cents + reserved_delta_cents),
  CHECK (event_type <> 'ADMIN_PROVISION_CREDIT' OR (actor_role = 'admin' AND available_delta_cents > 0 AND reserved_delta_cents = 0 AND length(trim(reason)) >= 5)),
  CHECK (event_type <> 'ROUND_RESERVATION' OR (available_delta_cents < 0 AND reserved_delta_cents > 0)),
  CHECK (event_type <> 'ROUND_SETTLEMENT_WIN' OR (available_delta_cents > 0 AND reserved_delta_cents < 0)),
  CHECK (event_type <> 'ROUND_SETTLEMENT_LOSS' OR (available_delta_cents = 0 AND reserved_delta_cents < 0)),
  UNIQUE (actor_id, event_type, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_koin_ledger_user_created
  ON koin_ledger(user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference
  ON koin_ledger(reference_type, reference_id);

-- A ledger insert is the only authorized path that changes an account balance.
CREATE TRIGGER IF NOT EXISTS koin_ledger_validate_balance_snapshot
BEFORE INSERT ON koin_ledger
WHEN NOT EXISTS (
  SELECT 1 FROM koin_accounts
  WHERE user_id = NEW.user_id
    AND available_cents = NEW.available_before_cents
    AND reserved_cents = NEW.reserved_before_cents
)
BEGIN
  SELECT RAISE(ABORT, 'Koin ledger balance snapshot does not match the current account');
END;

CREATE TRIGGER IF NOT EXISTS koin_ledger_apply_balance
AFTER INSERT ON koin_ledger
BEGIN
  UPDATE koin_accounts
  SET available_cents = NEW.available_after_cents,
      reserved_cents = NEW.reserved_after_cents,
      updated_at = NEW.created_at
  WHERE user_id = NEW.user_id;
END;

CREATE TRIGGER IF NOT EXISTS koin_accounts_balance_ledger_only
BEFORE UPDATE ON koin_accounts
WHEN NEW.user_id <> OLD.user_id
  OR NEW.created_at <> OLD.created_at
  OR NOT EXISTS (
    SELECT 1 FROM koin_ledger l
    WHERE l.user_id = OLD.user_id
      AND l.available_before_cents = OLD.available_cents
      AND l.available_after_cents = NEW.available_cents
      AND l.reserved_before_cents = OLD.reserved_cents
      AND l.reserved_after_cents = NEW.reserved_cents
      AND l.created_at = NEW.updated_at
  )
BEGIN
  SELECT RAISE(ABORT, 'Koin account balances can only change through the ledger');
END;


CREATE TRIGGER IF NOT EXISTS koin_ledger_no_update
BEFORE UPDATE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin ledger is append-only');
END;

CREATE TRIGGER IF NOT EXISTS koin_ledger_no_delete
BEFORE DELETE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin ledger is append-only');
END;

CREATE TABLE IF NOT EXISTS admin_winrate_policy_versions (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  policy_version INTEGER NOT NULL CHECK (policy_version >= 1),
  target_winrate_percent INTEGER NOT NULL CHECK (target_winrate_percent BETWEEN 0 AND 100),
  policy_state TEXT NOT NULL CHECK (policy_state IN ('ACTIVE','PAUSED','DISABLED')),
  distribution_mode TEXT CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER,
  effective_at TEXT NOT NULL,
  effective_until TEXT,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL CHECK (length(trim(reason)) >= 5),
  request_id TEXT NOT NULL CHECK (length(request_id) BETWEEN 8 AND 180),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (
    (scope = 'GLOBAL' AND target_user_id IS NULL
      AND distribution_mode IS NOT NULL
      AND ((distribution_mode = 'PROBABILITY' AND batch_size IS NULL)
        OR (distribution_mode = 'BATCH_QUOTA' AND batch_size > 0)))
    OR
    (scope = 'PER_USER' AND target_user_id IS NOT NULL
      AND distribution_mode IS NULL AND batch_size IS NULL)
  ),
  CHECK (effective_until IS NULL OR effective_until > effective_at)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_global_version
  ON admin_winrate_policy_versions(policy_version)
  WHERE scope = 'GLOBAL';
CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_user_version
  ON admin_winrate_policy_versions(target_user_id, policy_version)
  WHERE scope = 'PER_USER';
CREATE INDEX IF NOT EXISTS idx_winrate_policy_resolve
  ON admin_winrate_policy_versions(scope, target_user_id, effective_at DESC, policy_version DESC);

CREATE TRIGGER IF NOT EXISTS winrate_policy_no_update
BEFORE UPDATE ON admin_winrate_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'Winrate policy versions are immutable');
END;

CREATE TRIGGER IF NOT EXISTS winrate_policy_no_delete
BEFORE DELETE ON admin_winrate_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'Winrate policy versions are immutable');
END;

CREATE TABLE IF NOT EXISTS admin_winrate_batches (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  policy_version INTEGER NOT NULL,
  batch_number INTEGER NOT NULL CHECK (batch_number >= 1),
  target_winrate_percent INTEGER NOT NULL CHECK (target_winrate_percent BETWEEN 0 AND 100),
  batch_size INTEGER NOT NULL CHECK (batch_size > 0),
  planned_wins INTEGER CHECK (planned_wins BETWEEN 0 AND batch_size),
  allocated_count INTEGER NOT NULL DEFAULT 0 CHECK (allocated_count BETWEEN 0 AND batch_size),
  remainder_in INTEGER,
  remainder_out INTEGER,
  allocation_state TEXT NOT NULL CHECK (allocation_state IN ('OPEN','EXHAUSTED','RECONCILIATION_REQUIRED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT,
  CHECK ((scope = 'GLOBAL' AND target_user_id IS NULL) OR (scope = 'PER_USER' AND target_user_id IS NOT NULL)),
  UNIQUE (id, scope, target_user_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_global_batch_number
  ON admin_winrate_batches(policy_version, batch_number)
  WHERE scope = 'GLOBAL';
CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_user_batch_number
  ON admin_winrate_batches(target_user_id, policy_version, batch_number)
  WHERE scope = 'PER_USER';

CREATE TABLE IF NOT EXISTS admin_winrate_batch_slots (
  batch_id TEXT NOT NULL REFERENCES admin_winrate_batches(id) ON DELETE RESTRICT,
  slot_number INTEGER NOT NULL CHECK (slot_number >= 1),
  planned_outcome TEXT NOT NULL CHECK (planned_outcome IN ('MENANG','KALAH')),
  round_id TEXT UNIQUE REFERENCES koin_rounds(id) ON DELETE RESTRICT,
  allocated_at TEXT,
  PRIMARY KEY (batch_id, slot_number)
);

CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  request_id TEXT NOT NULL CHECK (length(request_id) BETWEEN 8 AND 180),
  asset_symbol TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_cents INTEGER NOT NULL CHECK (stake_cents BETWEEN 10000 AND 5000000),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds IN (15,30,45,60,300)),
  round_state TEXT NOT NULL CHECK (round_state IN ('ACTIVE','SETTLED','RECONCILIATION_REQUIRED')),
  outcome TEXT CHECK (outcome IN ('MENANG','KALAH')),
  planned_outcome TEXT NOT NULL CHECK (planned_outcome IN ('MENANG','KALAH')),
  outcome_draw_basis_points INTEGER NOT NULL CHECK (outcome_draw_basis_points BETWEEN 0 AND 9999),
  rng_algorithm TEXT NOT NULL CHECK (rng_algorithm = 'WEB_CRYPTO_UNIFORM_10000_V1'),
  planned_payout_factor_basis_points INTEGER CHECK (planned_payout_factor_basis_points IN (8900,9000,9100,9200,9300,9400,9500)),
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate_percent INTEGER NOT NULL CHECK (effective_winrate_percent BETWEEN 0 AND 100),
  policy_effective_at TEXT NOT NULL,
  policy_version INTEGER NOT NULL CHECK (policy_version >= 1),
  global_policy_version INTEGER NOT NULL CHECK (global_policy_version >= 1),
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES admin_winrate_batches(id) ON DELETE RESTRICT,
  batch_slot_number INTEGER,
  outcome_ticket_hash TEXT NOT NULL,
  payout_factor_basis_points INTEGER CHECK (payout_factor_basis_points IN (8900,9000,9100,9200,9300,9400,9500)),
  win_value_cents INTEGER NOT NULL DEFAULT 0 CHECK (win_value_cents >= 0),
  payout_cents INTEGER NOT NULL DEFAULT 0 CHECK (payout_cents >= 0),
  market_reference_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ends_at TEXT NOT NULL,
  settled_at TEXT,
  settlement_ledger_id TEXT REFERENCES koin_ledger(id) ON DELETE RESTRICT,
  UNIQUE (user_id, request_id),
  CHECK (
    (round_state = 'SETTLED' AND outcome IS NOT NULL AND settled_at IS NOT NULL AND settlement_ledger_id IS NOT NULL)
    OR
    (round_state <> 'SETTLED' AND outcome IS NULL AND settled_at IS NULL AND settlement_ledger_id IS NULL)
  ),
  CHECK (
    (outcome = 'MENANG' AND payout_factor_basis_points IS NOT NULL
      AND payout_cents = stake_cents + win_value_cents)
    OR (outcome = 'KALAH' AND payout_factor_basis_points IS NULL
      AND win_value_cents = 0 AND payout_cents = 0)
    OR outcome IS NULL
  ),
  CHECK (
    (planned_outcome = 'MENANG' AND planned_payout_factor_basis_points IS NOT NULL)
    OR (planned_outcome = 'KALAH' AND planned_payout_factor_basis_points IS NULL)
  ),
  CHECK (outcome IS NULL OR outcome = planned_outcome),
  CHECK (
    (distribution_mode = 'BATCH_QUOTA' AND batch_id IS NOT NULL AND batch_slot_number IS NOT NULL)
    OR (distribution_mode = 'PROBABILITY' AND batch_id IS NULL AND batch_slot_number IS NULL)
  ),
  CHECK ((policy_scope = 'GLOBAL' AND user_policy_version IS NULL)
    OR (policy_scope = 'PER_USER' AND user_policy_version IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_created
  ON koin_rounds(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_recovery
  ON koin_rounds(round_state, ends_at);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_outcome
  ON koin_rounds(user_id, outcome, settled_at DESC);

CREATE TRIGGER IF NOT EXISTS koin_rounds_snapshot_immutable
BEFORE UPDATE OF
  user_id, request_id, asset_symbol, direction, stake_cents, duration_seconds,
  policy_scope, effective_winrate_percent, policy_version, global_policy_version,
  user_policy_version, distribution_mode, batch_id, batch_slot_number,
  outcome_ticket_hash, planned_outcome, outcome_draw_basis_points, rng_algorithm,
  planned_payout_factor_basis_points, policy_effective_at,
  market_reference_json, created_at, ends_at
ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Accepted Koin round snapshot is immutable');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_settlement_immutable
BEFORE UPDATE OF outcome, payout_factor_basis_points, win_value_cents, payout_cents, settled_at, settlement_ledger_id
ON koin_rounds
WHEN OLD.round_state = 'SETTLED'
BEGIN
  SELECT RAISE(ABORT, 'Koin round settlement is immutable');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_terminal_transition
BEFORE UPDATE OF round_state ON koin_rounds
WHEN OLD.round_state = 'SETTLED'
  OR NOT (
    (OLD.round_state = 'ACTIVE' AND NEW.round_state IN ('SETTLED','RECONCILIATION_REQUIRED'))
    OR (OLD.round_state = 'RECONCILIATION_REQUIRED' AND NEW.round_state = 'SETTLED')
  )
BEGIN
  SELECT RAISE(ABORT, 'Invalid or repeated Koin round state transition');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_no_delete
BEFORE DELETE ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Koin round history cannot be deleted');
END;

CREATE TABLE IF NOT EXISTS koin_reservations (
  id TEXT PRIMARY KEY,
  round_id TEXT NOT NULL UNIQUE REFERENCES koin_rounds(id) ON DELETE RESTRICT,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK (amount_cents BETWEEN 10000 AND 5000000),
  reservation_state TEXT NOT NULL CHECK (reservation_state IN ('RESERVED','RELEASED','CONSUMED')),
  terminal_ledger_id TEXT REFERENCES koin_ledger(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  settled_at TEXT,
  CHECK (
    (reservation_state = 'RESERVED' AND terminal_ledger_id IS NULL AND settled_at IS NULL)
    OR
    (reservation_state IN ('RELEASED','CONSUMED') AND terminal_ledger_id IS NOT NULL AND settled_at IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_koin_reservations_user_state
  ON koin_reservations(user_id, reservation_state, created_at DESC);

CREATE TRIGGER IF NOT EXISTS koin_reservations_single_terminal_transition
BEFORE UPDATE ON koin_reservations
WHEN OLD.reservation_state <> 'RESERVED'
  OR NEW.id <> OLD.id
  OR NEW.round_id <> OLD.round_id
  OR NEW.user_id <> OLD.user_id
  OR NEW.amount_cents <> OLD.amount_cents
  OR NEW.created_at <> OLD.created_at
  OR NEW.reservation_state NOT IN ('RELEASED','CONSUMED')
  OR NEW.terminal_ledger_id IS NULL
  OR NEW.settled_at IS NULL
BEGIN
  SELECT RAISE(ABORT, 'Koin reservation can only reach one terminal state');
END;

CREATE TRIGGER IF NOT EXISTS koin_reservations_terminal_locked
BEFORE UPDATE OF reservation_state ON koin_reservations
WHEN OLD.reservation_state IN ('RELEASED','CONSUMED')
BEGIN
  SELECT RAISE(ABORT, 'Koin reservation terminal state is immutable');
END;

CREATE TRIGGER IF NOT EXISTS koin_reservations_no_delete
BEFORE DELETE ON koin_reservations
BEGIN
  SELECT RAISE(ABORT, 'Koin reservation history cannot be deleted');
END;

CREATE TABLE IF NOT EXISTS koin_round_events (
  id TEXT PRIMARY KEY,
  round_id TEXT NOT NULL REFERENCES koin_rounds(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ROUND_ACCEPTED','ROUND_SETTLED','RECONCILIATION_REQUIRED','ROUND_RECONCILED'
  )),
  from_state TEXT,
  to_state TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_koin_round_events_round
  ON koin_round_events(round_id, created_at);

CREATE TRIGGER IF NOT EXISTS koin_round_events_no_update
BEFORE UPDATE ON koin_round_events
BEGIN
  SELECT RAISE(ABORT, 'Koin round events are append-only');
END;

CREATE TRIGGER IF NOT EXISTS koin_round_events_no_delete
BEFORE DELETE ON koin_round_events
BEGIN
  SELECT RAISE(ABORT, 'Koin round events are append-only');
END;

CREATE TABLE IF NOT EXISTS koin_audit_events (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('admin','owner','system')),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL DEFAULT '',
  before_json TEXT NOT NULL DEFAULT '{}',
  after_json TEXT NOT NULL DEFAULT '{}',
  request_id TEXT NOT NULL CHECK (length(request_id) BETWEEN 8 AND 180),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (actor_id, action, request_id)
);

CREATE INDEX IF NOT EXISTS idx_koin_audit_created
  ON koin_audit_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_audit_target
  ON koin_audit_events(target_user_id, created_at DESC);

CREATE TRIGGER IF NOT EXISTS koin_audit_no_update
BEFORE UPDATE ON koin_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Koin audit events are append-only');
END;

CREATE TRIGGER IF NOT EXISTS koin_audit_no_delete
BEFORE DELETE ON koin_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Koin audit events are append-only');
END;

CREATE TABLE IF NOT EXISTS koin_idempotency_requests (
  actor_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  idempotency_key TEXT NOT NULL CHECK (length(idempotency_key) BETWEEN 8 AND 180),
  request_hash TEXT NOT NULL,
  request_state TEXT NOT NULL CHECK (request_state IN ('PROCESSING','COMPLETED')),
  response_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT,
  PRIMARY KEY (actor_id, operation, idempotency_key),
  CHECK (
    (request_state = 'PROCESSING' AND completed_at IS NULL)
    OR (request_state = 'COMPLETED' AND completed_at IS NOT NULL AND response_json IS NOT NULL)
  )
);
