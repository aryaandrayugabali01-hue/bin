-- BINER v1.1 Koin engine foundation. Additive only; legacy wallet/ledger remain isolated.
PRAGMA foreign_keys = ON;

-- Transaction-local guards: CHECK(changed=1) forces a D1.batch rollback if any
-- conditional balance/ledger/audit/idempotency mutation unexpectedly affects 0 rows.
CREATE TABLE IF NOT EXISTS coin_txn_assertions (
  id TEXT PRIMARY KEY,
  changed INTEGER NOT NULL CHECK (changed=1)
);

CREATE TABLE IF NOT EXISTS coin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  available_minor INTEGER NOT NULL DEFAULT 0 CHECK (available_minor >= 0 AND available_minor <= 9007199254740991),
  reserved_minor INTEGER NOT NULL DEFAULT 0 CHECK (reserved_minor >= 0 AND reserved_minor <= 9007199254740991),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (available_minor + reserved_minor <= 9007199254740991)
);

-- Create an empty Koin account for existing and newly registered Member accounts.
INSERT OR IGNORE INTO coin_accounts(user_id, available_minor, reserved_minor)
SELECT id, 0, 0 FROM users WHERE role='user';

CREATE TRIGGER IF NOT EXISTS coin_account_provision_after_user_insert
AFTER INSERT ON users
WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO coin_accounts(user_id, available_minor, reserved_minor)
  VALUES(NEW.id, 0, 0);
END;

CREATE TRIGGER IF NOT EXISTS coin_account_provision_after_user_role_update
AFTER UPDATE OF role ON users
WHEN NEW.role='user' AND OLD.role<>'user'
BEGIN
  INSERT OR IGNORE INTO coin_accounts(user_id, available_minor, reserved_minor)
  VALUES(NEW.id, 0, 0);
END;

CREATE TRIGGER IF NOT EXISTS coin_account_no_delete
BEFORE DELETE ON coin_accounts
BEGIN
  SELECT RAISE(ABORT, 'Koin account rows are retained');
END;

CREATE TABLE IF NOT EXISTS coin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ACCOUNT_PROVISIONED', 'ADMIN_CREDIT', 'ROUND_RESERVE',
    'ROUND_WIN_SETTLEMENT', 'ROUND_LOSS_SETTLEMENT'
  )),
  available_delta_minor INTEGER NOT NULL DEFAULT 0,
  reserved_delta_minor INTEGER NOT NULL DEFAULT 0,
  available_after_minor INTEGER NOT NULL CHECK (available_after_minor >= 0 AND available_after_minor <= 9007199254740991),
  reserved_after_minor INTEGER NOT NULL CHECK (reserved_after_minor >= 0 AND reserved_after_minor <= 9007199254740991),
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id),
  actor_role TEXT NOT NULL CHECK (actor_role IN ('system','admin','user')),
  reason TEXT NOT NULL DEFAULT '',
  idempotency_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_user_created ON coin_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_reference ON coin_ledger(reference_type, reference_id);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_actor_created ON coin_ledger(actor_user_id, created_at DESC);

-- Every empty account has an explicit, immutable zero-balance provisioning event.
INSERT OR IGNORE INTO coin_ledger(
  id,user_id,event_type,available_delta_minor,reserved_delta_minor,
  available_after_minor,reserved_after_minor,reference_type,reference_id,
  actor_user_id,actor_role,reason,idempotency_key
)
SELECT 'coin-account-' || user_id,user_id,'ACCOUNT_PROVISIONED',0,0,
  available_minor,reserved_minor,'KOIN_ACCOUNT',user_id,NULL,'system',
  'Akun Koin diprovisikan dengan saldo awal nol.',
  'account-provisioned:' || user_id
FROM coin_accounts;

CREATE TRIGGER IF NOT EXISTS coin_ledger_provision_after_account
AFTER INSERT ON coin_accounts
BEGIN
  INSERT OR IGNORE INTO coin_ledger(
    id,user_id,event_type,available_delta_minor,reserved_delta_minor,
    available_after_minor,reserved_after_minor,reference_type,reference_id,
    actor_user_id,actor_role,reason,idempotency_key
  )
  VALUES(
    'coin-account-' || NEW.user_id,NEW.user_id,'ACCOUNT_PROVISIONED',0,0,
    NEW.available_minor,NEW.reserved_minor,'KOIN_ACCOUNT',NEW.user_id,NULL,'system',
    'Akun Koin diprovisikan dengan saldo awal nol.',
    'account-provisioned:' || NEW.user_id
  );
