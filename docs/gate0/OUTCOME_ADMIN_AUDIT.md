## Run 11 — production/candidate outcome status — 2026-12-12T00:35:34.387+07:00

- Production main source and D1 were rechecked: no /api/koin/* endpoints, Koin wallet/ledger, round, policy, batch or outcome tables are present. Admin Winrate Global/Per User is not active in production.
- PR #37 candidate contains Koin engine and policy code but remains unmerged; CI #493 failed 1/329. The failing assertion at tests/koin-runtime-sqlite.test.mjs:182 expects terminal outcome immediately on create while the candidate serializer returns null until due-time settlement. Resolve the test contract before accepting the candidate.
- PR #37 has four unresolved P2 review findings: maximum-award headroom, backlog sweep limit, Member reconciliation status, and FAQ consistency. No production effect.
- PR #38 is still draft and its latest observed CI run #470 failed; no passing current run or merge is evidenced.
- Therefore no production implementation is proven for Global/Per User precedence, PROBABILITY/BATCH_QUOTA, batch isolation, policy version/effective time, immutable round snapshot, global pause, audit trail, server-side terminal outcome, payout factor, once-only settlement or recovery. Candidate source is not production evidence.

---

## Current execution refresh — 2026-12-11

- Active main/production has no Koin round lifecycle, terminal MENANG/KALAH outcome engine, Global/Per User winrate policy, PROBABILITY/BATCH_QUOTA, precedence/effective time, pause policy, immutable round snapshot, policy audit, payout factor, idempotent Koin settlement, or technical-state recovery. No Admin Winrate backend endpoint or schema is present.
- The Member Arena preview/confirm sheet is a UI-only prototype; confirmation is disabled and no round request/reservation occurs. Admin panels in `src/ui.js` are local prototypes; save/pause controls are disabled and the legacy duration/group/chart controls are not the final policy model.
- Five open implementation lines have incompatible migration 0023 definitions. PR #33 `0023_koin_core.sql` SHA `f56bd1d...` creates `koin_wallets/koin_ledger/koin_policy_versions/koin_policy_audit/koin_batches/koin_rounds`; PR #34 `0023_koin_engine.sql` SHA `15fd25e...` creates `koin_accounts/koin_policies/koin_policy_audit/koin_batches/koin_rounds/koin_ledger`; PR #35 `0023_koin_engine_winrate.sql` SHA `3c34ad8...` creates `coin_accounts/coin_ledger/winrate_policy_versions/winrate_policy_audit/koin_batches/koin_rounds/coin_idempotency`; PR #37 `0023_koin_closed_loop_engine.sql` SHA `0ec5a6d...` creates `koin_wallets/koin_ledger/koin_game_settings/koin_settings_audit/koin_winrate_policies/koin_policy_audit/koin_batch_counters/koin_policy_batches/koin_batch_slots/koin_rounds`; PR #38 `0023_koin_engine.sql` SHA `975771d...` creates `coin_txn_assertions/coin_accounts/coin_ledger/winrate_policy_versions/winrate_policy_audit/winrate_batches/winrate_batch_events/coin_rounds`.
- These are different schemas sharing the same migration number and are not on main or applied to production. Latest CI recheck: PR #33 run #370 failed; PR #34 #386 failed; PR #35 #428 failed; PR #37 #431 failed; PR #38 latest run #457 failed (382/387 tests passed). The five failures are three Admin manual-credit 500s plus two `wrangler.jsonc` parse failures. A passing earlier run does not resolve schema divergence or establish product authority.
- Repository addendum text in the PR #38 line includes a 1 Koin = Rp100 reference and Admin manual credit. Neither is part of the active authoritative ZIP supplied for this run; treat these as superseded/out-of-scope. Active package says Koin has no cash/economic value and no deposit, payment, manual cash-equivalent, or top-up flow.
- Existing legacy Admin trade settlement is separate from the required Koin outcome engine and must not be treated as proof of Koin implementation.


---

# Outcome and Admin Winrate Audit

**Target specification:** authoritative ZIP `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`, revision 11 December 2026.  
**Source inspected:** `src/index.js`, `src/ui.js`, actual production D1 schema.

## Product rules locked by package

- Admin policy is simulation-only for the closed-loop, non-cash Koin game.
- Global is default policy; Per User override applies to one `user_id`.
- Disabled/expired/no override returns to Global.
- Global pause blocks new rounds for all users, including users with overrides.
- Modes: PROBABILITY and BATCH_QUOTA; global and each per-user batch are isolated.
- Policy version/effective time/actor/reason/status/audit trail are required.
- The accepted round stores immutable policy snapshot. Policy changes do not change active/completed rounds.
- Client must not determine outcome or effective winrate.
- Market Reference is visual only and is not an outcome source.
- Terminal outcome must be MENANG or KALAH. Technical states are recovery statuses, not outcomes.
- This audit does not implement any policy or engine.

## Source findings

Search/inspection of active Worker `src/index.js` and Koin UI shows:
- No active Koin Global policy resolver found.
- No Per User override resolver found.
- No PROBABILITY/BATCH_QUOTA outcome-selection engine found.
- No per-scope batch state/isolation logic found.
- No Koin policy version/effective-time/audit persistence found.
- No immutable policy snapshot on a Koin round found.
- No Koin round API, Koin round table or outcome record found.
- No Koin server-side terminal MENANG/KALAH settlement path found.
- No Koin payout multiplier or two-decimal integer-cents settlement logic found.
- No Koin active/completed immutability/replay behavior found.
- No Koin technical-state recovery/reconciliation path found.
- No effective winrate API exposed to Member.
- Existing Admin Winrate UI is a local preview/scaffolding only; latest main commit states preview is local and Save/Apply remain disabled, with no backend/D1 changes.

The Member preview modal contains explanatory text saying Admin-configured winrate is used, but it displays no server-sourced effective rate/scope. This text is not evidence that the policy/engine exists.

## Legacy settlement must remain separate

The legacy Admin endpoint `POST /api/admin/trades/:id/settle` accepts an Admin-supplied `profitLoss` for a legacy LONG/SHORT asset position and updates the legacy wallet/ledger. It is not the Koin outcome engine and must not be reused as one.

## Required acceptance evidence missing

| Requirement | Status |
|---|---|
| Global default policy | NOT IMPLEMENTED / not found |
| Per User precedence | NOT IMPLEMENTED / not found |
| Policy disable/expire fallback | NOT IMPLEMENTED / not found |
| Global pause precedence | Legacy system pause exists, Koin round block behavior not implemented |
| Probability selection | NOT IMPLEMENTED / not found |
| Batch quota selection/isolation/shuffle/partial accounting | NOT IMPLEMENTED / not found |
| Policy version/effective_at/actor/reason/status | NOT IMPLEMENTED / not found |
| Immutable accepted-round snapshot | NOT IMPLEMENTED / not found |
| Server-side outcome | NOT IMPLEMENTED / not found |
| MENANG/KALAH-only terminal state | NOT IMPLEMENTED / not found |
| Two-decimal Koin arithmetic/ROUND_UP | Package rule exists; executable code/storage not found |
| Active/completed round invariance | NOT IMPLEMENTED / not found |
| Idempotent Koin settlement | BELUM DIKETAHUI; generic idempotency exists but no Koin operation |
| Technical state recovery | BELUM DIKETAHUI / not found |

## Gate 0 decision contribution

Outcome/Admin engine is a critical NO-GO item. Do not connect the Winrate UI to production or mutate legacy wallet/ledger/positions. Implementation begins only after Gate 0 GO and according to the ordered phase plan in the ZIP.

## Current source/test confirmation — 2026-12-11T08:31:36+07:00

Current main source still contains no Koin round outcome or Admin Winrate persistence/API. The QA branch test `tests/admin-owner-controls.test.mjs` asserts the Admin Winrate panels are preview-only: the panel states the Koin control is not active, includes the visual-only market disclaimer, shows `Simpan konfigurasi · belum aktif`, and contains no API invocation in the Admin Winrate panel slice. This is a UI/test assertion, not a production outcome engine.

Current D1 schema has no Koin round, policy, batch, snapshot or settlement tables. No server-side GLOBAL/PER_USER resolver, PROBABILITY/BATCH_QUOTA allocator, immutable policy snapshot, or Koin MENANG/KALAH settlement endpoint is evidenced. The existing Admin position settlement endpoint is legacy trading settlement and is not the Koin outcome engine.

Gate 0 remains NO-GO for round/outcome/balance/ledger implementation. No outcome or financial data was mutated.


## Current main source verification — 2026-12-11T05:39:47.487Z (2026-12-11 12:39:47 Asia/Jakarta)

Search of current `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae` finds no Koin round or Winrate API route: no `/api/rounds`, `/api/koin`, `/api/admin/winrate`, policy resolver, batch allocator, policy snapshot, or Koin settlement handler. The matching source tokens are legacy `positions` and `trade-settlement` only.
`src/ui.js` contains a Winrate prototype panel (`data-admin-panel="winrate"`, around line 4181) and Winrate Analytics prototype. The control panel states it changes local preview only, labels the policy `WINRATE-PROTOTYPE-0.1`, and has a disabled `Simpan konfigurasi · belum aktif` action. It exposes target, probability/quota preview, chart scope and batch size, but has no Global/Per User selector or user_id override. The audit table contains sample Admin/time/version rows. No API invocation is wired to the panel. This is not an active Admin Winrate implementation.
The Koin Member screens remain static UI scaffold; the only backend market feed is legacy `/api/market`, and legacy `/api/trading/open` consumes its price for position entry/margin. No Koin outcome consumes Market Reference. No production outcome or policy code exists.


## Legacy transaction recovery audit — 2026-12-11T05:45:21.054Z (2026-12-11 12:45:21 Asia/Jakarta)

Current legacy `idempotency_requests` stores only PROCESSING/COMPLETED. Same-key completed requests replay their stored response; same key/different payload returns 409; existing PROCESSING returns 409 `IDEMPOTENCY_IN_PROGRESS`. Caught failures delete the processing row. There is no lease expiry, owner reconciliation endpoint, recovery state, or restart cleanup for a Worker termination after idempotency insert but before cleanup. Current production count is 0, so no stale request is present.
Legacy `positions` only allow OPEN/CLOSED. `POST /api/admin/trades/:id/settle` accepts Admin-supplied P/L and credits margin+P/L in a D1 batch; it is not a server-side outcome engine. `ledger` has immutable triggers and unique user/idempotency key; `wallets` remains the materialized balance and is reconciled against ledger aggregates. D1 batch is atomic per Cloudflare docs, but that does not solve a stuck PROCESSING ticket. Koin's technical-state recovery requirement remains completely unimplemented.


## Legacy financial outcome and payment scope conflict — 2026-12-11T05:48:34.944Z (2026-12-11 12:48:34 Asia/Jakarta)

Current main retains manual IDR deposit/withdrawal and asset exchange mutation endpoints, plus Dipay QRIS invoice/status/callback routes. The deployed Worker has no Dipay API key secret bindings, so Dipay reports NOT_CONFIGURED; manual deposit/withdrawal and exchange handlers remain in source. Legacy trade-open and Admin P/L settlement also remain. These are not part of the locked non-cash Koin product and must not be reused for Koin or left reachable in the final release. Current production counts for deposits, withdrawals, exchanges, ledger and positions are all zero; no mutation was tested or executed.


## Current-main source confirmation — 2026-12-11T14:25:56+07:00

Current main `src/index.js` contains no server-side Koin outcome/policy route or Koin round settlement engine. `src/ui.js` contains the Admin Winrate prototype in `adminStage1Panels()` and local-only `updateWinratePreview()`. The Save action is disabled, the preview states it is local and not saved/applied, and the Winrate panel contains no API call. The analytics and audit-history rows are fixed fixture content. There is no Global/Per User policy resolver, precedence, effective-time scheduler, server-side probability or isolated batch quota, policy version/snapshot, immutable round policy, Koin audit persistence, pause enforcement for Koin rounds, or technical-state recovery.

The legacy `system_control` pause is an application-wide legacy control; it is not the required Admin Winrate GLOBAL pause policy. Legacy Admin settlement and wallet operations remain attached to the old asset/position model and are not Koin settlement. This is source absence verified on current main, not a claim that the product engine works.


## Non-production Koin candidate branches audit — 2026-12-11T15:37:07+07:00

The active production source and `main` still have no Koin engine, Admin Winrate resolver, or applied Koin migration. However, three unmerged PR branches contain competing implementations. These are **candidate code, not active production evidence**.

| PR | Branch / head | Migration 0023 | CI evidence | Current status |
|---|---|---|---|---|
| [#33](https://github.com/aryaandrayugabali01-hue/bin/pull/33) | `codex/biner-koin-backend-winrate` / `1a7fb3f87b0c05ef2f3b22315825dc3087c83c63` | `0023_koin_core.sql` | D1-local migration passed; `npm run check` passed; test suite 381 passed / 1 failed in run `48701289831` | Open, unmerged |
| [#34](https://github.com/aryaandrayugabali01-hue/bin/pull/34) | `feature/koin-engine-admin-winrate-v1.1` / `dd44adad2dea7ecca7c3e41296d7793de3788062` | `0023_koin_engine.sql` | `npm run check` failed at `src/index.js:917` with `SyntaxError: Invalid regular expression flags`; D1-local migration/integration steps skipped in run `48712910123` | Open, unmerged |
| [#35](https://github.com/aryaandrayugabali01-hue/bin/pull/35) | `feature/koin-engine-winrate-v1` / `f1c03b5c1b315eda12dc8a502beaaa8d27e98163` | `0023_koin_engine_winrate.sql` | D1-local migration passed and `npm run check` passed; `npm test` 162 passed / 29 failed in run `48740916100` | Open, draft, unmerged |

All three PRs target `main` at `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. They assign different tables, column contracts and endpoint names to migration number 0023. They are mutually incompatible as-is; only one canonical migration sequence/API contract can be accepted after Gate 0 GO. None has been deployed or applied to production.

### Candidate #33 — strongest current recovery shape, incomplete acceptance
Verified source:
- `src/koin-engine.js` blob `95b3a08c5318dd2a3d19d502da2025f43312d9b2` (branch source inspected); migration `migrations/0023_koin_core.sql` blob `f56bd11465e71bd69974c69dad7f8b539237c5d3`.
- Uses integer cents, ROUND_UP, cryptographic random selection, Global/Per User resolution, Probability and randomized Batch Quota, immutable policy/batch/round/ledger triggers, idempotency, and `RECONCILIATION_REQUIRED` round state.
- Per User inherits Global mode/batch and cannot bypass Global pause. Outcome is assigned server-side and hidden from the Member response until settlement.
- Gaps found in source: `koin_batches` has target, batch size, assignments JSON and assigned count but no explicit persisted rounding-remainder field; Per User target lookup checks role/status but does not check `is_verified=1`; round symbol validation accepts a generic symbol pattern instead of the final four-symbol allowlist. Member UI test still asserts round-start actions are disabled/local preview only.
- CI failure is specifically `tests/admin-navigation.test.mjs:19-21`: `APP_HTML.includes("$$('[data-admin-panel]').forEach(")` is false. The full suite is not green.

### Candidate #34 — stronger product-boundary metadata, syntax blocked
Verified source:
- `src/koin-engine.js` blob `2d522e5e98eb0937031459d625c44bc5542c070c`; migration `migrations/0023_koin_engine.sql` blob `15fd14f18059c40dbc26c82b421bc23d6a193d89`.
- Schema includes explicit batch `win_quota`, `rounding_remainder`, `assigned_count`, `wins_assigned`, and OPEN/COMPLETE status; fixed four-symbol CHECK; verified Per User target checks; Owner-only verified-account allocation; immutable policy/round/batch snapshots and append-only ledger.
- D1-local integration test source covers A/B round ownership, unverified target rejection, idempotent allocation/round/settlement, policy snapshot immutability, independent Global/Per User batches, 55% × 10 remainder persistence, partial batches, Global pause and legacy-route isolation. The workflow did not reach these tests.
- Critical blocker: `src/index.js:917` contains an over-escaped regex literal and fails Node syntax validation. The migration and integration tests were skipped in the failing job.
- Schema round status is only ACTIVE/SETTLED; no explicit persisted `RECONCILIATION_REQUIRED` status or manual ledger repair endpoint was evidenced. Recovery currently retries due ACTIVE rounds; handling of a permanently inconsistent settlement remains to be proven.

### Candidate #35 — latest branch, UI module-load regression
Verified source:
- `src/koin-engine.js` blob `d123943825412f3751e46fc0a31d06e3d0fb13be`; migration `migrations/0023_koin_engine_winrate.sql` blob `3c34e02fcd338e2c505d3e34cd9c9cb0ce82135d`.
- Uses integer minor units, Global/Per User policy versions, immutable policy/round/ledger triggers, randomized batch quotas, idempotency and `RECONCILIATION_REQUIRED` state. Migration applied successfully to isolated local D1 in CI.
- Gaps found in source/schema: no persisted `rounding_remainder` field; no verified-user condition was found in the Koin policy/provisioning module; provisioning is Admin-controlled and no Owner Koin endpoint exists in this branch; legacy financial routes remain in place; fixed four-symbol server allowlist is present in the inspected Koin module.
- CI source check passed, but test module import fails at `src/ui.js:4287` with `ReferenceError: globalPolicy is not defined`. This causes 29 test failures (162 passed / 29 failed); the UI is not release-ready.

### Active outcome conclusion
- In `main` and production Worker v64: no active Koin outcome engine, no Admin Global/Per User policy, no batch resolver, no policy snapshot or Koin settlement.
- In non-production branches: implementations exist, but none passes full CI and none is an accepted canonical source. Their schema/API differences and the conflicting migration 0023 are a critical release-design risk.
- No branch was merged, no migration was applied to production, and no production Worker/D1 data was changed.

## Implementation proposal and CI recheck — 2026-12-11T17:29:07+07:00

- Active `main` and production D1 remain without Koin round/outcome/settlement or Admin Winrate policy endpoints/tables. This is verified absence on the deployed baseline, not an unknown implementation.
- Five open proposals (#33, #34, #35, #37, #38) continue to define incompatible migration `0023` schemas. They are not on main and none is applied to production. No canonical schema is selected by Gate 0 evidence.
- PR #38 is still draft. Its head is `b9575c768666fb94d149fe067396bb511c6ba9da`; latest observed Actions run #470 (run ID `48757417640`) failed at `npm run check && npm test`. The local migration step applied 23 migrations including its proposal `0023_koin_engine.sql` to isolated local D1; 26 commands completed and the provisioning/immutable-ledger check passed. No remote D1 migration was run.
- The run's Node test summary is 388 total, 385 passed, 3 failed. Failures are in `tests/member-koin-ui.test.mjs`: (1) Arena still matches legacy financial simulator labels; (2) the preview lacks the required Admin-configured Winrate disclosure copy; (3) the expected disabled/aria-disabled confirmation state is absent. These are proposal-branch acceptance failures, not active-main behavior.
- PR #38 production deploy job was skipped. This CI evidence does not authorize Koin implementation before Gate 0 GO.


## Run 5 candidate outcome and recovery audit — PR #38 (not production)

### Implemented in candidate source, not active
- `findEffectivePolicy` resolves Global first; an active PER_USER override changes only that target's winrate and inherits Global distribution mode/batch size. Disabled/expired Per User falls back to Global. A disabled/expired Global blocks new rounds.
- PROBABILITY uses server-side random sampling over basis points. BATCH_QUOTA creates isolated GLOBAL or per-user streams, randomizes slot selection, records planned/remaining wins and losses, remainder, partial-close events and batch IDs.
- `createRound` calculates the outcome server-side, stores Global/Per User policy versions and effective time, and atomically reserves Koin, appends a ledger event and records the round/idempotency response in a D1 batch.
- Candidate schema constrains terminal outcomes to MENANG/KALAH and makes policy, audit, batch events and accepted round snapshot fields immutable. `roundToApi` withholds outcome until `technical_status='SETTLED'`.
- Settlement attempts to update account, append one ledger event, mark the round SETTLED and write audit in one D1 batch. The ACTIVE compare-and-set and unique ledger idempotency key are useful safeguards, but real-D1 concurrency/restart acceptance remains unproven.

### Critical recovery defect
- `markRoundReconciliation` changes an ACTIVE round to `RECONCILIATION_REQUIRED` and records an audit event.
- `settleDueRounds` and the scheduled sweep select only `technical_status='ACTIVE'`; they never select `RECONCILIATION_REQUIRED`.
- The Admin/Member API dispatcher has no Owner reconciliation endpoint or controlled recovery operation. A round marked RECONCILIATION_REQUIRED is therefore stranded by the candidate code and cannot be reconciled through the exposed API. This violates the final requirement to recover technical states from the server record without inventing an outcome or refund.
- Candidate `coin_rounds` stores the preselected MENANG/KALAH value at acceptance while the Member response hides it until settlement. This is server-side, but the data-at-rest exposure and recovery procedure still require security review.
- Candidate round duration is fixed at 60 seconds. The active README requires a selectable duration but does not provide the approved duration set; this remains **BELUM DIKETAHUI**.
- Candidate Member modal shows effective Winrate and source but does not render the exact mandatory disclosure string from the README. Its preview button is labelled `PERIKSA RONDE`, not `PRATINJAU`.
- Manual Admin credit exists in candidate code but is not defined by the active ZIP. Provisioning and initial allocation remain unresolved; no credit path is approved by this audit.

### Production finding
Current main/production still has no Koin outcome engine, policy tables, batch tables or round tables. PR #38 is an unmerged candidate and does not change Gate 0 production evidence.

 
## Run 6 candidate outcome and UI acceptance recheck — 2026-12-11T19:29:18+07:00

- Production main remains at 22 migrations with no Koin/round/policy/batch/reservation tables and no active Koin outcome engine.
- PR #37 is open and unmerged. Its latest inspected CI run #431 fails 49/378 tests; its proposed migration 0023 and outcome engine are not production evidence.
- PR #38 is open/draft/unmerged. Its latest inspected CI run #470 confirms local migration/provisioning/immutable-ledger checks pass but the full suite fails 3/388.
- PR #38 candidate UI lacks the exact mandatory Member disclosure. Two other failing tests assert obsolete UI-only behavior and must be rewritten to match the final one-sheet confirm contract, not used to disable the required server request.
- Previously identified candidate recovery defect remains open: `RECONCILIATION_REQUIRED` is not reprocessed by the due-round sweep and no Owner recovery endpoint is present in PR #38. No production recovery path exists.
- No policy/outcome code from either candidate is merged or deployed. Gate 0 remains **NO-GO**.


## Run 7 outcome/Admin candidate recovery comparison — 2026-12-11T20:29:46+07:00

Production main still has no Koin outcome engine, Winrate policy resolver, batch engine, round lifecycle or Koin recovery API. Findings below concern unmerged candidate branches only:

- PR #37 (feat/gate0-koin-engine-winrate-v2, head 14ac714698347ed6cc875a6ad20364c14a03cccf) contains an Owner recovery handler in src/koin-engine.js around lines 438-555 and exposes /api/owner/koin/recovery. It inspects PROCESSING/RECONCILIATION_REQUIRED rounds, verifies reservation and wallet/ledger aggregates, finalizes only from an existing settlement ledger record, or requeues a due round after reservation proof. Its ordinary due sweep selects ACTIVE rounds only; RECONCILIATION_REQUIRED requires the explicit Owner recovery path. This is source-level candidate evidence, not proof of real-D1 concurrency/restart recovery.
- PR #38 (work/gate0-koin-engine-2026-12-11, head b9575c768666fb94d149fe067396bb511c6ba9da) has no ownerRecovery function or /api/owner/koin/recovery route in its inspected src/koin-engine.js. Its due sweep handles ACTIVE rounds; its schema permits RECONCILIATION_REQUIRED, so the missing controlled Owner recovery path remains a candidate defect.
- The two candidates use incompatible migration 0023 schemas. PR #37 adds 0023_koin_closed_loop_engine.sql with koin_wallets, koin_ledger, koin_winrate_policies, koin_rounds and batch/settings tables. PR #38 adds 0023_koin_engine.sql with coin_accounts, coin_ledger, winrate_policy_versions, winrate_batches and coin_rounds. Neither migration is on main or applied to production.
- PR #37 CI #431 failed 49/378 tests; PR #38 CI #470 failed 3/388. Both deployment jobs were skipped. Neither candidate is accepted as canonical.
- PR #38 failed tests identify legacy financial/sample labels still detected in Member Arena; missing exact mandatory disclosure wording; and an older UI-only assertion expecting disabled confirmation while the candidate attempts API integration. The third assertion needs an acceptance-aligned test, not a regression to disabled behavior.
- PR #38 manual Admin credit endpoint is not defined by the active ZIP and remains an unapproved candidate scope addition.
- Candidate recovery source does not change production evidence or authorize functional implementation before Gate 0 GO.



## Run 8 — separation from legacy economic Admin settlement
Main `src/index.js` contains an existing Admin-only `POST /api/admin/trades/:id/settle` handler for legacy USDT-margin positions. It accepts an Admin-supplied `pnlUnits`, releases the locked USDT margin, updates the legacy position, credits wallet units, writes a `TRADE_SETTLEMENT` ledger event and audit/notification in a D1 batch. This is a manual economic-trading settlement path, not the final Admin Winrate policy engine.

The final Koin specification explicitly prohibits applying Admin outcome control to funds/assets/products with economic benefit. Therefore this legacy settlement route is outside the Koin outcome boundary and must not be reused by the new Koin round service. The same main source still exposes legacy deposit, withdrawal and exchange handlers. No production mutation was invoked; these endpoints are identified as scope-conflict risks for the post-Gate0 approved release plan.

## Run 9 — deployed outcome engine versus candidate PR (2026-12-11T22:30:32+07:00)

- Current deployed main source commit associated with Worker v65 is `e11a6a5e5370b452828a695d638af722f05c9adf`. Its `src/index.js` blob is identical to current main and contains no `koin-engine` import, no `handleKoinApi` reference, and no `/api/koin/*` route literals.
- Current main `wrangler.jsonc` has no cron trigger. Cloudflare's live Worker schedules endpoint also returns `[]`.
- PR #37 candidate (`feat/gate0-koin-engine-winrate-v2`, head `a7a32292f2bcdb012bf745632fc7e2a26e202a83`) contains `src/koin-engine.js`, Koin routes, Owner recovery and a proposed `* * * * *` cron. These are unmerged candidate code, not deployed production behavior.
- PR #37 CI run #493 completed failure: 329 tests, 328 passed, 1 failed. Failing test: `tests/koin-runtime-sqlite.test.mjs`, assertion expected `round.outcome === 'MENANG'` after Owner recovery but actual value was `null` (line 182 in the run's test output). Local migration and SQLite export/restore steps passed before the test step.
- PR #37's base SHA is `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`, not current main. Candidate code must not be treated as a Gate 0 pass.
- Production has no Koin round/outcome/policy implementation. No outcome or settlement code was deployed in this run.

## Run 9 CI failure classification correction (2026-12-11T22:31:20+07:00)

The single PR #37 CI failure is a test expectation defect, not evidence that Owner recovery returned a completed round with a null outcome:

- Workflow #493 identifies the failing assertion at `tests/koin-runtime-sqlite.test.mjs:182`.
- That exact line asserts `winRoundResult.body.round.outcome === 'MENANG'` immediately after `POST /api/koin/rounds`, before `due_at`.
- Candidate `src/koin-engine.js` serializes `outcome` as `row.outcome || null`; round creation stores the server-only `planned_outcome` field and leaves terminal `outcome` unset. Therefore `null` is the correct response for an ACTIVE round; revealing the planned outcome before settlement would violate the intended terminal-state boundary.
- The correct test contract is to expect `outcome: null` while ACTIVE and assert MENANG/KALAH only after the round reaches COMPLETED. No candidate code change was made because Gate 0 has not passed.
- PR #37 remains CI-failing until that test assertion is corrected and the full suite is rerun. This is classified as a test-contract blocker, not a proven settlement-recovery bug.

## Run 10 — candidate outcome-engine review findings (not production code)

PR #37 remains an unmerged candidate; its review threads identify candidate head a7a32292f2bcdb012bf745632fc7e2a26e202a83 on feat/gate0-koin-engine-winrate-v2. The review receipt references commit dc9d50933466d6df127b51933083cc00a62ca007. Four new P2 threads remain unresolved:

| Candidate location | Finding | Gate/acceptance impact |
|---|---|---|
| src/koin-engine.js:370 | settleDueRounds clamps each scan to 100 rows. A once-per-minute cron cannot drain a sustained backlog above 100 due rounds/minute; overdue stakes may remain reserved and results delayed. | Recovery/throughput acceptance is not proven; requires bounded resumable draining and load test. |
| src/ui.js:4680 | RECONCILIATION_REQUIRED is formatted as BERJALAN, while active/history lists filter ACTIVE and COMPLETED. A round requiring Owner recovery can be hidden from both lists or shown with a false state. | Technical recovery visibility is not accepted. |
| src/ui.js:4899 | Help FAQ still says Koin accounts, arena, target rounds and saved results are unavailable after the candidate starts server-backed round flow. | Member-facing availability/disclosure copy is inconsistent with candidate behavior. |
| src/koin-engine.js:170 | Round admission checks stake availability but not sufficient wallet headroom for the maximum possible win profit. Settlement may then fail and leave reserved Koin in reconciliation. | Ledger/settlement invariant is not proven; require preflight headroom or a safe bounded balance model plus regression. |

The candidate test mismatch already recorded in Run 9 remains separate: tests/koin-runtime-sqlite.test.mjs:182 expects terminal MENANG in the immediate create response while the round is ACTIVE. Candidate serialization keeps terminal outcome null until settlement; test must assert ACTIVE/null first and terminal outcome only after due settlement. Candidate CI #493 was 328/329, one failure.

Earlier review threads for migration-before-deploy, summary query count, response wrapping, batch identity, idempotent default effective time, and cumulative provisioning cap are marked resolved by the PR author. Resolution status alone is not test evidence.

Production main still has no Koin engine import, no handleKoinApi, no /api/koin/* route, and no Cron trigger. Cloudflare confirms no production schedule. These candidate findings do not describe deployed behavior; they are blockers to accepting the candidate. No candidate source/test or production code was changed in this run.


## Run 12 — current candidate outcome/UI blockers

- PR #37 candidate head a7a32292f2bcdb012bf745632fc7e2a26e202a83; CI #493 remains 328/329. The early-outcome assertion is a test-contract mismatch: an ACTIVE round must return outcome: null until due-time settlement, not reveal planned_outcome at creation.
- Four unresolved P2 review findings remain on PR #37: (1) cron scan caps at 100 overdue rounds per minute and can accumulate backlog; (2) RECONCILIATION_REQUIRED is presented as BERJALAN and can be hidden from active/history filters; (3) Help FAQ says the feature is unavailable after server-backed round flow is added; (4) admission does not reserve maximum-win payout headroom, risking a reconciliation hold on settlement.
- PR #38 candidate CI #470 fails three obsolete UI assertions. Source-level final-spec gaps remain: exact non-cash disclosure absent; separate stage-picker modal path remains; Help FAQ availability text is stale. The API-confirm handler uses a single idempotency-keyed POST, but this does not cure the missing disclosure/sheet acceptance.
- Production main still has no Koin engine, policy, batch, round, outcome or settlement route. Candidate branches are not deployment evidence. Gate 0 remains NO-GO.


## Run 19 — authoritative-package review of PR #38 candidate (2026-12-12T08:36:00+07:00)

- Rechecked PR #38 candidate head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`. GitHub Actions run #544 (`48880864972`) completed successfully: 405/405 tests passed; isolated local D1 migration and Koin verification steps passed; the production Worker deployment job was skipped. PR #38 remains open/draft and is not production evidence.
- `src/koin-engine.js:8` sets `KOIN_ROUND_ENGINE_READY=false`. `createRound` returns HTTP 503 before idempotency/reservation writes at lines 390–395, and the settlement sweep returns 0 while the flag is false at lines 729–754. The candidate therefore remains fail-closed; no round can currently be created or settled by this candidate.
- Candidate outcome selection at round acceptance (`src/koin-engine.js:401–496, 573–580`) stores policy version/scope/target, distribution mode, batch assignment and outcome in the round record. This matches the active package: README lines 117–118 and Admin Winrate spec lines 63–70 and 120 require policy effective for new rounds and an immutable snapshot when the round is accepted. The earlier expiry-time-policy interpretation in candidate reconciliation notes is not an active instruction in this ZIP and must not override the package.
- A separate candidate rule `resolveHybrid5mRound` uses market closing ticks to decide MENANG/KALAH when movement reaches two pips (`src/koin-round-rules.js:95–147`). This conflicts with the active README requirement that Market Reference is visual only and not the outcome source. The 300-second path is currently blocked with HTTP 503 (`src/koin-engine.js:390–392`); it must remain blocked until this unsupported market-driven outcome path is removed and the approved package contract is met.
- Candidate rules hardcode durations `[15,30,45,60,300]` and stake limits `100.00–50,000.00` (`src/koin-round-rules.js:1–10,35–38`). The active data/API contract explicitly lists supported durations and minimum/maximum stake as **BELUM DIKETAHUI** (`04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md:95–101`). These candidate constants are unsupported assumptions, not accepted product decisions.
- Candidate `memberKoinModalHtml` keeps confirmation disabled (`src/ui.js:4771–4777`) and does not issue a round POST; this is fail-closed while Gate 0 is NO-GO. The exact mandatory disclosure string from README line 179 is not present in the candidate UI source, and `tests/member-koin-ui.test.mjs` does not assert that exact copy. Add that assertion before any UI acceptance claim.
- Candidate tests passing 405/405 therefore prove the current fail-closed candidate test suite, not conformance of the unapproved 5m hybrid path, duration/stake assumptions, or exact disclosure. No candidate source was merged or deployed.


## Run 20 — PR #38 final-spec conformance review — 2026-12-12T09:30:22+07:00

**Production main:** `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae` contains the legacy asset-trading position engine but no Koin round, Admin Winrate policy, batch, Koin settlement or Koin recovery endpoint. Production D1 has no Koin schema. Koin outcome implementation is therefore ABSENT on main/production.

**Candidate PR #38:** branch `work/gate0-koin-engine-2026-12-11`, head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`, draft/open/unmerged; CI #544 / `48880864972` passed 405/405 and its production deploy job was skipped. Source review of candidate blobs:
- `src/koin-round-rules.js` blob `604f40fcb76aab500a3d0bfbc045f5bf04f8ce43`: declares a 300-second `HYBRID_5M` mode; lines 136–146 derive `won` from closing market ticks and direction, explicitly setting `policyUsed:false`. Its test `tests/koin-round-rules.test.mjs` blob `c9d35d82fa5a340e0f1622b954aedeecc94cc62e` asserts that market direction controls outcome at two pips and above.
- `src/koin-engine.js` blob `c559b64e7d1b9c6fa64e3b32c954b3b83742d6aa`: policy resolver accepts a supplied `now`; tests pass the exact expiry timestamp and assert the policy effective at expiry. The migration stores a separate `policy_context_at_open` plus `policy_*_applied` / `policy_effective_at_expiry` fields. This does not satisfy the active product invariant that the accepted round's immutable policy snapshot determines its outcome and a later policy change cannot affect an active round.
- Candidate migration `migrations/0023_koin_engine.sql` blob `5b9328538ba7d8889428b76ba7579f4710c39aae` constrains `stake_minor` to 100.00–50,000.00 Koin and allows `decision_mode='HYBRID_5M'`; tests assert durations 15s, 30s, 45s, 60s and 5m. Active README and `04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md:101` explicitly say supported durations and minimum/maximum stake remain BELUM DIKETAHUI until Gate 0/source verification. These constants are not authorized by the active package.
- PR #38 description additionally asserts a server-side `Rp100 per Koin` conversion for asset reference-price conversion, zero-balance provisioning and manual Admin credit. The active package defines Koin as closed-loop non-cash with no cash value/exchange; README 3.2 says allocation amount/source/mechanism are BELUM DIKETAHUI and forbids assuming a provisioning method. Those candidate assumptions are not authorized.
- The candidate technical refund path `PENDING_SETTLEMENT → PROCESSING → VOID_REFUNDED` is tested when expiry market evidence is stale/missing. The active contract requires technical issues to be reconciled from the authoritative server record and forbids automatic settlement/refund; this path is not accepted without a conforming reconciliation design.
- Candidate engine remains fail-closed (`KOIN_ROUND_ENGINE_READY=false`); create-round returns 503 `ROUND_ENGINE_NOT_READY`, the 5m path returns 503 `HYBRID_5M_FEED_NOT_READY`, and scheduled settlement returns 0. The disabled guard prevents production execution today but does not make the candidate schema/rules conformant.

**Decision:** PR #38 remains draft/NO MERGE/NO DEPLOY. Do not apply its migration or enable its round engine. It must be reconciled to: Admin Winrate-only outcomes for every supported round, immutable policy snapshot at acceptance, visual-only market data, no unapproved stake/duration limits, no Koin-to-money/asset conversion, and technical recovery from server records without automatic refund.


## Run 45 — Admin Winrate UI/API parity — 2026-12-12T15:13:09.306+07:00

- Current Admin Winrate Control is a local prototype only: src/ui.js:4181–4240, updateWinratePreview() at 4194. Its copy says preview is not saved/applied; save is disabled.
- Fields include target, probability/quota, market-symbol scope, duration, player group all/virtual/test, start/end, schedule, batch size, status, pause and reason. There is no user_id override or final GLOBAL/PER_USER precedence.
- Generic Audit Log is fixture/sample with DATA CONTOH; it is not an immutable policy audit. winrate-analytics and payout-config are legacy extra panels, not the final 3-screen contract.
- adminView() at ui.js:4241 fetches legacy Admin overview/deposit/withdrawal/users/positions/trades/accounts/invites/MOU endpoints only. src/index.js has no Koin/Winrate/BATCH_QUOTA/policy_snapshot/round_outcome endpoint.
- Production D1 has 19 application tables; a SELECT policy filter returned only legacy ledger. No Koin, Winrate, round, policy, batch or outcome table. Existing ledger is legacy asset/event_type/available_delta/locked_delta, not Koin.
- Evidence: docs/gate0/evidence/admin-winrate-ui-parity-20261212.md. D1 rows_written=0; changed_db=false.
- Result: all final Winrate policy/outcome requirements are ABSENT from production implementation. Gate 0 remains NO-GO.


## Run 46 — legacy outcome separation — 2026-12-12T15:14:21.800+07:00

- Legacy trading settlement is Admin-entered PnL against USDT margin, not a server-side Koin Winrate outcome. It can emit Trade Impas and uses OPEN/CLOSED position states.
- Existing D1.batch/idempotency/ledger tests are for the legacy wallet/trade system only. No Koin technical-state recovery, immutable policy snapshot or MENANG/KALAH-only engine exists.
- The old trading and exchange routes are economic-asset flows and must remain separate from the non-cash Koin engine.
- Evidence: docs/gate0/evidence/legacy-trade-ledger-lifecycle-20261212.md.


## Run 54 — G0-OUTCOME-ADMIN-AUDIT-054 (2026-12-12T17:29:36+07:00)

- Full current-main `src/index.js` scan: zero exact occurrences of `winrate`, `BATCH_QUOTA`, `policy_snapshot`, `effective_winrate`, `MENANG`, `KALAH`, `round_outcome`, or `koin`; no Winrate policy/round/outcome API route exists.
- Current `src/ui.js` Admin Winrate panel is a local prototype: disabled save, no GLOBAL/PER_USER or user_id override, local-only DOM preview with 0 API calls, and sample audit row marked DATA CONTOH. It does not persist policy or round snapshots.
- Matching tests are only `member-koin-ui.test.mjs` (UI-only, no production API, disabled round start) and `admin-settlement-runtime.test.mjs` (legacy USDT trade settlement). No dedicated Koin/Winrate/outcome/recovery tests exist in current main.
- Production D1 SELECT scan: no Koin/Coin/Winrate/round/policy/outcome tables and no matching applied migrations; 22 migrations total; `rowsWritten=0`.
- PR #38 remains draft/unmerged/undeployed and is nonconformant; PR #41 is a Member route-boundary candidate only, CI #566 348/348 PASS.
- Evidence: `evidence/outcome-admin-winrate-current-main-audit-20261212.md`.

**Result:** all final Admin Winrate and server-side outcome requirements are ABSENT from current production implementation. Gate 0 remains NO-GO.
