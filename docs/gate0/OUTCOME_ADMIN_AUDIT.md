# Outcome Engine and Admin Winrate Audit — Gate 0

## 1. Verified source behavior

Current main `src/koin-engine.js` contains:
- Global and Per User policy resolution in `resolvePolicy()`.
- Per-user override precedence when an active, effective override exists; otherwise Global policy is used.
- Server-side outcome selection: `secureRandomInt(10000) < effectiveWinrateBp`.
- New round stores `planned_outcome`, effective winrate, policy version fields, target user, and immutable `policy_snapshot_json`.
- Admin policy input rejects payout/multiplier fields; Admin Winrate is not a payout factor.
- Global pause is checked in the round insert predicate together with system pause. The atomic GLOBAL pause fix is present in main; PR #103 must not be cherry-picked.
- Round creation and policy/provisioning requests use idempotency keys.
- Terminal outcome is MENANG or KALAH; source does not define draw/expired as an outcome.
- Market data is not imported by the outcome engine.

## 2. Payout contract

The current source and migration 0028 implement a server-selected profit component of 85–95% in 1% steps. The current BOS correction is authoritative:
- `r = 0.85–0.95`, inclusive, step 0.01.
- `N = M × r`.
- `H = M + N`.
- Total return is 1.85x–1.95x including stake.
- Admin Winrate 0–100% is a separate MENANG/KALAH distribution setting.
- All amounts use integer cents / two decimal Koin and round up the absolute value to one cent.

The older ZIP payout range is superseded only by the direct 19 December BOS correction.

## 3. Policy and audit trail

- Main source supports GLOBAL and PER_USER policy writes.
- Migration 0031 seeds initial Global Winrate 50.00% only if no Global policy exists; it is not applied in production.
- Production `koin_policy_versions` has 0 rows; therefore no active Global policy is evidenced.
- Migration 0028 blocks non-PROBABILITY policy/round writes and batch fields on new rounds.
- Migration 0033 is not applied; its additional insert/update guards on `koin_policy_batches` are not live.
- Policy versions are immutable in production through triggers; round snapshot immutability is enforced by the settlement trigger.
- The Admin/Owner controls cannot be accepted in production because Owner and assignment/auth generation are absent.

## 4. Settlement and recovery

- Round reservation and settlement are database-triggered.
- The settlement trigger accepts only RUNNING → SETTLED and validates the immutable snapshot and planned outcome.
- The after-settlement trigger updates the materialized account and writes one ledger event.
- `settleDueRounds()` scans due RUNNING rounds; Worker cron is configured every minute, and Member read APIs also invoke settlement.
- No production rounds exist, so live restart/reconciliation behavior remains a QA acceptance item.
- Technical failures are not terminal outcomes; recovery behavior after a Worker restart must be proven by QA.

## 5. Member disclosure and UI findings

- UI has a pre-confirmation modal with effective Winrate and GLOBAL/PER USER source.
- It states non-cash simulation and that the graph is visual only.
- The current disclosure wording is shorter than the exact BOS-required sentence; exact copy acceptance remains open.
- Current UI shows the 1.85x–1.95x total multiplier including stake.
- Top Up is rendered as a disabled “Segera Hadir” placeholder in the Log tab; no active top-up API is present in main source.

## 6. Gate decision

Outcome logic is present in source, but production readiness is NO-GO because the Global 50% seed and 50,000 cap are not live, Owner/assignment/auth generation are absent, and restart/settlement QA has not been accepted against the approved schema.


## Run 462 deployed-v89 versus main source verification

Production v89 source commit: 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. Its koin-engine blob is 4affc928b4700af7db2c58a5f0486c3e5c7fb45f; current main blob is 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.

Confirmed in deployed v89:
- Profit component is 85–95 inclusive, step 1%; total multiplier is 1.85x–1.95x including stake. This matches BOS's 19 December correction.
- Integer-cent parsing rounds any non-zero fraction beyond two decimals up by one cent; winning profit uses integer arithmetic and ceiling division.
- Server-side outcome is sampled from secureRandomInt(10000) against effective Winrate.
- v89 stake maximum is 100,000.00 Koin and supported symbols are six legacy .vxc symbols. Current main is 50,000.00 Koin and four canonical symbols.
- v89 startRound() resolves pause before the INSERT, but the INSERT is a plain VALUES statement with no atomic policy-pause predicate. Current main contains the atomic WHERE EXISTS check against koin_policy_control.is_paused=0. Therefore the atomic GLOBAL pause correction present in main is not deployed in v89.
- v89 GET /api/admin/koin/batches still reads the legacy archive table; current main returns 410. Production archive table has 0 rows and no batch references exist in rounds.
- Migration 0028's source includes probability-only policy/round insert triggers and settlement snapshot/payout validation. Production is at 0028; migration 0033's additional archive-table guards are not live.

This source/deployment gap is a critical Gate 0 blocker. No new round, ledger, provisioning or migration work is authorized until the production parity and rollback matrix is accepted.

## Run 464 current-main source verification — 2026-12-24

Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` confirms:
- Outcome distribution uses `secureRandomInt(10000) < policy.effectiveWinrateBp` and emits only `MENANG` or `KALAH`.
- `distributionMode` is hard-set to `PROBABILITY`; `BATCH_QUOTA` does not occur in the active engine source.
- Profit component is independently sampled by `randomWinProfitPercent()` from inclusive 85–95, separate from Admin Winrate.
- Total multiplier bounds are 18,500–19,500 basis points (1.85x–1.95x); win profit uses integer-cent BigInt ceiling division `(stake_cents * profit_percent + 99) / 100`, and total return is stake plus profit.
- Round INSERT contains an atomic `WHERE EXISTS` check on `koin_policy_control.singleton_id=1 AND is_paused=0`; GLOBAL pause is enforced in the write predicate in current main.
- `src/koin-engine.js` does not import or reference `market-data`; Market Reference is not an outcome input.

These are current-main source proofs, not production deployment proofs. Worker v89 still has the older non-atomic pause path and remains on D1 migration 0028. Gate 0 remains NO-GO.


## Run 466 — Arena preview state and disclosure findings — 2026-12-24T08:56:18+07:00

Current-main `src/ui.js` source review confirms:

1. PRATINJAU and confirmation use one bottom-sheet renderer: `memberKoinModalHtml('preview')` delegates to `memberKoinConfirmHtml()`. The sheet itself does not send a request; only `data-koin-round-confirm` calls `submitMemberKoinRound()`, which sends one POST to `/api/koin/rounds` with an idempotency key.
2. A stale-direction bug remains. Selecting NAIK/TURUN sets `state.koinPreviewDirection`; Batal removes the sheet but does not clear that state; the next PRATINJAU call reuses `state.koinPreviewDirection||''`. PRATINJAU therefore does not reliably open without direction.
3. Batal and NAIK/TURUN controls are not disabled while `state.koinBusy` is true. The user can close or alter the sheet after the request has started. The request is not cancelled, but the UI does not enforce the BOS rule that Batal only closes before request acceptance.
4. The visible disclosure is currently: “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” A separate field shows the effective winrate and GLOBAL/PER USER source. The exact required wording is not present: “Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin. Winrate efektif untuk akun ini: [nilai]% ([GLOBAL/PER USER]). Market Reference hanya referensi visual, bukan penentu hasil.” Exact copy acceptance remains open.
5. The current source still implements the corrected profit component independently from Admin Winrate: `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, one-percent steps; total multiplier 1.85x–1.95x including stake. The same 85–95 bounds are present in migration 0028 and the Koin engine tests. This matches the 19 December BOS correction.

These are source-level findings, not production acceptance. No code, round, ledger, balance, policy or production resource was changed. Gate 0 remains NO-GO.


## Run 467 — production policy/round trigger verification — 2026-12-24T09:27:57+07:00

Live D1 schema inspection confirms the following:
- Policy version, policy audit, round and Koin ledger tables exist but contain zero rows. `koin_policy_control` contains one singleton row with `is_paused=0`; no Global policy version exists.
- `koin_policy_config_only_winrate` rejects new non-PROBABILITY GLOBAL policy versions and rejects distribution/batch fields on PER_USER policy versions.
- `koin_round_probability_only` rejects new rounds unless `distribution_mode='PROBABILITY'` and batch ID/position are null. The legacy `koin_policy_batches` table remains present but empty.
- Migration 0033, which adds explicit INSERT/UPDATE retirement triggers to `koin_policy_batches`, is present in main but not applied to production. No batch write path was found in the deployed v89 Koin engine; v89 still exposes a read-only batch-list endpoint.
- Production round settlement trigger validates profit component 85–95 and total return 18,500–19,500 bp, with payout factor field required to remain null. This is separate from Admin Winrate.
- Production stake-bound trigger still caps new rounds at 100,000.00 Koin. Main migration 0032 sets 50,000.00 Koin but is not applied.
- Migration 0031 Global Winrate 50.00% seed is not applied; production has zero policy versions. The pause singleton being unpaused does not imply a default Winrate is active.

All evidence came from SELECT-only reads; every successful query reported `rows_written=0`, `changed_db=false`. Because the policy/account/round tables are empty, trigger presence is schema evidence only and not end-to-end production acceptance.

## Run 468 — atomic Admin GLOBAL pause verified in current main — 2026-12-24T10:42+07:00

The approved PR #103 atomic Koin GLOBAL pause behavior is present in current main even though PR #103 itself is closed and unmerged. No cherry-pick is required.

Evidence:
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`, lines 262–280, uses `INSERT INTO koin_rounds ... SELECT ... WHERE EXISTS (SELECT 1 FROM koin_policy_control WHERE singleton_id=1 AND is_paused=0)`. If the atomic insert is rejected, the handler returns `KOIN_POLICY_PAUSED`.
- Current main `tests/koin-engine-d1.integration.test.mjs` blob `38a62bec534743d95de08b3d90ef016b9dd3b1cd`, lines 320–346, injects a pause after policy resolution and immediately before the round INSERT, then verifies HTTP 503 / `KOIN_POLICY_PAUSED` and unchanged account, round and ledger counts.

Decision: Admin GLOBAL Koin policy pause race protection is source- and regression-test-verified in main. This is separate from the Owner-level `system_control` pause, which is a broader application pause. PR #170 adds the Owner pause predicate to the round INSERT as additional protection; it retains the current-main atomic Koin policy pause predicate.

## Run 468 — current-main payout and probability source audit — 2026-12-24T10:48+07:00

Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` was re-read. Source evidence:
- Admin Winrate parser `toBasisPoints` lines 37–45 accepts 0.00–100.00 with two decimals and stores basis points.
- Per-round profit component constants lines 187–194 are 85–95 inclusive, integer step 1; `randomWinProfitPercent()` uses secure random integer selection.
- Winning settlement lines 173–182 computes `win_amount_cents = ceil(stake_cents × r / 100)`, total payout as stake plus profit, and stores the selected profit percentage and total multiplier. This is the BOS 19 Dec correction: 1.85x–1.95x total return including stake.
- Round policy snapshot lines 241–259 records effective Admin Winrate, policy scope/version/effective time, PROBABILITY mode and a separate payout rule.
- Outcome selection line 260 uses `secureRandomInt(10000) < effectiveWinrateBp`; this is separate from the 85–95 profit component.
- Atomic Admin GLOBAL pause check lines 262–280 is in the round INSERT itself, and the race regression test is present as recorded above.
- Server source stake validation lines 196–214 is 100.00–50,000.00 Koin, with integer hundredths.

This confirms the current-main source contract for Winrate, payout and atomic Admin GLOBAL pause. It does not prove that the deployed Worker v89 runs this exact source because Cloudflare v89 metadata contains no commit SHA. Production D1 remains at 0028, so migration 0031 seed and 0032 database-level 50,000 cap are not live. Live Worker stake enforcement and live policy behavior remain BELUM DIKETAHUI until deployment/source parity is proven.



### Run 470 — server outcome and Member disclosure cross-check

- `src/koin-engine.js` validates the four canonical symbols, resolves the accepted round's `planned_outcome` from server-side `secureRandomInt(10000) < policy.effectiveWinrateBp`, and settles from the stored server record. No market price, candle, ticker or client-supplied outcome participates in the decision.
- Settlement selects the profit component independently for MENANG from 85–95 inclusive; KALAH receives no profit. This is separate from the effective Admin Winrate distribution.
- `src/ui.js` maps server MENANG/KALAH to internal WIN/LOSS presentation keys, but the result modal visibly renders MENANG/KALAH. No draw/expired terminal outcome is present in the inspected result renderer.
- The required pre-confirmation disclosure is not exact in the current UI copy; the current wording and separate effective-policy field are documented in FRONTEND_ROUTE_MAP.md.
- The PRATINJAU direction persistence issue is documented in FRONTEND_ROUTE_MAP.md. It is a UI acceptance defect, not a server outcome defect.
- The new Owner bootstrap schema preflight is unrelated to round outcomes and is under local-D1 CI/restore verification in PR #170.

No outcome/ledger implementation was changed in this run. Gate 0 remains NO-GO.


### Run 470 supplement — Global pause and Admin policy controls

Backend source supports:
- `POST /api/admin/koin/pause` with an idempotency key and required reason; it updates the singleton `koin_policy_control` and appends `GLOBAL_PAUSED` / `GLOBAL_RESUMED` to `koin_policy_audit` atomically.
- Round creation checks `koin_policy_control.is_paused` before policy resolution, so Global pause blocks new rounds regardless of Per User override.
- `insertPolicy()` accepts Global/Per User scope, target, 0–100% target, `enabled`, `effectiveAt`, `expiresAt`, reason, idempotency and append-only policy audit. Per User precedence and expiry fall back to Global in `currentPolicyRow()`.

Frontend gap:
- Current Admin Winrate UI has no visible control for `/api/admin/koin/pause`, does not render the returned `control.paused` state, and does not expose `enabled=false`, `effectiveAt` or `expiresAt`. It uses a fixed hidden reason.
- The Owner app-wide pause is a distinct endpoint and cannot be treated as proof of Admin Global Winrate pause UX.
- Global, Per User and Audit Log artboards are represented by a combined Winrate tab plus a generic Audit tab, rather than three independently addressable screens.

These are source-level findings from current main, not proof that the same endpoints/UI are deployed in Worker v89. No policy or pause mutation was performed.


### Run 470 supplement — technical-state rendering gap

The Member UI currently:
- Lists only RUNNING rounds in `memberKoinRoundsView()`; PENDING/PROCESSING/reconciliation records are not included in that active list.
- Displays “SELESAI” for any round-card status other than RUNNING/MENANG/KALAH, even if the record has no terminal outcome. This conflates technical states with terminal presentation and does not meet the locked recovery contract.
- Has no countdown/remaining-time display in `memberKoinRoundCard()`; it shows duration only.
- Uses `state.koinBusy` and sessionStorage idempotency during submit, but a dedicated persistent reconnect/recovery view and server-record reconciliation UX are not evidenced.

Backend terminal outcome logic remains MENANG/KALAH and idempotent settlement is implemented in source; these UI gaps do not prove a backend outcome defect. No round or settlement mutation was performed.

## Run 471 — live trigger and current-main pause parity — 2026-12-24T11:26:12+07:00

