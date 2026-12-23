-- BINER Market Symbol Master v3.0: expand new-round support to the 12 canonical symbols.
-- Legacy slash-form and .vxc symbols remain readable on historical rounds only.
-- Rebuild preserves all round/ledger links and reinstalls reservation/settlement/policy guards.

CREATE TABLE koin_rounds_replacement (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  symbol TEXT NOT NULL CHECK (symbol IN (
    'XAGUSD',
    'XAUUSD',
    'AUDUSD',
    'EURUSD',
    'GBPUSD',
    'NZDUSD',
    'BCHUSD',
    'BTCEUR',
    'BTCUSD',
    'DOGEUSD',
    'ETHUSD',
    'LTCUSD',
    'BTC/USDT',
    'ETH/USDT',
    'XAU/USD',
    'EUR/USD',
    'XAUUSD.vxc',
    'BTCUSD.vxc',
    'CADJPY.vxc',
    'EURUSD.vxc',
    'EURCAD.vxc',
    'XAGUSD.vxc'
  )),
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_cents INTEGER NOT NULL CHECK (stake_cents > 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds IN (15,30,45,60,300)),
  status TEXT NOT NULL DEFAULT 'RUNNING' CHECK (status IN ('RUNNING','SETTLED')),
  planned_outcome TEXT NOT NULL CHECK (planned_outcome IN ('MENANG','KALAH')),
  outcome TEXT CHECK (outcome IS NULL OR outcome IN ('MENANG','KALAH')),
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate_bp INTEGER NOT NULL CHECK (effective_winrate_bp BETWEEN 0 AND 10000),
  policy_version INTEGER NOT NULL,
  global_policy_version INTEGER NOT NULL,
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES koin_policy_batches(id) ON DELETE RESTRICT,
  batch_position INTEGER,
  policy_effective_at TEXT NOT NULL,
  policy_resolved_at TEXT NOT NULL,
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  policy_snapshot_json TEXT NOT NULL CHECK (json_valid(policy_snapshot_json)),
  payout_factor_bp INTEGER CHECK (payout_factor_bp IS NULL OR payout_factor_bp BETWEEN 85 AND 95),
  win_amount_cents INTEGER NOT NULL DEFAULT 0 CHECK (win_amount_cents >= 0),
  total_payout_cents INTEGER NOT NULL DEFAULT 0 CHECK (total_payout_cents >= 0),
  idempotency_key TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  settled_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  win_profit_percent INTEGER CHECK (win_profit_percent IS NULL OR win_profit_percent BETWEEN 85 AND 95),
  total_multiplier_bp INTEGER CHECK (total_multiplier_bp IS NULL OR total_multiplier_bp BETWEEN 18500 AND 19500),
  UNIQUE(user_id, idempotency_key),
  CHECK (ends_at > starts_at),
  CHECK ((policy_scope='GLOBAL' AND target_user_id IS NULL AND user_policy_version IS NULL AND policy_version=global_policy_version)
    OR (policy_scope='PER_USER' AND target_user_id=user_id AND user_policy_version IS NOT NULL AND policy_version=user_policy_version)),
  CHECK ((distribution_mode='PROBABILITY' AND batch_id IS NULL AND batch_position IS NULL)
    OR (distribution_mode='BATCH_QUOTA' AND batch_id IS NOT NULL AND batch_position BETWEEN 1 AND 10000))
);

INSERT INTO koin_rounds_replacement (
  id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,outcome,
  policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
  distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
  policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
  starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
)
SELECT
  id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,outcome,
  policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
  distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
  policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
  starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
FROM koin_rounds;

DROP TABLE koin_rounds;
ALTER TABLE koin_rounds_replacement RENAME TO koin_rounds;

