# Gate 0 Evidence — round state, recovery and ledger invariants

**Task:** `G0-OUTCOME-SETTLEMENT-STATE-INVARIANTS-117`  
**Captured:** 2026-12-13T04:05:00+07:00 (Asia/Jakarta)  
**Candidate:** PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`

## State machine declared by migration 0023

- `coin_rounds.technical_status`: ACTIVE, PENDING_SETTLEMENT, PROCESSING, SETTLED, DLQ, RECONCILIATION_REQUIRED, VOID_REFUNDED.
- Transition trigger permits ACTIVE→PENDING_SETTLEMENT/RECONCILIATION_REQUIRED; PENDING_SETTLEMENT→PROCESSING/DLQ/SETTLED/VOID_REFUNDED/RECONCILIATION_REQUIRED; PROCESSING→DLQ/SETTLED/VOID_REFUNDED/RECONCILIATION_REQUIRED; DLQ→PROCESSING/SETTLED/VOID_REFUNDED/RECONCILIATION_REQUIRED; RECONCILIATION_REQUIRED→PROCESSING/SETTLED/VOID_REFUNDED.
- Accepted context and resolved facts have immutability triggers. Outcome is constrained to NULL or MENANG/KALAH and may be non-NULL only when technical_status is SETTLED.
- Migration also declares `resolved_at` required for SETTLED and VOID_REFUNDED.

## Actual candidate runtime handling

- `settleDueRounds` selects only `technical_status='ACTIVE'` and due `settle_at`; it does not select PENDING_SETTLEMENT, PROCESSING, DLQ or RECONCILIATION_REQUIRED.
- `settleRound` immediately returns for every status other than ACTIVE. It has no resume/claim handler for the other declared technical states.
- Reservation mismatch or balance-limit failures move ACTIVE to RECONCILIATION_REQUIRED and write an audit record only. No refund/settlement is performed, which is consistent with the no-auto-refund rule, but no later recovery path processes that state.
- If `round.outcome` is NULL, code treats it as the loss branch (`won = outcome === 'MENANG'`); the final SETTLED update then conflicts with the migration CHECK requiring MENANG/KALAH and `resolved_at`. The D1 batch should roll back, but the catch does not move the round to reconciliation; it remains ACTIVE and can fail repeatedly.
- The SETTLED update writes `settled_at` but not `resolved_at`, so even a valid outcome cannot satisfy the migration's SETTLED constraint.
- `VOID_REFUNDED` is returned by the unintegrated Hybrid resolver for stale/missing expiry evidence. `roundToApi` reports `refundedKoin` for that status, but there is no refund function or `ROUND_REFUND` member-ledger event type. This is not a proven refund and conflicts with the active no-automatic-refund rule.
- `runKoinSettlementSweep` is fail-closed because `KOIN_ROUND_ENGINE_READY=false`; it logs zero settlements. Current main has no Koin tables.

## Idempotency and ledger

- Round-create idempotency uses `Idempotency-Key`, request hash, PROCESSING/COMPLETED state, and a 5-minute PROCESSING TTL. The create D1 batch includes reserve, Member ledger, round and completed response; batch is atomic.
- Settlement uses a unique Member-ledger key `round-settle:{roundId}`, exact account before/after guards, ACTIVE/due state predicate, and one D1 batch. If already SETTLED it returns without a second credit/debit. This is source-level idempotency, but the schema mismatch prevents a valid settlement write.
- `coin_ledger` event types: ACCOUNT_PROVISIONED, ADMIN_CREDIT, ROUND_RESERVE, ROUND_WIN_SETTLEMENT, ROUND_LOSS_SETTLEMENT. There is no ROUND_REFUND event.
- `coin_house_ledger` supports ADMIN_CREDIT_ISSUANCE, ROUND_WIN_PROFIT_DEBIT, ROUND_LOSS_STAKE_CREDIT. Engine writes the house ledger only for Admin credit issuance; `settleRound` writes no house-side round posting. Member/house settlement reconciliation is therefore incomplete.
- Batch quota consumes a randomized slot and records SLOT_ASSIGNED at round acceptance, before settlement. A later technical/reconciliation state has no slot rollback/recovery path, so the final batch outcome count can drift if a round never reaches terminal state.

## CI and decision

- PR #38 Actions #544: 405/405 tests pass, including technical state and market/refund helpers; deployment skipped.
- Passing tests do not close the gaps above: test 92 verifies the scheduler is blocked, not that recovery works after enablement.
- **State recovery, terminal settlement and house/member reconciliation: NO-GO.** No code change or production mutation was made.
