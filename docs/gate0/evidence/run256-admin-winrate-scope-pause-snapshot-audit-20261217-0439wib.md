# Run 256 — Admin Winrate scope, pause, policy snapshot and distribution audit

**Timestamp:** 2026-12-17T04:39:25+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN256-ADMIN-WINRATE-TARGET-SCOPE-PAUSE-AND-POLICY-SNAPSHOT-TRACE`  
**Current main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Source:** `src/koin-engine.js`, blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`  
**Active package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Global / Per User precedence

Observed in current main:

- `currentPolicyRow()`, lines 104–113, selects the latest effective row for the requested scope with `effective_at<=now`, ordered by effective time then version.
- `resolvePolicy()`, lines 114–145, checks the singleton Global pause first. When paused it returns `configured:false, paused:true` before reading either policy.
- A valid enabled, non-expired Global policy is required. The resolver then reads the target user's Per User policy and uses it only when enabled and not expired; otherwise it falls back to Global (lines 119–125).
- The resolved response carries scope, effective winrate, policy version, Global version, Per User version, and effective time.
- `insertPolicy()`, lines 334–398, requires a reason of at least five characters, validates effective/expiry timestamps, increments scope-local version, and writes policy plus audit row in one D1 batch (lines 383–393).
- Per User target validation at lines 366–369 requires an existing `role='user'`, `status='ACTIVE'`, `is_verified=1` record. The actor ID and actor role are taken from the server-resolved session user.

**Observed behavior:** Global default, Per User override, disable/expire fallback, and Global pause blocking both scopes are implemented in current source.

## 2. Pause and audit

- Admin pause endpoint lines 433–451 requires a reason, reads previous state, updates the singleton `koin_policy_control`, and inserts a `GLOBAL_PAUSED` / `GLOBAL_RESUMED` audit row in the same D1 batch.
- The Member policy resolver checks that singleton before policy resolution, so a Global pause blocks new round creation regardless of Per User override.
- Production D1 SELECT-only read: `koin_policy_control.singleton_id=1`, `is_paused=0`, empty reason, no actor. The table has a control row, but no active policy versions exist; this is not round readiness.
- Production `koin_policy_versions` and `koin_policy_audit` counts remain zero from the Run 254 aggregate.

## 3. Policy snapshot and server-side outcome

- `startRound()`, lines 217–281, resolves policy from the authenticated user ID, checks provisioning and available balance, builds `policySnapshot` before insertion (lines 241–259), and chooses `planned_outcome` server-side using `secureRandomInt(10000) < effectiveWinrateBp` (line 260).
- Snapshot records scope, effective winrate, Global/Per User version, distribution mode, payout rule, effective time, resolution time and target user ID.
- Production trigger `koin_round_validate_settlement` prevents changes to policy scope, winrate, version fields, distribution mode, batch fields, target user, snapshot JSON, idempotency key, timestamps and other accepted-round fields during settlement. Terminal outcomes are constrained to MENANG/KALAH by the active schema.
- The current source has only Probability outcome selection. `resolvePolicy()` hardcodes `distributionMode:'PROBABILITY'` (line 137); `insertPolicy()` rejects client-supplied distribution/mode/batch fields (lines 338–340), sets Global mode to PROBABILITY and batch size null (lines 353–354), and the `/api/admin/koin/batches` route is GET-only (lines 510–512).

## 4. Critical active-ZIP contract mismatch

The active ZIP is authoritative and explicitly retains both modes:

- Root README line 172: `PROBABILITY` and `BATCH_QUOTA`.
- `00_PANDUAN/02_KEPUTUSAN_PRODUK_FINAL.md` lines 67–68: separate Global and each Per User batch, randomized outcome order, remainder/rounding audit.
- `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 40–46: both distribution modes.

Current main and production D1 do not implement that contract:

- Source resolver always returns PROBABILITY; policy writes reject `distributionMode`, `mode`, and `batchSize`.
- Production trigger `koin_policy_config_only_winrate` rejects Global policies unless PROBABILITY with null batch size.
- Production trigger `koin_round_probability_only` rejects any non-PROBABILITY round and any batch ID/position.
- `koin_policy_batches` exists in schema, but current API exposes only a read endpoint and there is no active batch allocation/settlement path.
- Therefore BATCH_QUOTA isolation, randomized batch ordering, partial batch remainder, rounding adjustment and batch recovery are **NOT IMPLEMENTED / NO-GO** in current main and production.

### Payout range mismatch

- Current source settlement lines 168–194 uses random win-profit percentage 85–95 and total multiplier 1.85x–1.95x.
- The active ZIP requires win-profit factor 0.89–0.95 and total return 1.89x–1.95x.
- Production D1 settlement trigger enforces the same 85–95 / 1.85x–1.95x contract.
- This is a critical source/schema/product mismatch. No migration or payout change was made.

### Stake bounds

Current source lines 196–198 and production trigger enforce 100.00–100,000.00 Koin. The active ZIP defines presets but does not establish a production min/max in its active requirements; this bound remains **BELUM DIKETAHUI / unapproved**.

## 5. Production data snapshot

From the fresh SELECT-only reads in Run 254 and this run:

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- `koin_policy_control`: one singleton row, unpaused.
- Koin accounts, Koin ledger, policy versions, policy batches, rounds and policy audit rows: zero.
- Read-only D1 metadata: `rows_written=0`; `changed_db=false`.

## 6. Gate 0 decision

**GATE 0: NO-GO.** Global/Per User precedence, expiry fallback, Global pause, server-side Probability selection, audit writes and immutable round snapshots are evidenced at source level. However, the active ZIP's BATCH_QUOTA behavior and 0.89–0.95 payout range conflict with current source and production triggers; batch operations have no active API path; production Koin data is empty; stake bounds remain unspecified by the active package.

No policy, round, balance, ledger, user, D1, Worker, or secret mutation occurred.

**Next exact task:** `G0-RUN257-ROUND-LIFECYCLE-RECOVERY-IDEMPOTENCY-SETTLEMENT-ATOMICITY-TRACE`. Verify reservation/debit and settlement transaction semantics, scheduled/reconnect recovery, duplicate submission, concurrent settlement, immutable accepted rounds, and failure/restart behavior against current source, production triggers and local regression tests.


## 7. Exact-head CI closeout

- Existing security candidate PR #102 exact head `46a0f23c4b704aea22421407b3e421eddfe23aa0`: Actions #1460 / run `49910659830` SUCCESS. Full candidate migration history applied only to isolated local D1; `npm run check` PASS; `npm test` 383 total / 380 pass / 0 fail / 3 TODO. The three TODOs are the active-ZIP BATCH_QUOTA behavior/scope/order/remainder, payout range 0.89–0.95 / 1.89x–1.95x, and stake-bound reconciliation. Deploy job SKIPPED. This includes the new CSPRNG generator regression tests.
- Audit branch exact head `ffe9eaef6fbc3182c622d4fa7b48cda63b4fe02b`: Actions #1463 / run `49911205384` SUCCESS; isolated local migrations PASS; `npm run check` PASS; `npm test` 347/347 PASS, 0 fail, 0 TODO; deploy SKIPPED. This is the tested documentation-only head before Run 256's additional audit documents.
- Current audit branch was advanced after that run by the Run 256 evidence commit series; its new exact-head CI is pending. No production deployment occurred.