CREATE INDEX idx_koin_rounds_user_status_created ON koin_rounds(user_id,status,created_at DESC);
CREATE INDEX idx_koin_rounds_due ON koin_rounds(status,ends_at);
CREATE INDEX idx_koin_rounds_user_outcome_created ON koin_rounds(user_id,outcome,settled_at DESC);
CREATE INDEX idx_koin_rounds_batch_position ON koin_rounds(batch_id,batch_position);

CREATE TRIGGER koin_round_validate_reservation
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE WHEN NEW.status <> 'RUNNING' OR NEW.outcome IS NOT NULL OR NEW.settled_at IS NOT NULL
    THEN RAISE(ABORT, 'KOIN_ROUND_INVALID_INITIAL_STATE') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_accounts WHERE user_id=NEW.user_id AND available_cents >= NEW.stake_cents
  ) THEN RAISE(ABORT, 'INSUFFICIENT_KOIN') END;
END;

CREATE TRIGGER koin_round_reserve_stake
AFTER INSERT ON koin_rounds
BEGIN
  UPDATE koin_accounts
  SET available_cents=available_cents - NEW.stake_cents,
      reserved_cents=reserved_cents + NEW.stake_cents,
      updated_at=NEW.created_at
  WHERE user_id=NEW.user_id;
  INSERT INTO koin_ledger(
    id,user_id,event_type,delta_available_cents,delta_reserved_cents,
    balance_available_after_cents,balance_reserved_after_cents,
    reference_type,reference_id,actor_user_id,idempotency_key,note,created_at
  ) SELECT
    lower(hex(randomblob(16))), NEW.user_id, 'ROUND_RESERVED', -NEW.stake_cents, NEW.stake_cents,
    a.available_cents, a.reserved_cents, 'ROUND', NEW.id, NEW.user_id,
    'round:' || NEW.id || ':reserve', 'Modal ronde dipindahkan ke saldo terkunci.', NEW.created_at
  FROM koin_accounts a WHERE a.user_id=NEW.user_id;
END;

CREATE TRIGGER koin_round_probability_only
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE
    WHEN NEW.distribution_mode <> 'PROBABILITY'
      OR NEW.batch_id IS NOT NULL
      OR NEW.batch_position IS NOT NULL
    THEN RAISE(ABORT, 'KOIN_ROUND_DISTRIBUTION_MODE_INVALID')
  END;
  SELECT CASE
    WHEN NEW.payout_factor_bp IS NOT NULL
      OR NEW.win_profit_percent IS NOT NULL
      OR NEW.total_multiplier_bp IS NOT NULL
      OR NEW.win_amount_cents <> 0
      OR NEW.total_payout_cents <> 0
    THEN RAISE(ABORT, 'KOIN_ROUND_PAYOUT_MUST_BE_SETTLED_BY_SYSTEM')
  END;
  SELECT CASE
    WHEN json_extract(NEW.policy_snapshot_json, '$.payout_rule.mode') IS NOT 'RANDOM_PER_WIN'
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.includes_stake') IS NOT 1
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.min_total_multiplier_bp') IS NOT 18500
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.max_total_multiplier_bp') IS NOT 19500
    THEN RAISE(ABORT, 'KOIN_ROUND_PAYOUT_SNAPSHOT_INVALID')
  END;
END;

CREATE TRIGGER koin_round_validate_stake_bounds
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE
    WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 5000000
    THEN RAISE(ABORT, 'KOIN_STAKE_OUT_OF_RANGE')
  END;
END;

