# Production D1 Read-only Snapshot — 2026-12-12T23:22:11+07:00

- **Task:** G0-DATABASE-LEDGER-MAP-070
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- **Audit branch before write:** `audit/gate0-v11` at `dd32208f81781f413a1a344e5abb928cf8e8e978`
- **Worker:** `biner`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, traffic 100%.
- **D1:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production, APAC, read replication disabled.
- **Mode:** Cloudflare API GET + D1 SELECT-only. No production DDL/DML/migration.

## 1. Database and migration snapshot

Cloudflare D1 metadata reports 19 user tables and 319,488 bytes. A read-only `sqlite_master` catalog query returns 20 table objects because it also includes the internal `_cf_KV` table; excluding that internal table leaves 19. The catalog names are:

`audit_logs`, `auth_attempts`, `auth_identities`, `d1_migrations`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `ledger`, `mou_documents`, `owner_guard`, `positions`, `sessions`, `system_control`, `trade_open_rate_limits`, `user_notifications`, `users`, `wallets`, `withdrawal_requests` (plus internal `_cf_KV`).

The applied migration table contains 22 rows, IDs 1–22, through `0022_dipay_qris_invoices.sql`. The chain includes legacy IDR deposit/withdrawal, asset exchange, trading positions, wallets, idempotency, notifications, Google identities, and Dipay/QRIS fields. No applied migration name contains Koin/Coin/round/Winrate/policy/outcome functionality.

## 2. Actual wallet and ledger schema

- `wallets`: materialized rows keyed by `(user_id, asset)`; `available_units` and `locked_units` are INTEGER with nonnegative checks.
- `ledger`: INTEGER `available_delta` and `locked_delta`, asset/event/reference fields, idempotency key, unique `(user_id, idempotency_key)`; immutable UPDATE/DELETE triggers are present.
- `idempotency_requests`: keyed by user, operation and idempotency key; states `PROCESSING` and `COMPLETED`.
- `positions`: legacy asset positions with LONG/SHORT, margin, leverage, quantity, entry/exit price, PnL and OPEN/CLOSED status.
- `system_control`: singleton application pause/reason fields; it is not an Admin Winrate policy store.
- `owner_guard`: singleton Owner claim table.

The observed production snapshot has 18 wallet rows: three rows each for BTC, ETH, HT, IDR, TEST and USDT. Every asset aggregate has `available_units=0` and `locked_units=0`. The ledger currently has zero rows, so no current wallet balance can be reconstructed from ledger events; the wallet table is the only observed materialized balance store. This does not establish an approved Koin unit scale.

## 3. Aggregate-only row counts (no user identifiers)

| Table group | Rows |
|---|---:|
| users | 4 |
| owner_guard | 0 |
| wallets | 18 |
| ledger | 0 |
| open positions | 0 |
| all positions | 0 |
| deposit requests | 0 |
| withdrawal requests | 0 |
| exchange trades | 0 |
| user notifications | 0 |
| idempotency requests | 0 |
| audit logs | 10 |

## 4. Koin schema finding

The current production catalog contains no Koin balance/ledger, round, reservation/lock, Winrate policy, batch quota, immutable policy snapshot, outcome or settlement table. Existing `wallets`, `ledger` and `positions` are legacy economic-asset structures and are not an approved Koin accounting model. Their integer scaling is asset-specific; Koin's required two-decimal integer-cents contract is not evidenced in the existing schema.

## 5. Exact read-only query classes and metadata

Executed: `SELECT type,name,sql FROM sqlite_master WHERE type IN ('table','index','trigger') ORDER BY type,name`; `SELECT id,name,applied_at FROM d1_migrations ORDER BY id`; selected core table definitions; aggregate-only counts; wallet and ledger aggregates by asset.

Across all query responses: `rows_written=0`, `changes=0`, `changed_db=false`. No user IDs, emails, phone numbers, balances by individual account, or secret values were returned.

**Decision:** actual D1 schema and legacy balance semantics are now evidenced; Koin schema, balance, reservation and round lifecycle remain absent. Gate 0 remains **NO-GO** for functional changes or migration.
