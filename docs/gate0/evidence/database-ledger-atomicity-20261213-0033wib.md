# Run 91 — G0-DB-LEDGER-ATOMICITY-091

- **Timestamp:** 2026-12-13T00:33:46.193+07:00 (Asia/Jakarta) / 2026-12-12T17:33:46.193Z (UTC)
- **Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- **Package verification:** ZIP integrity PASS; 64/64 manifest payload hashes/byte lengths PASS; README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- **Repository:** main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11` parent `e9c30262b9eb3ae8227cc3d4d43bda146aedfca8`.
- **Production:** Worker `biner` v65 active 100%; D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 22 applied migrations from current baseline.

## Actual D1 schema

Read from production `sqlite_master` using SELECT only:

- `wallets(user_id,asset,available_units,locked_units,updated_at)`, primary key `(user_id,asset)`; integer available/locked units with non-negative CHECK constraints. This is the materialized balance source read by the application.
- `ledger(id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note,created_at)`; unique `(user_id,idempotency_key)`. Database triggers `ledger_no_update` and `ledger_no_delete` reject updates/deletes, making the event table append-only.
- `idempotency_requests(user_id,operation,idempotency_key,request_hash,status,response_json,created_at,completed_at)`; composite primary key `(user_id,operation,idempotency_key)`; status is PROCESSING or COMPLETED.
- `deposit_requests`: PENDING/APPROVED/REJECTED plus provider fields; `withdrawal_requests`: PENDING/APPROVED/REJECTED; `positions`: OPEN/CLOSED; `trade_open_rate_limits`: per-user window/hits.
- No table with a Koin name exists in production D1. No Koin balance, Koin ledger, reservation, round, or outcome schema is present.

## Production data snapshot (aggregates only)

All statements below were SQL SELECT. No user IDs or personal fields were selected.

| Query | Result |
|---|---|
| Wallet rows | 18 rows: 3 each for BTC, ETH, HT, IDR, TEST, USDT |
| Wallet totals | All asset available and locked totals are 0 |
| Ledger rows | 0 |
| Idempotency rows | 0 |
| Deposit requests | 0 across all status/asset groups |
| Withdrawal requests | 0 across all status/asset groups |
| Positions | 0 across all status/symbol groups |
| Koin tables | 0 |
| Reconciliation | 18 wallet rows; 0 available mismatches; 0 locked mismatches against ledger aggregates |

Every query reports `rows_written=0` and `changed_db=false`. Reconciliation is consistent only at the current all-zero baseline; it does not prove non-zero settlement behavior in production.

## Source transaction semantics

- `beginIdempotency` validates the `Idempotency-Key` header (16–128 chars), hashes request payload, and inserts a PROCESSING ticket in a separate D1 statement before the business batch (`src/index.js:289-313`). Completed replay returns stored response; same key/different payload returns 409; an existing PROCESSING ticket returns 409 `IDEMPOTENCY_IN_PROGRESS`.
- `runIdempotentBatch` calls `env.DB.batch(statements)`; on a thrown batch it attempts to delete the PROCESSING ticket (`326-336`). Several routes use explicit try/catch and `releaseIdempotency`.
- Business writes are batched with conditional state transitions: withdrawal creation moves available→locked, inserts request and `WITHDRAWAL_HOLD` ledger; trade open moves available→locked, inserts OPEN position, `TRADE_MARGIN_LOCK`/fee events, notification, COMPLETED idempotency and audit; trade settlement conditionally closes only OPEN position, releases locked margin, inserts `TRADE_SETTLEMENT`, notification, idempotency completion and audit; admin wallet adjustment updates wallet, ledger, idempotency and audit in one D1 batch. Deposit approval and withdrawal approval also use conditional status changes plus wallet/ledger updates in a batch.
- Ledger uniqueness and immutable triggers prevent a second event with the same user/idempotency key and prevent post-write edits. Conditional `status='PENDING'` / `status='OPEN'` updates prevent duplicate approval/settlement when state is already terminal.
- Balance reads use `wallets.available_units/locked_units`; ledger is an append-only audit/event stream, not the live balance aggregate. Non-IDR asset units use `UNIT=100000000`; IDR uses integer IDR units. The final Koin 2-decimal integer-cents contract is not implemented.

## Retry/restart/reconciliation gap

- The D1 business batch is atomic, but the idempotency ticket is inserted before the batch in a separate statement. If the Worker terminates after ticket insertion and before the batch/cleanup, the row can remain PROCESSING. A retry returns 409 `IDEMPOTENCY_IN_PROGRESS`.
- The schema has no lease/expiry/attempt counter for PROCESSING tickets. No scheduled handler, cron trigger, or startup reconciliation for stale PROCESSING rows was found in `src/index.js` or `wrangler.jsonc`. This crash-window recovery is **NOT IMPLEMENTED / NO-GO**.
- Existing `tests/idempotency-batch-failure.test.mjs` proves a thrown D1 batch releases the ticket; it does not simulate a process crash between the separate ticket insert and batch. `tests/admin-settlement-runtime.test.mjs` verifies committed settlement replay and no double settlement. No Koin recovery test exists.
- Production currently has zero idempotency rows and zero ledger events, so this crash window has not been observed in production data; it remains a source-level recovery risk.

## Decision

- Existing materialized-wallet/append-only-ledger schema and D1 batch invariants are mapped.
- Production all-zero baseline reconciles, but it provides no non-zero transaction evidence.
- Stale PROCESSING crash recovery is absent; no Koin schema/ledger/round engine exists.
- **Database/ledger: PARTIAL / NO-GO.** Functional Koin ledger/provisioning/migration remains blocked until Gate 0 is fully GO and the recovery contract is designed/tested.

## Change boundary

Only SELECT statements were run against production D1; each returned `rows_written=0`, `changed_db=false`. No production schema/data, wallet, ledger, idempotency, deposit, withdrawal, position, user, role, session, Worker, page, or secret was changed.
