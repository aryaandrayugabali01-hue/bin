# BINER Production Worker and D1 Schema Snapshot — 2026-12-12

**Task:** G0-OWNER-BOOTSTRAP-050 (baseline evidence)  
**Captured:** 2026-12-12T15:44:29+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Mode:** Cloudflare configuration inspection + D1 SELECT-only snapshot.

## 1. Current production identity

| Resource | Verified value |
|---|---|
| Worker | `biner` |
| Active version ID | `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` |
| Active deployment ID | `96b26110-9432-4d9d-915b-2e7193fd9c54` |
| Traffic | 100% on the active version |
| Deployment created | 2026-12-11T08:55:44Z |
| Worker routes | `biner.my.id/*`, `www.biner.my.id/*` |
| workers.dev | `biner.premiumdigital-id.workers.dev` |
| D1 binding | `DB` |
| D1 database | `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Observability | logs and traces enabled; previews disabled |

The Worker diagram shows no service binding, queue or external service binding. This does not exclude server-to-server clients outside the Worker configuration.

## 2. D1 table inventory

Cloudflare D1 Studio table inventory returned **19 application tables**:

`users`, `sessions`, `wallets`, `ledger`, `positions`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `idempotency_requests`, `owner_guard`, `audit_logs`, `system_control`, `user_notifications`, `dipay_invoices`, `password_reset_tokens`, `rate_limits`, `trade_outcomes`, `user_settings`, `user_activity`.

The `sqlite_master` DDL query also returned the internal `_cf_KV` table; it is not counted as an application table.

## 3. Applied migration history

`d1_migrations` contains **22 applied migrations**, through `0022_dipay_qris_invoices.sql` (recorded 2026-12-09T03:28:10Z).

The full table DDL and migration rows were read in D1 Studio. No migration was run.

## 4. Role and Owner bootstrap state

Read-only aggregate queries returned:

| Query | Result |
|---|---:|
| `users.role = admin` | 1 |
| `users.role = user` | 3 |
| `users.role = owner` | 0 |
| `owner_guard` rows | 0 |

This confirms the current production D1 has no Owner account and no active owner_guard row. The Owner bootstrap/authorization path is a critical unresolved Gate 0 blocker.

## 5. Legacy ledger and asset schema still present

The DDL confirms:
- `wallets` stores materialized `available_units` and `locked_units`.
- `ledger` stores `available_delta` and `locked_delta`, with per-user idempotency key uniqueness.
- `positions` stores leveraged asset position fields, including margin, quantity, entry/exit price and P/L.
- `deposit_requests`, `withdrawal_requests`, `exchange_trades`, and `dipay_invoices` remain in production schema.

The DDL alone does not prove which balance representation is authoritative, transaction atomicity, retry/recovery semantics or double-settlement protection. Those remain BELUM DIKETAHUI until source-level flow is traced end-to-end.

## 6. Read-only integrity

- All D1 operations in this snapshot were SELECT/metadata reads.
- D1 Studio metadata: `rows_written=0`, `changed_db=false`.
- No DDL, DML, migration, user provisioning, balance/ledger/round/settlement mutation, backup restore or production deployment occurred.

## 7. Gate 0 conclusion

Production identity and D1 schema are freshly verified. Owner bootstrap remains **NO-GO** because `owner_guard` is empty and no Owner role exists. The existing PR #40 candidate must be audited against this exact schema and current main before any merge decision.
