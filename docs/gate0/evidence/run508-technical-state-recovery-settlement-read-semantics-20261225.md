# Run 508 — Technical-state recovery and settlement read semantics

**Timestamp:** 2026-12-25T22:27:00+07:00 (Asia/Jakarta)  
**Task ID:** G0-508-TECHNICAL-STATE-RECOVERY-AND-SETTLEMENT-READ-SEMANTICS-001  
**Mode:** Production read-only inspection + source/test audit; no production mutation.

## 1. Authority and identity

- Library authority: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: `unzip -t` PASS; 65 entries.
- Repository: `aryaandrayugabali01-hue/bin`
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch parent HEAD: `4cf6bbfa274453da3763f4a09c997ad3e176c9de`
- Worker: `biner`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployed source provenance: commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (recorded by Run507 deployment evidence).
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Source-level settlement trace

Current main source blobs:
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`

Deployed-v89 source blobs:
- `src/koin-engine.js`: `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`
- `src/index.js`: `10ba2752bc426e1678fba64361c849df13e9471e`

The extracted `settleDueRounds()` function is byte-for-byte equal between current main and deployed-v89 source. The Worker `scheduled()` handler is also equal. This confirms the settlement/read-side-effect findings below apply to both the current source and the deployed v89 code path.

In `src/koin-engine.js` lines 163–185:
1. Selects due rows with `status='RUNNING'` and `ends_at<=now`; Member calls add a session-derived `user_id` filter; each query is capped at 100 rows.
2. For a planned `MENANG`, samples a profit component from 85–95 inclusive in one-point steps; calculates integer-cent profit with ceiling division and total return.
3. Attempts one conditional state transition: `UPDATE koin_rounds ... WHERE id=? AND status='RUNNING' AND ends_at<=?`.
4. Adds the affected-row count to the settled count. A concurrent caller that loses the conditional update sees zero changes.

## 3. Live D1 trigger evidence

Read-only query of `sqlite_master` returned the production trigger definitions:
- `koin_round_validate_settlement`: BEFORE UPDATE; requires RUNNING → SETTLED, immutable round/policy snapshot, terminal outcome equal to `planned_outcome`, `settled_at >= ends_at`, sufficient reserved balance, and valid payout arithmetic. KALAH requires zero payout fields; MENANG requires profit 85–95 and total multiplier 18,500–19,500 basis points.
- `koin_round_apply_settlement`: AFTER UPDATE of status; releases the reserved stake, credits total payout only for MENANG, and inserts one settlement ledger event with idempotency key `round:<round-id>:settlement`.
- `koin_round_reserve_stake`: AFTER INSERT; moves available Koin to reserved Koin and inserts one `ROUND_RESERVED` ledger event.
- `koin_ledger_no_update` and `koin_ledger_no_delete`: protect ledger immutability.
- `koin_round_validate_stake_bounds`: production upper bound is still 10,000,000 cents = 100,000.00 Koin; the approved 50,000.00 cap is not live because migration 0032 is not applied.

The conditional UPDATE and trigger effects are part of the same SQL statement. Cloudflare's D1 guidance recommends placing the precondition and write in one conditional UPDATE to avoid a SELECT-then-UPDATE race: https://developers.cloudflare.com/d1/best-practices/query-d1/. D1's database API documentation describes atomic multi-statement batches and failure rollback: https://developers.cloudflare.com/d1/worker-api/d1-database/.

## 4. GET routes that perform settlement writes

The current main and deployed-v89 source both call `settleDueRounds()` before returning these GET responses:
- `GET /api/koin/account` — `src/koin-engine.js` lines 301–303.
- `GET /api/koin/rounds` — lines 315–316.
- `GET /api/koin/rounds/{uuid}` — lines 325–327.
- `GET /api/koin/ledger` — lines 331–335.
- `GET /api/admin/koin/overview` — lines 409–411; this call is global, not Member-scoped.

**Verified consequence:** these GET endpoints are not read-only when due RUNNING rounds exist. They may update `koin_rounds`; the settlement trigger then updates `koin_accounts` and inserts a `koin_ledger` event. Member-scoped GET calls pass the authenticated `user.id`; Admin overview and scheduled recovery scan all due rounds.

This is a material API semantic finding. It is not yet accepted as the intended read contract. The Gate 0 acceptance record must decide whether settlement remains a read-triggered side effect or is confined to an explicit recovery/write path. No change was made during Gate 0.

## 5. Scheduled recovery and failure semantics

- Cloudflare Worker topology confirms cron `* * * * *`.
- `src/index.js` `scheduled()` calls `settleDueRounds(env)` and catches/logs a failure as `BINER Koin scheduled recovery failure`.
- `settleDueRounds()` processes selected rows sequentially and has no per-row catch, backoff, retry queue, or alert channel in the inspected source. One failed update aborts the remaining loop for that invocation.
- A failed conditional UPDATE leaves that round in RUNNING and its trigger side effects do not commit. A later scheduled invocation or read-triggered invocation can select it again. This is a source-level recovery path, not proof of a real Worker restart/reconciliation acceptance.
- If some earlier rows were settled before a later row fails, those earlier state transitions remain committed; a later invocation will reselect only the remaining due RUNNING rows.
- Profit component sampling occurs on each settlement attempt before the conditional UPDATE. If a write attempt fails and is retried later, source may sample a different 85–95 value. The product authority defines the range and formula but does not specify the exact factor-lock timing; this timing remains **BELUM DIKETAHUI** as a product acceptance detail.

## 6. Existing QA evidence and remaining coverage gap

Current main test file `tests/koin-engine-d1.integration.test.mjs`, lines 209–234:
- Injects a synthetic transient settlement write failure.
- Asserts the round remains RUNNING after the failed attempt.
- Runs two concurrent `settleDueRounds()` calls and asserts the combined affected-row count is exactly one.
- Runs a further settlement pass and asserts zero additional settlements.
- Verifies terminal MENANG payout bounds, reserved balance release, ledger/account reconciliation, exactly three ledger rows for the fixture account, and immutable ledger update rejection.

This is useful local SQLite/D1-adapter evidence for retry and concurrent exactly-once transition. It does **not** simulate an actual Worker process restart, scheduled-event retry, D1 timeout after commit, or the GET-triggered settlement response path. Those runtime acceptance cases remain **BELUM DIKETAHUI**.

Package scripts show `npm test` runs `node --test tests/*.test.mjs`; `npm run check` syntax-checks the three main source files. The audit parent HEAD `4cf6bbfa274453da3763f4a09c997ad3e176c9de` has Biner CI run #3271 SUCCESS. A new exact-head CI result is required after this Run508 documentation commit.

## 7. Fresh production D1 snapshot

Read-only D1 query:
- Migration rows: 28; latest `0028_winrate_multiplier_contract.sql`.
- `koin_rounds`: 0; `koin_accounts`: 0; `koin_ledger`: 0.
- `koin_policy_versions`: 0; `koin_policy_audit`: 0.
- Legacy `wallets`: 18.
- Ledger indexes include the two table uniqueness auto-indexes plus user-created/reference indexes.
- D1 query metadata: `rowsWritten=0`.

Because production has no Koin accounts or rounds, no live settlement/restart acceptance can be inferred from production data. No synthetic fixture was written to production.

## 8. Gate 0 disposition and production boundary

**Gate 0 remains NO-GO.** This run closes the source trace for conditional settlement, trigger-backed ledger effects, cron recovery entry point, and GET-triggered write semantics. Remaining critical blockers include production migration parity (0028 vs required later migrations), Owner/auth generation, Admin assignment, 50,000 cap and batch write retirement in production, public baseline, Market Reference provider/freshness/licensing, independent security review, actual Worker restart/reconciliation QA, and live acceptance.

No public/auth page, production Worker, D1 schema/data, binding, secret, domain, traffic, user, balance, ledger, round, settlement, or production configuration was changed.