- Production D1 triggers inspected read-only:
  - `koin_policy_config_only_winrate` rejects GLOBAL policy writes unless `distribution_mode='PROBABILITY'` and `batch_size IS NULL`; PER_USER rejects distribution/batch fields.
  - `koin_round_probability_only` rejects non-PROBABILITY or batch-linked rounds and rejects client-supplied payout fields; the immutable snapshot must declare random-per-win payout and total multiplier bounds 18,500–19,500 bp.
  - `koin_round_validate_settlement` accepts only the planned MENANG/KALAH outcome, checks due time and reserved balance, and validates winning profit component 85–95 and total multiplier 18,500–19,500 bp.
  - `koin_round_validate_stake_bounds` remains 10,000–10,000,000 cents, so the production upper bound is still 100,000.00 Koin.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` creates a round using `INSERT ... SELECT ... WHERE EXISTS (SELECT 1 FROM koin_policy_control WHERE singleton_id=1 AND is_paused=0)`; this is the atomic GLOBAL pause acceptance guard. Historical deployed-v89 source `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` uses a plain VALUES insert and lacks that atomic predicate. Current-main source evidence does not prove production v89 behavior.
- Production has no policy/account/round rows, so effective Global/Per User distribution, payout, settlement idempotency and technical recovery have not been exercised against live records. Gate 0 remains NO-GO.

## Run 472 — live Admin/outcome state recheck — 2026-12-24T12:34:21.709+07:00 (Asia/Jakarta; UTC 2026-12-24T05:34:21.709Z)

Production D1 currently has one koin_policy_control singleton row with is_paused=0, but koin_policy_versions, koin_rounds, koin_accounts and koin_ledger each contain 0 rows. The applied schema remains 0028; Global seed 0031, 50,000.00 stake cap 0032, batch write retirement 0033, auth generation 0035, assignment 0039 and final batch retirement 0040 are not live. The production round-stake trigger still permits 100,000.00 Koin, and koin_policy_batches lacks insert/update retirement triggers.

Current-main source has the atomic GLOBAL pause predicate, but the deployed v89 source is older and does not include that fix. Production policy/outcome behavior therefore must not be inferred from current-main source. No policy, outcome, ledger or round data was changed.



## Run 473 — BOS authority overlay and live outcome-trigger reconciliation — 2026-12-24T13:27:59+07:00

The immutable 11 December ZIP remains the design/acceptance reference, but the explicit BOS amendments of 15 and 19 December override only the exact conflicting decisions below:

- Active distribution mode is PROBABILITY only. BATCH_QUOTA is retired; historical tables/columns are compatibility remnants only and must not drive policy or new rounds.
- Initial Global Winrate is 50.00%; new-round stake range is 100.00–50,000.00 Koin; Member starting Koin is 0; Admin provisioning is manual; Top Up remains disabled.
- Profit component is `r=0.85–0.95` inclusive, step 0.01. `N=M×r`; `H=M+N`; total return is 1.85x–1.95x including stake. This replaces the ZIP's older 0.89–0.95 value.
- Admin Winrate 0.00%–100.00% is a separate server-side MENANG/KALAH distribution setting, never a payout factor.
- Koin has no Rupiah/IDR value or exchange rate. Market Reference is visual only and cannot determine outcome, payout or Koin value.

Fresh production trigger inspection confirms that the 0028 schema enforces PROBABILITY on Global policy and rejects batch fields on Per User policy; new rounds are constrained to PROBABILITY and cannot carry batch identifiers. The payout snapshot/settlement triggers enforce the 85–95 profit component and 1.85x–1.95x total return. However, `koin_policy_batches` remains writable at the table level except for delete (no insert/update retirement triggers), and the live stake trigger still allows 100,000.00 Koin. These are production-parity blockers, not evidence that the retired batch policy is active in current API source.

No production policy, outcome, ledger or round rows exist. Runtime distribution, payout, settlement idempotency and technical recovery remain unverified against live records. No policy or outcome implementation was changed in this run.

## Run 474 — live trigger parity and exact-head restore

- Production settlement trigger enforces a planned MENANG/KALAH outcome and the corrected 19 December payout contract: profit component 85–95 inclusive; total multiplier 18,500–19,500 bp including stake; `payout_factor_bp` must remain null.
- Production stake trigger remains 100.00–100,000.00 Koin. The 50,000.00 cap is present only in the candidate migration chain, not live.
- Production `koin_policy_batches` has a no-delete trigger only; no insert/update retirement triggers are live. Candidate migration 0040 adds these guards and passed the exact-head local restore rehearsal.
- Current-main candidate source and local migration tests pass; production policy versions and rounds remain empty, so live GLOBAL/PER_USER distribution, outcome, settlement and technical recovery remain unverified.
- Exact-head PR #170 CI and restore both pass on `ac0578cf36d11941dfa71f3c0e3b91313ff0016f`; independent review remains absent.

## Run 475 — production schema versus retired BATCH_QUOTA policy — 2026-12-24

The current production D1 schema is still migration 0028. A fresh SELECT of `sqlite_master` confirms the historical `koin_policy_batches` table and `BATCH_QUOTA` values remain in the live `koin_policy_versions.distribution_mode` and `koin_rounds.distribution_mode` constraints, with legacy batch columns still present. Production has zero policy-version, policy-audit, batch, and round rows. This is a schema parity gap against the active 15 December BOS amendment; it is not evidence that batch mode should be used or restored.

The clean-main QA candidate PR #170 passed 476/476 tests and its isolated restore verifier passed, but neither result changes production. Gate 0 remains NO-GO pending approved migration and deployment change control after all critical checks pass.

Full evidence: [Run 475 evidence](evidence/run475-production-d1-ci-recheck-20261224.md).


## Run 476 — policy/batch/outcome trigger cross-check

Fresh production trigger inspection confirms:
- Global policy insert requires `PROBABILITY` and null batch size; Per User policy insert requires null distribution mode and null batch size.
- New round insert requires `PROBABILITY` and null batch ID/position. The round trigger also requires the 1.85x–1.95x total payout snapshot and rejects client-set payout fields.
- Settlement permits only RUNNING → SETTLED, verifies the planned MENANG/KALAH outcome, due timestamp, reserved stake and immutable policy snapshot; MENANG requires `win_profit_percent` 85–95 and the corresponding rounded total payout; KALAH requires zero payout.
- Current-main `settleDueRounds()` chooses the profit component server-side only after the planned outcome is MENANG, then uses a conditional UPDATE as the concurrency guard. D1 AFTER UPDATE trigger applies account/ledger settlement effects once.
- Production still has only a no-delete trigger on `koin_policy_batches`; no insert/update retirement triggers are live. The batch table is empty, and active policy/round triggers reject BATCH_QUOTA use. This remains a production parity/defense-in-depth gap.

These are schema/source findings; live policy/outcome/settlement behavior remains untested because production policy/account/round rows are empty. No outcome or ledger mutation was performed.


## Run 478 — production trigger parity and runtime readiness — 2026-12-24T11:37:44.481Z (2026-12-24T18:37:44.481+07:00)

- GET /api/health returns KOIN_PREVIEW, Koin engine READY, Admin Winrate NOT_CONFIGURED.
- No production Koin accounts, ledger, rounds, policy versions or policy audit rows.
- koin_policy_config_only_winrate and koin_round_probability_only are live; round trigger requires PROBABILITY and payout snapshot 1.85x–1.95x including stake.
- Stake max remains 100,000.00 Koin; migration 0032 pending.
- Batch table has only no-delete protection; insert/update retirement triggers absent; migration 0033 pending.
- Live sampling, active-round invariance, settlement idempotency and restart recovery remain untested because production Koin data is empty.

Full evidence: [Run 478](evidence/run478-production-api-d1-public-http-20261224.md).


## Run 481 — production outcome/policy trigger verification — 2026-12-24

Production D1 trigger inspection confirms:
- `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policies and any batch size on Global/Per User policy INSERT.
- `koin_round_probability_only` rejects non-PROBABILITY rounds and batch references on INSERT, and requires payout fields to be settled by the system.
- `koin_round_validate_settlement` validates only terminal MENANG/KALAH settlement, immutable policy snapshot, and the profit component `win_profit_percent` in the inclusive range 85–95 (0.85–0.95, step 0.01); total multiplier is 1.85x–1.95x including stake. This is separate from Admin effective winrate and is consistent with BOS's 19 December correction.
- Production still lacks policy versions, audit rows, Koin accounts and rounds. `koin_policy_batches` has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. Existing policy/round insert guards do not by themselves prevent later UPDATEs from reintroducing batch fields.

Candidate PR #170 migration 0040 adds policy/round INSERT and UPDATE guards, batch INSERT/UPDATE/DELETE guards, and immutability for legacy BATCH_QUOTA policy rows. Candidate CI/restore pass, but the migration is not live. Production outcome acceptance therefore remains partial/NO-GO.

All production D1 inspection was SELECT-only (`rows_written=0`, `changed_db=false`). Full evidence: [Run 481](evidence/run481-current-recheck-20261224.md).


### Run 481 — current-main outcome source reconciliation

Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` confirms:
- Admin effective Winrate is read separately from `effective_winrate_bp` and included in the policy snapshot.
- The server independently chooses a profit component using `MIN_WIN_PROFIT_PERCENT=85` and `MAX_WIN_PROFIT_PERCENT=95`; `randomWinProfitPercent()` uses `secureRandomInt(11)`.
- Total multiplier bounds are 18,500–19,500 basis points; the winning amount uses BigInt ceiling arithmetic and settlement uses a conditional RUNNING→SETTLED update.
- New-round stake constants are 100.00–50,000.00 Koin.

This is current-main source evidence only. Production Worker v89 is proven to run a different source commit, and production D1's stake trigger still permits 100,000.00 Koin. Current-main correctness does not close production parity or Gate 0.

## Run 482 — current-main Arena disclosure and preview state verification — 2026-12-24

Current-main `src/ui.js` source confirms:
- Preview uses `state.koinPreviewDirection` when constructing the confirmation sheet (line 5112).
- The exact required disclosure is not rendered verbatim. The current text says the result is determined by the server through policy and the graph is visual-only, while the effective Winrate and GLOBAL/PER USER source are shown in a separate field (lines 5122–5126).
- The Batal/close handler removes the overlay but does not reset `state.koinPreviewDirection`; a later PRATINJAU can inherit the prior direction. NAIK/TURUN opens the same confirmation overlay immediately.
- The only round submission action is the explicit `data-koin-round-confirm` handler; preview itself does not create a round or reserve Koin.

The current test suite verifies preview non-mutation and confirmation presence, but lacks assertions for direction reset on Batal and the exact disclosure wording. The server-side policy/outcome and payout fields remain separate in source; live production acceptance is still blocked by D1 0028, absent Owner/assignment/auth_epoch and zero Koin accounts/policies/rounds.

No source code, test, production Worker or D1 state was changed in this recheck. Gate 0 remains NO-GO.


## Run 483 — production trigger and candidate retirement recheck — 2026-12-24T23:29:40+07:00

Production D1 still has the probability-only round trigger and immutable payout snapshot guard. The live round trigger requires a total multiplier snapshot between 18,500 and 19,500 bp; this is the total return including stake and is not the Admin Winrate target. Production has no policy-version, policy-audit, Koin-account or round rows, so live acceptance remains unproven.

The live `koin_policy_batches` table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. Candidate migration 0040 adds INSERT/UPDATE retirement guards to policy, round and batch write paths and preserves historical batch rows as archive-only. Migration 0040 is not applied to production.

The BOS 19 December override remains authoritative for profit component `r=0.85–0.95`, step 0.01, with `N=M×r` and `H=M+N`; Admin Winrate 0–100% remains a separate outcome distribution setting.

Full evidence: [Run 483](evidence/run483-library-live-d1-pr-recheck-20261224.md). Outcome/Admin matrix remains PARTIAL / NO-GO.


## Run 483 supplement — Global pause state and exact payout trigger

Production D1 has one `koin_policy_control` singleton row with `is_paused=0`, empty reason and no actor ID; `system_control` is also unpaused. This is a live state snapshot only; there are no Koin policy-version/audit/round rows to demonstrate an effective policy lifecycle.

The live `koin_round_probability_only` trigger rejects non-PROBABILITY and batch round fields, rejects client-set payout fields, and requires a snapshot with `RANDOM_PER_WIN`, `includes_stake=1`, and total multiplier range 18,500–19,500 bp. `koin_policy_config_only_winrate` separately constrains the policy distribution mode. These controls establish separation between the payout snapshot and Admin Winrate configuration; they do not prove a working production outcome/settlement lifecycle because the relevant production records are empty.

Production batch retirement remains incomplete: only `koin_policy_batches_no_delete` exists. Candidate migration 0040 supplies INSERT/UPDATE guards but is not live.


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

Current main `src/koin-engine.js` separates Admin effective Winrate from the random winning profit component: 85–95 inclusive, step 1; total multiplier 1.85x–1.95x including stake. New-round source validation is PROBABILITY only, canonical symbols, and 100.00–50,000.00 Koin. Main migrations 0030 (symbols), 0031 (Global 50.00% seed), 0032 (50,000 cap), and 0033 (batch write retirement) are present but production D1 remains at 0028. Production table still accepts legacy symbols and its batch table has only a DELETE guard. Runtime acceptance remains NO-GO.

## Run 485 — deployed-v89 outcome and payout parity

Direct deployed-v89 source inspection confirms `startRound()` resolves policy on the server, checks the global pause state and effective policy, checks the session-owned Koin account, and stores the effective policy snapshot. The deployed Member handler scopes round and ledger reads to the session-derived `user.id`. This is source evidence only; production Koin account, policy-version, audit and round tables are all empty.

Live D1 triggers confirm PROBABILITY-only round insertion, null batch fields, immutable policy/round snapshots, 1.85x–1.95x total-return bounds, integer-cent reservation/settlement, and 85–95 profit-component settlement validation. Admin Winrate is held separately in the policy snapshot. However, production still has the 100,000.00 Koin stake maximum, no Global policy seed, and no active Koin records. The live batch table still lacks INSERT/UPDATE retirement guards; the v89 read-only batch-list endpoint remains exposed.

The 19 December authority remains: `r=0.85–0.95` inclusive, step 0.01; `N=M×r`; `H=M+N`; Admin Winrate 0–100% remains the separate server-side MENANG/KALAH distribution setting. No Koin outcome is applied to money or assets.

No production state changed. Gate 0 remains PARTIAL / NO-GO. Full evidence: [Run 485](evidence/run485-deployed-v89-api-owner-d1-pr171-20261225.md).


## Run 486 — atomic pause and batch retirement production parity

Current-main src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 has the atomic GLOBAL pause predicate at lines 193–200: the round insert is conditional on the singleton policy-control row existing and is_paused=0. Deployed-v89 src/koin-engine.js blob 4affc928b4700af7db2c58a5f0486c3e5c7fb45f has the earlier insert path and lacks that same-statement predicate. PR #103 is closed/unmerged as redundant; current main already contains the fix. Production parity remains open until a reviewed release candidate is accepted.

The live D1 policy trigger rejects BATCH_QUOTA policy inserts and the live round trigger rejects batch round inserts. However, the koin_policy_batches table has only a no-delete trigger. Main migration 0033_retire_batch_policy_writes.sql adds the missing INSERT/UPDATE guards and is not applied. No Koin policy or round rows exist in production, so effective Global/Per User precedence, scheduled policy transitions, immutable round snapshots and settlement recovery have not been demonstrated with live records.

Full evidence: evidence/run486-api-external-consumers-live-d1-20261225.md.


## Run 492 — current-main outcome and production-trigger recheck

Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` resolves GLOBAL/PER_USER precedence and expiration, checks global pause, and fixes `distributionMode` to `PROBABILITY` (lines 104–145). Round outcome is selected server-side using secure random against effective Winrate basis points (line 260). The winning-profit component is a separate server random integer from 85 through 95 inclusive, one-point steps, with total multiplier 18,500–19,500 basis points including stake (lines 186–194). The policy snapshot is written on round creation.

Production D1 triggers require PROBABILITY-only policy/round inserts and reject client-supplied payout fields; settlement validates the snapshot and applies ledger deltas through triggers. However, production has no Global policy seed and zero Koin accounts, ledger, rounds, policy-version or policy-audit rows. The schema still retains BATCH_QUOTA fields and a writable archive table; no live acceptance or runtime settlement proof exists. Gate 0 remains NO-GO.

Full evidence: [Run 492](evidence/run492-production-d1-market-public-20261225.md).

## Run 493 — active production outcome-trigger audit

The production trigger set confirms that new policy and round writes are constrained to PROBABILITY, even though legacy BATCH_QUOTA columns/check constraints and the batch table remain in schema 0028. koin_policy_config_only_winrate blocks BATCH_QUOTA policy inserts; koin_round_probability_only blocks BATCH_QUOTA rounds and requires a payout snapshot with 1.85x–1.95x including stake. koin_round_validate_settlement enforces profit component 85–95 and ceiling arithmetic.

Critical remaining gaps: the production stake trigger still permits 100,000 Koin instead of 50,000; the legacy batch table has no INSERT/UPDATE retirement guards; production has no policy or round rows, so no live acceptance is possible. These findings are based on sqlite_master trigger definitions; no D1 writes occurred.

## Run 495 live policy and batch-guard recheck — 2026-12-25 11:28 WIB (Asia/Jakarta)

Production D1 remains at migration 0028. `koin_policy_versions` contains 0 rows, so no live Global 50.00% seed or Per User policy exists in the production database. The active schema retains legacy batch columns and the `koin_policy_batches` table. Its only table trigger is no-delete; INSERT/UPDATE retirement guards from migration 0033 are not live. The `koin_rounds` insert trigger rejects new non-PROBABILITY rounds and batch references, but this is not full table-level retirement. The live stake trigger still permits 100,000.00 Koin, above the required 50,000.00 cap.

The PR #170 candidate has a successful isolated migration/restore rehearsal and 478/478 regression tests, but is Draft/unmerged and has zero formal review submissions. These candidate tests do not establish live production policy, Owner, assignment, or round behavior. Gate 0 remains NO-GO.


