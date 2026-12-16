# Run 257 — Round lifecycle, recovery, idempotency and production schema drift

**Timestamp:** 2026-12-17T04:42:04+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN257-ROUND-LIFECYCLE-RECOVERY-IDEMPOTENCY-SETTLEMENT-ATOMICITY-TRACE`  
**Current main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Current source:** `src/koin-engine.js`, blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`  
**Applied production migration head:** `0028_winrate_multiplier_contract.sql`  
**Active package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Reservation and balance source

- Current source `accountSummary()` reads `koin_accounts.available_cents` and `reserved_cents`; the displayed total is their sum. This is a materialized account balance, not a runtime ledger aggregate.
- Production `koin_round_validate_reservation` rejects a round unless the account has sufficient available cents.
- Production `koin_round_reserve_stake` runs after round insertion and moves the stake from available to reserved, then inserts one immutable `ROUND_RESERVED` ledger row with resulting balances.
- Production `koin_admin_operation_apply` creates/credits the Koin account and inserts the `PROVISION` ledger event from the same operation trigger.
- Production `koin_ledger_no_update` and `koin_ledger_no_delete` reject ledger mutation.
- Production table constraints: `koin_rounds UNIQUE(user_id,idempotency_key)`; `koin_ledger UNIQUE(user_id,idempotency_key)`; `koin_admin_operations UNIQUE(actor_user_id,idempotency_key)`.

## 2. Settlement atomicity and concurrency

- Current `settleDueRounds()`, source lines 154–190, selects only `RUNNING` rounds whose `ends_at<=now`; settlement UPDATE is conditional on the same round still being `RUNNING` and due.
- Production `koin_round_validate_settlement` permits only RUNNING → SETTLED, requires the round to be due, requires sufficient reserved balance, requires outcome to equal server-persisted `planned_outcome`, and rejects changes to accepted round fields and policy snapshot.
- Production `koin_round_apply_settlement` runs after the status transition. It decrements reserved balance, credits total payout only for MENANG, and writes exactly one settlement ledger event. KALAH consumes the reserved stake with no refund.
- Because account and ledger mutations are trigger work attached to the same D1 INSERT/UPDATE statement, they are part of the same statement transaction. A trigger failure aborts that statement rather than leaving only one side applied.
- Current tests `tests/koin-engine.test.mjs`: line 132 tests concurrent settlement and asserts one ledger event; line 156 tests a temporary D1 failure followed by successful retry; line 196 tests per-user idempotency and changed-payload rejection; line 205 tests provisioning replay.
- This proves source/trigger contract and synthetic concurrency/retry behavior, not a production round execution. Production Koin account, ledger and round rows are all zero.

## 3. Restart, refresh and reconnect recovery

- `wrangler.jsonc` on current main sets cron `* * * * *`.
- `src/index.js` scheduled handler calls `settleDueRounds(env)` and logs failures without changing the round outcome or issuing refunds.
- Member account, round list/detail and ledger GET handlers call `settleDueRounds(env,user.id)` before returning data. A refresh/reconnect therefore rechecks due RUNNING records.
- A failed settlement UPDATE leaves the record RUNNING; the next scheduled invocation or authenticated GET can retry. No technical error is converted to MENANG/KALAH, and no automatic refund path was found.
- Persisted round statuses are only RUNNING and SETTLED; terminal outcome is only MENANG/KALAH. There is no separate persisted PENDING/PROCESSING/DISCONNECTED state machine; technical failures remain represented by the unchanged RUNNING record.
- Per-round settlement is atomic. A batch of up to 100 due rows is processed as individual conditional UPDATE statements; if one throws, later rows are retried by a later cron/GET.

## 4. Decimal arithmetic

- Current source uses integer cents and BigInt ceiling for the profit component.
- Current-main tests at lines 22–29 cover `0.001→0.01`, `1.231→1.24`, `1.230→1.23`, `9.999→10.00`, and negative formatting.
- This matches the active ZIP's absolute ROUND_UP-to-0.01 rule for positive Koin amounts. The current payout percentage range remains mismatched (85–95% source/production versus 89–95% active ZIP), as documented in Run 256.

## 5. Critical production schema drift: supported symbols cannot be inserted

Fresh production D1 reads establish:

- Applied migrations: 28, through `0028_winrate_multiplier_contract.sql`.
- Current main migration directory has 30 files, including unapplied `0029_seed_global_winrate_50.sql` and `0030_koin_canonical_market_reference_symbols.sql`.
- Production `koin_rounds` table CHECK still permits only legacy `.vxc` symbols: `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- Current-main `validateRoundInput()`, source lines 200–215, accepts only `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`, and `startRound()` persists that input symbol directly.
- Migration `0030_koin_canonical_market_reference_symbols.sql`, blob `51fbf26192e2f14c321256c55307ba8fad6dff40`, expands the table CHECK to include the four canonical references, but is not applied in production.
- Synthetic local SQLite reproduction using the exact production symbol CHECK: all four API-supported symbols are rejected with `CHECK constraint failed: symbol IN (...legacy .vxc symbols...)`; legacy `BTCUSD.vxc` is accepted by the DB constraint but rejected by current API validation. No production DML was used.

**Result:** Current production round creation is blocked at the database CHECK for every symbol accepted by the current API. This is a confirmed Gate 0 NO-GO defect. Migration 0030 is a candidate fix for symbol compatibility only; it does not resolve the separate BATCH_QUOTA and payout-range contract mismatches, and must not be applied during Gate 0.

### Unapplied default policy migration

- `0029_seed_global_winrate_50.sql` is not applied. It seeds a 50% Global policy and chooses an existing active Admin/Owner as actor.
- The active authoritative ZIP requires a Global default policy but does not specify a 50% initial value. Therefore the 50% seed value is **BELUM DIKETAHUI / not authorized by the active ZIP**; do not apply migration 0029 based on older decisions.
- Production has zero policy-version rows. Current resolver returns `KOIN_POLICY_NOT_CONFIGURED` until an Admin configures an effective Global policy.

## 6. Gate 0 decision

**GATE 0: NO-GO.** Reservation/settlement trigger atomicity, immutable ledger, conditional settlement, idempotency, concurrent settlement and retry/recovery are evidenced at source/schema/test level. However, production round creation cannot store any currently supported symbol because migration 0030 is unapplied. Production has no Koin rows to prove end-to-end behavior. BATCH_QUOTA, payout range, and initial Global policy value remain unresolved against the active ZIP.

No DDL/DML, migration, provisioning, round, balance, ledger, user, Worker, export, restore or deployment operation was performed. All D1 reads were SELECT-only; synthetic reproduction ran in local in-memory SQLite.

**Next exact task:** `G0-RUN258-PUBLIC-ROUTE-BASELINE-AND-SMOKE-TEST`. Complete the public route inventory and non-mutating HTTP smoke baseline, identify source ownership/deployment version, and capture comparable screenshots/hash evidence if browser capture is available. Keep public/auth pages frozen.