CREATE TRIGGER koin_round_validate_settlement
BEFORE UPDATE ON koin_rounds
BEGIN
  SELECT CASE WHEN OLD.status <> 'RUNNING' OR NEW.status <> 'SETTLED'
    THEN RAISE(ABORT, 'KOIN_ROUND_STATE_IMMUTABLE') END;
  SELECT CASE WHEN
    NEW.id IS NOT OLD.id OR NEW.user_id IS NOT OLD.user_id OR NEW.symbol IS NOT OLD.symbol
    OR NEW.direction IS NOT OLD.direction OR NEW.stake_cents IS NOT OLD.stake_cents
    OR NEW.duration_seconds IS NOT OLD.duration_seconds OR NEW.planned_outcome IS NOT OLD.planned_outcome
    OR NEW.policy_scope IS NOT OLD.policy_scope OR NEW.effective_winrate_bp IS NOT OLD.effective_winrate_bp
    OR NEW.policy_version IS NOT OLD.policy_version OR NEW.global_policy_version IS NOT OLD.global_policy_version
    OR NEW.user_policy_version IS NOT OLD.user_policy_version OR NEW.distribution_mode IS NOT OLD.distribution_mode
    OR NEW.batch_id IS NOT OLD.batch_id OR NEW.batch_position IS NOT OLD.batch_position
    OR NEW.policy_effective_at IS NOT OLD.policy_effective_at OR NEW.policy_resolved_at IS NOT OLD.policy_resolved_at
    OR NEW.target_user_id IS NOT OLD.target_user_id OR NEW.policy_snapshot_json IS NOT OLD.policy_snapshot_json
    OR NEW.idempotency_key IS NOT OLD.idempotency_key OR NEW.starts_at IS NOT OLD.starts_at
    OR NEW.ends_at IS NOT OLD.ends_at OR NEW.created_at IS NOT OLD.created_at
    OR NEW.payout_factor_bp IS NOT OLD.payout_factor_bp
    THEN RAISE(ABORT, 'KOIN_ROUND_SNAPSHOT_IMMUTABLE') END;
  SELECT CASE WHEN NEW.outcome IS NULL OR NEW.outcome <> OLD.planned_outcome
    THEN RAISE(ABORT, 'KOIN_ROUND_OUTCOME_MISMATCH') END;
  SELECT CASE WHEN NEW.settled_at IS NULL OR NEW.settled_at < OLD.ends_at
    THEN RAISE(ABORT, 'KOIN_ROUND_NOT_DUE') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_accounts WHERE user_id=OLD.user_id AND reserved_cents >= OLD.stake_cents
  ) THEN RAISE(ABORT, 'KOIN_RESERVED_BALANCE_MISMATCH') END;
  SELECT CASE WHEN NEW.outcome='KALAH' AND (
    NEW.payout_factor_bp IS NOT NULL
    OR NEW.win_profit_percent IS NOT NULL
    OR NEW.total_multiplier_bp IS NOT NULL
    OR NEW.win_amount_cents <> 0
    OR NEW.total_payout_cents <> 0
  ) THEN RAISE(ABORT, 'KOIN_LOSS_PAYOUT_INVALID') END;
  SELECT CASE WHEN NEW.outcome='MENANG' AND (
    NEW.payout_factor_bp IS NOT NULL
    OR NEW.win_profit_percent IS NULL
    OR NEW.win_profit_percent NOT BETWEEN 85 AND 95
    OR NEW.total_multiplier_bp IS NULL
    OR NEW.total_multiplier_bp <> 10000 + (NEW.win_profit_percent * 100)
    OR NEW.total_multiplier_bp NOT BETWEEN 18500 AND 19500
    OR NEW.win_amount_cents <> CAST((OLD.stake_cents * NEW.win_profit_percent + 99) / 100 AS INTEGER)
    OR NEW.total_payout_cents <> OLD.stake_cents + NEW.win_amount_cents
    OR NEW.total_payout_cents <> CAST((OLD.stake_cents * NEW.total_multiplier_bp + 9999) / 10000 AS INTEGER)
  ) THEN RAISE(ABORT, 'KOIN_WIN_PAYOUT_INVALID') END;
END;

