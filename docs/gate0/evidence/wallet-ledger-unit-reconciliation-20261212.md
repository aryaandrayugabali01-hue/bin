# Wallet/Ledger Balance Source and Unit Reconciliation

**Task:** G0-DATABASE-LEDGER-MAP-047  
**Inspected:** 2026-12-12T15:15:32.175+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Worker source:** src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae  
**D1:** biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## 1. Balance source

- walletRows() at src/index.js:352 selects asset, available_units and locked_units from wallets for the authenticated user.
- GET /api/wallet at src/index.js:1132 uses those materialized wallet columns; available and locked values are formatted directly from the row. It does not calculate a balance from SUM(ledger).
- The ledger table is an append-only-style transaction/audit record used by mutation batches; it is not the read source for GET /api/wallet.
- Current Member Koin views do not bind these legacy wallet balances; the shared refresh() still calls the legacy wallet API.

## 2. Unit/scaling rules in current legacy code

- UNIT = 100,000,000 (src/index.js:14).
- parseUnits() accepts up to 8 decimal places and stores integer UNIT units.
- parseAssetUnits(): IDR accepts whole rupiah integers with no decimals; USDT accepts 2 decimals; BTC 8; ETH 6; HT 4; TEST 4. Non-IDR values use the 1e8 integer scale, with input precision restricted by asset.
- formatAssetUnits() returns IDR units as raw integer and divides non-IDR units by UNIT.
- This is not the final Koin integer-cent model. Koin two-decimal integer cents and ROUND_UP rules are not implemented in the legacy wallet.

Potential legacy defect identified: GET /api/wallet's local balance(asset) helper divides available+locked by UNIT for every asset, including IDR, while parseAssetUnits('IDR') stores whole rupiah units and formatAssetUnits('IDR') returns raw units. This may understate totalIdr by 1e8 if an IDR balance is nonzero. Current production IDR wallet totals are zero, so no user impact was observed in this read-only snapshot. It is not a Koin change and was not modified.

## 3. Read-only production aggregate

- Wallet rows: 3 accounts for each of BTC, ETH, HT, IDR, TEST and USDT (18 rows total); available and locked units are zero for every asset.
- Ledger aggregate by user/asset: 0 ledger rows, zero available/locked deltas; 0 mismatched wallet rows.
- Legacy transaction counts: ledger 0; positions 0 (OPEN 0, CLOSED 0); exchange_trades 0; deposit_requests 0; withdrawal_requests 0; idempotency_requests 0; PROCESSING idempotency rows 0.
- Queries returned aggregate counts/sums only; no user_id, name, phone, email or other PII was selected.
- D1 metadata: rows_written=0; changed_db=false.

## 4. Reservation, debit, atomicity and recovery semantics (legacy only)

- Trade open: available USDT decreases and locked USDT increases by margin; position stores margin/quantity/entry price; ledger event TRADE_MARGIN_LOCK records available_delta negative and locked_delta positive.
- Admin settlement: locked margin decreases; available increases by margin+Admin-entered PnL; ledger TRADE_SETTLEMENT records available/locked deltas.
- Withdrawal: available IDR moves to locked IDR while pending; approval releases locked and debits, rejection restores available.
- No separate reservation table exists; wallet.locked_units and OPEN position margin represent legacy reservations.
- D1.batch groups wallet, position, ledger, notification, audit and idempotency updates. changes() predicates gate dependent writes.
- Completed idempotency requests replay response_json; PROCESSING requests return 409 IDENTITY_IN_PROGRESS; batch errors release the processing ticket. No Koin stale-request reconciliation or restart recovery exists.
- Refresh/reconnect reads the materialized wallet and server-side position rows again. It does not derive Koin balances or recover Koin rounds.

## 5. Koin readiness

There is no Koin wallet/balance, Koin ledger, reservation, round, policy snapshot or reconciliation table/API. Existing balances are all zero and legacy ledger is empty. The final Koin provisioning source, account balance source and unit scaling remain NOT IMPLEMENTED and cannot be inferred from legacy USDT/IDR units.

No production data, DDL, DML, migration, balance, ledger, position, user, session or secret was changed.