END;

CREATE TRIGGER IF NOT EXISTS coin_ledger_no_update
BEFORE UPDATE ON coin_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin ledger rows are immutable');
END;
CREATE TRIGGER IF NOT EXISTS coin_ledger_no_delete
BEFORE DELETE ON coin_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin ledger rows are immutable');
END;

-- Signed counter-postings balance Member Koin issuance and future round profit/loss.
-- This is an internal closed-loop Koin ledger, never a cash/payment/withdrawal account.
CREATE TABLE IF NOT EXISTS coin_house_ledger (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ADMIN_CREDIT_ISSUANCE','ROUND_WIN_PROFIT_DEBIT','ROUND_LOSS_STAKE_CREDIT'
  )),
  member_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  member_ledger_id TEXT NOT NULL UNIQUE REFERENCES coin_ledger(id) ON DELETE RESTRICT,
  reference_type TEXT NOT NULL CHECK (reference_type IN ('ADMIN_CREDIT','ROUND')),
  reference_id TEXT NOT NULL,
  house_delta_minor INTEGER NOT NULL CHECK (
    house_delta_minor <> 0
    AND house_delta_minor BETWEEN -9007199254740991 AND 9007199254740991
  ),
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('admin','system')),
  reason TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (
    (event_type IN ('ADMIN_CREDIT_ISSUANCE','ROUND_WIN_PROFIT_DEBIT') AND house_delta_minor < 0)
    OR (event_type='ROUND_LOSS_STAKE_CREDIT' AND house_delta_minor > 0)
  ),
  UNIQUE(event_type,reference_type,reference_id)
);
CREATE INDEX IF NOT EXISTS idx_coin_house_ledger_member_created
ON coin_house_ledger(member_user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_coin_house_ledger_reference
ON coin_house_ledger(reference_type,reference_id);

CREATE TRIGGER IF NOT EXISTS coin_house_ledger_no_update
BEFORE UPDATE ON coin_house_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin house ledger rows are immutable');
END;
CREATE TRIGGER IF NOT EXISTS coin_house_ledger_no_delete
BEFORE DELETE ON coin_house_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin house ledger rows are immutable');
END;

CREATE TABLE IF NOT EXISTS winrate_policy_versions (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL CHECK (version > 0),
  target_bps INTEGER NOT NULL CHECK (target_bps BETWEEN 0 AND 10000),
  distribution_mode TEXT CHECK (distribution_mode IS NULL OR distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER CHECK (batch_size IS NULL OR batch_size BETWEEN 1 AND 10000),
  enabled INTEGER NOT NULL CHECK (enabled IN (0,1)),
  effective_from TEXT NOT NULL,
  effective_until TEXT,
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 5 AND 180),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (effective_until IS NULL OR effective_until > effective_from),
  CHECK (
    (scope='GLOBAL' AND target_user_id IS NULL AND distribution_mode IS NOT NULL
      AND ((distribution_mode='PROBABILITY' AND batch_size IS NULL)
        OR (distribution_mode='BATCH_QUOTA' AND batch_size IS NOT NULL)))
    OR
    (scope='PER_USER' AND target_user_id IS NOT NULL
      AND distribution_mode IS NULL AND batch_size IS NULL)
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_policy_scope_version
ON winrate_policy_versions(scope, COALESCE(target_user_id,''), version);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_effective
ON winrate_policy_versions(scope, target_user_id, effective_from DESC, version DESC);

CREATE TRIGGER IF NOT EXISTS winrate_policy_versions_no_update
BEFORE UPDATE ON winrate_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'Winrate policy versions are immutable');
END;
CREATE TRIGGER IF NOT EXISTS winrate_policy_versions_no_delete
BEFORE DELETE ON winrate_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'Winrate policy versions are immutable');
END;

CREATE TABLE IF NOT EXISTS winrate_policy_audit (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id),
  previous_version INTEGER,
  new_version INTEGER NOT NULL,
  previous_json TEXT NOT NULL DEFAULT '{}',
  next_json TEXT NOT NULL,
  reason TEXT NOT NULL,
  effective_from TEXT NOT NULL,
  request_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK ((scope='GLOBAL' AND target_user_id IS NULL) OR (scope='PER_USER' AND target_user_id IS NOT NULL)),
  UNIQUE(actor_user_id, request_id)
);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_audit_created ON winrate_policy_audit(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_audit_target ON winrate_policy_audit(target_user_id, created_at DESC);

CREATE TRIGGER IF NOT EXISTS winrate_policy_audit_no_update
BEFORE UPDATE ON winrate_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'Winrate policy audit rows are immutable');
END;
CREATE TRIGGER IF NOT EXISTS winrate_policy_audit_no_delete
BEFORE DELETE ON winrate_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'Winrate policy audit rows are immutable');
END;