## Run 499 source audit — outcome and Admin Winrate acceptance

- Candidate server code matches the BOS payout correction: profit component 85–95 integer percent, inclusive, random per winning round; total return 1.85x–1.95x; BigInt arithmetic rounds the profit component up to the next cent. Admin Winrate remains a separate probability threshold and payout-related client fields are rejected.
- Candidate UI gap: unknown/non-terminal round statuses fall through to `SELESAI` in `memberKoinRoundCard`; only MENANG/KALAH are terminal outcomes. This needs a technical-state rendering/recovery mapping before acceptance.
- Candidate UI gap: the exact required Member disclosure string is absent from the preview sheet.
- Candidate UI gap: Batal closes the preview overlay but leaves `koinPreviewDirection` unchanged; PRATINJAU may reopen with a stale NAIK/TURUN selection.
- Admin UI currently exposes Global and Per User sliders/history, but not effectiveAt scheduling, expiry/disable, or Global pause/resume controls. Backend endpoints/fields exist, but UI acceptance is not evidenced.
- Top Up remains disabled/inert in the Member log.
- These findings keep outcome/admin/member disclosure acceptance open; no source code was changed in this audit run.


## Run 499 — lifecycle and UI acceptance evidence

- Server outcome logic implements probability from effective Admin Winrate separately from a random 85–95% profit component. D1 triggers atomically reserve stake and settle account/ledger; Worker scheduled handler invokes `settleDueRounds` every minute.
- Candidate UI still has critical gaps: exact disclosure string absent; Batal does not clear selected direction; unknown round status maps to `SELESAI`; Admin Winrate UI omits schedule, expiry/disable and pause/resume controls even though backend supports these.
- Top Up remains disabled/inert.
- These gaps keep Member disclosure, technical-state presentation and Admin Winrate UI acceptance open.


## Run 502 — candidate UI acceptance and production outcome state (2026-12-25)

- Candidate PR #170 HEAD `0734662318b75f47d58800b142b5f516a66e8fc9` passed exact-head CI and isolated production-snapshot restore, 483/483 tests each. Candidate Member UI source now contains the exact required non-cash disclosure before confirmation, resets preview direction on Batal/backdrop/Escape, renders unknown technical round states as `MENUNGGU SINKRONISASI`, and limits net statistics to terminal MENANG/KALAH.
- Candidate Admin Winrate UI source (`src/ui.js` blob `9ce373bd431aed24fc84f3548fbb3043ec6fd296`) exposes Global and Per User sliders and history. It does not expose effective-time scheduling, expiry/disable, or Global pause/resume controls. Backend policy fields/operations are present in candidate source, but the three Admin Winrate screen acceptance is incomplete.
- Production D1 remains at migration 0028 with 0 Koin accounts, ledger rows, rounds, policy versions and policy audit rows. The production stake trigger still permits 100,000.00 Koin and the batch table has no INSERT/UPDATE retirement guards. Production outcome/settlement live acceptance remains unavailable.
- Market Reference remains a visual placeholder in the candidate Member UI; the approved four-symbol/five-timeframe feed and provider entitlement/freshness/failure-state evidence remain incomplete.
- No outcome, payout, Koin value, production ledger or round mutation occurred. Gate 0 remains NO-GO.


## Run 503 — current-main Admin policy capability versus UI acceptance

- Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` resolves Global/Per User precedence, effective time and expiry; inactive/expired Per User falls back to Global; distribution is fixed to PROBABILITY and batch size null (lines 104–145).
- The same source supports policy version creation with `effectiveAt`, `expiresAt`, `enabled=false`, idempotency and atomic policy+audit batch (lines 343–396). Global pause/resume and audit are present (lines 442–450).
- Current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, lines 4609–4696, exposes Global and Per User sliders/history in one panel. It has no effective-time scheduler, expiry field, disable action, or Global pause/resume control. Global and Per User are not separate dedicated Winrate screens. Candidate PR #170 UI has the same gap.
- Backend capability is not proof of deployed-v89 parity. Production D1 has zero policy rows, so effective precedence, schedule/expiry, pause, audit and immutable snapshot behavior have not been accepted against live records.
- Latest BOS authority remains `r=0.85–0.95` inclusive, step 0.01; `N=M×r`; `H=M+N`; Admin Winrate 0–100% is a separate MENANG/KALAH distribution setting. BATCH_QUOTA is retired.

## Run 503 — deployed v89 outcome/Admin parity

The actual v89 script content contains Admin Koin policy schedule/expiry and Global pause logic, but does not contain the BATCH_QUOTA_RETIRED marker. Production D1 0028 also lacks the 0040 database retirement triggers. The deployed Worker therefore has no source-level evidence of the final batch-retirement guard; exact behavior remains BELUM DIKETAHUI. The script response also contains legacy financial UI code, although authenticated Member routing maps the old wallet page to Koin Bag and trade to Arena.

The source-content response SHA-256 is 4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328. This does not provide a Git commit SHA. Admin UI schedule/expiry/disable/pause acceptance remains incomplete.

## Run 503 — actual deployed outcome engine and ledger invariants

Deployed v89 source confirms:
- Server-side probability outcome is chosen at round creation from the effective Global/Per User Winrate using secureRandomInt(10,000); planned_outcome and immutable policy snapshot/version fields are stored on the round. The Koin round engine does not read Market Reference price for outcome.
- Profit component is randomized uniformly from integer 85–95 inclusive; total multiplier is 1.85x–1.95x including stake. This matches the BOS 19 December correction; Admin Winrate is not a payout factor.
- Current deployed Worker and production D1 still enforce maximum stake 100,000.00 Koin, while current main code and migration 0032 enforce 50,000.00 Koin. This production parity mismatch is critical.
- D1 triggers provide atomic reserve and settlement ledger writes, immutable ledger rows, one-way RUNNING→SETTLED transition, immutable policy/round snapshot, outcome=planned_outcome, due-time checks, reserved-balance checks and exact 85–95 payout/round-up arithmetic.
- GET /api/koin/rounds, GET /api/koin/rounds/{id} and GET /api/koin/ledger call settleDueRounds for due RUNNING rows. The server uses stored planned_outcome and idempotent status transition; no refund path was found. Technical-state recovery after Worker restart or reconciliation beyond idempotency replay remains BELUM DIKETAHUI.
- Production has no Koin account, round, ledger or policy rows. The above are source/schema invariants, not live acceptance.

BATCH_QUOTA nuance: 0028 policy/round insert triggers already reject new batch policy/round usage, but the koin_policy_batches table has only a no-delete trigger. Candidate migration 0040 adds insert/update retirement guards and immutable historical batch protections; it is not live.

## Run 503 — deployed Arena/Top Up contract gaps

The deployed Member Arena has separate Pratinjau and direction-confirmation modals, violating the one-bottom-sheet contract. Both confirmation buttons are disabled and the Member UI has no POST /api/koin/rounds call, so the current screen is nonfunctional scaffolding. It displays UP/DOWN rather than NAIK/TURUN and omits the exact pre-confirmation disclosure with effective winrate percentage and GLOBAL/PER_USER source.

Top Up is inert in the Member surface: no Top Up API/action exists and the detail view is static with no invoice/payment/credit. The exact required "Segera Hadir" label is missing. These remain Phase 1/2 UI acceptance items after Gate 0; no implementation was started.

## Run 510B — source-level probability and settlement recheck

Audit-branch src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 confirms:

- New-round outcome is selected server-side at round creation with secureRandomInt(10000) compared against the resolved policy effectiveWinrateBp. The client does not supply the outcome.
- The accepted round stores planned_outcome and a policy_snapshot_json containing policy scope, effective winrate, policy/global/user versions, effective time, resolved time, target user ID, PROBABILITY mode and the separate payout rule.
- settleDueRounds selects only due RUNNING rows and uses the stored planned_outcome. On MENANG it chooses a profit component from 85–95 inclusive, calculates the profit with integer BigInt ceiling arithmetic, then adds the stake for total return 1.85x–1.95x. On KALAH the profit component is null and total payout is zero.
- Settlement UPDATE is conditional on id, RUNNING status and ends_at; the D1 settlement trigger releases the reservation and appends the terminal ledger event only on the RUNNING→SETTLED transition.
- New-round SQL is guarded by the global pause row and the production trigger definition restricts new rounds to PROBABILITY with null batch fields.

This source is on the audit branch and is not deployed v89. Production Koin account, policy, round and ledger tables remain empty; live outcome and settlement acceptance is therefore BELUM DIKETAHUI. The production stake trigger still permits 100,000.00 Koin and the production batch archive still lacks INSERT/UPDATE retirement guards.


## Run 515 — production outcome and BATCH_QUOTA retirement recheck (2026-12-26T05:37:51+07:00)

Production D1 trigger definitions confirm the current stake ceiling is 100,000.00 Koin. The round-insert trigger enforces PROBABILITY and null batch identifiers; however, the batch archive table has only a no-delete trigger and remains INSERT/UPDATE writable. The 50,000.00 Koin cap and full batch-write retirement are therefore not production-parity complete.

The deployed schema includes atomic reservation and RUNNING→SETTLED ledger triggers, and settlement validation checks the separate 85–95 profit component / 1.85x–1.95x total return contract. These are schema-level invariants only: production Koin account, round, ledger and policy tables are empty. No live Koin settlement has been accepted or tested against production data.



## Run 517 — deployed trigger-level outcome and retirement recheck (2026-12-26T07:30:42+07:00)

The 19 production `koin_*` trigger definitions were read from D1. New round inserts are constrained to PROBABILITY with null batch fields, and new Global policy inserts reject non-PROBABILITY/batch-size configuration. However, `koin_policy_batches` has only a no-delete trigger; there is no INSERT/UPDATE retirement guard in production. Migration 0033/0040 protections are not live.

The production stake trigger still permits 100,000.00 Koin, not the approved 50,000.00 maximum. Reservation and RUNNING→SETTLED ledger triggers and the separate 85–95 profit / 1.85x–1.95x return validation exist at schema level, but production Koin accounts, policies, rounds and ledger are empty. Live outcome/settlement acceptance remains BELUM DIKETAHUI. All reads were SELECT-only with `rows_written=0` and `changed_db=false`.

Full evidence: `evidence/run517-production-d1-worker-recheck-20261226.md`.

## Run 524 — actual production policy and outcome trigger evidence (2026-12-26T14:31:20+07:00 Asia/Jakarta)

Fresh production `sqlite_master` inspection and read-only row counts establish:

- Global control singleton exists and is unpaused (`is_paused=0`); Global/Per User policy version count is 0.
- The live policy-version table CHECK still allows the historical `BATCH_QUOTA` enum, but its `koin_policy_config_only_winrate` BEFORE INSERT trigger rejects new Global policy rows unless `distribution_mode='PROBABILITY'` and `batch_size IS NULL`.
- The live round table CHECK still contains historical BATCH_QUOTA branches, but `koin_round_probability_only` BEFORE INSERT rejects any new round unless PROBABILITY and rejects non-null batch ID/position.
- `koin_policy_batches` currently has only a no-delete trigger. INSERT and UPDATE retirement triggers are absent; table-level BATCH_QUOTA compatibility is therefore not fully retired at the database layer.
- `koin_round_validate_stake_bounds` still permits 100,000.00 Koin maximum, which conflicts with BOS's 50,000.00 Koin maximum.
- Profit component checks are 85–95 and total multiplier checks are 18,500–19,500 basis points. The legacy `payout_factor_bp` column remains but the active round insert/settlement triggers require it to be NULL; the settlement contract uses `win_profit_percent` and `total_multiplier_bp`.
- No policy versions, rounds, Koin accounts, ledger entries, provisioning operations, or policy audit events exist in production.

These are deployed schema/trigger facts, not proof of active Worker handler behavior. Production outcome/round execution remains unaccepted and Gate 0 remains NO-GO. All inspection was SELECT-only with `rowsWritten=0`.

## Run 526 — production Winrate and retired-batch parity recheck (2026-12-26T16:02:47+07:00 Asia/Jakarta)

- `koin_policy_control` singleton exists and is unpaused (`is_paused=0`), but `koin_policy_versions` and `koin_policy_audit` each have 0 rows. Therefore no persisted effective Global 50.00% policy or Per User override is evidenced in production.
- `koin_round_probability_only` rejects non-PROBABILITY rounds and batch references. The legacy `koin_policy_batches` table remains present and has 0 rows; only a no-delete trigger exists. Production INSERT/UPDATE retirement guards remain absent.
- Production Koin rounds and ledger are empty, so no live outcome distribution, immutable policy snapshot, settlement idempotency or technical-state recovery transaction was accepted in production by this run.
- The live stake trigger remains at 100,000.00 Koin maximum; the approved new-round maximum is 50,000.00 Koin.
- All evidence is read-only. No policy, outcome, Koin balance, ledger or round was written.

**Status: NO-GO.** The candidate source/QA tests do not replace production parity or live acceptance. Full evidence: `docs/gate0/evidence/run526-public-production-parity-20261226.md`.

## Run 526 — atomic GLOBAL pause source/test verification

Current-main source evidence confirms the atomic pause correction is present:
- `src/koin-engine.js:268–271` creates the round with a single `INSERT ... SELECT ... WHERE EXISTS` statement that checks `koin_policy_control.singleton_id=1 AND is_paused=0` in the same statement as the round insert.
- `src/koin-engine.js:279` returns `KOIN_POLICY_PAUSED` when the guarded insert creates no row because Global pause is active.
- `tests/koin-engine-d1.integration.test.mjs:320–346` injects a synthetic pause after policy resolution and immediately before the round INSERT. It asserts HTTP 503/`KOIN_POLICY_PAUSED`, unchanged available/reserved account values, unchanged round count and unchanged ledger count.
- This verifies the atomic GLOBAL pause behavior in current main. PR #103 itself is closed/unmerged; the current main source and regression test are the proof, so no historical PR is cherry-picked.
- Exact audit code/test head CI #3556 passed 435/435, including the integration test suite. This is isolated QA evidence; production Global control is currently unpaused and no production round exists.

**Sub-item status:** atomic GLOBAL pause source/test PASS. Overall Outcome/Admin remains **NO-GO** because production has no persisted policy versions/audit rows, incomplete batch-table write retirement and no live round acceptance.

## Run 526 — mainline probability-only retirement and seed evidence

Mainline candidate migrations and tests were inspected:
- `migrations/0031_seed_global_winrate_50.sql`: conditional Global 50.00% seed, with an ACTIVE Admin/Owner actor; production has one ACTIVE Admin but migration 0031 is not applied.
- `migrations/0033_retire_batch_policy_writes.sql:5–35`: inserts to new policy rows are restricted to PROBABILITY semantics, and INSERT/UPDATE on the historical batch table abort with `KOIN_POLICY_BATCHES_RETIRED`.
- `tests/koin-batch-policy-retirement.test.mjs:9–50`: historical BATCH_QUOTA rows remain readable while new batch policy, batch INSERT and batch UPDATE are rejected; lines 52–62 verify the legacy admin batch endpoint returns 410.
- `migrations/0032_koin_max_stake_50000.sql`: the intended new-round maximum is 5,000,000 cents (50,000.00 Koin).

Production D1 is still at 0028, so these three migrations are present in main but not applied. Production policy versions/audit/batch rows remain 0 and the live stake trigger remains at 100,000.00 Koin. The mainline source is ready for isolated QA evidence, not production acceptance.

## Run 527 — outcome and Market Reference separation recheck (2026-12-26T16:51:07.945+07:00 Asia/Jakarta)

Current-main src/koin-engine.js confirms the 19 December BOS correction is represented separately from Admin Winrate:
- MIN_WIN_PROFIT_PERCENT=85, MAX_WIN_PROFIT_PERCENT=95; randomWinProfitPercent() chooses an integer 85–95 inclusive using secureRandomInt (lines 189–195).
- On MENANG, winAmount uses integer ceiling arithmetic (stake_cents × winProfitPercent + 99) / 100; totalMultiplierBp = 10000 + percent × 100, so total return is 18500–19500 bp (1.85x–1.95x including stake). KALAH has no win amount (lines 175–182).
- Outcome distribution is separately secureRandomInt(10000) < policy.effectiveWinrateBp and the immutable policy snapshot stores scope, effective Winrate, policy versions, distribution mode PROBABILITY and payout rule (lines 240–267).
- No market price, symbol quote, candle or provider is read by the Koin outcome engine. This source-level separation supports the visual-only Market Reference rule.

This confirms source logic on main only; production D1 is still migration 0028 and no live Koin round/policy acceptance exists. Gate 0 remains NO-GO.

## Run 529 — production outcome/Admin parity refresh

Production D1 remains at migration 0028. The Global pause control row exists and is unpaused (`is_paused=0`), but there are zero Global policy versions and zero Global policy audit events. Koin accounts, rounds and Koin ledger remain empty; no production round/outcome acceptance is evidenced.

The production stake-bound trigger still permits 100,000.00 Koin. The approved 50,000.00 cap is not live. The legacy `koin_policy_batches` table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. Policy/round table CHECK constraints retain BATCH_QUOTA compatibility even though the active round insert trigger rejects non-PROBABILITY rounds. The historical table is therefore not fully retired at the database layer.

PR #170's candidate migration/QA chain is isolated and passed its exact-head checks, but none of those migrations is live in production. Outcome/Admin remains NO-GO. Read-only evidence is in `evidence/run529-owner-auth-assignment-candidate-review-20261226.md`.


## Run 532 product amendment and production schema parity — 2026-12-26 20:31 WIB

- Current main `src/koin-engine.js:114-140` resolves PROBABILITY only and returns `batchSize: null`.
- Lines 163-200 implement the BOS 19 December correction: profit component 85–95 inclusive in 1-point steps; total multiplier 1.85x–1.95x including stake; stake bounds 100.00–50,000.00 Koin.
- Production D1 remains at 0028. The live stake trigger still permits 100,000.00 Koin, Global policy versions are absent, and legacy batch table/columns remain. The active production Worker is still v89.
- Therefore current-main source compliance is not production parity. No outcome, balance, ledger or round mutation was performed.
- Evidence: `evidence/run532-independent-security-public-market-rollback-20261226.md`.


## Run 534 — active PROBABILITY-only source versus production compatibility schema

Current main `src/koin-engine.js` and `src/index.js` contain no BATCH_QUOTA implementation references; `tests/koin-engine.test.mjs` explicitly asserts BATCH_QUOTA retirement. Production D1 already blocks non-PROBABILITY inserts into `koin_rounds` and Global `koin_policy_versions`, but historical table CHECK constraints still name BATCH_QUOTA and `koin_policy_batches` lacks insert/update retirement triggers. Main migration 0033 supplies those direct-write guards and remains unapplied in production. Thus application behavior is probability-only, while production schema retirement is incomplete.

Production policy control is unpaused but has no policy version or audit row. There is no live round or ledger data to validate settlement/recovery. See Run 534 evidence file for exact trigger and count results.


### Run 534 follow-up — active Worker payout and factor-lock timing

The active Worker v89 source contains the approved 85–95 profit-component range and no legacy 0.89 literal or BATCH_QUOTA runtime string. It calls `randomWinProfitPercent()` during winning settlement. The 19 December amendment explicitly leaves sampling distribution and factor-lock timing unspecified, so settlement-time selection is a deployed implementation fact but not a confirmed product requirement. Gate 0 must not treat it as an approved timing contract without explicit product evidence. Deployed v89 also retains the 100,000.00 stake maximum, while current main source validates 50,000.00.


## Run 536 — initial Global Winrate 50.00% acceptance gap

- Candidate migration 0031 seeds 50.00% only when an ACTIVE Admin exists at migration time. The restored production snapshot has zero active Admins, and exact restore #620 logs: `GLOBAL_WINRATE_SEED_50: NO_ACTIVE_ADMIN_ACTOR`, `GLOBAL_POLICY_STATE: NOT_CONFIGURED`, `GLOBAL_POLICY_ROWS: 0`, `ACTIVE_GLOBAL_POLICY_ROWS: 0`.
- Candidate migration 0031 is marked applied in the isolated restore. Creating an Admin later does not rerun an already-applied migration automatically.
- Current main `src/ui.js:4626-4627` leaves `globalValue` empty when no policy exists and displays `Belum dikonfigurasi`; the first Global slider is not prefilled to 50.00%.
- Therefore the explicit BOS initial Global Winrate default 50.00% is not demonstrated by the current production snapshot or current Admin UI. Rounds remain fail-closed until an Admin creates an effective Global policy. This is a product-contract gap to resolve in QA after Gate 0, not permission to seed or mutate production now.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md); restore #620 logs; `src/ui.js:4626-4627`; candidate `migrations/0031_seed_global_winrate_50.sql`.



## Run 537 — initial Global Winrate 50.00% after Admin creation

- The candidate Owner Admin-creation route inserts the new Admin, then performs an idempotent initial Global policy insert and a matching audit insert in the same D1 batch (`src/index.js:1212-1213`). The actor is selected from active Admin accounts; Owner is excluded.
- QA acceptance verified exactly one Global policy with `target_winrate_bp=5000`, `distribution_mode='PROBABILITY'`, enabled state, Admin actor, and exactly one matching `POLICY_ENABLED` audit row. This proves the initial 50.00% policy is created when the first Admin is created, even if migration 0031 had already been applied before an Admin existed.
- The Admin Koin overview endpoint returned HTTP 200. Its response maps the stored Global basis points to `globalPolicy.targetWinrate` (`src/koin-engine.js:536`); the Admin UI formats the current/latest policy to two decimals (`src/ui.js:4627-4628`). The persisted value is therefore 50.00% when the created policy is present. Browser-level rendered DOM verification remains pending.
- QA target was the existing isolated `biner-qa-db`; production D1 remains at 0028 with zero Global policy rows. No production seed, policy, round or ledger mutation occurred.
- Evidence: [Run 537](evidence/run537-owner-direct-credential-global-50-qa-acceptance-20261227.md).

## Run 538 outcome and policy reconciliation

- Main \`src/koin-engine.js\` uses PROBABILITY-only outcome selection and server-side secure randomness. Winning profit component is 85–95% inclusive in 1% steps; total return is 1.85x–1.95x including stake. Market-data code is not imported by the Koin outcome engine.
- Main migration 0031 currently allows an Owner fallback actor when no active Admin exists. PR #170 candidate changes the seed to active Admin only; \`tests/global-winrate-seed-admin-only.test.mjs\` covers Owner-only/no-Admin cases. The main migration mismatch remains unresolved until the candidate fix is accepted through Gate 0.
- Production has zero Global policy rows. Migration 0031 is not applied and the production snapshot has no active Admin/Owner actor; applying the current main seed as-is would not produce the required Admin-attributed default.
- Candidate Admin UI readback is covered by the new source-render test; exact-head CI is pending. The current UI still exposes one combined Global/Per User panel rather than three separate Admin Winrate screens.


## Run 539 production trigger confirmation — BOS payout range and PROBABILITY guard

- Read-only `sqlite_master` inspection of production D1 confirms `koin_round_probability_only` rejects non-PROBABILITY round creation and non-null `batch_id`/`batch_position`; its payout snapshot requires RANDOM_PER_WIN, includes_stake=true and total multiplier bounds 18,500–19,500 bp.
- Production `koin_round_validate_settlement` enforces winning profit component `win_profit_percent BETWEEN 85 AND 95` (1 percentage-point steps), `total_multiplier_bp = 10000 + win_profit_percent*100`, and ceiling arithmetic for `win_amount_cents` and `total_payout_cents`. This matches the explicit 19 December correction: r=0.85–0.95, total return 1.85x–1.95x including stake. Admin Winrate remains a separate policy distribution setting.
- Production `koin_policy_batches` schema still exists; the active round trigger rejects batch references, but direct batch-table retirement guards are absent. No Global policy row exists.
- The production stake trigger still allows 100,000.00 Koin, not 50,000.00 Koin. All observations are from SELECT-only schema inspection; `rows_written=0`, `changed_db=false`.
- This confirms the payout correction at the database-constraint layer only. It does not prove an active Global 50.00% policy, Owner/Admin assignment, successful live round, or complete rollback/recovery acceptance.
- Evidence: [Run 539](evidence/run539-exact-head-ci-production-d1-public-recheck-20261227.md).


## Run 540 — Global 50.00% QA acceptance and production parity

The existing QA D1 readback confirms one enabled Global policy version at 5000 basis points (50.00%) in PROBABILITY mode, with one matching `POLICY_ENABLED` audit event attributed to an Admin actor. G0-537 workflow #51997117942 passed the direct Owner/Admin/Global acceptance. Biner CI #51997122486 and the production-snapshot restore workflow #51997117956 also completed successfully on the exact trigger commit; the restored clone completed 491/491 tests.

Production D1 remains at migration 0028 with zero Global policy versions and zero policy audit rows. The QA policy does not prove a production seed or deployed Admin Winrate persistence. No production migration, policy creation, Koin provisioning or settlement was performed. Gate 0 remains NO-GO.

Evidence: [Run 540](evidence/run540-final-qa-restore-and-production-recheck-20261227.md).


## Run 541 exact Member disclosure recheck (2026-12-27T04:36:24+07:00)

The Member confirmation renderer currently displays `SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.` It does not include the exact required Admin-configured winrate sentence or the explicit statement that Market Reference does not determine the result. This is a Member UI contract defect; the exact copy correction and regression test remain required. No source change was made in this run.


## Run 541 candidate correction — exact disclosure already in PR #170 (2026-12-27T04:36:24+07:00)

The exact disclosure mismatch remains in current main/production v89, but PR #170's existing QA candidate already contains the exact required sentence and `[value]% (GLOBAL/PER USER)` formatting. Regression coverage is present in `tests/member-koin-ui.test.mjs` under “Member confirmation uses the exact approved non-cash winrate disclosure”. `tests/member-koin-noncash-ui.test.mjs` additionally asserts no Rp/IDR/sample-data content and an inert disabled Top Up placeholder. Candidate CI #52011778494 was still running at the last poll; no production fix is claimed.


## Run 545 — server outcome separation and production config parity

## Run 545 — server outcome separation and production config parity (2026-12-27T08:46:52+07:00 Asia/Jakarta)

- Current main `src/koin-engine.js:190-213` defines the approved 100.00–50,000.00 Koin stake range and exact symbol allowlist BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Main `src/index.js:651-656` reports the 50,000.00 Koin maximum.
- Current main `src/koin-engine.js:240-267` computes the round outcome on the server from the resolved effective Admin Winrate and cryptographic random integer; it stores `planned_outcome` plus a policy snapshot with PROBABILITY mode. The market provider is not imported or called by this outcome path.
- Winning profit is independently sampled from 85–95 inclusive in 1-point steps; settlement computes the profit amount with integer ceiling arithmetic and total multiplier 1.85x–1.95x including stake. Admin Winrate remains the MENANG/KALAH distribution setting, not a payout factor.
- Exact QA candidate source contains the same 50,000.00 cap and four canonical symbols. Its Owner/Admin/Global 50 acceptance is covered by the exact-head restore and CI evidence in Run 545.
- Live production `GET /api/config` returned HTTP 200 with `mode=KOIN_PREVIEW`, `koin.maximumPerRound=100000`, `adminWinrate.global=NOT_CONFIGURED`, and `rounds.enabled=false`. This confirms the deployed v89 / D1 0028 parity gap.
- Deployed-v89 source mapped in earlier Gate 0 evidence still has the obsolete 100,000.00 maximum and legacy symbol set; current main and candidate fixes are not deployed.
- The shared `src/ui.js` still contains legacy simulator sample functions with Rp and `DATA CONTOH`, but the active `role=user && portal=user` render mapping overrides those pages with the Koin Member views. Member route DOM proof remains separate from this source-level mapping.
- Gate 0 remains NO-GO. No production config, policy, round, balance, ledger, Worker or D1 mutation occurred.


## Run 547 — current-main source contract cross-check

Current-main source file blob: src/koin-engine.js, SHA 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.

- Lines 55–68 use crypto.getRandomValues with rejection sampling for unbiased secure integer selection.
- Lines 104–145 resolve GLOBAL first, block all scopes when the global Koin pause is active, apply an effective PER_USER override only to its target user, otherwise fall back to GLOBAL, and force distributionMode=PROBABILITY.
- Lines 187–198 define the independent winning-profit component as 85–95 inclusive in one-point steps, total return 18,500–19,500 basis points, and stake bounds 100.00–50,000.00 Koin.
- Lines 200–215 validate only BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, with 15/30/45/60/300-second rounds.
- Lines 241–260 store scope, effective Winrate, policy versions, effective time, target user, PROBABILITY and the separate payout rule in the round snapshot; server outcome uses secureRandomInt(10,000) against effective Winrate basis points.
- Lines 163–184 settle only due RUNNING rounds, choose the 85–95 profit component only for planned MENANG, use integer ceiling arithmetic, and guard the state transition with WHERE status='RUNNING'.
- Lines 347–363 reject client-supplied payout/mode/batch fields and force PROBABILITY for GLOBAL policy writes.

This confirms the current-main source contract for the BOS 19 December payout correction and the 15 December PROBABILITY-only amendment. It is not deployed-source proof: the production Worker remains v89 and production D1 remains 0028. Current-main migration inventory after 0028: 0029_global_winrate_requires_explicit_admin_configuration.sql (no-op), 0030_koin_canonical_market_reference_symbols.sql, 0031_seed_global_winrate_50.sql, 0032_koin_max_stake_50000.sql and 0033_retire_batch_policy_writes.sql; the QA candidate additionally contains 0035_auth_session_generation.sql, 0039_admin_user_assignments.sql and 0040_retire_batch_quota_write_paths.sql. Production parity and live outcome/ledger acceptance remain NO-GO.


## Run 547 — migration inventory and canonical-symbol parity

The repository tree confirms the following migrations exist on current main after 0028: 0029_global_winrate_requires_explicit_admin_configuration.sql (no-op), 0030_koin_canonical_market_reference_symbols.sql, 0031_seed_global_winrate_50.sql, 0032_koin_max_stake_50000.sql and 0033_retire_batch_policy_writes.sql. The QA candidate additionally contains 0035_auth_session_generation.sql, 0039_admin_user_assignments.sql and 0040_retire_batch_quota_write_paths.sql. Production D1 is still at 0028, so all these migrations remain unapplied there.

The actual production koin_rounds table CHECK currently permits only the legacy .vxc symbols (XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc). Current-main API validation permits the four canonical visual references (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD). Migration 0030 is the source change that expands the table constraint while retaining historical .vxc rows; it is not live in production. This is a further concrete API/schema parity blocker.

Migration 0031 seeds the initial Global 50.00% policy only when an active Admin or Owner actor exists. The production aggregate currently shows 12 users, all CLOSED; therefore the migration's actor subquery would return no row and would not create the Global policy on the current snapshot. The QA database has the required active Owner/Admin fixture and a verified 50.00% Global policy, but this is not production evidence.


## Run 548 candidate schema-gate correction — 2026-12-27

The QA candidate's `authSchemaCapabilities()` now includes migration `0030_koin_canonical_market_reference_symbols.sql` in the required Koin contract migration set, alongside 0031, 0032, 0033 and 0040. The gate requires all five migrations before Koin APIs are enabled. Regression coverage checks that the canonical-symbol migration is present in the capability query and that a four-of-five migration state returns HTTP 503 / `KOIN_SCHEMA_UPGRADE_REQUIRED`.

This is a candidate-only fail-closed correction. It does not establish that production D1 has the canonical symbol constraint: production remains at migration 0028. Exact-head CI, Owner QA and restored-production-snapshot verification are pending. No outcome, balance, ledger, round or policy implementation was changed in this run.


## Run 549 — deployed Owner secret bindings and direct-login failure path

Active Worker v89 binding names are `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. Owner credential names (`OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`) are absent. The deployed source Owner login handler explicitly returns HTTP 503 `CONTROL_LOGIN_NOT_CONFIGURED` when no Owner credential pair is configured. Production D1 has no active Owner, and `owner_guard` exists with 0 rows; `auth_epoch` columns and `admin_user_assignments` remain absent.

The exact candidate restored-D1 integration test passes Owner credential login and Owner-created Admin/A-B isolation, but this is QA-only. Production Owner bootstrap and assignment enforcement remain NO-GO.


## Run 549 — initial Global 50 and payout/rollback evidence

Migration `0031_seed_global_winrate_50.sql` seeds a default Global policy only when an active Admin exists and no Global policy exists. The exact restored-D1 HTTP integration test confirms that creating the first Admin through the Owner-controlled provisioning path creates exactly one Global policy at 5000 bp (50.00%), `PROBABILITY`, with the Admin as actor and an immutable audit record. Production has no active Admin and zero Global policy rows; the QA result is not production acceptance.

The active Worker v89 and D1 0028 both contain profit component bounds 85–95 and total multiplier bounds 18,500–19,500 bp. The 19 December payout correction is therefore present in that part of the production contract. The separate v89 rollback test proves the old Worker must not be restored after `auth_epoch`/Admin-assignment migrations.

## Run 552 — production policy, round and retired-batch enforcement (2026-12-27T15:27:14+07:00)