CREATE TRIGGER koin_round_apply_settlement
AFTER UPDATE OF status ON koin_rounds
WHEN OLD.status='RUNNING' AND NEW.status='SETTLED'
BEGIN
  UPDATE koin_accounts
  SET reserved_cents=reserved_cents - NEW.stake_cents,
      available_cents=available_cents + CASE WHEN NEW.outcome='MENANG' THEN NEW.total_payout_cents ELSE 0 END,
      updated_at=NEW.settled_at
  WHERE user_id=NEW.user_id;
  INSERT INTO koin_ledger(
    id,user_id,event_type,delta_available_cents,delta_reserved_cents,
    balance_available_after_cents,balance_reserved_after_cents,
    reference_type,reference_id,actor_user_id,idempotency_key,note,created_at
  ) SELECT
    lower(hex(randomblob(16))), NEW.user_id,
    CASE WHEN NEW.outcome='MENANG' THEN 'ROUND_SETTLED_WIN' ELSE 'ROUND_SETTLED_LOSS' END,
    CASE WHEN NEW.outcome='MENANG' THEN NEW.total_payout_cents ELSE 0 END,
    -NEW.stake_cents, a.available_cents, a.reserved_cents,
    'ROUND', NEW.id, NULL, 'round:' || NEW.id || ':settlement',
    CASE WHEN NEW.outcome='MENANG' THEN 'Settlement MENANG; modal dan hadiah dikreditkan satu kali.' ELSE 'Settlement KALAH; seluruh modal ronde dikonsumsi.' END,
    NEW.settled_at
  FROM koin_accounts a WHERE a.user_id=NEW.user_id;
END;

CREATE TRIGGER koin_round_canonical_symbols_only_insert
BEFORE INSERT ON koin_rounds
WHEN NEW.symbol NOT IN ('XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD')
BEGIN
  SELECT RAISE(ABORT, 'KOIN_ROUND_SYMBOL_NOT_ALLOWED');
END;


-- Immutable canonical instrument catalog. Provider mappings remain unverified until
-- runtime evidence is collected; do not invent pip size, spread or feed availability.
CREATE TABLE koin_market_instruments (
  symbol TEXT PRIMARY KEY CHECK (symbol IN (
    'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
    'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
  )),
  display_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('METALS','FOREX','CRYPTO')),
  base_asset TEXT NOT NULL,
  quote_asset TEXT NOT NULL CHECK (quote_asset IN ('USD','EUR')),
  provider_name TEXT NOT NULL CHECK (provider_name IN ('BIQUOTE','KRAKEN')),
  provider_symbol TEXT,
  provider_mapping_status TEXT NOT NULL CHECK (provider_mapping_status IN ('UNVERIFIED','PENDING_VERIFICATION','VERIFIED')),
  pip_size TEXT,
  max_spread_pips TEXT,
  price_mode TEXT NOT NULL CHECK (price_mode IN ('PUBLIC_TICK','PUBLIC_OHLC_DISPLAY','DAILY_FX_REFERENCE','WIDGET_VISUAL')),
  availability_status TEXT NOT NULL DEFAULT 'UNAVAILABLE'
    CHECK (availability_status IN ('FRESH','FRESH_FROM_CACHE','STALE','UNAVAILABLE','INVALID_DATA','RECONCILIATION_PENDING')),
  resolution_5m_enabled INTEGER NOT NULL DEFAULT 0 CHECK (resolution_5m_enabled IN (0,1)),
  is_catalog_fixed INTEGER NOT NULL DEFAULT 1 CHECK (is_catalog_fixed=1),
  sort_order INTEGER NOT NULL UNIQUE CHECK (sort_order BETWEEN 1 AND 12),
  config_version INTEGER NOT NULL DEFAULT 1 CHECK (config_version >= 1),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (
    (symbol='BTCEUR' AND provider_name='KRAKEN' AND provider_symbol IS NULL)
    OR
    (symbol<>'BTCEUR' AND provider_name='BIQUOTE' AND provider_symbol=symbol)
  ),
  CHECK (resolution_5m_enabled=0 OR (
    provider_mapping_status='VERIFIED'
    AND pip_size IS NOT NULL
    AND max_spread_pips IS NOT NULL
    AND availability_status='FRESH'
  ))
);

