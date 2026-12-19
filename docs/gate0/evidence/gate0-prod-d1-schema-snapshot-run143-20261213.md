# Production D1 schema snapshot — Run 143

- Captured: 2026-12-13T10:44:00+07:00 (Asia/Jakarta)
- Database: `biner-db` / `25ca82bc-ff0a-48ef-8a53-71cfa9832485`
- Repository main: `109877939349191b5951fd765bf57c581642762e`
- Queries: SELECT-only against `sqlite_master` and `d1_migrations`.
- Schema query metadata: rows_read=101, rows_written=0, changes=0, changed_db=false, size_after=319488.
- Migration query metadata: rows_read=22, rows_written=0, changes=0, changed_db=false.
- Tables returned (excluding Cloudflare internal `_cf_KV`): 19.
- Applied migration rows: 22.
- Repository migration files: 22.
- Applied but absent from repository: none.
- Repository files not applied: none.

## Full active table DDL

### `audit_logs`

```sql
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
)
```

### `auth_attempts`

```sql
CREATE TABLE auth_attempts (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
)
```

### `auth_identities`

```sql
CREATE TABLE auth_identities (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  provider_subject TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_login_at TEXT,
  UNIQUE(provider, provider_subject),
  UNIQUE(provider, user_id)
)
```

### `d1_migrations`

```sql
CREATE TABLE "d1_migrations" (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)
```

### `deposit_requests`

```sql
CREATE TABLE deposit_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  asset TEXT NOT NULL,
  amount_units INTEGER NOT NULL CHECK (amount_units > 0),
  reference_note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  reviewed_by TEXT REFERENCES users(id),
  reviewed_at TEXT,
  review_note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
, method TEXT NOT NULL DEFAULT 'BANK_TRANSFER', proof_data_url TEXT, provider_name TEXT NOT NULL DEFAULT '', provider_invoice_id TEXT, provider_ref TEXT, provider_status TEXT NOT NULL DEFAULT 'none', provider_total_units INTEGER NOT NULL DEFAULT 0, provider_unique_code INTEGER NOT NULL DEFAULT 0, provider_fee_units INTEGER NOT NULL DEFAULT 0, provider_net_units INTEGER NOT NULL DEFAULT 0, provider_fee_by TEXT NOT NULL DEFAULT '', provider_qris_type TEXT NOT NULL DEFAULT '', provider_qris_payload TEXT NOT NULL DEFAULT '', provider_qris_image TEXT NOT NULL DEFAULT '', provider_pay_url TEXT NOT NULL DEFAULT '', provider_expires_at TEXT, provider_paid_at TEXT, provider_checked_at TEXT, provider_sandbox INTEGER NOT NULL DEFAULT 0, provider_credit_token TEXT, provider_credited_at TEXT)
```

### `exchange_trades`

```sql
CREATE TABLE exchange_trades (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  from_asset TEXT NOT NULL,
  to_asset TEXT NOT NULL,
  from_units INTEGER NOT NULL CHECK (from_units > 0),
  to_units INTEGER NOT NULL CHECK (to_units > 0),
  from_price_usdt REAL NOT NULL,
  to_price_usdt REAL NOT NULL,
  fee_units INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
)
```

### `idempotency_requests`

```sql
CREATE TABLE idempotency_requests (
  user_id TEXT NOT NULL REFERENCES users(id),
  operation TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PROCESSING' CHECK (status IN ('PROCESSING','COMPLETED')),
  response_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT,
  PRIMARY KEY (user_id, operation, idempotency_key)
)
```

### `invite_codes`

```sql
CREATE TABLE invite_codes (
  id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL UNIQUE,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  use_count INTEGER NOT NULL DEFAULT 0 CHECK (use_count >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_used_at TEXT
)
```

### `ledger`

```sql
CREATE TABLE ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  asset TEXT NOT NULL,
  event_type TEXT NOT NULL,
  available_delta INTEGER NOT NULL DEFAULT 0,
  locked_delta INTEGER NOT NULL DEFAULT 0,
  reference_type TEXT,
  reference_id TEXT,
  idempotency_key TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key)
)
```

### `mou_documents`

```sql
CREATE TABLE mou_documents (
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
, investor_full_name TEXT, investor_phone TEXT, investor_address TEXT, investment_amount TEXT, tenor TEXT, signature_data_url TEXT, signature_sha256 TEXT, admin_acknowledged_at TEXT)
```

### `owner_guard`

```sql
CREATE TABLE owner_guard (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  owner_user_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
)
```

### `positions`

```sql
CREATE TABLE positions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  symbol TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('LONG','SHORT')),
  margin_units INTEGER NOT NULL CHECK (margin_units > 0),
  leverage INTEGER NOT NULL CHECK (leverage BETWEEN 1 AND 10),
  quantity_units INTEGER NOT NULL CHECK (quantity_units > 0),
  entry_price REAL NOT NULL CHECK (entry_price > 0),
  exit_price REAL,
  pnl_units INTEGER NOT NULL DEFAULT 0,
  fee_units INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','CLOSED')),
  opened_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  closed_at TEXT
, settlement_note TEXT, settled_by TEXT, settled_at TEXT, hands_units INTEGER NOT NULL DEFAULT 0, multiplier_x REAL NOT NULL DEFAULT 1, market_source TEXT NOT NULL DEFAULT '', market_updated_at TEXT, balance_before_units INTEGER NOT NULL DEFAULT 0)
```

### `sessions`

```sql
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
)
```

### `system_control`

```sql
CREATE TABLE system_control (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK (is_paused IN (0, 1)),
  reason TEXT NOT NULL DEFAULT '',
  updated_by TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
)
```

