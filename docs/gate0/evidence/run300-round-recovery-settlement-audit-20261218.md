# Run 300 — round recovery, idempotency and settlement audit

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Active ZIP contract
- Active contract 04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md lines 83–86 and 135–143 requires reservation/settlement once, terminal outcomes MENANG/KALAH only, and error/timeout/disconnect/restart/reconciliation as technical conditions that must be recovered from the authoritative server record, not converted automatically to an outcome or refund.
- Flow 05_ALUR_INTERAKSI/05_FLOW_INTERAKSI.md lines 71–97 requires a distinct Processing state, idempotent settlement, no duplicate effects after refresh, and technical error/timeout/restart to remain pending/reconciliation until the server status is authoritative.

## Current main source behavior
- src/koin-engine.js blob a7f05d48dc95c113fa9651cf179af580cceb95d2: validIdempotencyKey() lines 11–15 requires an Idempotency-Key 16–128 characters.
- startRound() lines 217–281 resolves policy server-side, checks pause/provisioning/funds, fixes planned_outcome at creation, stores an immutable policy snapshot, inserts RUNNING, and relies on D1 triggers to reserve stake and create the ledger event. Duplicate same-key/same-payload requests replay the existing round; changed payload returns 409 IDEMPOTENCY_KEY_REUSED.
- settleDueRounds() lines 163–185 selects every RUNNING round with ends_at<=now, calculates the win factor and conditionally updates it to SETTLED. The conditional WHERE id=? AND status='RUNNING' AND ends_at<=? is the concurrency guard.
- settleDueRounds() is called by the Worker scheduled handler at src/index.js lines 986–987 (cron every minute) and by Member GET /api/koin/account, /api/koin/rounds, /api/koin/rounds/:id and /api/koin/ledger at src/koin-engine.js lines 294, 308, 318 and 324.
- The current main and production payout implementation remains 85–95% profit / 1.85x–1.95x total, not the active ZIP's 89–95% profit / 1.89x–1.95x total.

## Live production D1 state and triggers
- Production koin_rounds schema CHECK permits only status RUNNING or SETTLED; outcome/planned_outcome permit only MENANG/KALAH. There are no persisted PENDING, PROCESSING, ERROR, TIMEOUT or RECONCILIATION status values.
- koin_round_validate_reservation requires initial RUNNING with outcome/settled_at null and sufficient available Koin. koin_round_reserve_stake moves available to reserved and inserts one ROUND_RESERVED ledger row.
- koin_round_validate_settlement requires RUNNING→SETTLED, immutable round/policy snapshot, outcome equal to planned_outcome, settled_at>=ends_at and enough reserved balance. koin_round_apply_settlement moves reserved stake once, credits total payout only for MENANG, consumes stake for KALAH, and inserts one settlement ledger row.
- koin_ledger_no_update and koin_ledger_no_delete make ledger rows immutable. Conditional state transition and triggers provide a single-settlement guard.
- All operational Koin rows remain zero in production, so these triggers are schema evidence only; no live round was available for an end-to-end production observation.

## Tests and their limits
- tests/koin-engine-d1.integration.test.mjs has one SQLite/D1 integration test covering policy, provisioning, reserve, idempotent replay, changed-payload 409, cross-member 404, transient settlement write failure, concurrent settlement (exactly one succeeds), repeated settlement (zero changes), ledger reconciliation and immutability.
- tests/koin-scheduled-recovery.test.mjs has one static test asserting the scheduled handler calls settleDueRounds and wrangler.jsonc schedules every minute. It does not simulate a Worker restart, a lost client response, a disconnected client or a server-side reconciliation state.
- tests/member-koin-ui.test.mjs checks that the client reuses the original idempotency key/payload after an uncertain request in the same sessionStorage session (line 333). It does not cover storage loss or a new device/session.

## Gate 0 assessment
- Positive evidence: server-derived owner identity, idempotency replay, immutable planned outcome/policy snapshot, atomic reservation/settlement triggers, no double settlement under concurrent retry, and ledger reconciliation are covered by source/schema and synthetic D1 tests.
- Open critical gap: technical states are not modeled in the database; only RUNNING/SETTLED exist. Due RUNNING rounds are settled automatically by cron and by Member GET reads. This uses the server's planned_outcome and does not refund on timeout, but the active ZIP's requirement that technical pending/reconciliation be recovered without automatic settlement/refund is not explicitly represented or tested. Whether the current due-time settlement satisfies that rule is BELUM TERBUKTI.
- Round recovery/settlement acceptance remains PARTIAL/NO-GO until technical-state semantics and restart/disconnect/reconciliation tests are evidenced.
- No code, D1, Worker, user, balance, ledger, round or production resource was changed. This audit used source reads and SELECT-only D1 inspection.