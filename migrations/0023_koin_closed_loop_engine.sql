-- BINER v1.1 Koin closed-loop engine. Integer hundredths; no fiat conversion or payment path.
CREATE TABLE IF NOT EXISTS koin_wallets (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 available_units INTEGER NOT NULL DEFAULT 0 CHECK (available_units>=0),
 reserved_units INTEGER NOT NULL DEFAULT 0 CHECK (reserved_units>=0),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO koin_wallets(user_id,available_units,reserved_units)
 SELECT id,0,0 FROM users WHERE role='user' AND status='ACTIVE';

-- Keep provisioning complete for every Member who becomes active after this migration.
CREATE TRIGGER IF NOT EXISTS koin_member_wallet_provision_insert
AFTER INSERT ON users
WHEN NEW.role='user' AND NEW.status='ACTIVE'
BEGIN
 INSERT OR IGNORE INTO koin_wallets(user_id,available_units,reserved_units) VALUES(NEW.id,0,0);
END;
CREATE TRIGGER IF NOT EXISTS koin_member_wallet_provision_activate
AFTER UPDATE OF role,status ON users
WHEN NEW.role='user' AND NEW.status='ACTIVE'
BEGIN
 INSERT OR IGNORE INTO koin_wallets(user_id,available_units,reserved_units) VALUES(NEW.id,0,0);
END;

CREATE TABLE IF NOT EXISTS koin_ledger (
 id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),
 event_type TEXT NOT NULL CHECK(event_type IN ('ALLOCATION','ROUND_RESERVED','ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT')),
 amount_units INTEGER NOT NULL CHECK(amount_units>0),available_delta INTEGER NOT NULL DEFAULT 0,reserved_delta INTEGER NOT NULL DEFAULT 0,
 reference_type TEXT NOT NULL,reference_id TEXT NOT NULL,idempotency_key TEXT NOT NULL,
 actor_user_id TEXT REFERENCES users(id),note TEXT NOT NULL DEFAULT '',metadata_json TEXT NOT NULL DEFAULT '{}',
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),UNIQUE(user_id,idempotency_key),
 CHECK((event_type='ALLOCATION' AND available_delta=amount_units AND reserved_delta=0) OR
       (event_type='ROUND_RESERVED' AND available_delta=-amount_units AND reserved_delta=amount_units) OR
       (event_type='ROUND_WIN_SETTLEMENT' AND available_delta=amount_units AND available_delta>0 AND reserved_delta<0) OR
       (event_type='ROUND_LOSS_SETTLEMENT' AND amount_units>0 AND available_delta=0 AND reserved_delta<0))
);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_owner_created ON koin_ledger(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference ON koin_ledger(reference_type,reference_id);
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_update BEFORE UPDATE ON koin_ledger BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_APPEND_ONLY'); END;
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_delete BEFORE DELETE ON koin_ledger BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_APPEND_ONLY'); END;

CREATE TABLE IF NOT EXISTS koin_game_settings (
 singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1),allowed_durations_json TEXT NOT NULL DEFAULT '[]',
 allowed_symbols_json TEXT NOT NULL DEFAULT '[]',
 updated_by TEXT REFERENCES users(id),updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO koin_game_settings(singleton_id,allowed_durations_json,allowed_symbols_json)
 VALUES(1,'[]','[]');
CREATE TABLE IF NOT EXISTS koin_settings_audit (
 id TEXT PRIMARY KEY,actor_user_id TEXT NOT NULL REFERENCES users(id),setting_key TEXT NOT NULL,
 previous_json TEXT NOT NULL,next_json TEXT NOT NULL,reason TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TRIGGER IF NOT EXISTS koin_settings_audit_no_update BEFORE UPDATE ON koin_settings_audit BEGIN SELECT RAISE(ABORT,'KOIN_AUDIT_APPEND_ONLY'); END;
CREATE TRIGGER IF NOT EXISTS koin_settings_audit_no_delete BEFORE DELETE ON koin_settings_audit BEGIN SELECT RAISE(ABORT,'KOIN_AUDIT_APPEND_ONLY'); END;

CREATE TABLE IF NOT EXISTS koin_winrate_policies (
 id TEXT PRIMARY KEY,scope TEXT NOT NULL CHECK(scope IN ('GLOBAL','PER_USER')),scope_key TEXT NOT NULL,
 target_user_id TEXT REFERENCES users(id),target_bps INTEGER NOT NULL CHECK(target_bps BETWEEN 0 AND 10000),
 distribution_mode TEXT NOT NULL CHECK(distribution_mode IN ('PROBABILITY','BATCH_QUOTA','INHERIT')),
 batch_size INTEGER CHECK(batch_size IS NULL OR batch_size BETWEEN 1 AND 10000),
 schedule_type TEXT NOT NULL CHECK(schedule_type IN ('ALWAYS','DAILY','WEEKDAYS','WEEKENDS','INHERIT')),
 effective_at TEXT NOT NULL,expires_at TEXT,status TEXT NOT NULL CHECK(status IN ('ACTIVE','PAUSED','DISABLED')),
 version INTEGER NOT NULL CHECK(version>0),actor_user_id TEXT NOT NULL REFERENCES users(id),reason TEXT NOT NULL,
 idempotency_key TEXT NOT NULL,request_hash TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 UNIQUE(scope,scope_key,version),UNIQUE(scope,scope_key,idempotency_key),
 CHECK((scope='GLOBAL' AND scope_key='GLOBAL' AND target_user_id IS NULL AND distribution_mode IN ('PROBABILITY','BATCH_QUOTA') AND schedule_type IN ('ALWAYS','DAILY','WEEKDAYS','WEEKENDS')) OR
       (scope='PER_USER' AND scope_key=target_user_id AND target_user_id IS NOT NULL AND distribution_mode='INHERIT' AND schedule_type='INHERIT'))
);
CREATE INDEX IF NOT EXISTS idx_koin_policy_resolver ON koin_winrate_policies(scope,scope_key,version DESC,effective_at);
CREATE TABLE IF NOT EXISTS koin_policy_audit (
 id TEXT PRIMARY KEY,policy_id TEXT NOT NULL REFERENCES koin_winrate_policies(id),actor_user_id TEXT NOT NULL REFERENCES users(id),
 scope TEXT NOT NULL,target_user_id TEXT,action TEXT NOT NULL,previous_json TEXT,next_json TEXT NOT NULL,
 reason TEXT NOT NULL,effective_at TEXT NOT NULL,policy_version INTEGER NOT NULL,request_id TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_koin_policy_audit_created ON koin_policy_audit(created_at DESC);
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_update BEFORE UPDATE ON koin_policy_audit BEGIN SELECT RAISE(ABORT,'KOIN_AUDIT_APPEND_ONLY'); END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_delete BEFORE DELETE ON koin_policy_audit BEGIN SELECT RAISE(ABORT,'KOIN_AUDIT_APPEND_ONLY'); END;

CREATE TABLE IF NOT EXISTS koin_batch_counters (
 scope TEXT NOT NULL CHECK(scope IN ('GLOBAL','PER_USER')),scope_key TEXT NOT NULL,policy_version INTEGER NOT NULL,
 next_batch_no INTEGER NOT NULL DEFAULT 0,carried_remainder_bps INTEGER NOT NULL DEFAULT 0 CHECK(carried_remainder_bps BETWEEN 0 AND 9999),PRIMARY KEY(scope,scope_key,policy_version)
);
CREATE TABLE IF NOT EXISTS koin_policy_batches (
 id TEXT PRIMARY KEY,scope TEXT NOT NULL CHECK(scope IN ('GLOBAL','PER_USER')),scope_key TEXT NOT NULL,
 policy_version INTEGER NOT NULL,batch_no INTEGER NOT NULL,batch_size INTEGER NOT NULL CHECK(batch_size BETWEEN 1 AND 10000),
 win_quota INTEGER NOT NULL CHECK(win_quota BETWEEN 0 AND batch_size),rounding_remainder_bps INTEGER NOT NULL DEFAULT 0 CHECK(rounding_remainder_bps BETWEEN 0 AND 9999),
 used_count INTEGER NOT NULL DEFAULT 0 CHECK(used_count BETWEEN 0 AND batch_size),status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN','COMPLETE')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),UNIQUE(scope,scope_key,policy_version,batch_no)
);
CREATE INDEX IF NOT EXISTS idx_koin_batches_open ON koin_policy_batches(scope,scope_key,policy_version,status,used_count);
CREATE UNIQUE INDEX IF NOT EXISTS idx_koin_single_open_batch ON koin_policy_batches(scope,scope_key,policy_version) WHERE status='OPEN';
CREATE TABLE IF NOT EXISTS koin_batch_slots (
 id TEXT PRIMARY KEY,batch_id TEXT NOT NULL REFERENCES koin_policy_batches(id),slot_index INTEGER NOT NULL,
 outcome TEXT NOT NULL CHECK(outcome IN ('MENANG','KALAH')),round_id TEXT UNIQUE,claimed_at TEXT,
 UNIQUE(batch_id,slot_index)
);
CREATE INDEX IF NOT EXISTS idx_koin_slots_unclaimed ON koin_batch_slots(batch_id,round_id,slot_index);

CREATE TABLE IF NOT EXISTS koin_rounds (
 id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),symbol TEXT NOT NULL,
 direction TEXT NOT NULL CHECK(direction IN ('NAIK','TURUN')),stake_units INTEGER NOT NULL CHECK(stake_units>0),
 duration_seconds INTEGER NOT NULL CHECK(duration_seconds>0),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','PROCESSING','COMPLETED','RECONCILIATION_REQUIRED')),
 planned_outcome TEXT CHECK(planned_outcome IS NULL OR planned_outcome IN ('MENANG','KALAH')),outcome_random_value INTEGER,
 outcome TEXT CHECK(outcome IS NULL OR outcome IN ('MENANG','KALAH')),
 payout_factor_hundredths INTEGER CHECK(payout_factor_hundredths IS NULL OR payout_factor_hundredths BETWEEN 89 AND 95),
 profit_units INTEGER NOT NULL DEFAULT 0 CHECK(profit_units>=0),award_units INTEGER NOT NULL DEFAULT 0 CHECK(award_units>=0),
 policy_scope TEXT NOT NULL CHECK(policy_scope IN ('GLOBAL','PER_USER')),effective_winrate_bps INTEGER NOT NULL CHECK(effective_winrate_bps BETWEEN 0 AND 10000),
 policy_version INTEGER NOT NULL,global_policy_version INTEGER NOT NULL,user_policy_version INTEGER,
 distribution_mode TEXT NOT NULL CHECK(distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),batch_id TEXT REFERENCES koin_policy_batches(id),policy_effective_at TEXT NOT NULL,policy_target_user_id TEXT REFERENCES users(id),
 batch_slot_index INTEGER,request_key TEXT NOT NULL,request_hash TEXT NOT NULL,started_at TEXT NOT NULL,due_at TEXT NOT NULL,settled_at TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),UNIQUE(user_id,request_key)
);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_owner_created ON koin_rounds(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_due ON koin_rounds(status,due_at);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_policy ON koin_rounds(policy_scope,policy_version,created_at);
CREATE TRIGGER IF NOT EXISTS koin_round_snapshot_immutable BEFORE UPDATE OF user_id,symbol,direction,stake_units,duration_seconds,policy_scope,effective_winrate_bps,policy_version,global_policy_version,user_policy_version,distribution_mode,batch_id,policy_effective_at,policy_target_user_id,request_key,request_hash,started_at,due_at ON koin_rounds
WHEN OLD.user_id<>NEW.user_id OR OLD.symbol<>NEW.symbol OR OLD.direction<>NEW.direction OR OLD.stake_units<>NEW.stake_units OR OLD.duration_seconds<>NEW.duration_seconds OR OLD.policy_scope<>NEW.policy_scope OR OLD.effective_winrate_bps<>NEW.effective_winrate_bps OR OLD.policy_version<>NEW.policy_version OR OLD.global_policy_version<>NEW.global_policy_version OR COALESCE(OLD.user_policy_version,-1)<>COALESCE(NEW.user_policy_version,-1) OR OLD.distribution_mode<>NEW.distribution_mode OR COALESCE(OLD.batch_id,'')<>COALESCE(NEW.batch_id,'') OR OLD.policy_effective_at<>NEW.policy_effective_at OR COALESCE(OLD.policy_target_user_id,'')<>COALESCE(NEW.policy_target_user_id,'') OR OLD.request_key<>NEW.request_key OR OLD.request_hash<>NEW.request_hash OR OLD.started_at<>NEW.started_at OR OLD.due_at<>NEW.due_at
BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_SNAPSHOT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_rounds_no_delete BEFORE DELETE ON koin_rounds BEGIN SELECT RAISE(ABORT,'KOIN_ROUNDS_APPEND_ONLY'); END;

-- The outcome selected for a round is immutable after its first server assignment.
CREATE TRIGGER IF NOT EXISTS koin_round_plan_immutable BEFORE UPDATE OF planned_outcome,outcome_random_value,batch_slot_index,outcome,payout_factor_hundredths,profit_units,award_units ON koin_rounds
WHEN (OLD.planned_outcome IS NOT NULL AND COALESCE(OLD.planned_outcome,'')<>COALESCE(NEW.planned_outcome,'')) OR
     (OLD.outcome_random_value IS NOT NULL AND COALESCE(OLD.outcome_random_value,-1)<>COALESCE(NEW.outcome_random_value,-1)) OR
     (OLD.batch_slot_index IS NOT NULL AND COALESCE(OLD.batch_slot_index,-1)<>COALESCE(NEW.batch_slot_index,-1)) OR
     (OLD.outcome IS NOT NULL AND COALESCE(OLD.outcome,'')<>COALESCE(NEW.outcome,'')) OR
     (OLD.payout_factor_hundredths IS NOT NULL AND COALESCE(OLD.payout_factor_hundredths,-1)<>COALESCE(NEW.payout_factor_hundredths,-1)) OR
     (OLD.outcome IS NOT NULL AND (OLD.profit_units<>NEW.profit_units OR OLD.award_units<>NEW.award_units))
BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_OUTCOME_IMMUTABLE'); END;

-- A round cannot exist without a server-selected outcome.
CREATE TRIGGER IF NOT EXISTS koin_round_requires_plan
BEFORE INSERT ON koin_rounds
WHEN NEW.planned_outcome IS NULL OR NEW.policy_effective_at IS NULL
BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_PLAN_REQUIRED'); END;

-- D1 batch rollback is enforced if reservation cannot be tied to a valid round.
CREATE TRIGGER IF NOT EXISTS koin_ledger_round_reservation_guard
BEFORE INSERT ON koin_ledger
WHEN NEW.event_type='ROUND_RESERVED' AND NOT EXISTS (
 SELECT 1 FROM koin_rounds r WHERE r.id=NEW.reference_id AND r.user_id=NEW.user_id
 AND r.status='ACTIVE' AND r.planned_outcome IS NOT NULL AND r.stake_units=NEW.amount_units
)
BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_RESERVATION_INVARIANT'); END;

CREATE TRIGGER IF NOT EXISTS koin_ledger_round_settlement_guard
BEFORE INSERT ON koin_ledger
WHEN NEW.event_type IN ('ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT') AND NOT EXISTS (
 SELECT 1 FROM koin_rounds r JOIN koin_ledger reserve
   ON reserve.user_id=r.user_id AND reserve.reference_type='ROUND' AND reserve.reference_id=r.id AND reserve.event_type='ROUND_RESERVED'
 WHERE r.id=NEW.reference_id AND r.user_id=NEW.user_id AND r.status='PROCESSING'
   AND reserve.amount_units=r.stake_units AND NEW.reserved_delta=-r.stake_units
   AND ((NEW.event_type='ROUND_WIN_SETTLEMENT' AND r.planned_outcome='MENANG'
         AND NEW.amount_units=NEW.available_delta
         AND NEW.amount_units=r.stake_units+CAST(json_extract(NEW.metadata_json,'$.profitUnits') AS INTEGER)
         AND CAST(json_extract(NEW.metadata_json,'$.factorHundredths') AS INTEGER) BETWEEN 89 AND 95
         AND json_extract(NEW.metadata_json,'$.outcome')='MENANG')
     OR (NEW.event_type='ROUND_LOSS_SETTLEMENT' AND r.planned_outcome='KALAH'
         AND NEW.amount_units=r.stake_units AND NEW.available_delta=0
         AND COALESCE(CAST(json_extract(NEW.metadata_json,'$.profitUnits') AS INTEGER),0)=0
         AND json_extract(NEW.metadata_json,'$.factorHundredths') IS NULL
         AND json_extract(NEW.metadata_json,'$.outcome')='KALAH'))
   AND NOT EXISTS (SELECT 1 FROM koin_ledger settled WHERE settled.user_id=r.user_id AND settled.reference_type='ROUND'
     AND settled.reference_id=r.id AND settled.event_type IN ('ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT'))
)
BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_SETTLEMENT_INVARIANT'); END;

-- Versioned winrate policies are append-only; updates create a new version.
CREATE TRIGGER IF NOT EXISTS koin_winrate_policies_no_update
BEFORE UPDATE ON koin_winrate_policies
BEGIN SELECT RAISE(ABORT,'KOIN_POLICY_VERSION_APPEND_ONLY'); END;
CREATE TRIGGER IF NOT EXISTS koin_winrate_policies_no_delete
BEFORE DELETE ON koin_winrate_policies
BEGIN SELECT RAISE(ABORT,'KOIN_POLICY_VERSION_APPEND_ONLY'); END;

-- Batch outcome slots and batch identity remain immutable after creation.
CREATE TRIGGER IF NOT EXISTS koin_batch_slots_outcome_immutable
BEFORE UPDATE OF batch_id,slot_index,outcome ON koin_batch_slots
WHEN OLD.batch_id<>NEW.batch_id OR OLD.slot_index<>NEW.slot_index OR OLD.outcome<>NEW.outcome
BEGIN SELECT RAISE(ABORT,'KOIN_BATCH_SLOT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_batch_slots_no_delete
BEFORE DELETE ON koin_batch_slots
BEGIN SELECT RAISE(ABORT,'KOIN_BATCH_SLOT_APPEND_ONLY'); END;
CREATE TRIGGER IF NOT EXISTS koin_batch_slot_claim_once
BEFORE UPDATE OF round_id ON koin_batch_slots
WHEN OLD.round_id IS NOT NULL AND COALESCE(OLD.round_id,'')<>COALESCE(NEW.round_id,'')
BEGIN SELECT RAISE(ABORT,'KOIN_BATCH_SLOT_ALREADY_CLAIMED'); END;

CREATE TRIGGER IF NOT EXISTS koin_policy_batches_identity_immutable
BEFORE UPDATE OF id,scope,scope_key,policy_version,batch_no,batch_size,win_quota,rounding_remainder_bps ON koin_policy_batches
WHEN OLD.id<>NEW.id OR OLD.scope<>NEW.scope OR OLD.scope_key<>NEW.scope_key OR OLD.policy_version<>NEW.policy_version OR OLD.batch_no<>NEW.batch_no OR OLD.batch_size<>NEW.batch_size OR OLD.win_quota<>NEW.win_quota OR OLD.rounding_remainder_bps<>NEW.rounding_remainder_bps
BEGIN SELECT RAISE(ABORT,'KOIN_BATCH_IDENTITY_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_policy_batches_no_delete
BEFORE DELETE ON koin_policy_batches
BEGIN SELECT RAISE(ABORT,'KOIN_BATCH_APPEND_ONLY'); END;
