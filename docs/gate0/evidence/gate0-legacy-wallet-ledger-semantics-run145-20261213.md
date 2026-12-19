# Gate 0 — Legacy wallet, ledger and idempotency semantics (Run 145)

**Task:** G0-LEGACY-WALLET-LEDGER-SEMANTICS-162 — CLOSED  
**Timestamp:** 2026-12-13T11:39:50+07:00 (Asia/Jakarta)  
**Database:** biner-db / 25ca82bc-ff0a-48ef-8a53-71cfa9832485  
**Mode:** D1 sqlite_schema and row-count SELECTs; GitHub migration/source inspection only. No DDL/DML.

## 1. Applied migrations and schema evidence

- Production d1_migrations count: 22; latest 0022_dipay_qris_invoices.sql.
- Current main migration directory contains 0001–0022 in sequence.
- Relevant migration evidence:
  - 0001_initial.sql creates users, sessions, wallets, append-only ledger, deposits, withdrawals, exchange_trades, positions, audit_logs and owner_guard.
  - 0002_idempotency.sql creates idempotency_requests.
  - 0004 adds IDR wallet setup and legacy trade settlement fields.
  - 0008 adds legacy trade contract fields to positions.
  - 0010 aligns legacy wallet assets and performs a guarded one-time demo-credit reversal; it updates a materialized wallet row after inserting a ledger event.
  - 0020 adds balance_before_units to legacy positions.
  - 0022 adds Dipay QRIS invoice/payment tracking fields to deposit_requests.
- Current production DDL matches the relevant migration shapes.

## 2. Actual legacy schema semantics

- wallets: primary key (user_id, asset); integer available_units and locked_units; user FK with cascade. This is a materialized per-asset balance row.
- ledger: integer available_delta/locked_delta, user_id/asset/event/reference/idempotency fields; UNIQUE(user_id,idempotency_key); update/delete triggers reject changes. Schema is append-only.
- positions: legacy LONG/SHORT positions with margin_units, leverage, quantity_units, entry/exit prices, PnL, fees, OPEN/CLOSED status, settlement fields and balance snapshot fields.
- idempotency_requests: primary key (user_id,operation,idempotency_key), request_hash, PROCESSING/COMPLETED status and response_json.
- No reservation table. Lock representation exists only as wallets.locked_units and ledger.locked_delta.
- No Koin balance, Koin ledger, round, policy, batch or outcome table.
- Asset-specific integer scaling is not fully documented. Migration 0010 shows a USDT example scaled by 10^8 units per token; this does not establish a Koin or universal asset scale.
- The schema shape suggests wallets are materialized balance rows and ledger is an immutable event journal, but current balance source-of-truth/reconciliation semantics are BELUM DIKETAHUI because the active wallet/ledger endpoints are retired and current ledger has no rows.

## 3. Read-only production row counts

- wallets: 18 rows.
- ledger: 0 rows.
- positions: 0 rows.
- idempotency_requests: 0 rows.
- deposit_requests: 0 rows.
- withdrawal_requests: 0 rows.
- exchange_trades: 0 rows.
- trade_open_rate_limits: 0 rows.
- owner_guard: 0 rows.
- Active identities: Owner 0, Admin 1, Member 3.
- No personal records or balance values were selected.

## 4. Active code path and safety boundary

- Current src/index.js applies the legacy 410 guard before old wallet/trade handlers. No active runtime wallet/ledger/position DML path remains in the inspected main source.
- beginIdempotency(), completeIdempotency(), releaseIdempotency() and runIdempotentBatch() are defined but have no active route callsites; idempotency_requests is empty.
- runIdempotentBatch uses D1 batch, but no active wallet/round callsite exists to prove atomicity for this project.
- No active reservation/debit/credit/settlement/recovery path; retry, restart, refresh/reconnect and double-settlement behavior for Koin are not implemented.
- Historical migration 0010 is a migration-time correction, not evidence of a live runtime balance service.

## Decision

**Legacy DB map: schema verified; operational balance semantics partially BELUM DIKETAHUI. Koin DB/ledger implementation: NO-GO.** The old tables remain in production but their API routes are retired. No production write or migration was executed.