INSERT INTO koin_market_instruments (
  symbol,display_name,category,base_asset,quote_asset,provider_name,provider_symbol,
  provider_mapping_status,pip_size,max_spread_pips,price_mode,availability_status,
  resolution_5m_enabled,is_catalog_fixed,sort_order,config_version
) VALUES
  ('XAGUSD','Silver vs US Dollar','METALS','XAG','USD','BIQUOTE','XAGUSD','UNVERIFIED',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,1,1),
  ('XAUUSD','Gold vs US Dollar','METALS','XAU','USD','BIQUOTE','XAUUSD','UNVERIFIED',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,2,1),
  ('AUDUSD','Australian Dollar vs US Dollar','FOREX','AUD','USD','BIQUOTE','AUDUSD','UNVERIFIED','0.0001',NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,3,1),
  ('EURUSD','Euro vs US Dollar','FOREX','EUR','USD','BIQUOTE','EURUSD','UNVERIFIED','0.0001',NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,4,1),
  ('GBPUSD','Great Britain Pound vs US Dollar','FOREX','GBP','USD','BIQUOTE','GBPUSD','UNVERIFIED','0.0001',NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,5,1),
  ('NZDUSD','New Zealand Dollar vs US Dollar','FOREX','NZD','USD','BIQUOTE','NZDUSD','UNVERIFIED','0.0001',NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,6,1),
  ('BCHUSD','Bitcoin Cash vs US Dollar','CRYPTO','BCH','USD','BIQUOTE','BCHUSD','UNVERIFIED',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,7,1),
  ('BTCEUR','Bitcoin vs Euro','CRYPTO','BTC','EUR','KRAKEN',NULL,'PENDING_VERIFICATION',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,8,1),
  ('BTCUSD','Bitcoin vs US Dollar','CRYPTO','BTC','USD','BIQUOTE','BTCUSD','UNVERIFIED',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,9,1),
  ('DOGEUSD','Dogecoin vs US Dollar','CRYPTO','DOGE','USD','BIQUOTE','DOGEUSD','UNVERIFIED',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,10,1),
  ('ETHUSD','Ethereum vs US Dollar','CRYPTO','ETH','USD','BIQUOTE','ETHUSD','UNVERIFIED',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,11,1),
  ('LTCUSD','Litecoin vs US Dollar','CRYPTO','LTC','USD','BIQUOTE','LTCUSD','UNVERIFIED',NULL,NULL,'PUBLIC_TICK','UNAVAILABLE',0,1,12,1);

CREATE TRIGGER koin_market_instruments_no_insert
BEFORE INSERT ON koin_market_instruments
BEGIN
  SELECT RAISE(ABORT,'KOIN_MARKET_CATALOG_FIXED');
END;
CREATE TRIGGER koin_market_instruments_no_update
BEFORE UPDATE ON koin_market_instruments
BEGIN
  SELECT RAISE(ABORT,'KOIN_MARKET_CATALOG_FIXED');
END;
CREATE TRIGGER koin_market_instruments_no_delete
BEFORE DELETE ON koin_market_instruments
BEGIN
  SELECT RAISE(ABORT,'KOIN_MARKET_CATALOG_FIXED');
END;

-- Rebuild of koin_rounds removes table-attached triggers from migration 0040.
-- Restore the retired BATCH_QUOTA guards after the table swap.
CREATE TRIGGER koin_rounds_probability_only_insert
BEFORE INSERT ON koin_rounds
WHEN NEW.distribution_mode<>'PROBABILITY' OR NEW.batch_id IS NOT NULL OR NEW.batch_position IS NOT NULL
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;

CREATE TRIGGER koin_rounds_probability_only_update
BEFORE UPDATE OF distribution_mode,batch_id,batch_position ON koin_rounds
WHEN NEW.distribution_mode<>'PROBABILITY' OR NEW.batch_id IS NOT NULL OR NEW.batch_position IS NOT NULL
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;