### `trade_open_rate_limits`

```sql
CREATE TABLE trade_open_rate_limits (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  window_started_at INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0 CHECK (hits >= 0)
)
```

### `user_notifications`

```sql
CREATE TABLE user_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('success','info','warning','error')),
  reference_type TEXT,
  reference_id TEXT,
  dedupe_key TEXT NOT NULL UNIQUE,
  is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  read_at TEXT
)
```

### `users`

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin','owner')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','FROZEN','CLOSED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
, phone TEXT, invite_code_used TEXT NOT NULL DEFAULT '', bank TEXT, account_number TEXT, account_name TEXT, is_verified INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0,1)))
```

### `wallets`

```sql
CREATE TABLE wallets (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  asset TEXT NOT NULL,
  available_units INTEGER NOT NULL DEFAULT 0 CHECK (available_units >= 0),
  locked_units INTEGER NOT NULL DEFAULT 0 CHECK (locked_units >= 0),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (user_id, asset)
)
```

### `withdrawal_requests`

```sql
CREATE TABLE withdrawal_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  asset TEXT NOT NULL,
  amount_units INTEGER NOT NULL CHECK (amount_units > 0),
  destination TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  reviewed_by TEXT REFERENCES users(id),
  reviewed_at TEXT,
  review_note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
, payout_proof_data_url TEXT, payout_proof_uploaded_by TEXT, payout_proof_uploaded_at TEXT)
```

## Applied migration history

| ID | Migration | Applied at |
|---:|---|---|
| 1 | `0001_initial.sql` | 2026-12-08 17:25:25 |
| 2 | `0002_idempotency.sql` | 2026-12-08 17:25:26 |
| 3 | `0003_whatsapp_auth.sql` | 2026-12-08 17:25:26 |
| 4 | `0004_idr_deposit_proof_trade_settlement.sql` | 2026-12-08 17:25:27 |
| 5 | `0005_system_control.sql` | 2026-12-08 17:25:27 |
| 6 | `0006_account_review_audit_immutability.sql` | 2026-12-08 17:25:28 |
| 7 | `0007_invite_codes.sql` | 2026-12-08 17:25:28 |
| 8 | `0008_trade_contract.sql` | 2026-12-08 17:25:29 |
| 9 | `0009_audit_entity_lookup.sql` | 2026-12-08 17:25:29 |
| 10 | `0010_align_user_wallets_with_shariaearn.sql` | 2026-12-08 17:25:30 |
| 11 | `0011_user_notifications.sql` | 2026-12-08 17:26:02 |
| 12 | `0012_trade_open_rate_limit.sql` | 2026-12-08 17:26:11 |
| 13 | `0013_withdrawal_payout_proof.sql` | 2026-12-08 17:26:14 |
| 14 | `0014_invitation_whitelist.sql` | 2026-12-08 17:26:22 |
| 15 | `0015_transaction_notifications.sql` | 2026-12-08 17:26:28 |
| 16 | `0016_exchange_notifications.sql` | 2026-12-08 17:26:31 |
| 17 | `0017_biner_invitation_whitelist.sql` | 2026-12-08 17:26:40 |
| 18 | `0018_mou_digital_signature.sql` | 2026-12-08 17:26:42 |
| 19 | `0019_mou_investor_fields_signature_image.sql` | 2026-12-08 17:26:45 |
| 20 | `0020_trade_balance_snapshot.sql` | 2026-12-08 17:26:47 |
| 21 | `0021_google_auth_identities.sql` | 2026-12-08 20:47:26 |
| 22 | `0022_dipay_qris_invoices.sql` | 2026-12-09 03:28:10 |

## Interpretation

- Legacy financial schema is present: `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `positions`, `mou_documents`.
- `ledger` is asset-based with integer `available_delta`/`locked_delta`, `asset`, and unique `(user_id,idempotency_key)`; it is not a Koin ledger.
- `wallets` stores materialized integer `available_units` and `locked_units` per `(user_id,asset)`. No Koin unit/scaling definition exists in schema.
- `positions` is LONG/SHORT, OPEN/CLOSED, with margin/leverage/quantity/entry/exit/PnL; it is legacy asset trading, not a Koin round.
- `idempotency_requests` exists for user/operation/key; no reservation/lock table, Koin round table, round event table, winrate policy, batch quota, immutable policy snapshot, or Koin-specific ledger table exists.
- `system_control` has one global `is_paused` flag; it is not a Winrate policy pause or per-user policy.

## Read-only row-count snapshot

| Table | Rows |
|---|---:|
| users | 4 |
| wallets | 18 |
| ledger | 0 |
| positions | 0 |
| deposit_requests | 0 |
| withdrawal_requests | 0 |
| exchange_trades | 0 |
| idempotency_requests | 0 |
| owner_guard | 0 |
| user_notifications | 0 |
| audit_logs | 10 |
| sessions | 3 |

Role/status aggregate: 1 active Admin, 3 active Member, 0 Owner. Wallet asset aggregate: BTC 3, ETH 3, HT 3, IDR 3, TEST 3, USDT 3. No balances or personal identifiers were read or recorded.

## Active-source mapping

Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` has no active `INSERT/UPDATE` statements for `wallets` or `ledger`; no active wallet/ledger/position mutation handler is present in the current source. The global legacy route guard returns HTTP 410 `LEGACY_FEATURE_DISABLED` for those APIs before their handlers. The schema remains legacy state, not an active Koin balance implementation.

The 22 applied migration names match all 22 files in current main's `migrations/` directory exactly; no applied migration is missing from source and no repository migration file is unapplied.
