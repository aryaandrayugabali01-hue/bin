# Gate 0 Evidence — Global and Per User batch quota isolation

**Task:** `G0-OUTCOME-BATCH-QUOTA-ISOLATION-118`  
**Captured:** 2026-12-13T04:07:00+07:00 (Asia/Jakarta)  
**Candidate:** PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`

## Source-level stream isolation

- `batchStreamKey(policy,userId)` sets GLOBAL target to NULL and PER_USER target to the session-derived `userId`; policy version keys include Global version and, for PER_USER, the override version.
- `getOpenBatch` and `getPreviousBatchRemainder` filter by exact scope, target_user_id, Global version and Per User version. This isolates the single Global stream from each individual Per User stream.
- `getStaleBatchRows` closes stale Global batches when Global version changes and only the current Member's stale Per User batch when that Member starts a new round. A policy change is therefore closed lazily on the next round request.
- Global mode and batch size are inherited by Per User; `findEffectivePolicy` changes only the target winrate for the override. Global disabled/expired blocks all users, including Per User.
- Batch order uses `randomBelow(slotsRemaining)`; source uses `crypto.getRandomValues` with rejection sampling. Slot is selected without replacement based on remaining wins/losses.
- `planBatchQuota` uses integer basis points and carries `remainder_in/out`; `winrate_batch_events` records CREATED, SLOT_ASSIGNED and PARTIAL_CLOSED. Partial close records remaining counts and remainder.
- `getPreviousBatchRemainder` carries remainder only from COMPLETED batches with the same stream/version. Partial-closed remainder is recorded but not carried into a new policy version; this is not explicitly specified by the active product docs and remains an acceptance detail.

## Test coverage gaps and technical-state distortion

- Candidate tests cover pure quota math/remainder (test in `tests/koin-engine.test.mjs`), invalid ranges, Per User target-only inheritance, Global pause, and policy expiry fallback.
- No integration test was found that runs two Member IDs through actual D1 batch creation and proves independent Per User streams, shared Global stream, randomized order, lazy stale closure or partial-batch event persistence.
- The round-create transaction decrements the batch slot and writes SLOT_ASSIGNED at acceptance, before terminal settlement. If a round later remains in technical/reconciliation state, no batch slot restoration or batch reconciliation path exists. This can distort the terminal MENANG/KALAH quota.
- Round engine is fail-closed (`KOIN_ROUND_ENGINE_READY=false`); the batch code is candidate-only and not deployed.

## CI and decision

- PR #38 Actions #544: 405/405 tests pass, deploy skipped. The suite proves the pure math and policy selection cases, not full cross-account D1 isolation or recovery after a technical round.
- **Source stream-key isolation: PASS. Integration isolation and technical-round quota integrity: PARTIAL/NO-GO.** No code or production data changed.