Current main source `src/koin-engine.js` hardcodes `distributionMode: 'PROBABILITY'`, contains no `BATCH_QUOTA` or `koin_policy_batches` reference, selects server-side profit component 85–95 inclusive, and uses total multiplier 18,500–19,500 bp. Its due-round transition is conditional on RUNNING and due time. This is source evidence for current main, not deployed v89 parity.

Production migration 0028 DDL shows:
- `koin_policy_config_only_winrate` blocks non-PROBABILITY Global inserts and batch-size settings.
- `koin_round_probability_only` blocks non-PROBABILITY round inserts and any batch reference.
- `koin_policy_batches` has no retired INSERT/UPDATE triggers; only its no-delete trigger exists. Migration 0033 adds those retired-write guards and is not live in production. The table is empty today, but direct writes remain possible.
- No Global policy rows exist; `koin_policy_control` and `system_control` are unpaused.

Therefore current policy/round inserts are probability-only at the active D1 trigger boundary, but the legacy batch compatibility table is not fully write-retired in production. Gate 0 remains NO-GO pending migration parity and verified release/rollback.

## Run 553 — live production Admin policy and outcome trigger audit (2026-12-27T16:31:14+07:00 Asia/Jakarta)

Production D1 has zero koin_policy_versions and zero koin_policy_audit rows, and no active effective GLOBAL policy. The koin_policy_control pause flag is 0, but there is no live 50.00% Global policy. Owner identity and owner_guard row are both absent.

The active production D1 triggers enforce PROBABILITY-only creation for new koin_rounds and Global policy versions, and reject Per User batch settings. Historical table CHECK constraints still include BATCH_QUOTA, and koin_policy_batches remains present with only a no-delete trigger; no INSERT/UPDATE retirement guards are live. The batch table currently has zero rows. Current main source has no BATCH_QUOTA policy path and uses PROBABILITY, but production D1 direct-write parity remains incomplete.

The settlement trigger validates the 19 December payout contract: profit component 85–95 inclusive and total multiplier 18,500–19,500 basis points including stake. This is separate from Admin Winrate. No active Global/Per User policy or live round snapshot exists in production.

**Outcome/Admin Gate 0: NO-GO** until production schema parity, Owner/Admin authorization, live Global default and rollback acceptance are evidenced.


## Run 558 — active main source and live trigger audit

Main source `src/koin-engine.js` implements server-side GLOBAL/PER_USER probability resolution, GLOBAL pause, per-round policy snapshot, server-side planned MENANG/KALAH, and independent 85–95% profit component. Production D1 migration 0028 already has atomic reservation and settlement ledger triggers plus policy/round probability-only insert guards. It still permits direct writes to legacy `koin_policy_batches` because 0033 retirement triggers are not live. Snapshot immutability and terminal outcome checks are enforced by the live round settlement trigger. See [Run 558 evidence](evidence/run558-source-and-production-parity-audit-20261227.md).


## Run 566 — production policy and payout trigger recheck (2026-12-28T01:32:31+07:00 Asia/Jakarta)

- Production has 0 `koin_policy_versions`, 0 `koin_policy_audit`, 0 `koin_rounds` and 0 `koin_policy_batches` rows. `koin_policy_control` is present and unpaused; no active Global policy exists.
- Live migration 0028 continues to enforce the BOS payout correction: profit component 85–95 inclusive and total multiplier 18,500–19,500 basis points including the stake. This is separate from Admin Winrate.
- The live 0028 policy/round insert guards reject BATCH_QUOTA policy/round creation. The batch table itself still has only its no-delete trigger; direct INSERT/UPDATE retirement guards from migration 0033 are not live.
- Migration 0031's 50.00% Global seed is not live, and its active Admin/Owner actor selection has no eligible production actor at this snapshot.
- Outcome/Admin acceptance remains NO-GO: no live Global/Per User policy, Owner/Admin authority, round snapshot, or live settlement acceptance exists in production.
- All SQL was SELECT-only; `rows_written=0`; `changed_db=false`.
- Evidence: [Run 566](evidence/run566-owner-qa-assertion-repair-and-production-d1-recheck-20261228.md).


### Run 566 follow-up — current-main outcome guard versus deployed v89

- Current-main `src/koin-engine.js` lines 262–270 atomically gate the round INSERT on the singleton Global pause state; the route returns a fail-closed error when the INSERT affects zero rows and the policy control is paused or unavailable.
- Current main returns 410 `LEGACY_FEATURE_DISABLED` for the legacy Admin batch-list endpoint at lines 519–520. The 50,000.00 Koin cap and 85–95 profit range are source constants at lines 198 and 187–188.
- The atomic GLOBAL pause correction is already in current main. This run did not merge or cherry-pick PR #103.
- Deployed v89 is not current main and does not inherit these source-level corrections. Production Worker/D1 parity remains NO-GO until the approved schema-aware candidate, migration sequence, Owner prerequisites, restore/rollback and live acceptance are verified.


## Run 569 — current-main outcome, ownership and disclosure source recheck (2026-12-28T04:38:33+07:00 Asia/Jakarta)

- `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`: `currentUser` derives the actor from the server session; `requireKoinAdminUser` resolves Admin/Owner session; Koin dispatch passes that authenticated user to `handleKoinRequest`. Member API rejects non-user roles; Admin API rejects non-admin/owner roles.
- `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: current-main source resolves GLOBAL pause and PER_USER override, validates approved symbols and 100–50,000 stake, uses PROBABILITY, and chooses the 85–95 profit component server-side. This is source evidence, not proof that Worker v89 runs this exact blob.
- `src/ui.js` shows effective winrate and source in the confirmation grid, but the adjacent disclosure text is not the exact required full sentence. Copy acceptance remains open.
- Production Owner guard is empty and Run #14 Owner credential preflight remains unresolved. Server-session ownership is present in source, but production Owner/Admin acceptance and A/B account-isolation tests remain incomplete.
- Legacy IDR/DATA CONTOH prototype code remains in the bundle but is not in the authenticated Member view map; legacy financial API routes return 410. Full evidence: [Run 569](evidence/run569-public-assets-telemetry-market-source-and-schema-aware-qa-artifact-20261228.md).



## Run 575 current-main outcome/settlement source cross-check (2026-12-28T09:37:59+07:00 Asia/Jakarta)

- Current-main `startRound()` resolves GLOBAL then PER_USER override, checks policy/system pause, validates account and stake, uses a server-generated planned MENANG/KALAH outcome, stores policy version/effective time/scope and an immutable snapshot, and uses an idempotency key. The engine does not import market data.
- Admin Winrate is sampled only for outcome distribution. The profit component is independently selected server-side from 85–95 inclusive in 1-point steps; integer-cent ceiling computes N=M×r and H=M+N. This matches BOS's 19 December correction and the production settlement validation trigger.
- Current main has atomic GLOBAL pause in the round INSERT predicate; migration 0028's production triggers enforce PROBABILITY-only new policy/rounds and the payout snapshot. Production has no actual policy or round rows, so the engine/trigger contract is source/schema evidence, not live acceptance.
- Initial Global 50.00% is seeded by migration 0031, which is not applied in production. Current `admin-winrate-slider.test.mjs` expects an unconfigured Global value until Admin saves, which conflicts with the approved 50.00% default. The UI/test/seed acceptance contract must be reconciled before Gate 0 GO.
- Admin Winrate UI does not yet expose all backend policy controls (pause, reason editing, effective/expiry time, explicit disable override) or three separate Global/Per User/Audit screens.

## Run 590 — Global default acceptance and production policy parity (2026-12-29 00:35 WIB)

- Candidate G0-537 QA run #32 proves the first active Admin path seeds Global Winrate 50.00% in PROBABILITY mode and writes the policy audit record.
- Production D1 still has zero active Admin, zero Global policy versions/audit rows and no Owner/owner_guard; migration 0031 seed is not live.
- Candidate test-only commit 8ccf8b4d41fba21bc86197e6fb78c3286d29a887 updates tests/admin-winrate-slider.test.mjs: the old test title/expectation “remains unconfigured until an Admin explicitly saves” is replaced with the approved behavior—seed 50.00% after first active Admin, while keeping the UI fail-closed only when no active policy exists. CI #4734 is pending at report time.
- No production outcome, round, balance or ledger acceptance exists. Admin Winrate remains separate from the 85–95 profit component; total return remains 1.85x–1.95x including stake.

### Run 592 restore acceptance result — 2026-12-29

- Current-main restore rehearsal #929 passed the local migration and integrity suite, but the verifier explicitly reported `GLOBAL_WINRATE_SEED_50: NO_ACTIVE_PRIVILEGED_ACTOR`, `GLOBAL_POLICY_STATE: NOT_CONFIGURED`, and zero Global policy rows.
- This confirms that the 50.00% seed is actor-dependent and does not exist in a restored production snapshot with no active Admin/Owner. Owner/Admin bootstrap remains a critical prerequisite; no production provisioning was performed.
- The restore's local test suite passed 422/422. Audit branch CI #4772 passed 442/442. Neither result is live production outcome/settlement acceptance.

## Run 593 — Global seed actor and policy acceptance (2026-12-29T03:45:04+07:00 Asia/Jakarta)

- Candidate migration 0031 intentionally does not seed a Global policy when no active Admin exists. The untouched restored production snapshot therefore correctly reports `NO_ACTIVE_ADMIN_ACTOR` and `GLOBAL_POLICY_STATE=NOT_CONFIGURED`.
- Candidate Owner/Admin flow was proven on both disposable local D1 and a restored production-snapshot clone: Owner direct credentials create/guard the singleton; Owner manually creates the first Admin; the first Admin creation idempotently creates exactly one enabled Global policy at 50.00% (5000 bp), distribution mode PROBABILITY, with actor_role=admin and one immutable POLICY_ENABLED audit event. Owner is not the policy actor.
- Restored-clone integration also passed Owner/Admin role separation and Admin A/B assignment isolation. Bootstrap integration passed audit-failure rollback and concurrent singleton claim tests.
- Production remains without Owner, active Admin or Global policy. No outcome, round, ledger or settlement code was deployed or exercised against production.

## Run 593 — Member disclosure source/test acceptance (2026-12-29)

- The exact approved Member disclosure is present in `memberKoinConfirmHtml` in `src/ui.js`, within the same preview/confirm sheet and before the confirm button.
- `tests/member-koin-ui.test.mjs` test “Member confirmation uses the exact approved non-cash winrate disclosure” asserts the exact text and source composition. Test passed in exact candidate CI #4782 and restored-clone suite #936.
- The same test suite confirms Market Reference is visual-only and canonical four symbols are displayed; the Koin quote feed itself remains a placeholder and is not used for outcome.
- Disclosure acceptance is now PASS at source/test level. Server-side outcome, policy snapshot, idempotent settlement, technical recovery and production policy parity remain separate incomplete Gate 0 items.


## Run 596 — Admin-only Global seed acceptance on candidate QA (2026-12-29T06:26:26+07:00 Asia/Jakarta)

- Candidate migration 0031 seeds Global 50.00% only when an active Admin exists at migration time. If no active Admin exists, it intentionally leaves Global unseeded.
- Candidate Owner Admin-creation handler re-runs the idempotent Global 50.00% PROBABILITY seed and immutable audit insert in the same D1 batch as Admin creation. This handles the migration-before-first-Admin case.
- Exact-head G0-537 QA #33 passed on disposable local D1: one enabled Global policy at 5000 bp (50.00%), distribution PROBABILITY, actor role admin, and one immutable POLICY_ENABLED audit row attributed to the created Admin.
- This proves candidate QA only. Production currently has 0 Owner, 0 active Admin, 0 Global policy rows, and remains on migration 0028. No production provisioning, policy seed or mutation occurred.
- Candidate role boundary: Owner provisions Admin; Admin operates Koin Winrate. Current main still permits Owner fallback in Koin Admin auth. PR #170 remains unmerged and unreviewed formally.

### Run 603 — active policy mode versus legacy schema

- Current main `src/koin-engine.js` contains no active `BATCH_QUOTA` implementation; policy resolution sets `distributionMode: 'PROBABILITY'`, and the Admin batches GET endpoint returns 410 `LEGACY_FEATURE_DISABLED`.
- Production 0028 already has a policy insert trigger requiring PROBABILITY and a round insert trigger rejecting batch references. The legacy batch table itself still permits INSERT/UPDATE because its only current trigger is no-delete. Policy/round UPDATE retirement guards are also absent.
- Candidate migration 0040 adds policy and round INSERT/UPDATE PROBABILITY guards, batch INSERT/UPDATE/DELETE retirement, and immutability for historical batch policy rows. It remains unapplied in production.
- Global pause control row exists and currently has `is_paused=0`; no Global policy version or audit rows exist.


## Run 605 deployed-v89 source provenance and amendment reconciliation

- The deployed-v89 source provenance commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f contains only PROBABILITY as the active distribution mode: distributionMode='PROBABILITY', distribution_mode='PROBABILITY', and policy insert mode='PROBABILITY'. No BATCH_QUOTA execution branch is present in the active source. Old batch tables may remain in D1 as compatibility schema; production D1 is still migration 0028.
- The same deployed-v89 source uses MIN_WIN_PROFIT_PERCENT=85 and MAX_WIN_PROFIT_PERCENT=95; randomWinProfitPercent selects 85–95 inclusive in integer steps. Settlement rounds the profit component up to cents and adds it to the stake. This matches the BOS 19 December correction and keeps Admin Winrate separate from payout.
- The deployed-v89 source still enforces a 100,000.00 Koin ceiling; current main and PR #170 candidate enforce 50,000.00. Production D1 has not applied migration 0032.
- Global seed migration 0031 is not live; production has no Owner or active Admin, so live Global 50.00% policy and actual admin actor/audit acceptance remain unproven.
- Gate 0 item 6 remains PARTIAL / NO-GO: source-level mode/payout alignment is evidenced, but production policy seed, owner/admin, audit and recovery/settlement live acceptance are not.

Source links:
- https://github.com/aryaandrayugabali01-hue/bin/blob/2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f/src/koin-engine.js#L130-L140
- https://github.com/aryaandrayugabali01-hue/bin/blob/2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f/src/koin-engine.js#L187-L200
- https://github.com/aryaandrayugabali01-hue/bin/blob/2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f/src/koin-engine.js#L240-L275
- https://github.com/aryaandrayugabali01-hue/bin/blob/2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f/src/koin-engine.js#L345-L360



## Run 620 — production probability-only and payout-policy parity

- Production D1 contains `koin_round_probability_only`, which blocks non-PROBABILITY round inserts, but still lacks the migration-0033 policy-distribution and batch INSERT/UPDATE retirement triggers.
- `koin_policy_batches` is present and empty; its only observed protection is no-delete. Existing schema still permits legacy batch policy columns and does not establish full BATCH_QUOTA write retirement.
- The live stake trigger remains at 100,000.00 Koin; the 50,000.00 limit in migration 0032 is not deployed.
- Global policy/audit rows are 0. Migration 0031 selects an ACTIVE Admin/Owner actor; production has none (Admin/CLOSED=1, Owner=0), so the default 50.00% seed cannot create its actor-attributed rows in the current state.
- Current-main CI is 422/422 PASS. PR #170 exact-head CI is 518 PASS / 0 FAIL / 1 SKIP; neither result is production policy or settlement acceptance.
- Gate 0 item 6 remains PARTIAL / NO-GO pending production parity, Owner/Admin custody, immutable policy/snapshot and live settlement/recovery acceptance.
- Evidence: `docs/gate0/evidence/run620-exact-head-ci-d1-production-owner-custody-recheck-20261230.md`.


## Run 625 — Market Reference outcome isolation confirmation

- Current-main src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4: settleDueRounds at lines 163–190 consumes server-side planned_outcome and chooses the separate profit component; validateRoundInput at lines 200–215 validates allowed symbols and round inputs; startRound at line 260 selects MENANG/KALAH from secureRandomInt and resolved server-side Admin Winrate.
- No market price, quote, candle or provider response is read by the Koin outcome/settlement path. The Run 625 Biquote GET-only probe was isolated to an audit workflow and is not wired into the Worker, UI or outcome engine.
- Market Reference remains visual-only at source level. Production policy/Owner/schema parity and live round acceptance remain NO-GO.

Evidence: docs/gate0/evidence/run625-live-production-d1-and-market-api-acceptance-20261230.md.

## Run 627 — production outcome/Admin trigger recheck

- Production round insert rejects non-PROBABILITY and non-null batch fields. Settlement validates stored planned outcome and winning profit component 85–95 with total multiplier 18,500–19,500 bp; this matches BOS's 19 December payout correction. Admin Winrate remains a separate outcome-distribution setting.
- Production stake ceiling remains 100,000.00 Koin. Batch INSERT/UPDATE retirement protections and Admin assignment enforcement are absent.
- Production has no Koin account, ledger, round, policy version, policy audit or batch rows; Owner=0 and active Admin=0. Global 50.00% seed is absent.
- Evidence: docs/gate0/evidence/run627-current-main-production-migration-parity-owner-review-market-rights-20261230.md.


## Run 633 — Admin Winrate UI and Member disclosure reconciliation (2026-12-30T16:29:18+07:00 Asia/Jakarta)

- Current Admin Global and Per User controls are rendered together inside the winrate panel: Global form src/ui.js 4682–4684; Per User form 4685–4686. Their POST endpoints are /api/admin/koin/policies/global and /api/admin/koin/policies/per-user (lines 5495–5508).
- The Admin Audit Log panel is a generic audit view. adminView() reads /api/admin/audit (4610–4618), then renders actor/action/entity fields (4647–4650). The Member UI does not directly read koin_policy_audit for the dedicated Admin Winrate Audit Log mockup. Whether the generic API includes all required policy before/after, scope, target user, reason, effective time and version fields remains BELUM DIKETAHUI from the frontend source.
- Existing tests cover Global and Per User sliders and write endpoints (admin-winrate-slider.test.mjs 13–76; koin-admin-ui.test.mjs 16–48). A dedicated policy audit-log UI assertion was not found.
- Member confirmation currently renders the shorter disclosure at src/ui.js line 5126; the exact approved disclosure is not present as one complete statement. Effective winrate and source are displayed in a separate summary field at line 5122, but this does not satisfy the exact copy requirement.
- Processing locks only the confirm button; direction and Batal remain enabled after state.koinBusy=true. No source change was made before Gate 0 GO.


## Run 636 — production outcome-policy and BATCH_QUOTA parity

- Production round INSERT trigger enforces `PROBABILITY`, null batch identifiers/positions, server-owned payout fields, and total payout snapshot bounds 1.85x–1.95x. This is consistent with the BOS correction that the profit component is 0.85–0.95; Admin Winrate remains a separate MENANG/KALAH distribution target.
- Production stake trigger still allows up to 100,000.00 Koin; migration 0032's 50,000.00 cap is not live.
- Production has zero policy-version rows and no active Admin actor. Migration 0031's conditional seed has not produced the initial 50.00% Global policy.
- Production has no policy-level PROBABILITY-only trigger and only a batch-table no-delete trigger; INSERT/UPDATE retirement protection is incomplete. Candidate migration 0040 contains the missing INSERT/UPDATE/DELETE retirement guards and remains QA-only.
- No production policy, outcome, round, ledger, or settlement mutation occurred.


## Run 638D — active Worker v89 source inspection (2026-12-30)

Cloudflare API version list confirms v89 is the latest version and its ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` is the active 100% deployment. Read-only `GET .../content/v2` source scan found:

