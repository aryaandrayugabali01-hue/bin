# Legacy Trade / Wallet / Ledger Lifecycle Audit

**Task:** G0-OUTCOME-ADMIN-AUDIT-046  
**Inspected:** 2026-12-12T15:14:21.800+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Worker source:** src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae  
**Production D1:** biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## 1. Legacy trading routes and identity boundary

- /api/trade/open is an alias to /api/trading/open (src/index.js:908).
- GET /api/trading/positions selects positions with WHERE user_id=? bound from the authenticated server session user.id (src/index.js:1398–1408).
- POST /api/trading/open derives owner from the authenticated server session user.id; request body supplies symbol, side/direction, quantity, multiplier and optional expected quote, not user_id (src/index.js:1410–1476).
- Open requests are limited to 30 per user per 60 seconds, require supported market symbol and LONG/SHORT, fixed leverage options 5x–160x, live 1m market data, non-stale price and quote tolerance. Margin is calculated from quantity × live market price / multiplier and held in a USDT wallet.
- Opening uses beginIdempotency(operation=trade-open), a D1.batch to debit available USDT and increase locked USDT, insert OPEN position, notifications, TRADE_MARGIN_LOCK and TRADE_FEE ledger entries, complete the idempotency response and write an audit record.
- Client-supplied user_id is not used for the position owner.

## 2. Legacy settlement and recovery

- Admin queue: GET /api/admin/trades requires role admin and returns OPEN positions.
- Admin settlement: POST /api/admin/trades/:id/settle requires role admin. It accepts Admin-supplied profitLoss and note; it does not calculate a server-side Koin outcome or use a Winrate policy.
- Settlement selects the OPEN position by ID, reads the position owner's USDT wallet, verifies locked margin, computes returnedUnits = margin + PnL, and atomically updates position to CLOSED, releases locked USDT, credits available USDT, writes TRADE_SETTLEMENT ledger, notification, completed idempotency response and audit record.
- It sets exit_price=null; the settlement is an Admin-entered PnL, not an automatic market-derived MENANG/KALAH result.
- Terminal legacy states are OPEN/CLOSED. Notifications may be Trade Profit, Trade Loss or Trade Impas. This is incompatible with the final Koin terminal-only MENANG/KALAH contract.
- No scheduled()/processDue* settlement handler was found in current src/index.js. An OPEN position waits for Admin settlement; there is no Koin restart/reconciliation state machine.
- beginIdempotency returns a stored response on completed replay and 409 IDENTITY_IN_PROGRESS while an existing request remains PROCESSING. runIdempotentBatch uses D1.batch and releases a PROCESSING ticket on batch error. This is legacy transaction idempotency, not Koin technical-state recovery.
- A crash leaving a PROCESSING ticket before a successful batch can block the same key with IDENTITY_IN_PROGRESS; no Koin reconciliation worker or stale-ticket recovery is present.

## 3. Production D1 schema facts

Read-only sqlite_master SELECT returned:
- wallets: materialized available_units and locked_units, keyed by (user_id, asset), integer asset units.
- ledger: asset, event_type, available_delta, locked_delta, reference_type/id, idempotency_key; unique (user_id,idempotency_key).
- positions: symbol, LONG/SHORT side, margin_units, leverage, quantity_units, entry_price, exit_price, pnl_units, OPEN/CLOSED status, market_source/updated_at, settled_by/settled_at.
- exchange_trades: from_asset/to_asset, integer units, USDT prices and fee.
- idempotency_requests: per-user operation/key, request_hash, PROCESSING/COMPLETED, response_json and timestamps.
- trade_open_rate_limits: per-user rate-limit window/hits.

These are legacy asset/wallet trading structures. No Koin balance, Koin ledger, round, reservation, policy snapshot, Winrate batch or outcome table exists. The existing ledger is not a Koin ledger.

D1 metadata: rows_written=0; changed_db=false. No production DDL/DML/migration.

## 4. Existing regression evidence

- tests/admin-settlement-runtime.test.mjs: 6 tests covering Admin queue, atomic position/wallet/ledger/notification/idempotency/audit, replay without double settlement, loss beyond margin with balance guard, margin mismatch and non-Admin denial.
- tests/idempotency-batch-failure.test.mjs: 3 tests covering release of processing tickets when withdrawal/exchange/Admin wallet batches fail.
- tests/trade-market-data-regression.test.mjs: 4 tests; trade quote regression: 3; rate-limit runtime: 1; trade UI regression: 36.
- Candidate PR #40 CI run #555 passed 412/412 overall. These tests validate the legacy USDT/asset trade engine, not the final Koin round engine.

## 5. Separation decision

The existing engine uses economic assets (USDT/IDR), wallets, margin/leverage, live market price, exchange and Admin-entered PnL. The final BINER Member product is a non-cash closed-loop Koin game with visual-only market reference and server-side policy snapshots. The legacy trading routes, balances, ledger and settlement must not be reused as Koin outcome or payout infrastructure.

No production source, Worker, D1, balances, ledger, positions, settlements, users, sessions, public/auth pages or secrets were changed.