CREATE TABLE IF NOT EXISTS winrate_batches (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id),
  policy_version INTEGER NOT NULL,
  global_policy_version INTEGER NOT NULL,
  user_policy_version INTEGER,
  target_bps INTEGER NOT NULL CHECK (target_bps BETWEEN 0 AND 10000),
  batch_size INTEGER NOT NULL CHECK (batch_size BETWEEN 1 AND 10000),
  wins_planned INTEGER NOT NULL CHECK (wins_planned BETWEEN 0 AND batch_size),
  losses_planned INTEGER NOT NULL CHECK (losses_planned BETWEEN 0 AND batch_size),
  wins_remaining INTEGER NOT NULL CHECK (wins_remaining BETWEEN 0 AND wins_planned),
  losses_remaining INTEGER NOT NULL CHECK (losses_remaining BETWEEN 0 AND losses_planned),
  remainder_in INTEGER NOT NULL DEFAULT 0 CHECK (remainder_in BETWEEN 0 AND 9999),
  remainder_out INTEGER NOT NULL DEFAULT 0 CHECK (remainder_out BETWEEN 0 AND 9999),
  status TEXT NOT NULL CHECK (status IN ('OPEN','COMPLETED','PARTIAL_CLOSED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  closed_at TEXT,
  CHECK ((scope='GLOBAL' AND target_user_id IS NULL) OR (scope='PER_USER' AND target_user_id IS NOT NULL)),
  CHECK (wins_planned + losses_planned = batch_size),
  CHECK (wins_remaining + losses_remaining <= batch_size)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_batches_open_scope
ON winrate_batches(scope, COALESCE(target_user_id,''), global_policy_version, COALESCE(user_policy_version,0)) WHERE status='OPEN';

CREATE TABLE IF NOT EXISTS winrate_batch_events (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES winrate_batches(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN ('CREATED','SLOT_ASSIGNED','COMPLETED','PARTIAL_CLOSED')),
  wins_remaining INTEGER NOT NULL,
  losses_remaining INTEGER NOT NULL,
  remainder_in INTEGER NOT NULL,
  remainder_out INTEGER NOT NULL,
  round_id TEXT,
  actor_user_id TEXT REFERENCES users(id),
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_winrate_batch_events_batch ON winrate_batch_events(batch_id, created_at);
CREATE TRIGGER IF NOT EXISTS winrate_batch_events_no_update
BEFORE UPDATE ON winrate_batch_events
BEGIN
  SELECT RAISE(ABORT, 'Winrate batch event rows are immutable');
END;
CREATE TRIGGER IF NOT EXISTS winrate_batch_events_no_delete
BEFORE DELETE ON winrate_batch_events
BEGIN
  SELECT RAISE(ABORT, 'Winrate batch event rows are immutable');
END;

CREATE TABLE IF NOT EXISTS coin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  symbol TEXT NOT NULL CHECK (symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD')),
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_minor INTEGER NOT NULL CHECK (stake_minor BETWEEN 10000 AND 5000000),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds IN (15,30,45,60,300)),
  accepted_at TEXT NOT NULL,
  settle_at TEXT NOT NULL,
  technical_status TEXT NOT NULL CHECK (technical_status IN (
    'ACTIVE','PENDING_SETTLEMENT','PROCESSING','SETTLED','DLQ',
    'RECONCILIATION_REQUIRED','VOID_REFUNDED'
  )),
  -- Outcome and settlement-specific policy fields are intentionally NULL until the expiry resolver runs.
  outcome TEXT CHECK (outcome IS NULL OR outcome IN ('MENANG','KALAH')),
  win_factor_hundredths INTEGER CHECK (win_factor_hundredths IS NULL OR win_factor_hundredths BETWEEN 89 AND 95),
  profit_minor INTEGER NOT NULL DEFAULT 0 CHECK (profit_minor >= 0 AND profit_minor <= 9007199254740991),
  total_return_minor INTEGER NOT NULL DEFAULT 0 CHECK (total_return_minor >= 0 AND total_return_minor <= 9007199254740991),
  policy_scope TEXT CHECK (policy_scope IS NULL OR policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate_bps INTEGER CHECK (effective_winrate_bps IS NULL OR effective_winrate_bps BETWEEN 0 AND 10000),
  policy_version INTEGER,
  global_policy_version INTEGER,
  user_policy_version INTEGER,
  distribution_mode TEXT CHECK (distribution_mode IS NULL OR distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES winrate_batches(id),
  policy_effective_at TEXT,
  outcome_ticket INTEGER CHECK (outcome_ticket IS NULL OR outcome_ticket BETWEEN 0 AND 9999),
  idempotency_key TEXT NOT NULL,
  reserve_ledger_id TEXT,
  settlement_ledger_id TEXT,
  settled_at TEXT,
  -- Immutable accepted/opening context, retained separately from the expiry policy actually applied.
  policy_context_at_open TEXT NOT NULL DEFAULT '{}',
  decision_mode TEXT NOT NULL CHECK (decision_mode IN ('ADMIN_WINRATE','HYBRID_5M')),
  -- Instrument fields are integer ticks; instrument mappings remain unavailable until feed contract approval.
  entry_price_ticks INTEGER CHECK (entry_price_ticks IS NULL OR entry_price_ticks > 0),
  tick_size_ticks INTEGER CHECK (tick_size_ticks IS NULL OR tick_size_ticks > 0),
  pip_size_ticks INTEGER CHECK (pip_size_ticks IS NULL OR pip_size_ticks > 0),
  entry_quote_timestamp TEXT,
  entry_quote_source TEXT,
  expiry_price_ticks INTEGER CHECK (expiry_price_ticks IS NULL OR expiry_price_ticks > 0),
  expiry_quote_timestamp TEXT,
  expiry_quote_source TEXT,
  expiry_quote_age_ms INTEGER CHECK (expiry_quote_age_ms IS NULL OR expiry_quote_age_ms >= 0),
  closing_price_ticks INTEGER CHECK (closing_price_ticks IS NULL OR closing_price_ticks > 0),
  closing_price_provenance TEXT CHECK (closing_price_provenance IS NULL OR closing_price_provenance IN (
    'MARKET_EXPIRY_TICK','SYNTHETIC_FOR_DISPLAY'
  )),
  -- Resolver metadata captures exactly which expiry-time policy and logic produced the final result.
  policy_scope_applied TEXT CHECK (policy_scope_applied IS NULL OR policy_scope_applied IN ('GLOBAL','PER_USER')),
  policy_target_bps_applied INTEGER CHECK (policy_target_bps_applied IS NULL OR policy_target_bps_applied BETWEEN 0 AND 10000),
  policy_version_applied INTEGER,
  global_policy_version_applied INTEGER,
  user_policy_version_applied INTEGER,
  policy_mode_applied TEXT CHECK (policy_mode_applied IS NULL OR policy_mode_applied IN ('PROBABILITY','BATCH_QUOTA')),
  policy_effective_at_expiry TEXT,
  resolver_version TEXT,
  resolver_reason TEXT,
  resolved_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key),
  CHECK (
    outcome IS NULL
    OR (
      technical_status='SETTLED'
      AND outcome='MENANG'
      AND win_factor_hundredths BETWEEN 89 AND 95
      AND total_return_minor = stake_minor + profit_minor
    )
    OR (
      technical_status='SETTLED'
      AND outcome='KALAH'
      AND win_factor_hundredths IS NULL
      AND profit_minor = 0 AND total_return_minor = 0
    )
  ),
  CHECK (
    technical_status<>'SETTLED'
    OR (outcome IN ('MENANG','KALAH') AND settled_at IS NOT NULL AND resolved_at IS NOT NULL)
  ),
  CHECK (
    technical_status<>'VOID_REFUNDED'
    OR (outcome IS NULL AND win_factor_hundredths IS NULL AND profit_minor=0
      AND total_return_minor=0 AND settled_at IS NOT NULL AND resolved_at IS NOT NULL)
  ),
  CHECK (outcome IS NULL OR technical_status='SETTLED')
);
CREATE INDEX IF NOT EXISTS idx_coin_rounds_user_created ON coin_rounds(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_coin_rounds_due ON coin_rounds(technical_status, settle_at);
CREATE INDEX IF NOT EXISTS idx_coin_rounds_batch ON coin_rounds(batch_id, created_at);
CREATE INDEX IF NOT EXISTS idx_coin_rounds_policy_expiry ON coin_rounds(technical_status, settle_at, policy_version_applied);

-- The opening snapshot can never be rewritten. Expiry policy/outcome fields are populated only by the resolver.
CREATE TRIGGER IF NOT EXISTS coin_rounds_snapshot_no_change
BEFORE UPDATE OF user_id, symbol, direction, stake_minor, duration_seconds,
  accepted_at, settle_at, idempotency_key, reserve_ledger_id, policy_context_at_open,
  decision_mode, entry_price_ticks, tick_size_ticks, pip_size_ticks,
  entry_quote_timestamp, entry_quote_source
ON coin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Accepted Koin round snapshot is immutable');
END;

CREATE TRIGGER IF NOT EXISTS coin_rounds_resolved_facts_no_change
BEFORE UPDATE OF outcome, win_factor_hundredths, profit_minor, total_return_minor,
  policy_scope, effective_winrate_bps, policy_version, global_policy_version,
  user_policy_version, distribution_mode, batch_id, policy_effective_at,
  outcome_ticket, policy_scope_applied, policy_target_bps_applied,
  policy_version_applied, global_policy_version_applied, user_policy_version_applied,
  policy_mode_applied, policy_effective_at_expiry,
  expiry_price_ticks, expiry_quote_timestamp, expiry_quote_source, expiry_quote_age_ms,
  closing_price_ticks, closing_price_provenance, settlement_ledger_id,
  resolver_version, resolver_reason, resolved_at
ON coin_rounds
WHEN OLD.outcome IS NOT NULL OR OLD.technical_status IN ('SETTLED','VOID_REFUNDED')
BEGIN
  SELECT RAISE(ABORT, 'Resolved Koin round facts are immutable');
END;

CREATE TRIGGER IF NOT EXISTS coin_rounds_state_transition_guard
BEFORE UPDATE OF technical_status ON coin_rounds
WHEN NOT (
  OLD.technical_status=NEW.technical_status
  OR (OLD.technical_status='ACTIVE' AND NEW.technical_status IN ('PENDING_SETTLEMENT','RECONCILIATION_REQUIRED'))
  OR (OLD.technical_status='PENDING_SETTLEMENT' AND NEW.technical_status IN ('PROCESSING','DLQ','SETTLED','VOID_REFUNDED','RECONCILIATION_REQUIRED'))
  OR (OLD.technical_status='PROCESSING' AND NEW.technical_status IN ('DLQ','SETTLED','VOID_REFUNDED','RECONCILIATION_REQUIRED'))
  OR (OLD.technical_status='DLQ' AND NEW.technical_status IN ('PROCESSING','SETTLED','VOID_REFUNDED','RECONCILIATION_REQUIRED'))
  OR (OLD.technical_status='RECONCILIATION_REQUIRED' AND NEW.technical_status IN ('PROCESSING','SETTLED','VOID_REFUNDED'))
)
BEGIN
  SELECT RAISE(ABORT, 'Invalid Koin round technical state transition');
END;

CREATE TRIGGER IF NOT EXISTS coin_rounds_no_delete
BEFORE DELETE ON coin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Koin round rows are retained');
END;

-- End of Koin round schema.