- Outcome/policy code tokens present: GLOBAL, PER_USER, effectiveWinrateBp, globalPolicyVersion, policySnapshot/snapshot_json, GLOBAL_PAUSED, MENANG, KALAH, PENDING, PROCESSING, idempotency_key, PROBABILITY.
- BATCH_QUOTA token absent. The payout code contains `MIN_WIN_PROFIT_PERCENT = 85`, `MAX_WIN_PROFIT_PERCENT = 95`, `MIN_TOTAL_MULTIPLIER_BP = 18500`, `MAX_TOTAL_MULTIPLIER_BP = 19500`. This confirms the active v89 source uses the BOS 19 December payout correction and keeps the profit component separate from Admin Winrate; `payoutFactor` is present only in the list of unsupported client policy fields.
- No DRAW, SERI, BATAL, EXPIRED, CANCELLED or CANCELED token found. PENDING/PROCESSING are present as nonterminal technical states. Recovery token exists, but explicit reconciliation semantics were not found in the source scan; server restart/reconciliation acceptance remains BELUM DIKETAHUI.
- Critical production mismatch: v89 source contains direct `env.ADMIN_USERNAME` and `env.ADMIN_PASSWORD` reads inside `controlLogin`; it also reads `env.OWNER_USERNAME` and `env.OWNER_PASSWORD`. The active Worker settings expose the ADMIN_* and Google secret names, but no OWNER_* binding. v89 has `owner_guard` code but no `auth_epoch` or `admin_user_assignments` source. Production D1 likewise has no auth_epoch columns or assignment table and owner_guard=0. Manual Owner-only Admin provisioning and per-Admin account isolation are therefore not evidenced in production.
- Member UI parity mismatch: v89 source does not contain the required `Market Reference` section or exact `winrate efektif` disclosure text. It contains generic SIMULASI/NON-TUNAI text, but not the required disclosure phrase. It has no `Segera Hadir` string or Top Up API path; it contains a Top Up history tab/detail preview with “Aktivasi Top Up belum tersedia” and “BELUM TERSEDIA”, not the exact disabled placeholder contract.
- This source inspection was read-only. No script upload, deployment, settings change, secret read/value disclosure, or D1 write occurred.

## Run 638E — active v89 outcome source and production schema parity

- Active v89 source uses `secureRandomInt(10000) < effectiveWinrateBp` for the server-side MENANG/KALAH distribution; the source contains no round-price input identifiers `priceAtStart`, `referencePrice`, `marketPrice`, `price_delta`, or `close_price`. The separate legacy `getLiveMarketSnapshot` is present but is not evidence of an outcome dependency.
- Active v89 source uses `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, and total multiplier bounds 18500–19500 bp. D1 0028 triggers require payout factor NULL and validate profit 85–95 plus total multiplier 18500–19500. This matches the BOS 19 December correction.
- Active v89 source and D1 0028 enforce PROBABILITY for new rounds and contain no BATCH_QUOTA runtime token; legacy batch columns/table remain in schema for compatibility. Migration 0040 adds further batch table write guards but is not live.
- Active v89 uses old `.vxc` symbols and 100,000.00 Koin max stake; current main API accepts canonical symbols and 50,000.00 max. The current production deployment is therefore not at current-main product parity.
- The server-side outcome/payout policy source is present, but production Global seed is absent (migration 0031 not live; no active actor), and Owner/Auth custody remains a separate critical NO-GO.

## Run 638G — Member disclosure contract

- Current main `src/ui.js:5043-5052` shows the effective value and source in a separate field and the general statement “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.”
- It does not render the exact required sentence: “SIMULASI KOIN NON-TUNAI. Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin. Winrate efektif untuk akun ini: [nilai]% ([GLOBAL/PER USER]). Market Reference hanya referensi visual, bukan penentu hasil.”
- The information is partially represented, but exact disclosure acceptance is not met. Active production v89 also lacks the exact phrase. Keep disclosure wording as a UI acceptance gap; no change was made during Gate 0.


## Run 643 — production D1 policy/outcome schema parity

- Production `koin_rounds` CHECK still permits BATCH_QUOTA with batch_id and batch_position. This is a schema-level compatibility gap against the 15 December retirement amendment. Current Worker runtime may reject the path, but the live D1 schema itself does not enforce PROBABILITY-only; that runtime fact must be proven independently.
- Production stake trigger remains 100.00–100,000.00 Koin, not the approved 100.00–50,000.00 Koin. Migration 0032 is absent from the applied migration ledger.
- Production table schema retains legacy payout-factor naming and the 85–95 profit/18,500–19,500 total-multiplier bounds. The numbers match BOS's 19 December correction, but exact runtime field semantics remain subject to source/deployment proof.
- Outcome/admin acceptance remains NO-GO until runtime PROBABILITY-only enforcement, policy snapshot, terminal states, recovery and idempotent settlement are verified against the deployed Worker and current live schema.

## Run 645 outcome/policy reconciliation — 2026-12-30T23:38:14+07:00

Current main src/koin-engine.js implements canonical symbols, stake bounds 100.00–50,000.00, GLOBAL/PER_USER policy precedence, server-side probability selection, immutable round policy snapshot and settlement with server-selected winning profit component 85–95% in 0.01 steps; total return 1.85x–1.95x including stake. This is independent of Admin Winrate. Production D1 0028 triggers enforce PROBABILITY-only policy/round inserts and payout snapshot bounds, and reject new batch-mode writes even though historical BATCH_QUOTA schema columns remain.

Production has no policy rows and no active Admin, so the Global 50.00% seed is not live. Migration 0031 is not applied. The 50,000 cap and canonical symbols are also not live; D1 still permits 100,000 and legacy .vxc symbols. Candidate QA migrations through 0040 and tests pass on isolated local D1, but production schema and Worker are not at parity. Gate 0 remains NO-GO.

## Run 648 — current main source contract check

- `src/koin-engine.js` on main sets `distributionMode: 'PROBABILITY'` (lines 136–137 and 248), stores a server-side `planned_outcome`, and settles only the stored server result (lines 163–183).
- Profit component is server-selected 85–95 inclusive in integer percentage steps; total multiplier 18,500–19,500 basis points (1.85x–1.95x including stake) (lines 173–194).
- Main accepts exactly BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and round durations 15/30/45/60/300 seconds; stake bounds 100.00–50,000.00 Koin (lines 196–215).
- No market-price/ticker/quote dependency appears in `src/koin-engine.js`; Market Reference remains visual-only in main source.
- Production D1 remains 0028 with 100,000 Koin trigger cap and a policy CHECK that permits BATCH_QUOTA; source/main correctness does not establish production parity.

## Run 649 — production D1 contract boundary

- Production `koin_rounds` table CHECK still includes BATCH_QUOTA and legacy .vxc symbols; the insert trigger rejects BATCH_QUOTA. Policy insert trigger also rejects BATCH_QUOTA.
- Production stake trigger remains 100.00–100,000.00 Koin, not the approved 100.00–50,000.00 range. No policy rows exist, so the initial Global 50.00% policy is not live.
- No production Koin accounts, ledger events, rounds, admin operations or policy rows exist. Main-source correctness does not establish production parity.

## Run 650 — source-level outcome/policy verification and BOS override

**Active product authority:** BOS's 19 December 2026 correction supersedes the ZIP's older 0.89–0.95 winning-profit component. Active rule is `r=0.85–0.95` inclusive, step `0.01`; `N=M×r`; `H=M+N`; total return 1.85x–1.95x including stake. Admin Winrate 0–100% is only the server-side MENANG/KALAH distribution setting and is never the payout factor. ZIP remains unchanged.

Candidate source `63895459598805640eb760824762b565e6a52e30`:

- `src/koin-engine.js:281–299`: min/max stake 100.00–50,000.00 Koin and allowed duration/symbol/direction validation.
- `src/koin-engine.js:301–355`: round creation; session user ID, Idempotency-Key, effective policy resolution, immutable policy snapshot, server-side planned outcome.
- `src/koin-engine.js:247–270`: due-round recovery and settlement of RUNNING records; server selects the 85–95% profit component for a MENANG record and persists total multiplier/amount.
- `src/koin-engine.js:523–655`: Admin overview, Global/Per User policy history, Global pause, manual provisioning, assigned-account detail and policy audit; batch endpoint returns 410.
- `src/index.js:1101–1125`: Owner creates Admin; default Global 50.00% is ensured after an active Admin exists.
- `migrations/0031_seed_global_winrate_50.sql` in the QA candidate attributes seed to an active Admin only. Current main's version also permits Owner as actor; candidate reconciliation narrows it to Admin, matching the Admin-controlled policy contract.

Verified source semantics:
- Per User override resolves ahead of Global while enabled/effective; otherwise Global applies.
- New rounds store policy scope/version/effective time/target and payout rule snapshot. Existing round snapshots are not rewritten by later policy changes.
- Outcome is selected server-side at round creation using the effective Winrate; market price is not used.
- Profit component is independently randomized 85–95 inclusive in 1% steps. Integer-cent arithmetic rounds positive profit upward; total multiplier includes stake.
- Terminal stored outcomes are MENANG/KALAH. Technical recovery runs against existing server records; no automatic refund outcome is introduced.
- Global pause is checked in round creation, including Per User cases.
- BATCH_QUOTA is retired; the legacy endpoint returns 410 and migration 0040 blocks batch writes.

**Production status remains unverified/not live:** D1 is still at 0028; 0031 seed and 0032 cap are unapplied; Worker remains v89. Source-level behavior above is QA-candidate evidence, not production acceptance.


## Run 656 — source contract verification (2026-12-31T08:31:39+07:00 Asia/Jakarta)
- Main `src/koin-engine.js`: profit component 85–95 inclusive; total multiplier 18,500–19,500 bp (1.85x–1.95x including stake); stake 100–50,000 Koin; PROBABILITY only. Server outcome compares secure random basis points with effective Winrate; winning-profit component is separately selected 85–95.
- Main test `tests/product-contract-reconciliation.test.mjs` rejects obsolete 0.89–0.95 and verifies the BOS 85–95 contract. Latest known main CI #52756784966: 419/419 PASS (not rerun this run).
- Main Koin engine contains no BATCH_QUOTA execution path and does not consume market-price data. This is source-level evidence only; production Worker v89/D1 0028 have not passed runtime acceptance.
\n\n## Run 658 outcome and UI contract delta\n\n- Current main server outcome path emits terminal `MENANG` or `KALAH`; the Member result modal and render guard still accept only `WIN` or `LOSS`. The deployed v89 bundle contains the same mismatch. Existing UI tests assert the WIN/LOSS modal contract and do not prove end-to-end server result display.\n- Production D1 has no Koin rounds, policy versions or audit rows; Global policy control is unpaused but no active Global policy version exists.\n- Profit component 85-95 and total multiplier 1.85x-1.95x are present in source/trigger contract; production stake cap remains 100,000.00 Koin instead of current main's 50,000.00. [Run 658 evidence](evidence/run658-live-d1-worker-market-ci-20261231.md).

## Run 661 — atomic GLOBAL pause source provenance

- PR #103 currently reports CLOSED / not merged. Its atomic GLOBAL pause implementation is nevertheless present in current main through commit `ab4c068338c2aa26f6c3dc43237b832b1d53afc3` (message: `fix(koin): enforce atomic Global Pause and retire batch writes`). A compare against current main reports main is 14 commits ahead, 0 behind, with `ab4c068` as the merge base; the commit is an ancestor of main.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` implements `POST /api/admin/koin/pause` by preparing the control-row UPDATE and audit INSERT, then executing `await env.DB.batch([update,audit])` (source lines 444–451). This is the atomic pause/audit implementation.
- The current main code also makes round creation conditional on `koin_policy_control.is_paused=0` inside the INSERT statement, closing the pause/create race at the database boundary (lines 269–279).
- This satisfies the BOS direction that the atomic GLOBAL pause fix is already in main. Do not cherry-pick or merge PR #103; the PR itself is closed unmerged, and the current-main ancestor commit is the implementation evidence.


## Run 667 — Market Reference separation check (2026-12-31)

- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` (556 lines) contains no references to market, price, ticker or quote data. The engine accepts a symbol field but does not consume Market Reference price data in the inspected source.
- Current main `src/index.js` exposes a separate GET `/api/market` handler; this does not establish an outcome dependency.
- Source separation is supported for current main. Complete end-to-end runtime proof remains subject to exact-head QA and Gate 0 acceptance.

## Run 671 — source and deployed-version parity (2026-12-31T23:39:19+07:00)
Current main src/koin-engine.js generates planned MENANG/KALAH server-side with secureRandomInt against effective_winrate_bp; it does not use market price for outcome. On MENANG, secure random profit component is 85–95 inclusive; integer-cent ceiling arithmetic computes profit and total return 1.85x–1.95x including stake. D1 settlement triggers require outcome=planned_outcome, preserve immutable round/policy fields, permit only RUNNING→SETTLED, reject non-null payout_factor_bp and prevent duplicate settlement; ledger idempotency keys are unique. Current main resolvePolicy checks GLOBAL/PER_USER precedence/effective_at/expiry but does not reject a historical GLOBAL BATCH_QUOTA row; PR #170 candidate adds GLOBAL_POLICY_MODE_RETIRED and system_control pause checks. Current main Admin Koin overview/policies/accounts/audit queries are unscoped to assigned Members; PR #170 candidate scopes them by admin_user_assignments and adds session-epoch predicates. Deployed Worker v89 source has no assignment scoping, no auth_epoch, no 50,000 cap, and its scheduled recovery handler logs but swallows errors. These are production parity/security blockers; candidate code is not deployed or accepted.

## Run 671 trigger detail
Production D1's existing koin_policy_config_only_winrate BEFORE INSERT trigger rejects non-PROBABILITY GLOBAL policy rows and rejects distribution/batch fields on PER_USER rows. koin_round_probability_only rejects BATCH_QUOTA and client-supplied payout fields on new round INSERT. However koin_policy_batches itself has only a no-delete trigger; INSERT/UPDATE remain unguarded until candidate migration 0040. Current main resolvePolicy at src/koin-engine.js:114 does not explicitly reject a historical GLOBAL BATCH_QUOTA row; the PR #170 candidate adds this fail-closed check.

## Run 672 — legacy GLOBAL BATCH_QUOTA fail-closed defect

Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` accepts an enabled historical GLOBAL row whose `distribution_mode='BATCH_QUOTA'` and then emits `distributionMode: 'PROBABILITY'`. The matching current-main test blob `2ea4090bf5839392f106525d2eec8a2e2099552f` explicitly uses a BATCH_QUOTA fixture in the valid Global/Per User fallback test. A synthetic Node reproduction returned `configured=true` for that retired row. This violates the PROBABILITY-only contract even though new policy INSERTs are blocked by the production trigger.

The minimal fail-closed fix is staged in PR #175, branch `fix/g0-reject-legacy-batch-global-policy-20270101`, head `b09962dce1d34280b48cc515e50d8fed7310fb2a`. It rejects GLOBAL rows unless `distribution_mode='PROBABILITY'` and `batch_size IS NULL`, returning `GLOBAL_POLICY_MODE_RETIRED`; regression coverage includes BATCH_QUOTA and non-null batch_size. PR #170 has the same guard/test in its broader Draft candidate, but neither candidate has exact-head CI evidence. Gate 0 remains NO-GO.



### Run 673 — Global policy mode fail-closed (2027-01-01T01:31:17+07:00)

- Current main `resolvePolicy()` still reads an enabled Global policy row without validating `distribution_mode`/`batch_size`, then emits `distributionMode: 'PROBABILITY'`. The current-main fixture used `BATCH_QUOTA`, demonstrating a source-level contract defect despite new-write triggers rejecting BATCH_QUOTA inserts.
- PR #175 candidate `b09962dce1d34280b48cc515e50d8fed7310fb2a` rejects any Global row unless mode is `PROBABILITY` and `batch_size` is null, returning `GLOBAL_POLICY_MODE_RETIRED`. Regression cases cover BATCH_QUOTA and PROBABILITY with non-null batch_size.
- Focused local Node v22.16.0 harness: 5/5 PASS for retired-mode rejection, batch-size rejection, valid Global fallback, valid Per User override and GLOBAL pause precedence. Full repository CI is not proven.
- Production has zero policy-version rows, so the defect is not currently exercised by live data; it remains a critical source-level fail-closed requirement before any round path is enabled. PR #175 is Draft; exact-head CI failed before steps and no formal review exists.

### Run 675 retired-policy resolver finding — 2027-01-01T03:31:13+07:00

- Current main `resolvePolicy()` does not reject a historical GLOBAL `BATCH_QUOTA` row before emitting `distributionMode: 'PROBABILITY'`; this is a fail-open reinterpretation of a retired mode.
- PR #175 adds a GLOBAL mode/batch-size guard and regression tests for legacy BATCH_QUOTA and PROBABILITY-with-batch-size rows. PR remains Draft/unmerged with no independent review; exact-head CI has not executed any step.
- Local isolated logic harness passed 5/5 focused cases; this is not full Worker/D1 or repository-suite acceptance.
- Production has zero policy-version and round rows, but the source defect remains relevant to historical rows and future policy resolution. Evidence: `evidence/run675-live-d1-policy-market-recheck-20270101-0331.md`.


### Run 675 addendum — settlement atomicity and policy schema

- The live schema's round state is RUNNING→SETTLED; planned/terminal outcomes are MENANG/KALAH only. Round creation uses a unique per-user idempotency key and an atomic INSERT trigger to reserve stake and append the ledger event.
- Settlement is conditional on RUNNING and due time. The database trigger validates the immutable policy snapshot, outcome, reserved balance and payout arithmetic, then atomically releases reserved stake, credits total payout only for MENANG, and appends one immutable settlement ledger event.
- The current main code invokes settlement from Member account/round/ledger reads and the scheduled Worker handler. The scheduled handler catches/logs failures; end-to-end restart/disconnect recovery is not verified.
- The schema still permits legacy BATCH_QUOTA in the table CHECK and the batch table has only a no-delete trigger in production. Main migrations 0033 adds INSERT/UPDATE guards, but is not applied. The current main resolver fail-open described above remains separately unfixed until PR #175 is reviewed and accepted.
- Migration 0031's 50.00% seed selects an ACTIVE Admin/Owner actor. Because production has no ACTIVE Admin or Owner, the migration would no-op if run now. Owner/Admin custody must precede that seed.


### Run 675 source/schema addendum — server outcome and settlement

- `startRound()` computes MENANG/KALAH server-side using `secureRandomInt(10000) < effectiveWinrateBp`; client data supplies symbol/direction/stake/duration only. The policy snapshot is written on the round and protected by the settlement trigger.
- Profit component is selected server-side from 85–95 inclusive. Integer cents use ceiling division; total payout is stake plus profit. D1 settlement trigger verifies 85–95, 1.85x–1.95x and the exact payout before applying the balance/ledger event.
- `settleDueRounds()` uses conditional RUNNING→SETTLED update. The AFTER UPDATE trigger releases reserved stake and writes one settlement ledger event; no second update can pass the RUNNING condition.
- The scheduled Worker handler calls `settleDueRounds()` and logs caught failures. GET account/round/ledger paths also invoke it. Persisted RUNNING/SETTLED records can be re-read, but full process-restart/disconnect/reconciliation and restore acceptance remain BELUM DIKETAHUI.
- Main migration 0023's table CHECK still permits BATCH_QUOTA; migration 0028's new-round trigger rejects it; migration 0033 adds policy/batch INSERT/UPDATE retirement guards but is not live. The separate current-main resolver fail-open still requires PR #175's reviewed/tested fix.


### Run 676 — current-main legacy policy resolver guard (2027-01-01T04:27:00+07:00)

- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` resolves a GLOBAL row, then returns `distributionMode: 'PROBABILITY'` without validating the stored `distribution_mode` or `batch_size`. This is a fail-open reinterpretation risk for historical BATCH_QUOTA rows.
- PR #175 candidate adds a fail-closed guard: reject a GLOBAL row unless `distribution_mode='PROBABILITY'` and `batch_size IS NULL`, returning `GLOBAL_POLICY_MODE_RETIRED`; its repository regression test covers both legacy BATCH_QUOTA and PROBABILITY-with-batch-size.
- PR #175 exact-head CI attempt 6 failed before runner assignment; candidate source/test has not received runner-executed acceptance. The separate uploaded 5-test harness is synthetic and does not import the repository module.
- Production Koin policy versions=0, so no active production row currently exercises this bug. It remains a current-main correctness defect and a restore/historical compatibility blocker until PR #175 passes exact-head CI.
- Gate 0 remains NO-GO. Evidence: `evidence/run676-live-primary-d1-v89-source-runner-recheck-20270101-0427.md`.


## Run 677 candidate policy resolver review — 2027-01-01 05:28 WIB

A second retired-mode edge case was found in PR #175: a historical PER_USER row with non-null `distribution_mode` or `batch_size` could still be selected as a winrate override while the resolver emitted synthetic PROBABILITY. The QA candidate now accepts a PER_USER override only when both fields are NULL; invalid historical rows fall back to valid GLOBAL.

- Source commit: `a6e91da8416ab228fc3305e8eff7e5ed25767482`.
- Test commit / PR #175 head: `a526db219f01af65a8c194a62d22367175da9498`.
- Regression covers legacy BATCH_QUOTA, non-null PROBABILITY mode, and non-null batch_size.
- Static source/workflow assertions: 8/8 PASS.
- Runtime test is NOT RUN because exact-head CI #53048722504 failed before runner allocation. This candidate is not merged or live.


## Run 678 — Per User legacy policy fail-closed and exact-head QA (2027-01-01 06:23 WIB)

- Current production main still has a second retired-mode resolver gap: a historical PER_USER row with non-NULL `distribution_mode` or `batch_size` can be selected as an override while the response is normalized to PROBABILITY. The production D1 insert trigger blocks new invalid Per User rows, but it does not prove historical rows cannot be selected.
- The comprehensive PR #170 QA candidate now rejects a PER_USER override unless both fields are NULL. Invalid legacy rows fall back to the effective Global policy. The regression test covers BATCH_QUOTA with batch size, PROBABILITY with a batch size, and NULL mode with a batch size.
- PR #175 exact-head CI #53048722504 ran the full 421-test suite: 418 passed, 3 failed. All three failures were false-positive source assertions because an explanatory line comment contained the literal BATCH_QUOTA token. The assertions now strip line/block comments before checking for executable batch implementation.
- PR #170 candidate head is now `0d8e1fa6ee1a5c754fd44a56ff14ce471cf96847`. New exact-head Biner CI #53055694845 has completed dependency installation and full local migration setup; the source/regression step is running. G0-537 #53055689832 is pending. No PASS is claimed yet.
- Production Worker remains v89 and D1 remains 0028. Owner=0, owner_guard=0, active Admin=0, admin_user_assignments absent, and no Koin account/ledger/round/policy rows exist. No production writes or deployments were performed.
- Market Reference remains a separate critical gap: Koin Member Arena does not call the legacy `/api/market` endpoint and displays no feed; the existing ticker module does not provide the required XAU/USD, EUR/USD or 1m/5m/15m/30m/1H series.
- Gate 0 remains NO-GO pending production parity, Owner/auth and assignment evidence, full market-reference evidence, public baseline/rollback acceptance, independent review and release protection.


## Run 679 — payout, probability and migration parity recheck (2027-01-01T07:33+07:00)

### Approved payout correction is present in current main source
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: `parseKoinCents()` at line 18 uses integer hundredths and rounds any non-zero precision beyond two decimals upward. Examples 1.231→1.24 and 9.999→10.00 follow from the implementation.
- `settleDueRounds()` at line 163 chooses the profit component independently of Admin Winrate. Constants at lines 187–190 are 85–95 inclusive; `randomWinProfitPercent()` uses secure random integer selection. Winning profit is `ceil(stake_cents × percent / 100)`; total return is stake + profit. This is 1.85x–1.95x including stake. KALAH uses no payout.
- `validateRoundInput()` at line 200 accepts only BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; round duration 15/30/45/60/300 seconds; stake 100.00–50,000.00 Koin.
- Migration 0028 adds `win_profit_percent BETWEEN 85 AND 95`, `total_multiplier_bp BETWEEN 18500 AND 19500`, and settlement checks that keep this payout component separate from `effective_winrate_bp`. The direct 19 December correction is therefore reflected in current main and migration 0028.

### Current main versus candidate policy enforcement
- Current main `resolvePolicy()` around line 114 selects active Global/Per User rows and emits PROBABILITY, but it does not fail closed when a legacy selected row contains batch fields; it can reinterpret an invalid legacy policy as PROBABILITY.
- PR #170 QA candidate `src/koin-engine.js` blob `104422af04648ba19f601485cda8bc4191c382b4` adds:
  - Owner/system pause and Koin policy pause checks before policy resolution (around line 140).
  - Global invalid batch/distribution rejection with `GLOBAL_POLICY_MODE_RETIRED` (line 146).
  - Per User override eligibility only when both `distribution_mode` and `batch_size` are NULL (line 154); otherwise Global remains effective.
- Candidate regression tests at `tests/koin-engine.test.mjs` lines 197 and 218 cover legacy Global BATCH_QUOTA rejection and invalid Per User fallback to Global. The candidate is not merged/deployed; CI is pending.

### Migration and production parity
- Current main migration 0031 `seed_global_winrate_50` creates a 50.00% Global PROBABILITY policy only when no Global row exists and an ACTIVE Admin or Owner actor exists. Current production has no Owner and its only Admin is CLOSED; therefore this migration cannot seed a policy until a valid Owner/Admin actor exists.
- Migration 0032 constrains new-round stake to 100.00–50,000.00 Koin. Production D1 is still at migration 0028, whose stake trigger allows up to 100,000.00 Koin. Migration 0032 is not live.
- Main migration 0033 blocks new batch policy/batch inserts but does not provide the full immutable archive protections in candidate migration 0040. Candidate migration 0040 also blocks updates to batch policy/round fields, blocks batch-table insert/update/delete, and keeps historical batch rows archive-only. It is not live.
- The exact-head restore run #53062229805 has passed production snapshot export, exact 0028 baseline verification, isolated restore/candidate migration and integrity/foreign-key/Global-policy checks. Full source/regression validation remains in progress.

**Acceptance:** partial source evidence PASS; production parity and policy enforcement FAIL/BELUM DIKETAHUI. Gate 0 remains NO-GO. No production migration, DML, balance, ledger, round or policy mutation was performed.


### Run G0-R682 — current-main Koin engine source recheck (2027-01-01 11:39 WIB)

Current-main source blob `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`:

- `resolvePolicy()` applies GLOBAL fallback and active PER_USER override; global pause short-circuits policy resolution. It returns `distributionMode: 'PROBABILITY'`; Admin policy input rejects payout/multiplier/factor/distribution/batch controls.
- Round input validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; durations 15/30/45/60/300; stake range 100.00–50,000.00 Koin.
- The Admin Winrate probability threshold is independent from `randomWinProfitPercent()`, which selects 85–95 inclusive. Settlement computes profit cents with ceiling integer arithmetic and total payout as stake plus profit (1.85x–1.95x including stake).
- The source does not contain active `BATCH_QUOTA` selection/allocation logic. The legacy batch-size field is set null for compatibility. No production parity is inferred: deployed Worker remains v89.


### BOS authority overlay — 2027-01-01 11:42 WIB

The 11 December ZIP documents retain historical `0.89–0.95` and `BATCH_QUOTA` language. The later direct 19 December BOS override is authoritative for those exact fields: `r=0.85–0.95` inclusive, step 0.01; PROBABILITY only; BATCH_QUOTA retired; no Koin/Rupiah value or exchange rate. The current-main engine's 85–95 profit component and PROBABILITY mode align with this overlay. The package remains unchanged and is not edited to conceal its historical wording.


## Run G0-R684 — Admin policy and outcome parity (2027-01-01 13:25 WIB)

- Current `src/koin-engine.js` resolves Global and Per User policy server-side, applies Global pause before resolving user override, forces new-round distribution to PROBABILITY and stores policy snapshot fields. Its payout code uses the 85–95 profit-component range separately from Admin Winrate.
- Current main CI confirms the complete migration history applies to isolated local D1. Production remains at 0028 with no policy rows and no rounds.
- Production has `koin_policy_config_only_winrate`, but the batch table only has its no-delete trigger; INSERT/UPDATE retirement guards from migration 0033 are absent.
- Global 50.00% seed migration 0031 is not live and its actor precondition cannot be met while Owner=0 and active Admin=0.
- The exact pre-confirmation disclosure remains incomplete in `src/ui.js`; effective Winrate and source appear as a separate field but the required literal disclosure is absent.
- Production outcome/settlement parity, payout factor-lock timing, and recovery behaviour remain unproven against Worker v89. Gate 0 remains NO-GO.


### Run G0-R684A — Global seed and retired batch controls

- Synthetic migration 0031 test proves no Global policy is seeded when no ACTIVE Admin/Owner exists; with a synthetic ACTIVE Owner it creates a 50.00% PROBABILITY Global policy and one audit record, and rerun is idempotent.
- Synthetic migration 0033 test rejects new batch rows, historical batch updates and BATCH_QUOTA policy inserts. Production still lacks these 0033 INSERT/UPDATE guards.
- Live D1 has one `koin_policy_control` row, zero active Global policy rows, zero batch rows and no Global pause.
- Production seed and batch retirement acceptance remain blocked by migration 0028 parity and Owner/Admin custody. Synthetic tests do not prove deployed Worker behaviour.

## Run G0-R685 — source-to-production outcome/admin reconciliation

- Current main candidate `src/koin-engine.js` uses server-side per-round PROBABILITY, GLOBAL/PER_USER precedence, GLOBAL pause before policy resolution, effective-time/expiry selection, immutable policy snapshot, idempotency keys, audit records, and conditional RUNNING-to-SETTLED transition. It validates four symbols, five durations (15/30/45/60/300 seconds), stake 100.00–50,000.00 Koin, profit component 85–95%, and total multiplier 1.85x–1.95x including stake.
- The policy API rejects payout/multiplier/distribution/batch-size fields; `/api/admin/koin/batches` returns 410 LEGACY_FEATURE_DISABLED. The Koin engine reads the market symbol but not market prices for outcome selection.
- Live production D1 triggers enforce reservation, settlement, immutable snapshot and payout arithmetic (details in DATABASE_LEDGER_MAP). No live Koin account, ledger, round or policy rows exist, so this is schema/source evidence, not live functional acceptance.
- Deployed Worker v89 source map still shows six legacy `.vxc` symbols and a 100,000.00 Koin stake ceiling. Current main candidate source is not deployed/proven to match v89.
- Member confirm sheet shows effective winrate/source separately and states that the chart is visual, but the exact BOS-required disclosure sentence is not present in current main source. Record as a Phase 2 acceptance gap, not a Gate 0 code change.


## Run G0-R687 — live policy/round guard audit

- Production `koin_policy_config_only_winrate` trigger rejects new non-PROBABILITY policy INSERTs.
- Production `koin_round_probability_only` trigger rejects new non-PROBABILITY round INSERTs and rejects client-supplied payout fields at round creation.
- Production policy/round DDL still retains BATCH_QUOTA columns and CHECK compatibility; `koin_policy_batches` has only a no-delete trigger and no live INSERT/UPDATE retirement guard.
- Existing reservation and settlement triggers enforce RUNNING-to-SETTLED transition, immutable snapshot fields, due-time, reserved balance, MENANG/KALAH and 85–95% profit arithmetic. No production Koin accounts, ledger rows or rounds exist, so live end-to-end settlement acceptance remains unproven.
- Current main `src/koin-engine.js` has PROBABILITY-only code; production Worker v89 remains older. Gate 0 stays NO-GO.


## Run G0-R690 — live production, Owner, D1 and Member market recheck (2027-01-01 19:30:21 WIB)

- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: Global pause is checked before policy resolution; active PER_USER override is selected for its target user, otherwise GLOBAL; new rounds force `PROBABILITY`; policy version/effective time/scope are copied into immutable round snapshot. Server-side outcome uses secure random against effective Winrate.
- Payout remains separate from Winrate: winning profit component is selected server-side from 85–95% in 1% steps; total return includes the original stake (1.85x–1.95x). Settlement conditionally transitions RUNNING→SETTLED and D1 triggers validate outcome/payout arithmetic and append the settlement ledger event.
- Current production D1 has no Owner, active Admin, Koin account, Koin ledger, round, policy or policy-audit rows. This prevents populated-account end-to-end acceptance despite source/trigger evidence.
- Current main UI has a confirmed terminal-label mismatch: backend API/engine uses MENANG/KALAH, while `memberKoinOutcomeModalHtml()` at `src/ui.js:5055–5058` accepts only WIN/LOSS. The result modal therefore does not accept the server's terminal labels. This is a post-Gate-0 functional acceptance defect; no UI code was changed during this audit.
- Exact required pre-confirmation disclosure remains absent at `src/ui.js:5052`. Gate 0 remains NO-GO.


## Run G0-R692 — outcome UI mapping correction

- Current main src/koin-engine.js uses server-side PROBABILITY outcome selection against effective Winrate; winning profit r is selected separately from 85–95% in 1% steps; the payout snapshot includes the original stake. Market prices are not read by the outcome engine.
- Correction to the Run G0-R690/R691 note: the visible terminal-label mismatch finding is a false positive. memberKoinOutcomeRecord() maps authoritative MENANG/KALAH into internal WIN/LOSS view-model aliases; memberKoinOutcomeModalHtml() then renders the visible heading as MENANG or KALAH. The UI's internal aliases are not terminal outcome states. Close the visible-label mismatch blocker.
- The exact required pre-confirmation disclosure remains absent; current preview text is abbreviated. The Member Market Reference feed/timeframes remain incomplete.
- Production D1 has zero Koin accounts, ledger rows, rounds, policy versions and audit rows; source-level logic does not prove live settlement/recovery.

## Run G0-R695 — outcome and confirmation UI source audit (2027-01-01 23:24 WIB)

- Current main `src/koin-engine.js` keeps the profit component at 85–95% and total multiplier 1.85x–1.95x, separate from Admin Winrate; it accepts 100.00–50,000.00 Koin and four canonical visual symbols.
- Current main `src/ui.js` maps server `MENANG/KALAH` to the local `WIN/LOSS` modal enum in `memberKoinOutcomeRecord`; this mapping is present.
- The current main preview/confirm sheet renders effective Winrate and scope, but its disclosure copy is abbreviated and not the exact BOS-required sentence.
- Production Worker v89 still uses the older 100,000 Koin cap and legacy symbols; production D1 has no Koin accounts, rounds or policies.
- No production outcome/settlement was executed. Gate 0 remains NO-GO.
- Evidence: [Run G0-R695](docs/gate0/evidence/run695-production-worker-d1-member-source-audit-20270101-2324.md).


## Run G0-R696 — production policy and stake enforcement recheck (2027-01-02 00:30 WIB)

- Production D1 has no policy versions, policy audit rows, rounds, or Koin accounts. Live server-side outcome/settlement and immutable snapshot behavior remain unproven.
- The production stake trigger still permits up to 100,000 Koin, not 50,000. The legacy \`koin_policy_batches\` table remains; only a no-delete trigger exists, so DB-level INSERT/UPDATE retirement is not enforced.
- No production outcome, settlement, or ledger mutation was performed.
- See [Run G0-R696](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).

## G0-R697 — 2027-01-02 01:31 WIB

- Production Koin triggers enforce PROBABILITY-only policy/round inserts and validate 85–95% profit component with 1.85x–1.95x total return. This payout arithmetic matches the direct BOS 19 December correction.
- BATCH_QUOTA is rejected for new policy/round inserts, but the archival `koin_policy_batches` table has no INSERT/UPDATE retirement guard. The 100,000.00 Koin DB stake ceiling also remains above the approved 50,000.00.
- No production policy versions, audit rows or rounds exist; trigger definitions alone do not prove a live outcome engine. See [Run 697](evidence/run697-live-v95-d1-trigger-topup-market-owner-recheck-20270102-0131.md).

## G0-R700 — policy and settlement recheck

Production `koin_policy_control` contains one unpaused row (`is_paused=0`), but `koin_policy_versions` and `koin_policy_audit` are empty. No Global 50.00% policy is seeded. Main migration 0031 selects an active Admin/Owner actor; production has neither, so the migration would not create the required seed until Owner/Admin provisioning is resolved. Migration 0032's 50,000.00 Koin cap is not applied.

The live D1 settlement trigger validates profit component 85–95 and total multiplier 18,500–19,500 basis points, consistent with the 19 December correction. The new-round trigger requires PROBABILITY and rejects batch references. The legacy batch table has a no-delete trigger only; no INSERT/UPDATE guard is present. No production rounds or ledger entries exist.



## G0-R703 — production policy/outcome schema recheck (2027-01-02 05:25 WIB)

Production D1 has zero rows in `koin_policy_versions`, `koin_policy_audit`, `koin_rounds` and `koin_policy_batches`; `koin_policy_control` exists with `is_paused=0`. Actual schema still allows BATCH_QUOTA in the policy-version and round distribution CHECK constraints. The round INSERT trigger rejects non-PROBABILITY rounds and non-null batch references, but the batch table has only a no-delete trigger and no INSERT/UPDATE retirement guard. This is incomplete retirement at schema level.

The live stake trigger remains 100.00–100,000.00 Koin. Settlement trigger constraints for the 85–95 profit component and 1.85x–1.95x total return are aligned with the 19-Dec correction. No active production policy/outcome data exists, so implementation and recovery invariants are not proven by rows. Gate 0 remains NO-GO. Evidence: [Run 703](`docs/gate0/evidence/run703-live-v95-d1-readonly-20270102-0525.md`).


## G0-R705 — current-main outcome engine source verification (2027-01-02 07:00 WIB)

Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` shows:
- Winrate resolution is server-side: GLOBAL must be active; an enabled, non-expired PER_USER policy overrides it for that user; otherwise the request uses GLOBAL. GLOBAL pause is checked before either scope.
- New-round outcome is generated server-side with `crypto.getRandomValues` rejection sampling against the effective Winrate. The engine fixes `distributionMode='PROBABILITY'`; the client cannot supply outcome or payout policy.
- The accepted round stores a policy snapshot and idempotency key. Settlement uses a conditional `RUNNING → SETTLED` update and the 85–95 profit component, independent of Admin Winrate. The engine does not read Market Reference data when selecting outcome.
- New-round validation accepts only BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, with stake 100.00–50,000.00 Koin.

This is source-level evidence for current main only. The deployed Worker v95 is sourced from PR #176 and is out of parity; production D1 remains at migration 0028 with no Koin accounts, rounds or policies. No live outcome or settlement acceptance is established. Gate 0 remains NO-GO. Evidence: [G0-R705](evidence/run705-ci-boot-splash-d1-market-recheck-20270102-0700.md).

## G0-R707B — retired distribution resolver defect (2027-01-02T08:22+07:00)

A source-level defect was reproduced in current main `src/koin-engine.js` `resolvePolicy()`: the resolver ignored stored `distribution_mode` and `batch_size`, then always emitted `PROBABILITY`. The existing unit-test fixture with an active GLOBAL `BATCH_QUOTA` / batch_size=500 row was accepted as a new-round PROBABILITY policy. This is inconsistent with the 15-Dec retirement amendment.

Minimal non-production fix and regression tests are in Draft PR #186:
- active GLOBAL non-PROBABILITY or non-null batch_size fails closed;
- active PER_USER retired mode/batch fields fail closed for that Member;
- expired/disabled legacy PER_USER rows fall back to valid GLOBAL PROBABILITY;
- no migration or D1 write.

Exact-head CI for PR #186 is pending. Evidence: [G0-R707B](evidence/run707-probability-only-fail-closed-pr186-20270102.md).

## G0-R708 — current-main policy resolver regression and candidate fix (2027-01-02T09:25+07:00)

The current-main resolver defect remains a release blocker: active legacy policy rows with non-PROBABILITY distribution or non-null batch size could be returned as PROBABILITY. Draft PR #186 adds fail-closed checks for active GLOBAL and PER_USER policy rows and preserves fallback from an expired legacy PER_USER row to a valid GLOBAL PROBABILITY row.

The first exact-head run #6804 failed three tests because source-contract assertions also matched the retired label in an explanatory comment. Commit `bc30161458f47dd7c093280d782a127234460756` removes that label from the comment only. New exact-head CI #6819 is IN_PROGRESS; isolated migration step passed, source/regression step was running. No CI PASS is claimed and no merge/deployment occurred.

Evidence: [G0-R708](evidence/run708-policy-resolver-ci-d1-live-20270102-0925.md).



## G0-R709B — market/outcome separation source confirmation (2027-01-02T10:30+07:00)

Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` validates the four approved symbols and round inputs but contains no market price, ticker, candle, provider or OHLC dependency. `src/index.js` separately serves the legacy ticker snapshot via `GET /api/market`; the Koin engine does not consume that response for outcome selection. Source-level separation is confirmed; production Worker v95 is still out of parity and no live outcome acceptance is established. Evidence: [G0-R709B](evidence/run709b-main-market-source-audit-20270102.md).

## G0-R712 — retired mode fail-closed and live schema recheck (2027-01-02T13:24+07:00)

- Production `koin_policy_versions` and `koin_rounds` CHECK constraints still permit BATCH_QUOTA values; insert triggers reject new non-PROBABILITY policy/round rows. Production policy/audit/batch/round tables are empty.
- Current main resolver defect is covered by Draft PR #186, which fails closed for active legacy non-PROBABILITY/BATCH policy rows. Exact-head CI #53235613205 passed 422/422, 0 fail, 0 skip; no deployment occurred.
- PR #176 exact-head CI passed 602 tests with one skipped restored-production-D1 Admin A/B HTTP isolation test. Its local 38-migration restore/rollback rehearsal is not production restore acceptance.
- Current production Worker v95 is deployed from PR #176 lineage; Worker config still reports Top Up enabled despite the active 19-Dec disabled-placeholder contract. No production policy seed exists and no live outcome/settlement acceptance can be proven from empty Koin tables.
- Gate 0 remains NO-GO. Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).

## G0-R714 — production outcome/policy trigger evidence (2027-01-02T15:28+07:00)

Fresh production D1 inspection confirms zero Koin policy versions, policy audit rows, policy batches and rounds. The policy control singleton exists with `is_paused=0`. The database has a `koin_policy_config_only_winrate` INSERT trigger and `koin_round_probability_only` BEFORE INSERT trigger; these block non-PROBABILITY policy inserts, Per User batch fields, BATCH_QUOTA round inserts, batch linkage and client-provided payout fields. Legacy batch table `koin_policy_batches` still has only a no-delete trigger; no INSERT/UPDATE retirement guard is present in production. The round table CHECK still retains BATCH_QUOTA and legacy batch columns for compatibility. Settlement validation enforces profit 85–95 and total multiplier 18,500–19,500 bp; no payout_factor_bp may be supplied on new rounds. These are schema-level constraints, not proof of a live outcome lifecycle or Member disclosure. All queries read-only; `rows_written=0`, `changed_db=false`. Evidence: [G0-R714](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md).

## G0-R714G — live outcome/admin config

Live `GET /api/config` returns `roundsEnabled=false` and `adminWinrateGlobal=NOT_CONFIGURED`; `GET /api/health` reports `adminWinrate=NOT_CONFIGURED`. This confirms no Global Winrate policy is configured in production and round creation is not enabled. The product default 50.00% is not present as an effective live Global policy. Koin engine readiness alone is not proof of a functional round/outcome engine. Evidence: Run 15 public baseline artifact 18454709397.


## G0-R720 — production policy and deployed contract parity (2027-01-02T18:24:53+07:00)

Production D1 has one koin_policy_control row with is_paused=0, but zero policy versions, policy audit rows, policy batches, Koin rounds, accounts, ledger entries and Admin operations. The live stake trigger still permits 100,000.00 Koin. The legacy batch table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. The round/policy schema retains BATCH_QUOTA checks and old .vxc symbols. Deployed Worker source commit f7d53334da560831c409a8425130416a13dce748 imports the Dipay Top Up handler and reports Top Up enabled, while current main reports Top Up disabled. Production readiness is 503 and no active Global policy is configured. This is production/source parity failure, not evidence of a working round/outcome/settlement lifecycle. Evidence: [G0-R720](evidence/run720-live-authority-worker-d1-ci-20270102-1824.md).


## G0-R720B — Global 50 and PROBABILITY candidate acceptance

PR #170's clean candidate (36 migrations through 0040; no 0041 Top Up) passed isolated G0-537: first Admin creation produced Global Winrate 50.00% (5000 bp), distribution PROBABILITY, Admin actor and immutable policy audit. Its production-snapshot/local-restore verifier passed the 50,000.00 Koin cap, canonical symbol schema and BATCH_QUOTA retirement guards. Production D1 remains at 0028 with no policy versions/audit/round/ledger rows and the 100,000.00 Koin legacy trigger; none of these candidate migrations was applied to production. Current production outcome/settlement acceptance remains NO-GO.


## G0-R721 — production policy and Koin guard parity recheck (2027-01-02T19:23:20+07:00)

- Production D1 remains at migration 0028. koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit and koin_policy_batches each contain zero rows. Global pause is not active.
- The production koin_round_validate_stake_bounds trigger still allows up to 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin).
- The only trigger on koin_policy_batches is koin_policy_batches_no_delete. No INSERT/UPDATE guard is present to retire batch writes at the database layer.
- No production policy snapshot or round settlement can be accepted as live implementation evidence because production Koin round/policy/ledger tables are empty. PR #176 local candidate CI does not establish production parity and contains prohibited Top Up/Dipay migration 0041.
- D1 queries were read-only; rows_written=0, changed_db=false. Evidence: [G0-R721](evidence/run721-current-worker-d1-pr176-owner-public-market-recheck-20270102-1923.md).



## G0-R723 — production policy and outcome trigger evidence (2027-01-02T21:28:40+07:00)

- Production `koin_policy_control` has one singleton row with `is_paused=0`; it is a pause control, not a persisted Global Winrate policy.
- Policy versions/audit rows, Koin accounts/ledger/rounds and active Admins are all zero. Live Global/Per User resolution and authenticated outcome operation remain NOT VERIFIED.
- Production `koin_round_probability_only` rejects any non-PROBABILITY round or non-null batch identifiers. The production batch table itself has only a no-delete trigger; candidate migration 0040 adds insert/update/delete guards.
- Production stake bound remains 100.00–100,000.00 Koin. Candidate's current migration 0032/0040 must be validated locally before any future release.
- Settlement trigger schema constrains winning profit to 85–95 percent and total multiplier to 1.85x–1.95x including stake. This is schema-level evidence only; there are no production round/policy records to prove runtime settlement or snapshot immutability.
