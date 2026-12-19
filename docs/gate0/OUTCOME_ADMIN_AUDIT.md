## Run 329 current product/source/live-trigger reconciliation

- Active authority: profit component 0.85–0.95 inclusive in 0.01 steps; total return 1.85x–1.95x including stake. Admin Winrate 0–100% remains a separate server-side MENANG/KALAH distribution setting.
- Current main engine and regression suite use the corrected 85–95 range. PR #127's exact-head CI #50433956503 passed 419/419; no production deployment occurred.
- Current main is PROBABILITY-only and returns 410 for the retired Admin batch-list endpoint. Production D1 0028 rejects BATCH_QUOTA policy and round inserts, but the 0033 batch-table INSERT/UPDATE retirement triggers are not live; do not describe the production batch table as fully retired.
- Production settlement trigger is payout-conformant at 85–95 / 18500–19500 bp. Operational policy/round/account/ledger tables are empty, so no live outcome or settlement acceptance is established.
- Gate 0 remains **NO-GO**.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Current product and implementation decision — Run 327 (2026-12-19T09:29:14+07:00)

**This section is the current authority for this audit. All older run entries below are historical evidence; product conclusions that conflict with this section are superseded.**

### Active product contract

- Outcome distribution is **PROBABILITY only**. The approved 15 December amendment retired BATCH_QUOTA; any retained batch schema is compatibility/history only.
- The winning profit component is **0.85–0.95 inclusive**, step 0.01, reaffirmed directly by BOS on 19 December. Total return including stake is **1.85x–1.95x**. The 11 December ZIP's 0.89–0.95 payout wording is obsolete.
- The 19 December product decision does **not** specify the sampling distribution, entropy/seed, random-generator mechanism or factor-lock timing. These remain **BELUM DIKETAHUI** at product level. Current main source uses `secureRandomInt()` with rejection sampling across the 11 allowed integers; that is a source implementation fact only, not a product requirement and not proof of Worker v89 parity.
- Admin Global/Per User Winrate is a separate 0.00%–100.00% server-side MENANG/KALAH distribution setting. The profit component is not Winrate and is not an Admin setting.
- Global default is 50.00% under the approved 15 December amendment; Per User override applies to one active, verified Member.
- New-round stake is 100.00–50,000.00 Koin under the approved 15 December amendment.
- Koin is closed-loop, non-cash, non-transferable, and has no IDR/Rupiah value or conversion. Market Reference is visual only. Top Up is disabled “Segera Hadir”.
- Initial Member Koin is 0; only manual Admin provisioning may credit Koin.

### Active documentation consistency

- Main `docs/KOIN_WINRATE_MULTIPLIER_RULES.md` and `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md` still contained stale `uniform` / `equally likely` wording inherited from the 15 December amendment. PR #134 (`docs/payout-sampling-authority-20261219`) corrects those active docs while preserving the historical 15 December record. Exact-head CI #2126 was queued at capture; do not treat the documentation correction as merged until CI and review complete.

### Migration chronology correction

Any older entries below that attribute the 50.00% Global seed to migration 0029 are historical documentation errors. Migration 0029 enforces explicit configuration and does not seed a numeric policy; migration 0031 seeds 50.00% only when no Global policy exists and an active Admin/Owner actor is available.

### Current source and production evidence

- Main HEAD at this run: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Main `src/koin-engine.js` and tests use profit 85–95 and total 18500–19500 bp; the 15 December amendment, 19 December addendum and active Member UI agree.
- Production Worker v89 is at 100% traffic. Production D1 remains at migration 0028, with zero Koin accounts, ledger, rounds, policy versions and policy audit rows.
- Production payout trigger 85–95 / 18500–19500 is aligned with the current payout rule. Production batch rejection is aligned with BATCH_QUOTA retirement. Production stake trigger still allows 100–100,000 Koin, so the 50,000 cap is not live. Migrations 0031/0032/0033 are not applied.
- Because production Worker/D1 are older than current main and operational Koin tables are empty, live round, policy, reservation, settlement, recovery and A/B acceptance remain unproven.

### Disposition of prior audit claims

Run 323–326 claims that the ZIP-only rule restores BATCH_QUOTA and payout 0.89–0.95 are superseded by the 15 December approved amendment and the direct 19 December BOS correction. Stale PRs #126, #104, #81, #38, #109, #74 and #58 were closed. PR #103 was also closed because its GLOBAL-pause atomic INSERT guard is already present in current main. PR #102 remains an auth/security-only candidate; PR #127 contains the current documentation/test and Member-only Top Up route cleanup.

**Decision: NO-GO.** Product/source reconciliation does not close production Owner, source-parity, public-baseline, market-provider, D1 restore, Worker rollback or end-to-end Koin acceptance blockers.

Evidence: `evidence/run327-bos-payout-correction-and-stale-pr-retirement-20261219.md`.

---

## Run 304 — active ZIP conformance decision (2026-12-18)

The active ZIP requires both `PROBABILITY` and `BATCH_QUOTA`, with isolated Global and per-user batches, shuffled server-side allocation, and recorded partial/remainder handling. It requires win-profit factor 0.89–0.95 (step 0.01), giving total prize 1.89x–1.95x.

Current main commit `ab4c068338c2aa26f6c3dc43237b832b1d53afc3` includes merged PR #123 and migration `0033_retire_batch_policy_writes.sql`, which rejects new batch policy/records. The current `insertPolicy` rejects distribution mode/batch fields and the round engine forces `PROBABILITY`. This is a direct product-spec regression and critical NO-GO.

Current main/production payout logic uses 85–95% win-profit and total 1.85x–1.95x. The active ZIP requires 89–95% profit and total 1.89x–1.95x. Production triggers enforce the wrong lower bound.

Migration 0031 seeds Global 50%; active ZIP does not specify an initial numeric Global value. Migration 0032 sets max stake 50,000; the active data contract explicitly says nominal min/max are unknown. Both values are therefore unsupported assumptions and must not be treated as approved product decisions.

Policy versioning, effective time, actor/reason, audit, Global/Per User precedence, pause, server-side outcome, immutable snapshot, and idempotent settlement structures are present in source/schema, but batch mode and payout contract are incompatible. Production Koin tables are empty, so runtime settlement/recovery remains unexercised.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — server-side outcome and ledger trigger verification

- Deployed Koin engine resolves GLOBAL and PER_USER policies by effective time/version; an enabled, unexpired Per User override takes precedence, otherwise Global is used. Global pause is checked before the override and blocks new rounds. The resolved policy is stored in immutable `policy_snapshot_json`.
- Round creation selects `planned_outcome` server-side using secure random against `effective_winrate_bp`; market prices are not read by the outcome selector. Round terminal outcome is MENANG/KALAH only; status transitions RUNNING→SETTLED.
- D1 triggers implement reservation, settlement and ledger writes. This source/schema design is present but unexercised in production because Koin tables have zero operational rows.
- **Not conformant:** deployed `insertPolicy` rejects distribution mode/batch size and forces PROBABILITY; triggers reject BATCH_QUOTA. Payout is 85–95% (1.85x–1.95x), not 89–95% (1.89x–1.95x). Member disclosure does not include the exact effective percentage/source immediately before confirmation because Member UI does not call `/api/koin/policy`.
- Batch table structure exists, but no active batch allocation/outcome-order/partial-remainder engine is evidenced. The 50% default migration is not authorized by the active ZIP.

---

## Run 282 — active Worker v89 outcome contract

Read-only inspection of the active Worker bundle shows no `BATCH_QUOTA` token, `MIN_WIN_PROFIT_PERCENT = 85`, and `MIN_TOTAL_MULTIPLIER_BP = 18500` with maximum 19500. Member Arena/preview text likewise states 1.85x–1.95x. The deployed policy/round triggers also reject BATCH_QUOTA. This differs from the active ZIP's BATCH_QUOTA support and 0.89–0.95 profit factor (1.89x–1.95x total).

The bundle's Koin Arena confirmation button is disabled and states that ledger, reservation and outcome engine are awaiting readiness; this is preview scaffolding, not a working round lifecycle. No outcome or settlement implementation acceptance is proven.

---

## Run 282 — current source and production trigger conformance

- Main `src/koin-engine.js` resolves policy with hardcoded `distributionMode: 'PROBABILITY'` and payout constants 85–95% (source around lines 117–139 and 174–198).
- Production D1 triggers independently reject BATCH_QUOTA and settlement checks enforce 85–95%, so schema presence of batch columns is not evidence of active batch support.
- No production policy versions, batches, audit events, Koin rounds or Koin accounts exist. Winrate/outcome engine remains NO-GO against the active ZIP.

---

## Run 277 — production policy and payout conformance recheck

- Production schema has policy/batch/round tables, but Koin policy versions, batches, audit rows, rounds, accounts and ledger rows all count 0.
- `koin_policy_config_only_winrate` forces Global mode to PROBABILITY; `koin_round_probability_only` rejects BATCH_QUOTA and batch identifiers. The table's batch columns do not make batch mode executable.
- Production settlement triggers and current main `src/koin-engine.js` implement 85–95% profit; active ZIP requires 89–95% payout factor. Current main resolver hard-codes PROBABILITY. Main amendment dated 15 December retires BATCH_QUOTA and changes the payout range, but the active ZIP remains authoritative for this execution.
- Migration 0029 seeds Global 50%, which is not specified by the active ZIP; migration 0030 adds canonical symbols. Both are unapplied. Do not treat these as production state.
- No outcome or settlement was executed. Full evidence: `evidence/run277-live-revalidation-20261217-2025wib.md`.

---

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


## Run 70 — production schema corroboration — 2026-12-12T23:22:11+07:00

- A fresh production `sqlite_master` and applied-migration scan confirms the absence of Koin/Coin balances, Koin ledger, rounds, reservations, policy versions/snapshots, Winrate batches, outcome allocation and Koin settlement tables. Applied migration count remains 22 through `0022_dipay_qris_invoices.sql`.
- Existing `system_control.is_paused` is only the legacy singleton application pause; no Global/Per User policy, effective time, batch isolation, or immutable round snapshot is represented in D1.
- Existing `wallets`/ `ledger`/ `positions` remain legacy asset-trading structures. Production ledger has zero rows; all current wallet asset aggregates are zero. These facts do not provide a safe Koin accounting source.
- Evidence: `evidence/d1-production-readonly-snapshot-20261212-2322wib.md`. Reads only; `rows_written=0`, `changed_db=false`.

## Run 85 — Admin Winrate UI compared with final policy contract — 2026-12-13T00:12:22+07:00

- PR #41 candidate still exposes a local-only Global Winrate prototype with disabled save. It includes symbol, duration and player-group scopes, which the final `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` forbids; the only valid policy scopes are GLOBAL and PER_USER.
- No dedicated Per User `user_id` override, enable/disable/expire or GLOBAL fallback screen is present. `winrate-analytics` is not a Per User editor.
- Generic `audit-log` is fixture/sample-only, not an immutable policy audit. Legacy `payout-config` remains a per-instrument/duration payout panel, contrary to the final rule that Winrate is not a payout factor.
- No policy API or persistence exists in current main. Candidate UI save is disabled and no policy/round snapshot is written.
- Evidence: `evidence/member-ui-scope-review-20261213-0012wib.md`. Admin Winrate UI acceptance remains ABSENT/PARTIAL; Gate 0 NO-GO.


## Run 115 — market-driven candidate outcome conflict

- Current main has no Koin round/outcome endpoint; Koin Member Home/Arena contain only static visual reference placeholders and no market-data fetch.
- Legacy trading open consumes live market price for entry/margin; this is a separate legacy asset-position engine, not Koin outcome. Legacy Admin settlement receives Admin-supplied P/L.
- Draft PR #38 still contains a 5m resolver that decides MENANG/KALAH from historical market direction when movement reaches two pips, bypassing Admin Winrate (`policyUsed=false`). This conflicts with the authoritative visual-only market rule. It remains disabled/fail-closed in candidate code and is not production behavior.
- Evidence: `evidence/market-reference-live-data-20261213-0402wib.md`.
- Outcome engine remains NO-GO until this candidate conflict is removed and server-side Admin policy is the only Koin outcome source.


## Run 116 — PR #38 resolver/settlement call-graph audit

- Draft PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`; candidate CI #544 passed 405/405, deployment skipped.
- `KOIN_ROUND_ENGINE_READY=false` blocks `createRound` before idempotency/reservation and makes scheduled settlement return zero. No Koin round/outcome path is deployed on main.
- Candidate engine does not import or call `resolveAdminWinrateRound` or `resolveHybrid5mRound`; `settleRound` consumes a stored outcome. The current createRound code instead chooses outcome/payout at acceptance, but writes an ACTIVE row with non-null outcome, conflicting with migration 0023's `outcome IS NULL OR technical_status='SETTLED'` constraint. It also omits required `decision_mode`; settlement omits required `resolved_at`.
- `resolveAdminWinrateRound` requires policy effective at expiry, whereas the active package fixes the policy snapshot at acceptance. It is not integrated.
- `resolveHybrid5mRound` uses market direction at a two-pip threshold and returns `VOID_REFUNDED` for stale/missing evidence. Candidate CI tests 121–123 explicitly assert these behaviors. They conflict with visual-only Market Reference and no automatic technical refund.
- `settleRound` writes Member ledger and audit but no house-side round ledger entry; house/member settlement reconciliation remains unproven. Admin credit/policy write routes are not gated by round readiness in the candidate.
- Evidence: `evidence/outcome-candidate-admin-winrate-only-20261213-0405wib.md`.
- **Outcome/Admin candidate: NO-GO; no candidate enable/deploy or production change.**


## Run 117 — state transition, technical recovery and ledger invariants

- Migration 0023 declares ACTIVE, PENDING_SETTLEMENT, PROCESSING, DLQ, RECONCILIATION_REQUIRED, SETTLED and VOID_REFUNDED with explicit transition trigger. Accepted snapshot/resolved facts are immutable.
- Runtime sweep only selects due ACTIVE rows; settleRound returns for every non-ACTIVE status. No retry/recovery path exists for PENDING_SETTLEMENT, PROCESSING, DLQ or RECONCILIATION_REQUIRED. Reservation/balance errors move ACTIVE to RECONCILIATION_REQUIRED and audit only; the sweep never picks them up again.
- Runtime SETTLED update omits required `resolved_at`; createRound inserts outcome on ACTIVE and omits required `decision_mode`. Invalid/null outcome falls into the loss branch, then migration checks reject SETTLED; catch does not mark reconciliation.
- `VOID_REFUNDED` is emitted by an unintegrated stale/missing-feed helper and surfaced as refundedKoin, but there is no refund function/event type. Active product rule prohibits automatic technical refunds.
- Create idempotency is request-hash scoped and batch atomic. Settlement uses unique `round-settle:{id}`, account compare-and-set and ACTIVE/due guard; source-level dedup is present but schema incompatibility prevents successful terminal settlement.
- Member coin ledger has no refund event; house ledger has round profit/loss event types, but settlement writes no house-side round entry. Batch slot is consumed at acceptance and has no rollback for a later technical state.
- Evidence: `evidence/round-state-recovery-ledger-invariants-20261213-0405wib.md`.
- **State recovery/settlement/ledger reconciliation: NO-GO.**


## Run 118 — batch quota stream isolation

- Candidate `batchStreamKey` separates one GLOBAL stream (`target_user_id=NULL`) from each PER_USER stream (session-derived target user ID), with Global and override policy versions in the key.
- `getOpenBatch` and `getPreviousBatchRemainder` use exact scope/target/version filters. Per User inherits Global mode and batch size; only target winrate changes. Global pause blocks all users.
- Server-side order uses crypto rejection sampling; quota remainder is integer basis-point math and partial closures are recorded as batch events.
- Integration tests do not exercise multiple Member IDs through actual D1 streams, randomized slot sequence, lazy stale closure or partial-close persistence. Batch slots are consumed at round acceptance and have no recovery/slot-restoration path if the round becomes technical/reconciliation.
- Evidence: `evidence/batch-quota-isolation-20261213-0407wib.md`.
- Source stream isolation PASS; end-to-end batch isolation/technical-state integrity PARTIAL/NO-GO.


## Run 119 — policy snapshot and effective-time conformance

- Candidate policy version/audit tables are append-only; UPDATE/DELETE triggers protect policy versions and policy audit rows. `savePolicy` records actor, reason, effective_from/until and creates the new version/audit atomically.
- `findEffectivePolicy` applies Global default, Per User override for session user only, fallback on disabled/expired override, and Global pause precedence; Per User inherits Global mode/batch size.
- `createRound` looks up policy at acceptance time and stores some version/target fields, but omits required `decision_mode` and does not populate `policy_context_at_open`; migration 0023 requires decision_mode and makes opening context immutable.
- Migration separates opening snapshot from expiry-applied policy fields. `resolveAdminWinrateRound` requires expiry-time policy, conflicting with the active acceptance-time snapshot rule; it is not imported/called by the engine. Engine instead precomputes outcome at acceptance and settleRound reads that stored value.
- No integration test changes policy after a round is accepted and proves the active snapshot/outcome remains unchanged.
- Evidence: `evidence/policy-snapshot-immutability-20261213-0407wib.md`.
- Policy version/audit immutability PASS; accepted snapshot completeness and active-round invariance NO-GO.


## Run 120 — Admin Koin credit and policy write surface

- Candidate Admin Koin routes require `assertAdmin`; Member routes require `assertMember`.
- Manual Admin credit requires an existing ACTIVE Member and pre-provisioned Koin account; target Admin/Owner rejected. It does not create the account. Amount uses integer minor units/ROUND_UP; reason required. Atomic batch writes Member ledger, house issuance ledger, audit and completed idempotency. Tests cover success, replay, payload mismatch, rollback and target-role rejection.
- Winrate policy writes validate Global mode/batch, Per User target role/status/verification, inheritance, explicit enabled state, reason and effective window. Versions/audit are append-only; Global pause creates a new disabled version and precedence blocks Per User.
- Policy-write handler, pause mutation and policy idempotency lack dedicated integration tests.
- Critical: readiness flag gates only round creation/sweep, not Admin credit or policy writes. Candidate could mutate Koin/policy if deployed with migration before Gate 0 GO.
- Evidence: `evidence/admin-koin-write-surface-20261213-0407wib.md`.


## Run 127 — current PR #38 accepted-outcome and technical-state audit

- Exact PR #38 candidate before the latest Admin-write gate: `42fcff60dd429e48fe5d515a8de20086643b330f`; CI #638 passed 412/412.
- `createRound` selects the effective policy at server acceptance time and stores scope, target, effective rate, policy version(s), distribution mode, batch ID, effective time, acceptance time, server ticket and accepted outcome in the opening context. Outcome ticket uses server cryptographic randomness; symbol/direction are not passed into the win/loss resolver.
- Accepted outcome domain is MENANG/KALAH; round API hides accepted outcome until settlement; `outcome` remains null before terminal settlement. No market data provider is used by the Koin resolver.
- Prior automatic technical refunds after scheduler retry exhaustion and on settlement invariant failures were removed in the candidate. The alarm now marks `RECONCILIATION_REQUIRED` and records audit evidence without issuing a refund. The settlement invariant branches also quarantine rather than refund.
- Critical unresolved: `RECONCILIATION_REQUIRED` is still a stop state for the Durable Object; no server-record/Admin reconciliation resolver exists. Technical recovery is therefore incomplete.
- Policy-version actor/reason/status and audit are stored in immutable version/audit rows; round context references version IDs but does not duplicate all actor/reason/status fields. Active-round invariance after policy changes still lacks a dedicated integration test.
- Latest PR #38 head `aa10e42eb432f8d420c175601a0eba90646d6c7a` adds `KOIN_ADMIN_WRITE_READY` fail-closed checks to Admin credit, policy save and pause, with default-disabled wrangler var. No CI run has yet been recorded for this latest head.
- **Decision:** outcome source boundary PARTIAL/PASS; technical recovery and full snapshot invariance NO-GO.
- Evidence: `evidence/koin-technical-state-no-auto-refund-20261213-0533wib.md`.

## Run 128 — Admin write gate and technical recovery verification

- Current PR #38 head after the strict-sentinel regression commit: `daf7863721870d19c1e8f2a383d506002a3b1f90`. `KOIN_ADMIN_WRITE_READY` is default-disabled and exact-string checked by all three current Admin mutation handlers: credit, policy save and Global pause. The added test rejects four truthy/non-exact values before D1 access. Exact-head CI is not yet available; older CI #638 (412/412) does not certify this commit.
- `RECONCILIATION_REQUIRED` remains an alarm stop state. The Durable Object clears its task, `settleRound` processes ACTIVE only, and the Admin Koin API has no server-record reconciliation endpoint. The automatic refund path is removed from the scheduler/settlement path; `refundKoinRound` remains an uncalled helper.
- The production Worker has not received the candidate Durable Object binding. Production D1 remains at 22 legacy migrations and contains no Koin account/ledger/round/house-ledger/winrate tables.
- **Admin write gate:** SOURCE PASS; exact-head CI pending.
- **Technical recovery:** NO-GO.
- **Overall Gate 0:** NO-GO. No production mutation or deployment.
- Evidence: `evidence/koin-admin-write-gate-and-reconciliation-20261213-0623wib.md`.


## Run 138 — Admin readiness and technical reconciliation

- Candidate Admin credit, policy save, and Global pause are all guarded by exact `KOIN_ADMIN_WRITE_READY='enabled'`; `wrangler.jsonc` defaults to `disabled`. Strict negative-sentinel tests cover all three handlers.
- Candidate `KOIN_ROUND_ENGINE_READY=false`; settlement is fail-closed.
- Durable alarm retries five times, then records `RECONCILIATION_REQUIRED` and clears its task. No automatic refund/account mutation occurs in that path.
- No authorized Admin/Owner resolver exists. `settleRound` only processes ACTIVE. An exported internal `refundKoinRound` helper can accept RECONCILIATION_REQUIRED but has no actor authorization and is not routed; it is not a valid operational recovery path.
- Exact-head PR #38 CI for `daf7863721870d19c1e8f2a383d506002a3b1f90` is not evidenced: workflow-run lookup and combined status are empty. Candidate remains stale/diverged from current main (11 commits behind) and mergeable=false.
- Result: Admin write guard SOURCE PASS / CI UNKNOWN; recovery NO-GO; overall Gate 0 NO-GO.

## Run 143 — Admin Winrate frontend source revalidation

- Current `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`; `adminSimView()` starts at line 4176.
- Admin console has generic tabs `dashboard`, `users`, `winrate`, `audit-log`. Only one Winrate panel exists.
- Global and Per User fields are disabled HTML placeholders with “BELUM AKTIF”; no save/apply action, policy version, effective time, actor/reason, pause control, batch mode, per-user isolation, immutable snapshot, or policy audit API is wired.
- The dashboard explicitly displays Koin Engine and Winrate as unavailable. This is presentation only; no source code implementation is evidenced.
- The three separate Admin Winrate screens required by the final ZIP are **BELUM TERIMPLEMENTASI** in current main. No outcome/round/ledger code may proceed while Gate 0 is NO-GO.

## Run 145 — Admin Winrate source audit

- ZIP final defines three screens: Global, Per User, and Audit Log (mockups 24–26).
- Current main has only one Winrate tab in adminView(), with disabled Global and Per User inputs and a BELUM AKTIF notice. No save action, mode/batch/schedule/status/version/reason/actor/policy audit controls.
- adminView() fetches only /api/admin/users and /api/admin/audit. No Winrate endpoint exists or is called.
- src/index.js has zero references to BATCH_QUOTA, PROBABILITY, policy_version, effective_at, batch_id or /api/admin/winrate. adminWinrate appears only in health/config as NOT_CONFIGURED.
- No active implementation for GLOBAL/PER_USER precedence, pause, isolated batches, policy snapshot, effective time, audit trail, server-side outcome or Member effective-rate disclosure.
- Existing Admin users/audit routes require biner_admin_session and Admin role; this does not establish Winrate policy authorization because the policy route is absent.
- Evidence: evidence/gate0-admin-winrate-source-audit-run145-20261213.md.

## Run 145 — round outcome, settlement and recovery source audit

- No active Koin round-create/active/history/result/settlement/reservation/outcome/policy-snapshot/recovery endpoint or function exists in current src/index.js.
- No MENANG/KALAH terminal state, BATCH_QUOTA, PROBABILITY, policy_version, effective_at, batch_id, round_id, reservation, recovery, reconcile or settlement contract exists in server source.
- Health/config report KOIN_PREVIEW, realExecution=false, engine/Winrate NOT_CONFIGURED and rounds.enabled=false.
- Legacy wallet/deposit/withdrawal/exchange/trade/settlement/Admin wallet routes return 410 before handlers.
- Generic idempotency helper functions exist but have no active runtime callsites; idempotency_requests has 0 rows. PROCESSING is only the generic idempotency status, not a round state.
- No recovery/reconciliation/refund implementation or round-specific double-settlement/atomicity proof.
- Evidence: evidence/gate0-round-outcome-recovery-source-audit-run145-20261213.md.

## Run 145 — legacy transaction schema and idempotency boundary

- Legacy positions are LONG/SHORT with OPEN/CLOSED status and settlement metadata; they are not Koin rounds and have no MENANG/KALAH state.
- Legacy wallets expose available_units/locked_units; ledger exposes immutable available_delta/locked_delta events. No reservation table exists.
- idempotency_requests is empty; generic helper functions are not wired to active route handlers. No Koin retry/recovery/round snapshot behavior is implemented.
- Evidence: evidence/gate0-legacy-wallet-ledger-semantics-run145-20261213.md.

## Run 154 — live runtime configuration cross-check

- Live `GET /api/config` on Worker v71 returned HTTP 200. Payload: `mode=KOIN_PREVIEW`, `legacyFeatures=DISABLED`, `realExecution=false`; `koin.engine=NOT_CONFIGURED`, `initialProvisioning=0`; `rounds.enabled=false`; `adminWinrate.global=NOT_CONFIGURED`, `adminWinrate.perUser=NOT_CONFIGURED`.
- This confirms the active runtime is preview-only and does not expose a configured round/outcome engine or persisted Global/Per User Winrate. The config payload is not evidence that provisioning or round APIs exist.
- Production D1 still has no Koin/round/reservation/policy/batch/outcome objects. No MENANG/KALAH engine, immutable policy snapshot, batch allocation, idempotent Koin settlement or technical-state recovery is implemented/verified.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`.


## Run 158 — source-level outcome and Admin Winrate verification (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- GET /api/config from current production source explicitly reports mode=KOIN_PREVIEW, realExecution=false, koin.engine=NOT_CONFIGURED, rounds.enabled=false, and both adminWinrate.global/perUser=NOT_CONFIGURED.
- No server-side round lifecycle, terminal outcome, PROBABILITY/BATCH_QUOTA allocator, GLOBAL/PER_USER policy precedence, pause gate for new Koin rounds, effective-time schedule, policy version, immutable round snapshot, audit trail for policy changes, idempotent settlement, payout factor or technical-state recovery implementation is present in active API routes.
- Member Arena confirm remains disabled in UI and no Koin create-round API exists. Current Admin UI has one disabled Winrate panel with disabled inputs and a BELUM AKTIF notice; three Admin Winrate screens and policy persistence are not implemented.
- This is source/deployment evidence, not a specification inference. Outcome/Admin remains NO-GO.


## Run 163 — active source status for outcome and Admin Winrate

Production main SHA: `109877939349191b5951fd765bf57c581642762e`.

- `GET /api/health` returns `mode: KOIN_PREVIEW`, `realExecution:false`, `legacyFeatures: DISABLED`, `koinEngine: NOT_CONFIGURED`, `adminWinrate: NOT_CONFIGURED`.
- `GET /api/config` returns `koin.engine: NOT_CONFIGURED`, `initialProvisioning: 0`, `provisioning: ADMIN_MANUAL`, `rounds.enabled:false`, the five specified durations, and `adminWinrate.global/perUser: NOT_CONFIGURED`.
- The active Admin UI has one Winrate tab with disabled Global and Per User inputs and a `BELUM AKTIF` message. It loads `/api/admin/users` and generic `/api/admin/audit`; no policy write/read endpoint is present.
- Search of active `src/index.js` for winrate/round/ledger/reservation/settlement found only the health/config declarations and legacy financial guards; no active round creation, active-round, history, result, settlement, ledger, policy, batch quota, or snapshot endpoint/engine was found.
- Member preview says `Target / Aturan: Belum dikonfigurasi`; confirm button is disabled. Member Ronde, Log, Stats, and Tas Koin remain placeholders/empty states.
- The three Admin Winrate mockups are not separate functional screens. The audit tab is a generic application audit list, not an append-only policy audit.
- Production D1 schema has no Koin, round, reservation, or settlement tables. No outcome, policy snapshot, batch isolation, pause precedence, or idempotent settlement implementation is evidenced.
- Legacy financial APIs are explicitly blocked by `isLegacyFinancialApiRoute()` with HTTP 410; this is consistent with the non-cash scope but does not create the missing Koin engine.

**Conclusion:** outcome/admin implementation is `NOT_CONFIGURED`; Gate 0 remains NO-GO for functional rounds, ledger, provisioning, schema changes, or deployment.

---

## Run 168 — active Admin Winrate and outcome source check (2026-12-14T08:41:47.941+07:00)

- Production API `GET /api/health` and `GET /api/config` explicitly return Koin engine and Admin Winrate `NOT_CONFIGURED`; rounds `enabled=false`.
- Admin UI `src/ui.js:4185` exposes one `Admin Winrate` panel only. It displays `BELUM AKTIF`, states policy storage, round snapshot and outcome engine are unavailable, and both Global/Per User inputs are disabled. No apply/pause/schedule/mode/batch/audit controls or API calls are present. This is not the three-screen functional Admin Winrate implementation required by the final ZIP.
- Member Arena confirm is disabled (`src/ui.js:4415`); its copy explicitly says no server request is sent. The preview uses local state and does not reserve Koin.
- No production backend code for PROBABILITY, BATCH_QUOTA, policy precedence/version/effective_at, immutable round snapshot, server-side outcome, settlement idempotency, terminal MENANG/KALAH, or technical-state recovery was found. The UI/specification does not establish implementation.
- Outcome/Admin implementation remains **NOT CONFIGURED**; Gate 0 NO-GO.

---

## Run 168 addendum — Member pre-confirmation disclosure (2026-12-14T08:47:09.746+07:00)

- The current Member preview modal (`src/ui.js:4406–4416`) displays selected symbol/direction/Koin amount and generic copy that Admin winrate will govern the game.
- It does **not** display the required effective winrate value, source label `GLOBAL`/`PER USER`, or the exact non-cash simulation disclosure before confirmation.
- The confirm button is disabled and no request is sent, so no immutable policy snapshot can be captured.
- This is an explicit UI/API contract gap; the final disclosure must be populated from a server-resolved effective policy, not client state. No code change in Gate 0.



---

## Run 169 — production outcome boundary and draft implementation (2026-12-14T09:24:17+07:00)

- Production D1 contains no Koin, round, winrate, policy, or reservation objects. Production Admin Winrate Global/Per User, PROBABILITY/BATCH_QUOTA, immutable policy snapshot, server-side outcome, and idempotent Koin settlement remain NOT IMPLEMENTED / NOT EVIDENCED.
- PR #58 contains draft-only Koin/round/Winrate services and migration 0023. It is not merged or deployed and does not establish production capability. Its exact-head CI failed 322/323 at tests/koin-round-api.test.mjs:26; deployment was skipped.
- The 14 December addendum in PR #58 is outside the authoritative ZIP and is not used to redefine product scope or the Gate 0 checklist.
- Gate 0 remains NO-GO for round/outcome/ledger/schema/provisioning changes.

## Run 186 — current-main outcome/Admin Winrate source recheck (2026-12-14T22:41:04+07:00)

Current main commit `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; source blobs `src/index.js` `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, `src/ui.js` `bd414ee9187e4690a13b92da92634bc5d75a82a8`.

- `src/index.js:462–464` health response explicitly reports `koinEngine=NOT_CONFIGURED` and `adminWinrate=NOT_CONFIGURED`.
- `src/index.js:466–467` config response explicitly reports `rounds.enabled=false`, `initialProvisioning=0`, `provisioning=ADMIN_MANUAL`, durations `[15,30,45,60,300]`, and Global/Per User Winrate `NOT_CONFIGURED`.
- `src/index.js:647–761` current Admin/Owner route map has users/status/invites, Owner admins/system, and generic audit only; no Koin round, result, settlement, ledger, policy, batch, snapshot or Koin-statistics endpoint.
- `src/ui.js:4176–4185` has one disabled Admin Winrate panel; it explicitly states policy storage, round snapshots and outcome engine are unavailable. Both Global/Per User inputs are disabled.
- `src/ui.js:4370–4478` Member Koin views contain no `api()` or `fetch()` calls. `src/ui.js:4406–4416` preview is local-only and confirm is disabled; `src/ui.js:4511` Koin handlers update local state only.
- No server-side PROBABILITY/BATCH_QUOTA, Global/Per User resolver, pause precedence, effective schedule, policy version/snapshot, policy audit, terminal MENANG/KALAH outcome, payout factor, idempotent settlement or technical-state recovery is evidenced.
- Evidence: `docs/gate0/evidence/outcome-admin-source-recheck-20261214.md`.

Conclusion: current main remains a preview scaffold, not a functional Koin/Winrate system. This recheck was source-only; no production API request, SQL, migration, deployment, user/session or data mutation. `rows_written=0`; `changed_db=false`. Gate 0 remains NO-GO.


## Run 188 — live outcome engine confirmation (2026-12-15T00:36:46.563+07:00)

- Active `GET /api/health` returns `koinEngine=NOT_CONFIGURED` and `adminWinrate=NOT_CONFIGURED`; source `GET /api/config` also reports rounds disabled and GLOBAL/PER_USER policy not configured.
- No active Worker routes or D1 tables for round creation, active round recovery, result settlement, Admin Winrate GLOBAL/PER_USER, PROBABILITY/BATCH_QUOTA, immutable policy snapshot, effective_at schedule, policy version/audit, or batch-isolated quota were found.
- Existing `system_control.is_paused` is an application-wide Owner pause, not a Winrate policy pause. Existing `idempotency_requests` is not evidence of round/settlement idempotency. Existing `positions` are legacy trading positions, not game rounds.
- The Member Arena preview is local UI; confirmation remains disabled and no round request is sent. Admin Winrate screens remain a disabled prototype, not a server-backed control plane.
- Terminal outcome constraints, payout factor selection, immutable snapshot behavior, active/completed invariance, exactly-once settlement, and technical-state recovery are all **NOT IMPLEMENTED / NOT PROVEN**. Gate 0 remains NO-GO.


## Run 190 — v79 result/admin outcome recheck (2026-12-15T01:28:51+07:00)

- Current Worker health/config remain `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`, and rounds disabled. No production Koin round/outcome/settlement/policy/batch tables or endpoints were found in the current router/schema.
- The v79 Member UI adds a result overlay, but `state.koinLastResult` is initialized to null and no source assignment or API fetch populates it. The renderer accepts only client-side `WIN`/`LOSS` strings and formats them as MENANG/KALAH; this does not prove a server-authoritative terminal result.
- The single disabled Admin Winrate prototype remains; GLOBAL/PER_USER, PROBABILITY/BATCH_QUOTA, effective-time scheduling, pause precedence, policy version/audit, immutable round snapshot, isolated batch quota, payout-factor selection, exactly-once settlement and technical-state recovery are NOT IMPLEMENTED / NOT PROVEN.
- No Koin outcome or ledger operation was called. Gate 0 remains NO-GO.


## Run 192 — active Admin Winrate UI and round-flow audit

Source evidence: `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/ui.js` blob `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`; `tests/member-koin-ui.test.mjs` blob `0194e9b862c32e8af0ddf1705c0cc20e15d99b6f`.

- `GET /api/health` reports `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED` (`src/index.js:464`). `GET /api/config` reports rounds disabled, durations [15,30,45,60,300], min 100, max 50000, precision 2, provisioning ADMIN_MANUAL, and engine/adminWinrate NOT_CONFIGURED (`src/index.js:467`).
- No active Koin round-create, active-round, Koin history, Koin result/settlement, Koin balance/ledger, policy, batch quota, or Admin Winrate API route exists in current Worker source. No D1 Koin round/policy/snapshot/batch/reservation tables exist in the live schema.
- Admin UI has one static Winrate panel under the `winrate` tab (`src/ui.js:4605-4640`), not three functional screens. Inputs/buttons are disabled; the panel shows Global/Per User controls but no save/API action, policy version, effective time, actor, reason, status, schedule, pause enforcement, audit history, probability/batch mode, batch isolation, or immutable round snapshot.
- Current Member disclosure is generic: it says winrate is configured by Admin and market price is not the settlement source. The exact final disclosure including the account's effective percentage and GLOBAL/PER USER source is absent from `src/ui.js`.
- Arena preview and direction confirmation are separate dialogs: `memberKoinModalHtml('preview')` then `memberKoinConfirmHtml(direction)` after selecting UP/DOWN (`src/ui.js:4867-4912`, event handler around 5064). Final ZIP requires one bottom sheet, direction selection within it, and no second modal. The confirm button is disabled and no round request is sent.
- Current outcome modal only accepts internal WIN/LOSS and renders the localized terminal label; it is a local state renderer, not a server outcome/settlement. No terminal recovery, idempotent settlement, immutable snapshot, or active/completed policy invariance is implemented.
- Current UI tests explicitly expect the second UP/DOWN confirmation dialog and a separate Top Up detail placeholder. They must be realigned with the final ZIP after Gate 0 GO.

Admin Winrate/outcome remains NOT IMPLEMENTED; no functional phase is authorized by this audit.


## Run 197 — current-main outcome/config source confirmation — 2026-12-15T00:58:31.084Z (Asia/Jakarta 2026-12-15, 07:58:31)

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` confirms `GET /api/health` reports `koinEngine: NOT_CONFIGURED` and `adminWinrate: NOT_CONFIGURED`.
- `GET /api/config` reports `koin.engine: NOT_CONFIGURED`, `rounds.enabled: false`, `adminWinrate.global: NOT_CONFIGURED`, `adminWinrate.perUser: NOT_CONFIGURED`, and `realExecution: false`. Market API is a separate sandbox reference; it is not an outcome source.
- No matching Koin/round/policy/winrate/settlement schema object exists in production D1. Admin Winrate, authoritative outcome, immutable policy snapshot and settlement/recovery remain NOT IMPLEMENTED on production main.
- Candidate Owner/Member auth changes do not implement or alter outcome behavior. Gate 0 remains NO-GO; no production source or data changed.


## Run 198 — current backend candidates vs final product contract (2026-12-15T08:23+07:00)

- Reopened and re-hash-verified the authoritative ZIP. Expected/computed SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Current production main remains `38c5998dcdb11eb49f3b150d4f19836ef637239c`; main Worker source blob `src/index.js` is `7223896e43dfb229afc0d0d1e7d84a41874dbd18`. Main route config still reports Koin Engine and Admin Winrate NOT_CONFIGURED, and rounds disabled. No current main Koin policy/round/settlement handlers are evidenced.
- Reviewed existing feature branch `feat/winrate-effective-round-snapshot-20261215` (50 ahead / 0 behind main). It has a full round/policy/batch/snapshot schema and server modules, but sets `FACTOR_MIN_BP=8500` in `src/koin-engine-core.js` and allows 8500 in migration 0023. This violates the authoritative README payout-factor set, whose minimum is 0.89 (8,900 bp). Its documentation also says 0.85–0.95.
- Reviewed `work/koin-ledger-core-20261214` / draft PR #58 (87 ahead / 14 behind main). Its math uses the correct factor set 0.89–0.95, but `src/winrate-service.js` rejects BATCH_QUOTA and `src/round-engine.js` returns a conflict unless distribution mode is PROBABILITY. It is therefore not a complete implementation of the locked two-mode contract.
- Older divergent feature branches also exist; none is accepted as a release candidate. PR #58 and PR #62 are open/draft. Candidate branches were not modified or merged.
- The authoritative data contract still marks supported round durations and min/max stake as BELUM DIKETAHUI; candidate constants cannot be adopted without Gate 0 source evidence.
- Production D1 remains unchanged: SELECT-only; `rows_written=0`; `changed_db=false`. No production source, Worker, D1, balance, ledger, round, settlement, user, session or secret changed.
- Evidence: `docs/gate0/evidence/run198-backend-candidate-conformance-20261215.md`.
- **Decision: NO-GO.** Candidate work is useful source material, not a compliant completed backend. Gate 0 remains mandatory before migration/API/round/ledger implementation.

## Run 200 — server-side Koin engine now present; production data remains empty

Current main and Worker v83 contain Member/Admin Koin API handlers, Global/Per User policy resolution, probability/batch outcome selection, policy version/effective-time handling, round snapshots, server-side planned outcome, idempotency handling, reservation/settlement logic and one-minute scheduled due-round recovery. D1 schema contains Koin reservation/settlement and immutability triggers. The active Worker now exposes scheduled and fetch handlers with * * * * * cron.

This is source/deployment evidence, not end-to-end acceptance. Production has zero Koin accounts, zero policy versions, zero batches, zero Koin ledger events and zero rounds. koin_policy_control has one row with global_paused=0; no active Global policy exists, so rounds remain unavailable. No Admin Winrate UI or Member Koin API integration is evidenced in src/ui.js. Outcome UI currently expects WIN/LOSS while server contract is MENANG/KALAH.

The 100.00–100,000.00 stake range is implemented in main/D1 migration 0026, but the active ZIP does not specify it; src/index.js config also advertises max 50,000. Treat this as an unapproved product-contract divergence. Gate 0 remains NO-GO. See evidence/run200-live-production-rebaseline-20261215.md.


## Run 201 — payout-factor implementation conflict

The active README requires payout factor 0.89–0.95 in 0.01 increments. Current `src/koin-engine.js` defines minimum 85 and maximum 95 percent; production `koin_rounds` CHECK after migration 0027 also allows 85–95. This is a critical source/schema mismatch. Production has zero Koin accounts, policy versions, batches, ledger events, and rounds; no end-to-end outcome acceptance exists. The Global control row is unpaused, but no active Global policy exists. Gate 0 remains NO-GO. Evidence: `evidence/run201-owner-guard-csrf-current-main-20261215.md`.


## Run 201 — source/trigger outcome and ledger verification

Source and production triggers show server-side outcome selection, immutable policy snapshot columns, materialized account balances and append-only ledger entries. `startRound()` checks existing idempotency key and payload, resolves Global/Per User policy, checks pause/configuration/provisioning/available balance, and inserts the RUNNING round. The insert trigger reserves stake and writes ROUND_RESERVED. `settleDueRounds()` selects only due RUNNING rows and conditionally changes each to SETTLED; the database trigger validates planned outcome/snapshot immutability and atomically applies account/ledger settlement. Schema terminal states are RUNNING/SETTLED and outcomes MENANG/KALAH only. Scheduled recovery plus account GET retry due rounds; no automatic refund path exists. The engine currently selects payout factors 85–95, not the authoritative 89–95. No live end-to-end acceptance exists because no Koin account, policy, ledger, or round rows exist.

## Run 202 delta — active main is not compliant with the authoritative contract

- `src/koin-engine.js` sets `MIN_WIN_PROFIT_PERCENT = 85` and `MAX_WIN_PROFIT_PERCENT = 95`; migration 0028 enforces 85–95 and total multiplier 18,500–19,500 bp. The authoritative package requires profit factor 0.89–0.95, so 85–88 are out of range.
- Migration 0028 trigger `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy and all Per User distribution modes; `koin_round_probability_only` rejects any round not PROBABILITY and any batch identifiers. The engine rejects `distributionMode`, `mode`, and `batchSize` client fields. Required BATCH_QUOTA isolation/ordering/partial accounting is therefore not implemented.
- The current Admin API exposes batch history GET only; no batch quota allocation path is present.
- Current Member UI expects WIN/LOSS in its result modal, while the engine terminal outcome contract is MENANG/KALAH.
- Stake bounds are hard-coded as 100.00–100,000.00 Koin. These bounds are not specified by the active README and remain unsupported assumptions.

Migration 0028 and the corresponding Worker code are already deployed, but no Koin accounts, policies, batches, rounds, or ledger rows exist. This does not satisfy Gate 0 or functional acceptance.


## Run 207 source/production contract comparison — 2026-12-15T13:30:08+07:00

- Current main source resolves GLOBAL and PER_USER precedence, global pause, version/effective time, and round snapshot. Source assigns outcome server-side and settles only RUNNING rows through a conditional state transition.
- Current active engine hardcodes `PROBABILITY`; production triggers reject batch mode even though `koin_policy_batches` schema exists. BATCH_QUOTA required by active ZIP is therefore **not implemented/accepted** in current production.
- Current source and production trigger use winning profit 85–95%; active ZIP requires 89–95% in 0.01 steps. Winrate is not payout factor in the intended contract, but the deployed range still conflicts.
- Production has no policy versions, policy batches, policy audit rows, or rounds, so runtime acceptance and snapshot invariance remain unproven.


### Run 207 market independence and payout/config drift — 2026-12-15 13:35 WIB

- Source-level round creation chooses outcome from server policy probability and does not use Market Reference prices; this satisfies market/outcome separation at source level.
- Current `/api/config` and `settleDueRounds()` use 85–95% profit (1.85–1.95 total multiplier). Active ZIP requires 89–95% profit (1.89–1.95 total multiplier). Production migration 0028 also enforces 85–95%; this is a critical mismatch.

## Run 209 — current main outcome/policy audit against authoritative ZIP — 2026-12-15T15:25:00+07:00

- Current main `src/koin-engine.js` lines 114–145 implements Global default, Per User override, effective_at/expiry and Global pause; resolver hardcodes `distributionMode: 'PROBABILITY'`.
- Lines 163–194 settle due rounds server-side and choose random win-profit percentage, but constants are 85–95 (total 1.85x–1.95x), not ZIP's 0.89–0.95 profit factor (total 1.89x–1.95x).
- Lines 230–271 create server-side policy snapshots and server-side MENANG/KALAH outcome sampling, but every snapshot and round is forced to PROBABILITY.
- Lines 334–354 reject Admin fields distributionMode/mode/batchSize and force PROBABILITY. No batch allocation, per-scope batch isolation, shuffled batch order or partial/rounding accounting is implemented.
- Production D1 migration 0028 triggers independently reject BATCH_QUOTA and enforce 85–95% profit. Main migration 0030 preserves these restrictions; it only expands symbols.
- Current main stake bounds 100.00–100,000.00 are not specified by the ZIP; record as unauthorized/unverified, not as accepted contract.
- Server-side outcome, policy snapshot, idempotent create and conditional settlement exist in current main source, but the active Worker v89 has older Koin engine/UI blobs. Koin tables are empty in production.
- Result: OUTCOME/POLICY/BATCH and payout contract are NO-GO against the authoritative package.

### Supplemental Member UI result contract findings — Run 209

- Source-level single bottom sheet and confirm-only POST are present: `memberKoinModalHtml('preview')` delegates to `memberKoinConfirmHtml`; direction selection updates the same sheet; POST occurs only in `submitMemberKoinRound` after the confirm button.
- The displayed payout is still 1.85x–1.95x total (85–95% profit), not the authoritative 0.89–0.95 profit range (1.89x–1.95x total).
- The confirmation disclosure is not the exact required sentence.
- `memberKoinOutcomeRecord` maps terminal MENANG/KALAH to WIN/LOSS, and render checks WIN/LOSS. This must be corrected to preserve MENANG/KALAH end-to-end.
- UI still enforces 100.00–100,000.00 stake although the ZIP contract leaves stake bounds BELUM DIKETAHUI.
- Source-level preview/confirm flow passes partially; payout/disclosure/terminal-label contract fails. See `docs/gate0/evidence/run209-main-ui-contract-audit-20261215.md`.

## Run 210 — required outcome contract vs active implementation — 2026-12-15T16:38:49+07:00

- Authoritative ZIP requires both PROBABILITY and BATCH_QUOTA; batch scopes must be isolated per GLOBAL and per user, with server-randomized ordering and remainder accounting.
- Current main resolver and policy writer force PROBABILITY. Policy writer rejects distributionMode/mode/batchSize. Production `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject non-Probability policy/rounds. Batch table and GET list exist, but batch creation/assignment engine is absent.
- ZIP payout profit factor is 0.89–0.95 inclusive in 0.01 steps. Current main and production schema use 85–95 profit / 1.85x–1.95x total. This is a critical product-contract mismatch.
- Main supports Global fallback, Per User override, effective time/expiry, global pause, policy version/audit and immutable round snapshot. Server-side outcome sampling and idempotent RUNNING→SETTLED settlement exist. These partial capabilities do not close the required batch and payout mismatches.
- Evidence: Run 209 source audit plus `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`. Gate 0 remains NO-GO.

## Run 210 — live production config contract evidence

- `GET /api/config` confirms no active Global policy and `rounds.enabled=false`; Per User capability is reported available, but no policy row exists in production D1.
- Live payout is advertised as total multiplier 1.85x–1.95x, includes stake, step 0.01. The ZIP requires profit factor 0.89x–0.95x (total 1.89x–1.95x); the lower bound is therefore wrong.
- Live stake bounds 100–100,000 Koin are not specified by the ZIP and remain unsupported configuration assumptions.
- Top Up DISABLED, closedLoop true, and realExecution false match the product boundary.


## Run 211 — fresh current-main and production contract confirmation — 2026-12-15T16:57:52+07:00

- Current main `src/koin-engine.js` hardcodes `distributionMode: 'PROBABILITY'` in policy resolution and uses 85–95% profit in settlement. This does not implement the ZIP's PROBABILITY plus isolated BATCH_QUOTA options or its 0.89–0.95 profit range.
- Production D1 trigger `koin_policy_config_only_winrate` rejects BATCH_QUOTA policy rows; `koin_round_probability_only` rejects BATCH_QUOTA rounds and batch IDs. The batch table alone is not an implementation.
- Main migration `0029_seed_global_winrate_50.sql` seeds 50.00% Global. The authoritative 11 December ZIP specifies Global as the default scope but does not specify an initial percentage. The 50.00% seed is an unsupported later assumption and cannot be treated as package-approved.
- Main migration `0028_winrate_multiplier_contract.sql` and production constraints enforce 85–95% profit; ZIP requires 89–95%. Migration `0030_koin_canonical_market_reference_symbols.sql` adds canonical symbols but does not remove probability-only restrictions.
- Decision remains **NO-GO** for round/outcome/ledger/schema/data changes.
- Evidence: `docs/gate0/evidence/run211-live-d1-worker-ci-recheck-20261215-1657wib.md`.


## Run 213 — outcome/policy contract audit — 2026-12-15T18:42:57+07:00

- Positive: Global pause blocks policy resolution; enabled/unexpired Per User overrides Global; otherwise Global applies. Effective policy versions/timestamps are copied into round snapshot. Server samples outcome using secure randomness; market price is not an outcome input. Production D1 triggers enforce immutable policy snapshots and idempotent RUNNING→SETTLED state transition; ledger updates occur atomically through triggers.
- Critical mismatch: source and production triggers hardcode PROBABILITY; `BATCH_QUOTA` is not implemented and D1 rejects it. Admin API rejects distributionMode/mode/batchSize; batch endpoint is list-only.
- Critical mismatch: source and D1 enforce profit 85–95% and total multiplier 1.85–1.95; final ZIP requires profit 89–95% and total 1.89–1.95. Migrations 0028/0030 retain the wrong range.
- Stake bounds 100–100,000 Koin and 50% Global seed are existing source/migration behavior but not specified by final ZIP; mark BELUM DIKETAHUI/unapproved. Migration 0029 is not applied in production (D1 through 0028).
- Evidence: `docs/gate0/evidence/run213-koin-trigger-outcome-contract-audit-20261215.md`. Gate 0 remains NO-GO.


## Run 213 — production schema and policy trigger cross-check — 2026-12-15T18:47:54+07:00

- Production schema declares BATCH_QUOTA fields and a `koin_policy_batches` table with quota/remainder/partial fields, but active `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject BATCH_QUOTA. No engine/API implementation was found.
- Production `koin_rounds.symbol` CHECK accepts only legacy `.vxc` symbols; canonical symbols require migration 0030 (not applied).
- Production payout fields/checks and settlement trigger enforce 85–95% profit / 1.85–1.95 total multiplier, conflicting with final ZIP's 89–95% / 1.89–1.95.
- Evidence: `docs/gate0/evidence/run213-koin-trigger-outcome-contract-audit-20261215.md`. Gate 0 NO-GO.


## Run 213 — integration test exposes payout mismatch — 2026-12-15T18:54:49+07:00

- The same Koin D1 integration test asserts 85–95% profit and 1.85–1.95 total multiplier (lines 210–213), matching current code/trigger but conflicting with final ZIP 89–95% and 1.89–1.95.
- Test passes in Actions #1310 (360/360) because it encodes the existing contract; it does not prove ZIP acceptance. Update only after Gate 0 GO.
- A/B ownership and ledger reconciliation are separately evidenced in the same test. Evidence: `docs/gate0/evidence/run213-member-ab-isolation-integration-audit-20261215.md`.


## Run 214 — live policy/outcome trigger mismatch — 2026-12-15T19:03:54+07:00

- Fresh production trigger inspection confirms the active policy and round guards reject `BATCH_QUOTA`, although the authoritative ZIP explicitly requires both `PROBABILITY` and `BATCH_QUOTA` modes with isolated batches.
- Settlement triggers still accept win-profit 85–95% / total multiplier 1.85–1.95. The final ZIP requires 89–95% / 1.89–1.95. This is a confirmed production schema mismatch, not merely a test discrepancy.
- No production Global policy, Per User policy, policy audit, Koin account, round or ledger rows exist in the fresh read-only snapshot.
- Stake bounds and initial Global percentage remain unspecified by the authoritative ZIP; current DB constraints/seed assumptions cannot be treated as approved product decisions.
- No migration or outcome mutation performed. Gate 0 remains NO-GO.
- Evidence: `docs/gate0/evidence/run214-managed-admin-enumeration-and-live-schema-20261215.md`.


## Run 214 — restore verifier confirms unresolved product-contract assumptions

- Main migration 0029 seeds a 50.00% Global policy and audit event. Active authoritative ZIP files contain no explicit 50%/5000-bp initial default; Global is the default scope, with target range 0–100%. Initial value remains BELUM DIKETAHUI.
- Main migration 0030 permits BATCH_QUOTA in table columns/checks but an active trigger rejects every non-PROBABILITY round. It also validates payout 85–95% / total multiplier 1.85–1.95, not the ZIP's 89–95% / 1.89–1.95.
- Restore verifier explicitly expects the 50% seed and migration 0030. Its source test does not run the actual snapshot workflow.
- No policy seed, D1 restore or production mutation was performed. Evidence: `docs/gate0/evidence/run214-d1-restore-workflow-review-20261215.md`.

## Run 215 — active source and production outcome contract comparison (2026-12-15T19:44:28+07:00)

- Main `src/koin-engine.js` resolves Global with Per User override and Global pause precedence, stores immutable policy snapshot, generates `planned_outcome` server-side with secure randomness, and settles only RUNNING→SETTLED. D1 triggers enforce immutable snapshots and atomic ledger settlement; scheduled recovery runs every minute and retries due RUNNING rounds after a failed update.
- The implementation hardcodes `PROBABILITY`; there is no BATCH_QUOTA allocator/order randomizer/partial-batch accounting. Production policy/round triggers reject BATCH_QUOTA. This contradicts the active ZIP, which explicitly requires both modes and isolated Global/Per User batches.
- Payout code and production D1 enforce 0.85–0.95 (total 1.85–1.95), not the ZIP's 0.89–0.95 (total 1.89–1.95).
- Main engine and migration 0026 impose 100–100,000 Koin stake bounds, not specified by the ZIP. Migration 0029 seeds Global 50%, also not specified by the ZIP. These are unapproved assumptions relative to the active package.
- Runtime `GET /api/health`: KOIN_PREVIEW, rounds disabled, Global Winrate NOT_CONFIGURED. `GET /api/config` confirms 1.85–1.95 payout and 100–100,000 stake bounds. No Koin account/round/policy rows exist in production.
- Technical recovery: failed settlement leaves the persisted round RUNNING and cron retries it; separate PENDING/PROCESSING/ERROR/RECONCILIATION records are not present. No automatic refund path was observed.
- Outcome engine remains NO-GO until source, migrations, triggers, tests and runtime are reconciled to the authoritative ZIP. Detailed evidence: `docs/gate0/evidence/run215-live-audit-20261215.md`.


## Run 216 — active outcome engine versus final ZIP (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- Deployed Worker v89 and current main source both resolve Global with Per User override and Global pause precedence, store policy snapshots, assign planned outcome server-side, and settle RUNNING→SETTLED conditionally.
- The active engine hardcodes PROBABILITY. Admin policy input rejects distributionMode/mode/batchSize, and no BATCH_QUOTA allocator, isolated batch sequence, randomized batch order, or partial-batch accounting exists.
- Production policy/round triggers reject BATCH_QUOTA. This is a direct blocker against the ZIP's mandatory PROBABILITY and BATCH_QUOTA modes.
- Payout engine and production triggers use profit 85–95% and total 1.85–1.95; ZIP requires profit 89–95% and total 1.89–1.95.
- Engine/schema enforce stake 100–100,000 Koin, but no stake minimum/maximum was found in active ZIP docs. Migration 0029's 50% initial Global seed is also not defined by the ZIP; production is currently at 0028 and has no policy versions.
- Settlement uses server-side planned_outcome, a conditional RUNNING→SETTLED update and ledger triggers. Due selection is limited to 100 rows per sweep; failed updates remain RUNNING for scheduled retry. Separate PENDING/PROCESSING/ERROR/RECONCILIATION records were not found; no automatic refund path was observed.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md.


## Run 218 — active outcome contract conflict revalidation (2026-12-15T21:27:39+07:00)

- Current main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: lines 136–139 force `PROBABILITY` and null batch size; lines 173–190 set profit to 85–95% and total multiplier to 1.85x–1.95x; round creation at lines 248–270 persists PROBABILITY; policy writes at lines 353–354 select PROBABILITY only.
- Applied migration `0028_winrate_multiplier_contract.sql` blob `424607f5f8ba7c0cb1789a495315a70882dbb9f1`: `koin_policy_config_only_winrate` disallows BATCH_QUOTA; `koin_round_probability_only` rejects any distribution mode other than PROBABILITY and any batch id/position; payout snapshot limits total multiplier to 18,500–19,500 bp.
- The active ZIP requires BATCH_QUOTA support and profit factor 0.89–0.95 (total multiplier 1.89x–1.95x). Production source/schema remain incompatible. Stake bounds 100.00–100,000.00 Koin are also not defined by the active ZIP.
- Koin schema tables are present but all queried Koin account, admin-operation, ledger, policy-version, policy-audit, batch and round counts are zero. Policy-control contains one row; its configuration was not inspected.
- Decision: NO-GO for round/outcome/ledger functional work or migration until the active ZIP contract and existing production constraints are reconciled after Gate 0.


### Run 218 follow-up 2 — policy-control pause state and latest workflow CI (2026-12-15T21:36:40+07:00)

- Read-only `koin_policy_control` schema inspection confirms columns `singleton_id`, `is_paused`, `reason`, `updated_by`, `updated_at`. The sole row has `singleton_id=1`, `is_paused=0`, empty reason; `updated_at=2026-12-15T02:12:53.627Z`. The `updated_by` field was not read. Policy versions and rounds remain zero, so this row alone is not evidence of an active winrate policy.
- Actions #1315 / run `49563720105` on PR head `0f433f7afe82caa492ea66adf7fdaa1b13849307` is confirmed SUCCESS: 30 local migrations, `npm run check`, `npm test` 363/363; production deployment SKIPPED.
- PR #102 now has a follow-up workflow safety guard: `confirm_production_export` must be true, preflight fails otherwise, and the confirmed export uses Wrangler `--skip-confirmation`. Commits: `90d7f0976e5760847898e1fe12ae3d56ba40e755`, `897782de192faac3877f8615cf80b8e9602e7b3c`.
- Current exact head `897782de192faac3877f8615cf80b8e9602e7b3c`; Actions #1316 / run `49564903747` was still IN_PROGRESS at capture, with source pack/install/local migrations complete and validation tests running. No pass claimed for this latest head yet.
- PR #102 still has 0 review submissions and 0 inline review threads; independent human review remains open. No export/restore/rollback was run.
- D1 reads remained SELECT/metadata only: `rows_written=0`, `changed_db=false`.


## Run 219 — active policy/settlement contract cross-check (2026-12-15T21:55:31+07:00)

- Production migration 0028 still forces Global PROBABILITY and null batch size; Per User cannot carry distribution/batch fields; round trigger rejects BATCH_QUOTA.
- Production settlement trigger remains 85–95% profit / 1.85x–1.95x total, while ZIP requires 89–95% / 1.89x–1.95x. Stake trigger remains 100.00–100,000.00 Koin although ZIP does not specify stake bounds.
- Migration 0029 seeds an unapproved 50.00% Global default; migration 0030 canonical symbol expansion is not applied.
- Production Koin policy versions, policy audit, batches and rounds remain zero rows. Koin policy-control singleton exists but is unpaused and does not imply an active policy.
- PR #102 Actions #1316 passes 364 tests but tests the current 85–95%, PROBABILITY-only and 50% seed implementation contract; it does not resolve the ZIP mismatch.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`. Gate 0 remains NO-GO.


### Run 219 public API configuration contract smoke (2026-12-15T21:55:31+07:00)

- Fresh `GET /api/config` returns HTTP 200, `application/json; charset=utf-8`.
- Response reports `mode=KOIN_PREVIEW`, `rounds.enabled=false`, `adminWinrate.global=NOT_CONFIGURED`, `adminWinrate.perUser=AVAILABLE`, `koin.initialProvisioning=0`, `provisioning=ADMIN_MANUAL`, `topUp=DISABLED`, `minimumPerRound=100`, `maximumPerRound=100000`, `payout.minimumTotalMultiplier=1.85`, `payout.maximumTotalMultiplier=1.95`, `payout.adminConfigurable=false`.
- The 100–100,000 stake limits are not specified by the authoritative ZIP; total multiplier 1.85–1.95 implies 85–95% profit and conflicts with ZIP 1.89–1.95 total (89–95% profit). No rounds are enabled because Global policy is not configured.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 — market independence proof (2026-12-15T22:07:31+07:00)

- Current main `src/koin-engine.js` line 205–280 validates the selected reference symbol, then generates `planned_outcome` from server-side secure random and effective policy winrate. No ticker, candle, price or order-book input is read by the inspected round creation/settlement path.
- Market Reference is therefore not the outcome source in this inspected code path. Overall outcome audit remains NO-GO because BATCH_QUOTA is rejected, payout/stake constraints conflict with the ZIP, and no active policy/round data exists in production.
- Evidence: `docs/gate0/evidence/run219-live-market-reference-20261215.md`.

## Run 220 — outcome and policy trigger recheck (2026-12-15T22:28:56+07:00)

- Production policy versions: 0; policy audit rows: 0; Koin rounds: 0. The singleton policy-control row exists and is unpaused, but no effective Global policy is persisted.
- `koin_policy_config_only_winrate` and `koin_round_probability_only` enforce PROBABILITY-only active writes and reject batch IDs/positions. The round trigger also validates the 1.85x–1.95x total-multiplier snapshot.
- Current package ZIP specifies PROBABILITY/BATCH_QUOTA and a 0.89–0.95 profit factor; the current mainline's dated 15 December amendment specifies PROBABILITY only and 1.85x–1.95x total return. The run's instruction designates the ZIP as sole authority. This unresolved authority/implementation mismatch is a critical NO-GO; no schema or outcome code was changed.
- Reservation/settlement triggers exist but cannot be considered production-accepted with zero accounts, rounds and ledger rows.
- Evidence: `docs/gate0/evidence/run220-live-identity-d1-owner-review-20261215-2228wib.md`.


## Run 221 - current main outcome resolver recheck (2026-12-15T23:31:45+07:00)

- `src/koin-engine.js:137` hardcodes `distributionMode: 'PROBABILITY'` and `batchSize: null`; current file contains no `BATCH_QUOTA` token. DB enum support does not prove engine support.
- `src/koin-engine.js:174` documents 85..95% profit and 1.85x..1.95x total return, conflicting with the final package's 89..95% profit / 1.89x..1.95x total return. Production D1 constraints independently confirm 85..95 and 18500..19500.
- No policy/round rows exist in production; no functional acceptance can be claimed. Gate 0 remains NO-GO.
- Evidence: `docs/gate0/evidence/run221-readonly-source-schema-review-20261215-2331wib.md`.


## Run 222 — active ZIP versus current-main outcome contract (2026-12-16T00:34:32.110+07:00)

- Active ZIP requires PROBABILITY and BATCH_QUOTA, with winning profit factor 0.89–0.95.
- Current main `src/koin-engine.js` hardcodes PROBABILITY and `batchSize: null`; BATCH_QUOTA is absent from the active resolver.
- Current main and production triggers use 85–95% profit / 1.85x–1.95x total, not the ZIP's 89–95% / 1.89x–1.95x.
- Production triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA. A table CHECK allowing the enum is not evidence of an active engine.
- Main migration 0026 imposes 100.00–100,000.00 stake bounds not specified by the ZIP. Migration 0029 seeds Global 50%, also not specified by the ZIP and not applied.
- Main `docs/BINER_EXECUTION_STATE.md` Run 206 says BATCH_QUOTA was removed. This conflicts with the active ZIP and is superseded by the current instruction designating the ZIP as sole authority.
- Production policy versions, audit events, batches and rounds remain empty. No functional acceptance can be claimed. Gate 0 remains NO-GO.
- Evidence: `docs/gate0/evidence/run222-public-baseline-and-contract-reconciliation-20261216-0034wib.md`.


## Run 223 — active main outcome engine vs authoritative ZIP (2026-12-16T01:31:53+07:00)

- Current main `src/koin-engine.js` resolves Global as default, active Per User as override for the session user, and Global pause before all policy resolution. These are implemented in source.
- Distribution is hard-coded to PROBABILITY. Round creation writes PROBABILITY and calculates server-side planned outcome. BATCH_QUOTA is not implemented by the active path.
- Production triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA despite the table-level enum.
- Current winning profit is 85–95%; active ZIP requires 89–95%. Current total payout is 1.85x–1.95x; active ZIP requires 1.89x–1.95x. This is a critical contract mismatch.
- Current code/migration impose 100.00–100,000.00 Koin stake limits; active ZIP does not define them. Keep them unapproved/BELUM DIKETAHUI.
- Integer-cents ROUND_UP parsing is present. Conditional RUNNING→SETTLED update plus triggers atomically apply reservation/ledger changes at the SQL statement boundary. No production Koin data exists to exercise this behavior.
- Production has no Koin accounts or policy versions, so round creation currently cannot satisfy the source's provisioning/Global-policy prerequisites.
- Decision: NO-GO for outcome/ledger/schema/provisioning changes until implementation is reconciled to the active ZIP and tested in isolated QA.
- Evidence: `docs/gate0/evidence/run223-authority-source-d1-ci-reconciliation-20261216-0131wib.md`.


## Run 224 — active resolver and trigger contract recheck (2026-12-16T02:24:53.222+07:00)

- Current main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`, line 137 hardcodes `distributionMode: 'PROBABILITY'`, `batchSize: null`; active resolver has no BATCH_QUOTA branch.
- Production triggers reject Global BATCH_QUOTA policy inserts and reject BATCH_QUOTA round inserts, even though table CHECK constraints retain enum support.
- Production settlement trigger constrains winning profit to 85–95% and total return to 1.85x–1.95x; active ZIP requires 89–95% profit and 1.89x–1.95x total return. Migration 0026 also imposes 100–100,000 Koin stake bounds absent from the ZIP.
- No production Koin accounts, policy versions, audit events, batches or rounds exist. The policy-control singleton is unpaused but does not provide an effective Global policy.
- Outcome/Admin Gate 0 remains NO-GO; no functional or schema change made.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


### Run 224 follow-up — deployed bundle corroboration

- Active Worker v89 content contains no `BATCH_QUOTA` runtime token or PR #102 Owner guard candidate markers. It matches current main critical auth function signatures; exact full source commit remains BELUM DIKETAHUI.
- Active production D1 triggers continue to reject BATCH_QUOTA and enforce the 85–95% payout contract; the ZIP's 89–95% contract is not active. No functional change or migration performed.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.



## Run 225 — live trigger and ZIP contract revalidation (2026-12-16T03:23:54+07:00)

- Production trigger `koin_policy_config_only_winrate` rejects Global BATCH_QUOTA; `koin_round_probability_only` rejects BATCH_QUOTA rounds and batch identifiers.
- Settlement trigger still validates 85–95% profit / 1.85x–1.95x total return. The authoritative ZIP requires 0.89–0.95 profit / 1.89x–1.95x total return.
- Stake trigger enforces 100–100,000 Koin; the authoritative ZIP does not specify this range, so it remains unapproved/BELUM DIKETAHUI.
- Production rows: no Koin accounts, admin operations, ledger events, policy versions/audit, batches, or rounds. No outcome acceptance can be inferred from empty production data.
- Current main amendment dated 15 December is superseded for this execution by the explicit instruction to use the 11 December ZIP as sole authority. The live code/schema mismatch remains a critical blocker.
- Evidence: [Run 225](docs/gate0/evidence/run225-live-worker-owner-d1-pr102-20261216-0323wib.md). No DDL/DML or migration performed; Gate 0 remains NO-GO.


## Run 226 — production outcome contract mismatch

- Production triggers continue to reject BATCH_QUOTA at both policy and round creation.
- Production settlement trigger still enforces 85–95% profit (1.85x–1.95x total). The authoritative ZIP requires 0.89–0.95 profit (1.89x–1.95x total).
- Current Koin engine candidate tests explicitly assert BATCH_QUOTA is absent and payout factor range remains 85–95%; this is a source/spec mismatch, not just empty production data.
- Production has no Koin accounts, policies, batches or rounds; no production outcome acceptance can be inferred.
- Evidence: [Run 226](../gate0/evidence/run226-owner-api-d1-public-20261216-0430wib.md). Gate 0 remains NO-GO.


### Run 226 authority reconciliation — BATCH_QUOTA is REQUIRED

- Active ZIP README line 172, `00_PANDUAN/02_KEPUTUSAN_PRODUK_FINAL.md` lines 67–69, and `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 46–48 explicitly require `PROBABILITY` and `BATCH_QUOTA`, with Global and each Per User batch isolated, randomized outcome order and remainder/rounding audit.
- A prior repository test says BATCH_QUOTA was retired, but it imports non-authoritative repo docs `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md` and `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` (outside the active ZIP). That test assertion is stale and must not be treated as product authority.
- Current source, migrations and production triggers still reject BATCH_QUOTA. This is a critical blocker, not an accepted product retirement.
- The same stale test suite asserts 85–95% profit / 1.85x–1.95x total; active ZIP requires 89–95% profit / 1.89x–1.95x total. It also asserts hard stake bounds 100–100,000 Koin not established in the active ZIP.
- CI #1324 green is only test-suite success, not outcome-engine acceptance. Gate 0 remains NO-GO.


### Run 226 final — stale test contract removed

- Removed the non-authoritative BATCH_QUOTA-retirement assertion from `tests/koin-engine.test.mjs`; the test had imported two repo documents outside the active ZIP.
- The new PR test file records three TODO acceptance items: BATCH_QUOTA scope isolation/order/remainder; payout 0.89–0.95 / total 1.89x–1.95x; and stake-bound reconciliation.
- Current implementation and production D1 still fail those active ZIP requirements. This is not an implementation fix; it prevents a stale test from falsely declaring BATCH_QUOTA retired.
- PR #102 head `e3157712a4aa3d0b00de11cbfb2e3529e0d2a921`; exact-head CI pending.


### Run 226 source-level outcome lifecycle recheck

- `src/koin-engine.js` current main lines 128–159: `resolvePolicy` resolves Global/Per User precedence and pause, but hardcodes `distributionMode: 'PROBABILITY'` and `batchSize: null`.
- Lines 220–280: `startRound` chooses outcome with `secureRandomInt(10000) < effectiveWinrateBp` and snapshots `distribution_mode: 'PROBABILITY'`; no batch allocator, per-scope batch pool, shuffled order or remainder accounting.
- Lines 167–184: `settleDueRounds` only transitions due `RUNNING` rounds via conditional `WHERE id=? AND status='RUNNING' AND ends_at<=?`; the DB settlement trigger applies ledger changes. The source comment and helper still use 85–95% profit / 1.85x–1.95x total, not active ZIP 89–95% / 1.89x–1.95x.
- `src/index.js` lines 735–739 schedules `settleDueRounds(env)` through `ctx.waitUntil`, and Member account/rounds/ledger reads also call the due-round sweep. This supports retry/recovery after transient failures; no technical state is converted into KALAH.
- `publicRound` omits `planned_outcome` but returns policy snapshot and terminal outcome after settlement.
- `GET /api/koin/account` embeds round totals/active/finished/wins/losses/winrate; no separate `/api/koin/stats` endpoint exists. Round list/detail and ledger endpoints all bind `user.id`.
- Outcome engine remains NO-GO until BATCH_QUOTA, 0.89–0.95 payout and policy batch snapshot/immutability are implemented and tested after Gate 0 GO.


### Run 227 — active ZIP outcome contract remains incompatible

- Re-read active ZIP README lines 119, 133 and 172 plus Admin Winrate spec lines 46–53: server payout factor is 0.89–0.95; distribution supports PROBABILITY and BATCH_QUOTA with isolated scopes, randomized batch order and remainder audit.
- Candidate `src/koin-engine.js` still hardcodes PROBABILITY and rejects distribution-mode/batch policy fields. Production triggers independently reject BATCH_QUOTA.
- Production settlement trigger remains 85–95% profit / 1.85x–1.95x total, not the required 89–95% profit / 1.89x–1.95x total.
- Removed the stale negative test assertion that treated BATCH_QUOTA absence as expected. Explicit TODO acceptance markers remain for BATCH_QUOTA, payout factor and stake-bound reconciliation. No runtime or migration change.
- No production policy versions, batches or rounds exist; current implementation cannot be accepted from schema presence alone.
- Gate 0 remains NO-GO. Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).

## Run 228 — current main and production outcome contract recheck

- Current main `src/koin-engine.js` resolver still selects active Per User over Global, but returns `distributionMode: 'PROBABILITY'` and `batchSize: null` unconditionally.
- `startRound` still determines outcome per round using `secureRandomInt(10000) < effectiveWinrateBp` and snapshots PROBABILITY. No server-side BATCH_QUOTA allocator, isolated Global/Per User batch pools, shuffled batch order or remainder/partial audit is implemented in this source.
- Current payout constants and settlement helper remain 85–95% profit; active ZIP requires 89–95%. Current source stake constants remain 100–100,000 Koin, not established as hard bounds in the active ZIP.
- Production triggers independently reject BATCH_QUOTA and enforce 85–95% profit / 1.85x–1.95x total. The table schema has batch columns but active triggers block their use.
- Terminal outcome values and conditional RUNNING→SETTLED transition remain MENANG/KALAH only; the settlement trigger moves reserved stake and writes immutable ledger entries. These behaviors are source/schema evidence, not a live production acceptance: Koin account, policy, batch, ledger and round tables are empty.
- Candidate PR #102 exact head validation passes, but its deployment check is skipped and the review endpoint is empty. No independent review or production acceptance is evidenced.
- **Outcome/Admin remains NO-GO** until BATCH_QUOTA, 0.89–0.95 payout, batch scope isolation/remainder audit, immutable snapshot and recovery acceptance are implemented and verified after Gate 0 GO.

 
## Run 231 — current source and production outcome contract (2026-12-16T06:27:18+07:00)

- `resolvePolicy` supports Global fallback and Per User override, but hardcodes `distributionMode: 'PROBABILITY'` and `batchSize: null`. `insertPolicy` rejects `distributionMode`, `mode`, and `batchSize`; no batch allocator, scope-isolated quota, randomized order or remainder/partial audit is implemented.
- `startRound` chooses outcome server-side with secure random sampling and stores a policy snapshot, but always snapshots PROBABILITY. The production round trigger also rejects BATCH_QUOTA.
- Current source and production trigger constrain winning profit to 85–95% and total multiplier to 1.85x–1.95x. The authoritative ZIP requires 0.89–0.95 profit and 1.89x–1.95x total.
- API accepts BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but the applied D1 round-symbol CHECK is still the legacy `.vxc` set; migration 0030 is pending.
- Conditional RUNNING→SETTLED update, immutable policy snapshot and ledger triggers exist. Scheduled/read-triggered due-round recovery is present, but production has no accounts, policies, ledger events or rounds to prove lifecycle/reconciliation.
- Migration 0029's 50% Global seed is not specified by the active ZIP and is not applied.
- Outcome/Admin remains NO-GO. Evidence: [Run 231](evidence/run231-live-worker-d1-api-owner-contract-20261216-0627wib.md).


## Run 232 — live trigger conformance check (2026-12-16T07:33:24+07:00)

Production D1 triggers still reject the active product contract: GLOBAL policy trigger only accepts PROBABILITY; round insert trigger rejects BATCH_QUOTA/batch fields; payout snapshot trigger expects 1.85x–1.95x total multiplier; settlement trigger permits 85–95% profit. The final package requires both distribution modes and 0.89–0.95 profit (1.89x–1.95x total). Schema presence is not implementation acceptance. No Koin accounts, policy versions, batches, ledger rows or rounds exist in production. Gate 0 remains NO-GO.


## Run 232 — current-main contract drift and pause race (2026-12-16T07:38:42+07:00)

- Current `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: `resolvePolicy()` hardcodes PROBABILITY / null batch size; `insertPolicy()` rejects distributionMode/mode/batchSize; `startRound()` reads pause at line 230 then performs an unconditional INSERT at line 262. A GLOBAL pause committed between those operations can be bypassed by a new round, including under PER_USER override.
- Current `tests/koin-engine.test.mjs` blob `c960690b375eb61b1928d817b29ac9bee36fa165` explicitly retires BATCH_QUOTA (line 275) and asserts 85–95% profit (line 68). Those 15 Dec contracts conflict with the active 11 Dec ZIP's BATCH_QUOTA and 89–95% requirements.
- Draft PR #103 contains a conditional INSERT pause guard and a synthetic race regression. CI #1330 was still running at capture. No deployment or migration.


### Run 232 CI closeout (2026-12-16T07:39:59+07:00)

The pause-race candidate in PR #103 passed exact-head Actions #1330: `npm run check` PASS and `npm test` 348/348 PASS, 0 fail, 0 TODO; production deploy SKIPPED. The production/current-main code remains unchanged until a separately reviewed merge and release. The BATCH_QUOTA and 89–95% contract mismatch remains unresolved.


## Run 232 — migration contract review (2026-12-16T07:41:41+07:00)

Migration 0030's table CHECK admits PROBABILITY/BATCH_QUOTA, but its `koin_round_probability_only` trigger rejects BATCH_QUOTA and batch fields. The same migration still validates 85–95% profit and 1.85x–1.95x total, not the active ZIP's 89–95% / 1.89x–1.95x. Current engine code also hardcodes PROBABILITY and has no batch allocation/remainder algorithm. Migration 0029 seeds Global 50% from a 15 Dec decision not present in the active 11 Dec package; initial Global default is BELUM DIKETAHUI. Neither migration is applied.


## Run 233 — active-ZIP outcome and policy recheck (2026-12-16T08:28:58+07:00)

- Current main `resolvePolicy()` applies GLOBAL default and PER_USER override but hardcodes `PROBABILITY`; current D1 policy/round triggers also reject BATCH_QUOTA. Batch allocation, randomized per-scope ordering and remainder audit are therefore not active in production.
- Server-side probability selection and immutable round snapshot validation are present. D1 settlement triggers enforce outcome = stored planned outcome and conditional RUNNING → SETTLED; however current payout implementation/schema remains 85–95% / 1.85x–1.95x rather than active ZIP 89–95% / 1.89x–1.95x.
- Current source reads GLOBAL pause before an unconditional round INSERT. PR #103 adds a same-statement pause/control-row admission condition and passed exact-head CI 348/348, but remains unmerged and unreviewed; production race remains.
- Migration 0029 seeds 50% GLOBAL without an active-ZIP default; 0029 and 0030 are not applied. Stake bounds 100–100,000 are present in source/schema but the active data/API contract leaves min/max BELUM DIKETAHUI.
- Production policy versions, batches and rounds remain empty; no live outcome acceptance can be claimed.
- Evidence: [Run 233](evidence/run233-current-source-worker-d1-ci-20261216-0828wib.md).


## Run 235 — active contract values and unresolved bounds

- Active package specifies winning profit factor `r=0.89–0.95` in 0.01 steps, so total return is 1.89x–1.95x. Current main/D1 still enforce 0.85–0.95 / 1.85x–1.95x; direct mismatch.
- Active package requires `PROBABILITY` and `BATCH_QUOTA`; current main/D1 remain PROBABILITY-only and reject BATCH_QUOTA.
- Active package UI stake presets: 250, 500, 1,000 and 2,500 Koin; other options follow server configuration. It explicitly marks minimum/maximum stake as **BELUM DIKETAHUI**. Current source's 100–100,000 hard bounds are implementation facts, not an approved product limit.
- No code, schema or D1 mutation was made for these discrepancies during Gate 0.

## Run 237 — exact production trigger and source confirmation

- Main source blob src/koin-engine.js: a7f05d48dc95c113fa9651cf179af580cceb95d2. resolvePolicy hardcodes distributionMode='PROBABILITY' and batchSize=null (line 137); startRound writes PROBABILITY into the snapshot and INSERT (lines 248, 265–270); insertPolicy sets Global mode to PROBABILITY and batchSize=null (lines 353–354).
- Main source payout constants remain MIN_WIN_PROFIT_PERCENT=85 and MAX_WIN_PROFIT_PERCENT=95 (lines 187–190); settlement comment also states 85–95% profit / 1.85x–1.95x total (line 173). Source stake bounds remain 100–100,000 Koin (line 212), while the active ZIP contract says minimum/maximum are BELUM DIKETAHUI and only establishes presets 250/500/1,000/2,500.
- Applied migration 0028 blob 424607f5f8ba7c0cb1789a495315a70882dbb9f1 and production sqlite_master independently confirm: koin_policy_config_only_winrate rejects BATCH_QUOTA; koin_round_probability_only rejects non-PROBABILITY mode, batch_id and batch_position; koin_round_validate_settlement restricts profit to 85–95% and total multiplier to 18,500–19,500 bp.
- Production D1 has the Koin schema (24 application tables, 28 migrations through 0028) but zero Koin accounts, ledger rows, policy versions, batches and rounds. Schema existence is not live lifecycle acceptance.
- Active ZIP requires PROBABILITY and BATCH_QUOTA, isolated Global/Per User batches, randomized order and remainder/partial audit; payout factor 0.89–0.95 and total multiplier 1.89x–1.95x. Current source and production triggers fail these requirements.
- Do not implement the blocked outcome/policy/schema changes before Gate 0 GO. Decision remains NO-GO. Evidence: [Run 237](evidence/run237-production-koin-trigger-owner-ci-20261216-1223wib.md).


## Run 238 — active-ZIP outcome contract versus current source/production

- Active package payout: `r=0.89–0.95` in 0.01 steps; total prize `M + (M×r)`, therefore 1.89x–1.95x total return. Current main source remains 85–95% profit and 1.85x–1.95x total multiplier; applied production triggers independently enforce the same legacy range.
- Active package requires PROBABILITY and BATCH_QUOTA, isolated GLOBAL/PER_USER batches, randomized server-side order and recorded partial/remainder/rounding. Current `resolvePolicy()` hardcodes PROBABILITY; production policy/round triggers reject BATCH_QUOTA and batch fields.
- Current source stake bounds remain 100–100,000 Koin, but the active package does not establish hard minimum/maximum; record **BELUM DIKETAHUI**. Do not treat the code constants or trigger as product authority.
- Production Koin accounts, ledger, policy versions, batches and rounds remain empty; schema existence is not lifecycle acceptance.
- These are Gate 0 blockers, not authorization to implement outcome/ledger/migration. No runtime or production data changes were made.
- Evidence: [Run 238 public pixel diff and Koin trigger report](evidence/run238-public-pixel-diff-production-koin-trigger-20261216-1341wib.md).



## Run 239 — authoritative contract reconciliation — 2026-12-16T14:25:01+07:00

- Main source has a GLOBAL/PER_USER resolver and effective-time/expiry handling, but `resolvePolicy()` hardcodes PROBABILITY and the Admin write path rejects `distributionMode`, `mode` and `batchSize`. Source: `src/koin-engine.js:114-140,334-354`.
- Per-round probability outcome selection is present in main source; BATCH_QUOTA allocation, randomized batch order, per-scope batch isolation, partial/remainder accounting and batch snapshot assignment are absent. Source: `src/koin-engine.js:217-285`.
- Winning profit is currently 85–95%, total 1.85x–1.95x; active ZIP requires profit 0.89–0.95 and total 1.89x–1.95x. Source: `src/koin-engine.js:163-190`; migrations 0027/0028/0030 retain 85–95%.
- Main tests explicitly assert that BATCH_QUOTA is retired (`tests/koin-engine.test.mjs:275-281`; integration test lines 138-142). Those tests and the 2026-12-15 product amendment/contract conflict with the active 11 December ZIP and are not valid acceptance evidence.
- Migration 0029's initial 50.00% GLOBAL seed is a 15 December assumption; the active ZIP does not specify a numeric initial GLOBAL rate. Migration 0026's 100–100,000 stake range is also absent from the active ZIP.
- Production is still at migration 0028, with zero policy/account/round rows. Migration 0030 does not implement BATCH_QUOTA and retains the payout mismatch.
- The exact ZIP was not resolvable from Library in this run; the requested SHA is recorded but was not re-hashed. See [Run 239 evidence](evidence/run239-outcome-contract-reconciliation-20261216-1425wib.md).
- Decision: **NO-GO**. Do not treat current passing CI or the 15 December amendment as a replacement for the active ZIP.

## Run 240 — source-history trace against exact active ZIP — 2026-12-16T15:29:40+07:00

- The authoritative ZIP was reopened and independently verified: SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP CRC PASS; manifest 64/64.
- Later repository drift is now traced to merged PRs/commits: PR #85 (100–100,000 stake), PR #86 (85–95% profit, migration 0027), PR #93 (PROBABILITY-only and 1.85x–1.95x total, migration 0028), PR #95 (50.00% GLOBAL seed, migration 0029), commits 33305aa3/4b5527a4 (15 Dec docs retire BATCH_QUOTA), PR #99 (Member integration and migration 0030).
- Active ZIP requires BATCH_QUOTA as well as PROBABILITY; per-scope batch isolation, randomized server order, remainder/partial/rounding audit; profit factor 0.89–0.95 and total prize 1.89x–1.95x.
- Current main resolvePolicy() hardcodes PROBABILITY, insertPolicy() rejects distributionMode/mode/batchSize, and main tests assert BATCH_QUOTA is retired. Production triggers reject BATCH_QUOTA.
- Current source/DB 85–95 payout and 100–100,000 stake limits are not active-ZIP authority. Numeric initial GLOBAL rate, batch size bounds/rounding formula, hard stake bounds, payout RNG distribution/seed and production allocation amount remain BELUM DIKETAHUI where not specified by ZIP.
- Exact test contract: [ACCEPTANCE_MATRIX_ACTIVE_ZIP.md](ACCEPTANCE_MATRIX_ACTIVE_ZIP.md). Full source/commit/SQL trace: [Run 240](evidence/run240-spec-drift-trace-20261216-1529wib.md).
- Decision remains NO-GO; no functional code, migration, policy, outcome, ledger or production mutation was performed.


## Run 241 — direct BATCH_QUOTA and payout enforcement trace (2026-12-16T16:22:51+07:00)

- Current main `src/koin-engine.js` hardcodes `PROBABILITY` and `batchSize=null` in `resolvePolicy` (114–145), rejects `distributionMode`, `mode`, and `batchSize` in `insertPolicy` (334–354), and snapshots/creates rounds as PROBABILITY with per-round probability sampling (241–271). No batch allocator, shuffled order, per-scope batch assignment, remainder/carry, partial-batch or batch-close implementation exists in the engine.
- Main tests actively assert the contrary contract: no BATCH_QUOTA allocator and rejection of batch fields (`tests/koin-engine.test.mjs:225–234`); integration expects HTTP 400 `UNSUPPORTED_POLICY_FIELD` for BATCH_QUOTA (`tests/koin-engine-d1.integration.test.mjs:137–141`).
- Schema/migration mismatch: migration 0023 contains batch-capable tables and constraints (batch_size 2–10,000, quota/remainder counters), but migration 0028 adds production triggers that make the path unusable. Actual production trigger SQL from `sqlite_master`: `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policies and any batch size; `koin_round_probability_only` rejects non-PROBABILITY rounds and non-null batch_id/batch_position.
- Payout mismatch is enforced in three layers: source `src/koin-engine.js:173–194`, migration 0027 and migration 0028 settlement trigger, plus integration test `tests/koin-engine-d1.integration.test.mjs:207–213` all use 85–95% profit / 1.85x–1.95x total. Active ZIP requires 89–95% profit / 1.89x–1.95x total.
- Production D1 remains at 28 migrations through 0028. Fresh SELECTs show zero Koin accounts, ledger, policy versions, batches, rounds and policy audit; Global pause singleton is unpaused. Migrations 0029/0030 are absent.
- Source currently enforces 100–100,000 Koin stake limits; active ZIP does not specify hard min/max. Batch size bounds/remainder formula, initial GLOBAL rate and payout RNG distribution/seed remain BELUM DIKETAHUI. Migration 0029's 50% default is not authoritative.
- All production inspection was SELECT-only; rows_written=0 and changed_db=false. No source, test, migration, Worker or D1 change was made.
- Evidence: [Run 241](evidence/run241-batch-payout-contract-audit-20261216-1622wib.md). Decision remains NO-GO.

## Run 248 — production outcome trigger contract delta (2026-12-16T22:36:10+07:00)

- Active ZIP remains authoritative and requires both PROBABILITY and BATCH_QUOTA. Production trigger koin_round_probability_only rejects every distribution_mode other than PROBABILITY and rejects batch_id/batch_position. BATCH_QUOTA is therefore not executable in production despite batch tables/columns existing.
- Active ZIP win factor is 0.89–0.95 in 0.01 increments, with total reward M + N = 1.89x–1.95x. Production settlement trigger currently allows win_profit_percent 85–95 and total multiplier 1.85x–1.95x; values 85–88% and totals 1.85x–1.88x violate the active contract.
- Production round trigger also rejects payout fields on insert and requires the current 1.85x–1.95x payout snapshot. These are deployed schema facts, not merely source comments.
- Outcome/admin acceptance remains NO-GO until the production schema/trigger and server implementation are reconciled with the active ZIP in QA and released only after Gate 0 GO.
- Production Koin rounds, accounts, ledger, policy versions, policy audit and batches remain empty; no test fixtures were inserted into production.

## Run 248 addendum — default policy and migration drift (2026-12-16T22:39:33+07:00)

- Current main migration 0029 seeds GLOBAL winrate 50.00% and writes a policy audit event. The active ZIP does not define an initial target value; only the range 0–100% and scope precedence are specified. Initial Global target must remain BELUM DIKETAHUI, and the 50% seed is not established by the active ZIP.
- Current main migration 0030 does not resolve the production BATCH_QUOTA-rejecting trigger or the 85–95% payout constraint. The production DB has not applied 0029 or 0030.
- Gate 0 remains NO-GO; no outcome, policy, or round migration may be applied before the unresolved contract is reconciled.

## Run 249 — active outcome contract versus code and production triggers (2026-12-16T23:25:40+07:00)

- Active ZIP README requires PROBABILITY and BATCH_QUOTA, isolated Global/Per User batches, immutable snapshots, and random win-profit factor 0.89–0.95 in 0.01 steps.
- Current main `src/koin-engine.js:132-143` hardcodes PROBABILITY; lines 187–190 use 85–95%; lines 334–354 reject distributionMode/mode/batchSize and force PROBABILITY.
- Deployed v89 Koin engine is an older source blob than current main; it also hardcodes PROBABILITY and 85–95%, and still accepts historical `.vxc` symbols.
- Production triggers independently reject BATCH_QUOTA and allow 85–95% / 1.85x–1.95x, not the active package's 89–95% / 1.89x–1.95x.
- Main migration 0029 seeds Global 50.00%; active ZIP does not specify an initial Global target, so 50% is BELUM DIKETAHUI and not approved by the active package. Migration 0030 changes symbols but does not fix Batch Quota or payout constraints. Neither is applied in production.
- Current code stake range is 100–100,000 Koin; active package does not define a min/max, so the production rule remains BELUM DIKETAHUI as a product decision.
- Gate 0 outcome/admin remains NO-GO; no functional changes or migration executed.
- Evidence: [Run 249 production schema/source/market audit](docs/gate0/evidence/run249-production-schema-deployed-source-and-market-audit-20261216-2325wib.md).

### Run 249 frontend policy-default and disclosure check

- Current `src/ui.js` line 4688 renders a “Default Winrate Global adalah 50.00%” notice. Active ZIP does not specify an initial value; migration 0029's 50% seed is not authorized without an active-package rule.
- Current `src/ui.js` lines 5070 and 5100 display total payout 1.85x–1.95x; active ZIP requires 1.89x–1.95x (profit factor 0.89–0.95).
- Confirmation UI at line 5100 does not display the exact required disclosure sentence with the effective percentage and source embedded in the sentence. It displays the value separately and uses shorter wording.
- No changes applied; these are source-level acceptance blockers for the post-Gate-0 implementation stage.



## Run 250 — deployed engine and policy contract verification (2026-12-17T00:36:29+07:00)

- Deployed Worker source-map confirms `src/koin-engine.js` contains no BATCH_QUOTA implementation; `resolvePolicy` hardcodes `distributionMode: 'PROBABILITY'`; `insertPolicy` rejects `distributionMode`, `mode`, and `batchSize`; `startRound` writes PROBABILITY.
- Current main source still sets `MIN_WIN_PROFIT_PERCENT = 85` and `MAX_WIN_PROFIT_PERCENT = 95`. Production D1 trigger/checks also allow 85–95%. Active ZIP requires 89–95% in 0.01 steps.
- The ZIP does not specify an initial Global percentage. Main's later migration 0029 seeds 50.00%, but this is not in the ZIP and is not applied in production. Production has zero policy-version rows; no active Global policy is configured.
- Synthetic reproduction: BATCH_QUOTA policy insert rejected with `KOIN_GLOBAL_POLICY_WINRATE_ONLY`; batch round insert rejected with `KOIN_ROUND_DISTRIBUTION_MODE_INVALID`; PROBABILITY control accepted. Payout constraints accepted 85 and 88, which the ZIP forbids.
- Admin policy source, batch accounting, outcome distribution, and payout must remain NO-GO until the active-ZIP contract is reconciled in the ordered post-Gate-0 implementation stages. No outcome or Koin data changed.


### Run 250 exact-head test-suite TODO evidence (2026-12-17T00:36:29+07:00)

The Actions #1413 validate log confirms the test suite's three explicit TODOs correspond exactly to active-ZIP outcome gaps: BATCH_QUOTA/per-scope randomization/remainder audit; payout 0.89–0.95 and total 1.89x–1.95x; and unresolved 100–100,000 Koin hard bounds. The run is green because these tests are TODO, not because the missing behaviors are accepted. No implementation or production change was made.


## Run 256 — Admin Winrate scope, pause and snapshot trace (2026-12-17T04:39:25+07:00)

- Current-main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: Global policy selection and Per User override/fallback are implemented in lines 104–145. Per User is used only when enabled and not expired; otherwise Global applies.
- Global pause is checked before either policy (114–118), so it blocks new rounds for all users including Per User overrides. Admin pause update and audit are committed in one D1 batch (433–451).
- Policy writes require reason, effective/expiry validation, version increment and actor from session; policy and audit insert are batched (334–398). Per User target must be an active verified Member (366–369).
- Round creation resolves the session user policy, snapshots versions/scope/effective time/payout rule and selects MENANG/KALAH server-side (217–281). Production trigger prevents mutation of the accepted policy snapshot during settlement; terminal outcome schema is MENANG/KALAH only.
- Critical mismatch: current resolver hardcodes PROBABILITY; policy writes reject distribution mode/batch fields; batches API is GET-only. Production triggers reject BATCH_QUOTA. Active ZIP explicitly requires both PROBABILITY and BATCH_QUOTA with isolated scopes and randomized batch ordering/remainder audit.
- Critical payout mismatch: current source and production trigger use 85–95% profit / 1.85x–1.95x total, while active ZIP requires 89–95% profit / 1.89x–1.95x total. Stake bounds 100–100,000 Koin are present in source/trigger but not established by the active ZIP.
- Production control row is unpaused; policy versions/audit and Koin operational data remain empty. SELECT-only; rows_written=0; changed_db=false.
- Decision remains NO-GO. Evidence: [Run 256](evidence/run256-admin-winrate-scope-pause-snapshot-audit-20261217-0439wib.md).


## Run 257 — Round lifecycle, recovery and settlement evidence (2026-12-17T04:42:04+07:00)

- Current `settleDueRounds()` selects due RUNNING records and conditionally updates only while still RUNNING. Production settlement trigger requires RUNNING→SETTLED, due timestamp, reserved balance, and outcome equal to the immutable server-planned outcome.
- Production settlement trigger atomically moves reserved balance, credits payout only on MENANG, and writes one ledger event; KALAH consumes stake without refund. Ledger UPDATE/DELETE are blocked. Production round/ledger/account rows are empty, so only source/schema/synthetic acceptance is evidenced.
- Cron is configured every minute; scheduled handler and Member account/round/ledger GETs retry due RUNNING rows. Temporary update failure leaves RUNNING for retry; existing tests cover concurrent settlement and retry after D1 failure.
- Terminal state is SETTLED with MENANG/KALAH only; technical failure leaves RUNNING. No refund-on-error path was found.
- Critical release blocker: production D1 has only migrations through 0028; current main includes unapplied 0029/0030. The production round symbol CHECK rejects all four current API-supported symbols. Local in-memory SQLite reproduction confirmed the constraint failure. Evidence: [Run 257](evidence/run257-round-lifecycle-recovery-and-production-schema-drift-20261217-044204wib.md).


## Run 261 — Admin Winrate UI acceptance (2026-12-17T04:49:12+07:00)

- Current `adminView()` loads users, generic audit, Koin overview and policy history. Global and Per User sliders share one Winrate tab; Audit tab is generic `/api/admin/audit`, not a dedicated Koin policy audit screen.
- Missing UI controls: Global Pause/Resume, PROBABILITY/BATCH_QUOTA mode, effective-time scheduling, Per User expiry/disable, editable policy reason, and full actor/effective-time policy audit details.
- Global default falls back to 50.00% and dashboard says 50%; active ZIP does not specify this initial value. Migration 0029 is not applied and is not authorized by active ZIP.
- UI payout copy and tests assert 1.85x–1.95x; active ZIP requires 1.89x–1.95x total.
- Admin UI coverage is partial across artboards 24–26. Evidence: [Run 261](evidence/run261-admin-winrate-ui-and-test-acceptance-audit-20261217-044912wib.md).


### Run 263 additional review — PR #103 pause race and PR #102 CSRF runtime coverage (2026-12-17T06:35:27+07:00)

**PR #103 pause race review**
- Reviewed exact head `15400886ce14569811c31be8c398e7023e9f21c5` and the `src/koin-engine.js` / D1 integration / unit-test patch.
- The round insert is now `INSERT ... SELECT ... WHERE EXISTS (SELECT 1 FROM koin_policy_control WHERE singleton_id=1 AND is_paused=0)`, so the GLOBAL pause check is evaluated in the same SQL statement as round acceptance. A missing control row fails closed; a paused row returns `KOIN_POLICY_PAUSED`.
- The local SQLite D1 integration test injects the pause after `resolvePolicy()` and immediately before the round INSERT, then verifies 503, unchanged available/reserved Koin, no persisted round and no ledger event. The unit test covers a PER_USER override while GLOBAL is paused.
- Exact-head Actions #1348 SUCCESS (348/348). No defect found in this patch review. PR #103 remains draft/open/unmerged and candidate-only; BATCH_QUOTA is not implemented by this change.

**PR #102 CSRF runtime coverage**
- Added runtime regression coverage for cross-origin Origin + Fetch Metadata, same-origin Origin paired with cross-site Fetch Metadata, and missing Origin + Fetch Metadata on a cookie-authenticated POST. Each case expects `403 CROSS_ORIGIN_FORBIDDEN` and verifies no session deletion or audit write.
- Test commit: `7390f5c539a491c852227a475b2b623372671511`; current PR #102 exact head is the same commit.
- Exact-head Actions #1484 / run `49933039320`: PENDING at report time. Previous #1480 is still in progress on superseded head `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`; no final pass is claimed.


## Run 263 — payout and distribution contract mismatch (2026-12-17T06:38:31+07:00)

- Current main `src/koin-engine.js:187-193` selects profit percentage 85–95 and total multiplier 18,500–19,500 bp; production migration 0028 enforces the same range. The active README requires 89–95% (0.89–0.95), therefore 85–88% outcomes violate the product contract. BigInt cent rounding uses ceiling and matches ROUND_UP.
- Migration 0028 trigger `koin_policy_config_only_winrate` rejects GLOBAL BATCH_QUOTA and PER_USER batch fields; `koin_round_probability_only` rejects all non-PROBABILITY rounds. Main engine hardcodes PROBABILITY. The batch table exists but has zero rows. Required isolated GLOBAL/PER_USER BATCH_QUOTA is not implemented.
- Migration 0029 (not yet applied to production) seeds Global 50.00% only when no Global policy exists; production policy versions and audit are currently zero.
- PR #103 closes the GLOBAL pause race at round insertion but does not implement BATCH_QUOTA or fix the 85–88% payout range.
- Exact D1 trigger and local synthetic SQLite evidence: [Run 263 evidence](evidence/run263-owner-bootstrap-stale-cookie-review-20261217-063025wib.md). No production writes.


## Run 264 — active ZIP / source / migration trigger reconciliation (2026-12-17T07:27:03+07:00)

- Active README line 172 and final decision document lines 67–68 require PROBABILITY and BATCH_QUOTA, isolated Global/Per User batches, randomized server order and remainder audit.
- Current main `src/koin-engine.js:187` still chooses payout profit 85–95; lines 248 and 270 hardcode PROBABILITY. Active ZIP requires 89–95% profit and 1.89x–1.95x total.
- Migration 0030 table CHECK at line 23 includes BATCH_QUOTA, but its recreated `koin_round_probability_only` trigger at lines 100–104 still rejects non-PROBABILITY mode and batch identifiers. The policy trigger from 0028 still rejects batch policy configuration. Applying 0030 alone would not enable BATCH_QUOTA.
- Active ZIP contains no 50.00% initial Global target. Migration 0029 seeds 50% with a 15 December reason; this later default is not established by the 11 December active package. Initial target is BELUM DIKETAHUI; do not treat 0029 as approved default.
- Stake bounds nuance: source/trigger currently accept 100–100,000; active WBS lists presets 250/500/1,000/2,500 and does not define hard min/max. This is unresolved, not a proven conflict.
- Exact-head PR #102 CI #1484 passed 381/384 with 3 TODO; PR remains unmerged and unreviewed. Overall Gate 0 remains NO-GO. Evidence: [Run 264](evidence/run264-pr102-ci-and-d1-contract-recheck-20261217-0727wib.md).


## Run 265 - current-main outcome contract conflict recheck (2026-12-17T08:38 WIB)

The authoritative package SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` requires both `PROBABILITY` and `BATCH_QUOTA` modes, with each GLOBAL/PER_USER batch isolated and randomized server-side. It also requires the winning profit factor `r` in the 0.89-0.95 range, step 0.01, distinct from Admin Winrate.

Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` source recheck:

- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: lines 137, 248, 270 and 353 hard-code `PROBABILITY`; line 338 rejects `distributionMode`, `mode` and `batchSize` as unsupported fields.
- `migrations/0030_koin_canonical_market_reference_symbols.sql` blob `51fbf26192e2f14c321256c55307ba8fad6dff40`: table CHECK at lines 23-24 admits both modes, but trigger `koin_round_probability_only` at lines 100-105 rejects every non-PROBABILITY round. The schema and trigger are internally inconsistent for BATCH_QUOTA.
- The same migration constrains `payout_factor_bp` and `win_profit_percent` to 85-95 at lines 30 and 38, and `total_multiplier_bp` to 18500-19500 at line 39. This does not match the active ZIP's profit factor 89-95 and total return 1.89x-1.95x.

Production remains at migration 0028, so these current-main migration definitions are not active in production. This is a critical product-contract blocker for any later functional rollout. No outcome, round, ledger, policy, schema or production data was changed.

**Decision:** NO-GO. The active ZIP remains authoritative; current-main's 15 December product amendment and PROBABILITY-only implementation do not supersede it.

## Run 266 — active Worker and main outcome-engine audit (2026-12-17T09:27:59+07:00)

Verified behavior in main src/koin-engine.js and production D1 triggers:

Implemented:
- Global pause is checked before policy resolution; a paused Global policy blocks all new rounds.
- Active/effective PER_USER policy overrides GLOBAL for one user; disabled or expired PER_USER policy falls back to GLOBAL.
- Policy writes support effectiveAt, expiresAt, enabled, reason, actor and idempotency. Policy insert + audit insert are in one D1 batch. Global pause + audit are also batched.
- Round acceptance stores a policy snapshot including scope, effective winrate, selected/global/user versions, effective time, resolved time and payout rule. Policy snapshots and policy versions are protected by immutability triggers.
- Outcome is selected server-side at round acceptance and persisted as planned_outcome; client outcome/effective winrate is not trusted.
- Round INSERT reserves stake through a database trigger. A conditional RUNNING→SETTLED update plus settlement trigger applies the ledger exactly once. Scheduled settleDueRounds and Member GET reconciliation retry due rounds from server records after refresh/reconnect/restart.
- Terminal outcome values are MENANG/KALAH; the database transition is RUNNING→SETTLED. No draw outcome is present.
- Koin amount parsing uses integer/BigInt cent arithmetic and ROUND_UP for non-zero precision beyond two decimals.

Critical mismatches with the active ZIP:
- PROBABILITY is hardcoded. Policy resolver sets distributionMode='PROBABILITY'; policy writer rejects distributionMode, mode, and batchSize; round snapshot always stores PROBABILITY. The production DB trigger koin_policy_config_only_winrate and koin_round_probability_only also reject BATCH_QUOTA. The koin_policy_batches table exists but has no rows or allocator.
- Payout profit range is **85–95%** and total return **1.85x–1.95x** in source/schema. Active ZIP requires profit factor **0.89–0.95** and total return **1.89x–1.95x**. Winrate is correctly separate from payout factor, but the payout range is wrong.
- Current Admin UI's single Winrate tab combines Global and Per User. Its Audit tab reads generic /api/admin/audit, not /api/admin/koin/audit; the required third Winrate Audit Log screen is not wired. UI does not expose the existing backend pause, effective-time, expiry, disable, reason, or mode controls. It has a 50.00% display fallback; the active ZIP does not specify initial Global 50%.
- Main README still says BATCH_QUOTA is retired and 1 Koin = Rp100; both conflict with the active 11 December ZIP. The active ZIP remains the sole authority.
- Main migration 0029 seeds Global 50%; this value is absent from the active ZIP and production has no policy versions. Do not apply it without a matching approved specification.
- Current source and DB enforce 100.00–100,000.00 Koin stake bounds; those bounds are absent from the active ZIP and remain **BELUM DIKETAHUI**.
- The active Worker v89 source map still contains the pre-main engine contract; it does not contain the canonical BTC/USDT symbol string. Production D1 migration 0028 also retains the old .vxc symbol constraint. Main's migration 0030 is required for canonical symbols but does not fix BATCH_QUOTA or payout range.



## Run 267 — outcome and Admin Winrate contract refresh (2026-12-17T10:31:26+07:00)

- resolvePolicy() checks global pause first, resolves active Global policy, then an enabled/effective/unexpired Per User override; otherwise Global applies. Accepted rounds store policy scope, version, effective rate/time and policy_snapshot_json.
- Server-side probability generates planned_outcome; client does not submit outcome or effective rate. Terminal state is RUNNING→SETTLED and terminal outcomes are MENANG/KALAH only.
- Conditional settlement plus D1 triggers apply balance/ledger changes atomically. Unique (user_id,idempotency_key) prevents duplicate creation. Scheduled Worker recovery calls settleDueRounds() every minute.
- Critical mode mismatch: active ZIP requires PROBABILITY and BATCH_QUOTA. Current main insertPolicy() rejects distributionMode/mode/batchSize and hardcodes PROBABILITY. Production trigger koin_round_probability_only also rejects BATCH_QUOTA. The batch table has no create/allocate API and is empty.
- Critical payout mismatch: source and production schema allow 85–95% profit / 1.85x–1.95x total payout. Active ZIP requires r=0.89–0.95 and total H/M=1.89x–1.95x.
- Initial Global numeric value is BELUM DIKETAHUI in the active ZIP. Migration 0029 seeds 50%, is not applied, and is not active-package authority.
- Admin UI combines Global and Per User in one tab, has no batch/pause/effective-time UI, and reads generic /api/admin/audit rather than /api/admin/koin/audit.
- PR #103 proposes an atomic Global Pause admission guard; CI #1348 passed, but the PR is draft/unmerged/unreviewed and has no production effect.
- Current tests explicitly assert 85–95 and BATCH_QUOTA retirement; green CI is not active-ZIP acceptance.


## Run 268 — exact-head acceptance gap confirmation (2026-12-17T11:30:57+07:00 (Asia/Jakarta))

- PR #102 exact-head CI #1484 / run `49933039320` reports 3 TODO tests and 0 failures. They explicitly identify: (1) BATCH_QUOTA per-scope isolation, randomized order and remainder audit; (2) win-profit factor 0.89–0.95 and total multiplier 1.89x–1.95x; (3) reconciliation of hard stake bounds with the active ZIP.
- The active ZIP data/API contract marks exact hard nominal minimum/maximum as BELUM DIKETAHUI; UI presets 250/500/1,000/2,500 Koin are not a hard-bound declaration.
- These TODOs remain unresolved and are not waived by passing CI. No round/outcome/ledger code or data was changed during this run.
- Evidence: [Run 268](evidence/run268-owner-bootstrap-pr102-review-and-live-d1-20261217-1130wib.md).


## Run 269 active Winrate/Outcome contract recheck — 2026-12-17T12:27:01+07:00 (Asia/Jakarta)

- Active ZIP requires PROBABILITY or BATCH_QUOTA, isolated GLOBAL and PER_USER batch pools, randomized server-side batch order, and per-batch remainder/partial/rounding accounting (README.md:172–176; 04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md:46–53).
- Current API source forces PROBABILITY (src/koin-engine.js:137-138, 353-354) and rejects distributionMode/mode/batchSize as unsupported fields (lines 338-339). Existing tests assert BATCH_QUOTA is retired (tests/koin-engine.test.mjs:275-281), contradicting the active ZIP.
- SQL migration 0028 rejects Global BATCH_QUOTA policy and BATCH_QUOTA round creation (migrations/0028_winrate_multiplier_contract.sql:24-31, 41-48). The table CHECK's BATCH_QUOTA value is therefore unreachable through the active trigger path.
- Active ZIP payout factor range is 0.89–0.95 in 0.01 steps (README.md:119, 133, 151). Migrations 0028 and 0030 accept 85–95; focused local QA inserted and settled a synthetic 0.88 win successfully. This is a critical payout contract mismatch.
- Migration 0030 hard-codes 100.00–100,000.00 Koin stake bounds; active contract says exact bounds BELUM DIKETAHUI. This must be reconciled before schema acceptance.
- Production Koin policy versions and policy audit rows are zero; migration 0029 is not applied. Active Admin count is 1, Owner count 0. No production policy was seeded or modified.
- No runtime code or production data was changed. Outcome/Admin acceptance remains NO-GO. See Run 269 evidence file.


## Run 270 — deployed/current source and active ZIP contract recheck (2026-12-17)

- The active ZIP still requires both PROBABILITY and BATCH_QUOTA (README.md line 172; Admin Winrate spec lines 40–53). It requires payout factor 0.89–0.95 and leaves exact stake min/max BELUM DIKETAHUI.
- Source-map comparison proves Worker v89 uses commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current main is `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Both deployed and current `src/koin-engine.js` hard-code PROBABILITY and reject mode/batchSize policy fields.
- Production migration 0028 trigger definitions reject BATCH_QUOTA and permit payout factor 85–95. Migration 0030 still hard-codes 100.00–100,000.00 Koin stake bounds; it is not applied in production.
- `tests/koin-engine.test.mjs` lines 275–281 assert that BATCH_QUOTA is retired, which conflicts with the active ZIP. Diagnostic PR #104 remains draft; CI #1510 passed 348/348 but does not close the product contract mismatch.
- Outcome/Admin remains NO-GO. No round, ledger, balance, or policy mutation was performed.


## Run 274 — active source/schema contract recheck (2026-12-17T17:31:21+07:00)

- Current main `src/koin-engine.js:136-138` always resolves `distributionMode: 'PROBABILITY'`; lines 338-354 reject mode/batchSize fields and set Global policy mode to PROBABILITY with null batch size.
- Applied production migration 0028 has `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers that reject BATCH_QUOTA policy and round inserts. The existing batch table/schema fields do not make the mode reachable.
- Production schema read confirms `payout_factor_bp` and `win_profit_percent` allow 85–95, with total multiplier 18500–19500 bp. Active package requires a profit factor 89–95 and total multiplier 1.89x–1.95x. Current tests and migrations still accept 85–88.
- Production migration ledger remains at 0028. Koin accounts, rounds, ledger, policies, batches and policy audit are all empty; no live outcome/settlement behavior can be empirically exercised.
- No functional outcome/ledger/schema code was changed. Outcome/Admin Gate 0 remains NO-GO.
- Evidence: [Run 274](evidence/run274-owner-bootstrap-pr102-deployment-binding-recheck-20261217-1730wib.md).


## Run 275 — live deployed Koin engine source recheck (2026-12-17T18:31:23+07:00)

- Live Worker `src/koin-engine.js` differs from current main. Deployed engine forces `PROBABILITY`, sets batch size null, and contains no `BATCH_QUOTA` implementation or batch-create endpoint.
- Deployed payout range remains 85–95%, not the locked 89–95%.
- Deployed round validator accepts legacy `.vxc` symbols (`XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`), not the final four canonical pairs.
- Koin operational tables are empty; live outcome/settlement cannot be empirically validated against production records. Evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — source-to-contract delta

Current main `src/koin-engine.js` line 137 resolves every effective policy as `PROBABILITY`; `startRound` rejects client fields `distributionMode` and `batchSize` (line 338+). `tests/koin-engine.test.mjs` explicitly expects BATCH_QUOTA retired (line 275+) and asserts 1.85x–1.95x payout (lines 68–72). This contradicts the active ZIP, which requires isolated GLOBAL/PER_USER BATCH_QUOTA support and payout factor 0.89–0.95 (total multiplier 1.89x–1.95x).

Main migration `0030` allows `PROBABILITY` and `BATCH_QUOTA` in the schema, but source engine does not allocate batches. Its payout constraints remain 85–95 (migration lines 30 and 38), still conflicting with the final ZIP's 89–95. Production D1 is only at migration 0028; active Worker source has zero BATCH_QUOTA markers.
 
Member API integration exists, but the Admin outcome implementation is not compliant with the final active contract. No outcome/ledger feature work is authorized before Gate 0 GO.

## Run 278 — ZIP outcome contract conformance

- Active ZIP requires both `PROBABILITY` and `BATCH_QUOTA`, with isolated Global and Per User batches.
- Current main `src/koin-engine.js` hard-codes `distributionMode: 'PROBABILITY'`, `batchSize: null`; no `BATCH_QUOTA` implementation is present in the file.
- Production D1 triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject batch mode and batch identifiers.
- Active ZIP payout profit factor is 89–95% (0.89–0.95), giving total multiplier 1.89x–1.95x. Main engine and production triggers accept 85–95% / 1.85x–1.95x, allowing 85–88% outcomes that violate the ZIP.
- Migration 0029 seeds Global 50.00%, but the active ZIP does not specify an initial Global value; migration 0029 is not applied in production.
- Source currently sets 100.00–100,000.00 Koin stake bounds; no corresponding min/max is stated in the active ZIP. Record the product bounds as BELUM DIKETAHUI rather than treating source values as approved.
- Production Koin policy/round/batch/ledger tables remain empty; no production lifecycle acceptance can be inferred from schema presence. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)

## Run 279 — active ZIP contract recheck (2026-12-17T22:25:51+07:00)

- Active README lines 119, 133, 151, 172–176 require payout factor 0.89–0.95 in 0.01 steps and both PROBABILITY and BATCH_QUOTA with isolated GLOBAL/PER_USER batches.
- Main engine blob `a7f05d48dc95c113fa9651cf179af580cceb95d2` still forces PROBABILITY and profit 85–95%; policy writer rejects distributionMode/mode/batchSize.
- Main tests blob `c960690b375eb61b1928d817b29ac9bee36fa165` explicitly retires BATCH_QUOTA and asserts 85–95%. Passing CI therefore does not prove active-ZIP conformance.
- Production triggers from migration 0028 reject BATCH_QUOTA and permit 85–88%; production is still at migration 0028.
- No outcome/round/ledger/schema code was changed. Outcome/Admin remains NO-GO.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).

## Run 279 addendum — deployed v89 outcome contract source (2026-12-17T22:28:56+07:00)

- Direct active Worker v89 bundle inspection confirms policy resolver hardcodes `PROBABILITY` with null batch size; no `BATCH_QUOTA` implementation/string exists in the deployed bundle.
- Deployed payout constants are 85–95% profit and 1.85x–1.95x total return. Active ZIP requires 89–95% profit (0.89–0.95) in 0.01 increments.
- Production D1 triggers independently confirm PROBABILITY-only and 85–95% constraints. Current main tests affirm the same incompatible contract; CI success does not satisfy the active ZIP.
- No functional engine or schema changes made.


## Run 280 — deployed outcome contract recheck

Active Worker v89 source-map confirms src/koin-engine.js resolves Global/Per User policy but hard-codes distributionMode=PROBABILITY (lines 136–138), contains no BATCH_QUOTA implementation, and uses MIN_WIN_PROFIT_PERCENT=85 / MAX_WIN_PROFIT_PERCENT=95 (lines 187–190). The active ZIP requires both PROBABILITY and BATCH_QUOTA and payout factor 0.89–0.95. Current main src/koin-engine.js has the same mismatch. Migration 0030 still installs a PROBABILITY-only trigger even though its table check retains a BATCH_QUOTA enum shape. Migration 0029 seeds 50.00% Global, a target not specified in the active ZIP.

Current main tests explicitly assert that BATCH_QUOTA is unsupported; this is implementation drift, not an acceptance pass. No production Koin policy rows or batch rows exist. Gate 0 remains NO-GO.

Evidence: evidence/run280-live-worker-source-d1-policy-isolation-20261217-2325wib.md.


## Run 280F — actual production D1 outcome enforcement

Production D1 trigger koin_policy_config_only_winrate rejects Global BATCH_QUOTA. Trigger koin_round_probability_only rejects any round whose distribution mode is not PROBABILITY or whose batch_id/batch_position is set. The same trigger requires payout snapshot total multiplier bounds 18500–19500, corresponding to the legacy 85–95% profit range. The table CHECK's BATCH_QUOTA enum is therefore not a working implementation; the triggers prohibit it. Production schema also retains legacy .vxc symbols. No production rows were written.


## Run 280H — policy precedence, pause and disable fallback tests

PR #107 SQLite D1 integration test now proves distinct values: Global 100%, Member A Per User 75%, Member B remains Global 100%; after Global changes to 0%, the Global pause blocks a new round for Member A even while its override is active; after resume and disabling the override, both accounts resolve to Global 0%. Exact-head CI #1587 passed 364/364. These are service/SQLite tests of current main behavior; active production Worker v89 and D1 triggers still lack BATCH_QUOTA and use 85–95% payout. PR remains draft/open and unmerged.

## Run 281 — active ZIP versus production outcome enforcement (2026-12-18T00:34:15+07:00)

The final ZIP requires PROBABILITY and BATCH_QUOTA, with payout factor 0.89–0.95. Production trigger `koin_round_probability_only` rejects BATCH_QUOTA; current source hard-codes PROBABILITY and legacy 85–95% payout. Migration 0030 retains that trigger. Migration 0029 seeds 50.00% Global policy, but the active ZIP does not define 50% as the initial target; initial Global value remains BELUM DIKETAHUI. Gate 0 NO-GO. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


### Run 281 — conflicting 15 December amendment closed (2026-12-18T00:34:15+07:00)

PR #105 (`fix: remove retired batch quota schema from BINER v1.1`) was confirmed open/unmerged and explicitly contradicted the active 11 December ZIP: it removed BATCH_QUOTA, changed payout to 0.85–0.95, and seeded 50.00% Global Winrate. A comment records the authoritative package SHA and conflicts; PR #105 is now CLOSED, unmerged. Its migration 0031 and product amendment were not applied. PR #107 remains draft/open, test-only A/B policy coverage, exact-head CI #1587 364/364 PASS, and is not merged. Main CI #1601 on `f607eaa` completed SUCCESS with 358/358 and production deploy SKIPPED. Gate 0 remains NO-GO. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


## Run 282 — production policy and payout mismatch (2026-12-18)

Current-main migration `0029_seed_global_winrate_50.sql` inserts a fixed Global 50.00% policy and audit event when no Global policy exists. The active 11 Dec package does not prescribe an automatic 50% default; migration 0029 is not applied to production D1. Migration `0030_koin_canonical_market_reference_symbols.sql` expands symbols to the canonical four plus legacy symbols, but retains `win_profit_percent BETWEEN 85 AND 95`, `total_multiplier_bp BETWEEN 18500 AND 19500`, and installs a trigger that rejects BATCH_QUOTA. Production D1 is still at migration 0028 and its existing triggers also reject BATCH_QUOTA and enforce the old payout floors. No policy rows exist in production. Gate 0 remains NO-GO.


## Run 283 — live trigger and initial-policy contract recheck (2026-12-18)
- `koin_policy_config_only_winrate` rejects Global modes other than PROBABILITY and any non-null batch size.
- `koin_round_probability_only` rejects non-PROBABILITY rounds, batch IDs/positions, and requires payout snapshot total multiplier 18500–19500 (legacy 85–95% profit).
- Migration 0029 seeds 50.00% Global policy and an audit event; it is not applied in production. The active ZIP does not specify an initial Global target, so this seed is not accepted as a requirement.
- PR #111 adjusts the restore verifier to report NOT_CONFIGURED when no Global policy exists and reject the unapproved 50% seed. Local isolated tests 6/6 PASS; exact-head CI was pending at capture.
- Gate 0 remains NO-GO; no outcome or policy implementation changes were made.


## Run 284 outcome contract recheck — 2026-12-18 03:33 WIB
- Current main policy resolution and insert path remain PROBABILITY-only; production triggers reject BATCH_QUOTA. The active ZIP requires both PROBABILITY and BATCH_QUOTA with isolated scopes.
- Main and production constraints still permit 85–95% win profit / 1.85x–1.95x total; active ZIP requires 89–95% win profit / 1.89x–1.95x total.
- Migration 0029's 50.00% Global seed is absent from active ZIP decisions and is not applied in production. Migration 0030 adds canonical symbols but retains Probability-only and old payout constraints. Nominal min/max are BELUM DIKETAHUI in the active ZIP, while source/migration set 100–100,000 Koin.
- Settlement's conditional state transition is idempotent; batch quota, remainder accounting and pause/create atomicity remain unproven/non-conforming. See [Run 284 evidence](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Run 285 — active outcome/payout implementation conformance (2026-12-18T04:23:47+07:00)

- Main `src/koin-engine.js` resolves every policy with `distributionMode: 'PROBABILITY'` and `batchSize: null` (around lines 136–137); round creation persists `PROBABILITY` (around lines 248–270). The source rejects client-supplied `distributionMode`/`batchSize` as unsupported (around lines 338–355).
- Main settlement chooses `winProfitPercent` from 85–95 (around lines 173–190). The production D1 triggers `koin_policy_config_only_winrate`, `koin_round_probability_only`, and `koin_round_validate_settlement` enforce the same Probability-only / 85–95 / 1.85x–1.95x contract.
- Main migration `0029_seed_global_winrate_50.sql` inserts an initial Global 50.00% policy and audit event. The active ZIP's root README, Master Plan, final product decision, 11-Dec revision and Admin Winrate spec do not specify a 50% initial target; the initial Global percentage remains BELUM DIKETAHUI. Migration 0029 therefore introduces an unsupported default.
- Migration `0030_koin_canonical_market_reference_symbols.sql` adds a table CHECK that mentions BATCH_QUOTA, but its recreated `koin_round_probability_only` trigger still aborts unless mode is PROBABILITY and batch fields are NULL. The table constraint alone does not make BATCH_QUOTA executable.
- Production D1 remains at migration 0028, so migrations 0029/0030 are not applied there. No migration was run in this audit.
- Gate 0 remains NO-GO for outcome, policy, payout, ledger, round or schema changes.


## Run 286 — active ZIP vs migration 0029 / live trigger evidence — 2026-12-18T05:29:04.429+07:00
- Active README and 11 December decision/spec documents define GLOBAL as the fallback scope and target range 0–100%; no numeric initial Global target is specified.
- Current main migration 0029 previously inserted 50.00% Global policy plus an audit row when an active Admin/Owner existed. The restore verifier rejects that row as `UNSPECIFIED_GLOBAL_POLICY_SEED`; the restore workflow applies local migrations before running the verifier. This was a reproducible source-level contradiction.
- Candidate PR #113 replaces migration 0029 with an executable no-op and adds static + local-D1 regression tests. Candidate CI #1679 is queued; no pass is claimed.
- Live production trigger `koin_policy_config_only_winrate` permits only PROBABILITY policy mode; `koin_round_probability_only` rejects BATCH_QUOTA and hard-codes 85–95% win-profit / 1.85x–1.95x payout. Active ZIP requires BATCH_QUOTA and 89–95% win-profit. NO-GO remains.


### Run 286 Admin initial-state correction candidate — 2026-12-18T05:35:42.084+07:00
- Candidate PR #113 removes the Admin UI's hard-coded “default awal 50.00%” label and dashboard notice. When no effective Global policy exists, the UI shows “Belum dikonfigurasi”; the first Global policy requires an explicit Admin slider interaction.
- Per User slider is disabled until an effective Global policy exists, matching the current resolver's fail-closed behavior when Global is absent.
- Regression tests now assert the no-default UI and a no-seed migration. Exact-head CI #1686 is in progress; this correction is not yet accepted/merged.
- Separate unresolved product mismatch: current Admin UI and payout logic still describe 1.85x–1.95x total payout (85–95% profit), while the active ZIP requires 89–95% profit (1.89x–1.95x total). BATCH_QUOTA is also rejected by live triggers. Gate 0 remains NO-GO.


## Run 287 — active ZIP conformance and first-Global slider regression — 2026-12-18T06:31:48+07:00

- Current main `src/koin-engine.js` still hardcodes `PROBABILITY` and `batchSize: null` for resolved policy and round snapshots; Global policy insertion also sets PROBABILITY only.
- Current main settlement chooses 85–95% profit (1.85x–1.95x total). Live production triggers enforce the same limits and reject BATCH_QUOTA. The active 11-Dec ZIP requires both PROBABILITY and BATCH_QUOTA, isolated by scope, and a 0.89–0.95 profit factor (1.89x–1.95x total).
- Migration 0030 mentions BATCH_QUOTA in a table CHECK but reinstalls a trigger that rejects it. It is unapplied in production and does not resolve the contract mismatch.
- The ZIP's data contract leaves numeric stake min/max BELUM DIKETAHUI; current main's 100–100,000 Koin bounds are implementation values, not an approved ZIP requirement.
- PR #113 removes the unsupported 50% default seed and changes the UI to “Belum dikonfigurasi” until explicit Admin selection. This candidate is draft/open/unmerged.
- Run 287 found a first-Global slider bug in PR #113: input handling cleared the unconfigured flag before the pointerup check, preventing the first policy submission. Source fix `f82a051f12de0e65e3695af7357b9c2dcb951b28` removes the premature reset and pointer-only path; a regression test was added in `tests/admin-winrate-slider.test.mjs` and corrected at head `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`. The existing delegated range change handler submits for pointer and keyboard commits.
- Prior PR #113 head `9c830e5` passed CI #1686 with 376/376 tests. Current exact-head CI #50183500595 completed SUCCESS with 377/377 tests; the new initial-Global slider regression test passed; deployment was SKIPPED.
- Gate 0 remains NO-GO. No production policy, outcome, round or ledger implementation was changed.
- Detailed evidence: [Run 287](evidence/run287-live-d1-worker-rollback-pr113-slider-public-recheck-20261218-0631wib.md).



## Run 288 — current-main and live-trigger conformance refresh — 2026-12-18T07:28:24+07:00
- Current main `src/koin-engine.js`: lines 136–138 force `PROBABILITY` and null batch size; lines 173 and 187–190 enforce 85–95% win-profit and 1.85x–1.95x total payout; lines 248–270 persist PROBABILITY-only policy snapshots; lines 353–354 create Global PROBABILITY policy with null batch size.
- Current main migration `0030_koin_canonical_market_reference_symbols.sql`: lines 100–104 reinstalls a PROBABILITY-only round trigger; lines 171–174 enforce 85–95%. Its table CHECK mentions BATCH_QUOTA, but the trigger rejects it.
- Live production D1 at migration 0028 has matching PROBABILITY-only and 85–95% enforcement. This conflicts with the authoritative ZIP's BATCH_QUOTA support and 89–95% profit range. Migration 0030 alone does not close the mismatch.
- PR #113 exact-head CI #50183500595 passed 377/377; deploy job SKIPPED. This validates only the migration 0029/Admin initial-state candidate, not the outcome contract.
- Gate 0 remains NO-GO for functional outcome/round/ledger/schema work. See [Run 288 evidence](evidence/run288-pr113-ci-v88-deployment-live-d1-20261218-0728wib.md).


## Run 289 — deployed and current-main outcome contract recheck — 2026-12-18T08:34:14+07:00
- Active Worker v89 source map exactly matches commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; bundle contains legacy `.vxc` symbols and lacks BATCH_QUOTA, canonical symbols, and the 0.89 factor marker. The v89 contract is the 15-Dec 1.85x–1.95x version.
- Production D1 triggers reject BATCH_QUOTA even though a table CHECK enumerates the mode; settlement trigger enforces 85–95% win profit and 1.85x–1.95x total payout. Current main engine lacks BATCH_QUOTA and 89–95% payout bounds.
- PR #81 contains an earlier Koin engine candidate with BATCH_QUOTA and 0.89–0.95 intent, but its branch is 38 commits behind current main and remains Draft/open. Its historical CI #1152 is not current-main acceptance; no merge/deploy occurred.
- No active Global/Per User policy rows exist in production, and no Koin account, ledger or round rows exist. Gate 0 remains NO-GO. See [Run 289 evidence](evidence/run289-live-worker-v89-source-owner-secrets-d1-timetravel-20261218-0834wib.md).


## Run 289 — server-side outcome and lifecycle source recheck — 2026-12-18
- Current main `resolvePolicy()` applies active PER_USER override when present, otherwise GLOBAL; it returns paused when the global control is paused. The policy snapshot records scope, policy versions, effective time, resolution time and payout rule.
- Current main `startRound()` validates the canonical ZIP symbols and 15/30/45/60/300-second durations, stores server-computed `planned_outcome` using `secureRandomInt(10000) < effectiveWinrateBp`, and persists an immutable policy snapshot. The market ticker is not used in outcome selection.
- `settleDueRounds()` processes due RUNNING records and conditionally updates them to SETTLED; D1 triggers atomically write the settlement ledger event. Terminal outcomes are MENANG/KALAH only; current status column is RUNNING/SETTLED only.
- Distribution is hard-coded to PROBABILITY with `batchSize=null`; Admin policy writes reject distributionMode/mode/batchSize; live D1 triggers reject BATCH_QUOTA. Batch tables exist but no active batch engine path is proven.
- Win-profit selection remains 85–95%, total multiplier 1.85x–1.95x; required 89–95% is not implemented. No payout-factor input is accepted from Admin, and Winrate is not used as payout factor.
- Technical statuses (pending/processing/disconnected/reconciliation) are not separate persisted round states in current schema; recovery semantics beyond persisted RUNNING/SETTLED record remain BELUM DIKETAHUI. Active/completed policy snapshot invariance is enforced by settlement trigger for the fields listed there.

## Run 292 — exact migration trigger conformance — 2026-12-18

- `migrations/0028_winrate_multiplier_contract.sql`: line 29 rejects GLOBAL BATCH_QUOTA; line 44 rejects BATCH_QUOTA rounds; lines 102 and 105 enforce 85–95% profit / 1.85x–1.95x total.
- `migrations/0029_seed_global_winrate_50.sql`: lines 1, 4 and 6 seed a 50.00% Global policy based on a 15-Dec decision. The active 11-Dec ZIP does not define an initial numeric Global value; do not apply this seed as active authority.
- `migrations/0030_koin_canonical_market_reference_symbols.sql`: lines 9–10 add canonical symbols while retaining legacy `.vxc`; line 104 recreates the PROBABILITY-only round trigger and line 171 keeps the 85–95% payout constraint. Applying 0030 alone does not implement the active ZIP's BATCH_QUOTA and 89–95% requirements.
- Draft PR #104's in-memory SQLite regression harness, rebased onto current main, reproduces BATCH_QUOTA policy/round rejection and confirms that 0.88 is accepted by the current 85–95% constraint. Exact-head Actions #1733 passed full local migration history and 375/375 tests; deploy skipped.
- No production policy, round, outcome, or ledger rows were created. Gate 0 remains NO-GO. Evidence: [Run 292](evidence/run292-local-d1-contract-and-v88-restore-refresh-20261218-1131wib.md).


## Run 294 — active ZIP versus live outcome/policy implementation — 2026-12-18T13:37:46+07:00

- Active ZIP requires `PROBABILITY` and `BATCH_QUOTA`, with isolated Global and per-user batches, server-side shuffled order, and residual/partial/rounding audit.
- Production migration 0028 triggers and current main `src/koin-engine.js` reject BATCH_QUOTA; request fields `distributionMode`, `mode`, and `batchSize` are rejected. Only Global PROBABILITY is persisted.
- Active ZIP payout factor is 0.89–0.95 (89–95%). Current main and production trigger permit 85–95%, with total multiplier 1.85x–1.95x. This is a critical contract mismatch.
- Current main source enforces 100–100,000 Koin stake bounds; active ZIP data contract says nominal min/max remain BELUM DIKETAHUI. These bounds are not evidenced as an approved final decision.
- Current main migration 0029 creates an initial 50% Global policy when an active Admin exists. The active ZIP does not specify a numeric seed; current restore verifier rejects this exact row. Draft PR #113 contains a no-seed correction but remains unmerged.
- The v88/v89 settlement write-shape difference is now reproduced in local QA PR #115 (379/379 CI). No production outcome, ledger, policy, round or balance was changed. See [Run 294](evidence/run294-live-owner-d1-rollback-public-20261218-1337wib.md).


## Run 294 follow-up — Global seed correction merged (2026-12-18T13:41:21+07:00)

- PR #113 was marked ready and squash-merged to main as `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0`.
- The merge removes the unspecified `global-winrate-default-50-20261215` seed, preserves migration slot 0029 as `SELECT 1`, and changes Admin Winrate UI to show `Belum dikonfigurasi` until an authorized Admin explicitly creates Global policy. It also adds local D1 regression coverage with an active synthetic Admin.
- The PR diff touched only the Admin Winrate section of shared `src/ui.js`, migration 0029 and related tests; no public/auth route or component was changed. PR exact-head Actions #1694 passed 377/377 (0 failed/skipped); production deploy was SKIPPED.
- Main push Actions #1744 (`50241883548`) was queued/in progress at this capture. The deploy workflow only runs production deployment on explicit `workflow_dispatch` with Gate 0 GO, backup/restore evidence and rollback acceptance; this merge did not deploy.
- Production D1 remains at migration 0028; migration 0029 was not applied. No production Worker, D1, balance, ledger, round, settlement, user, session or secret changed.
- PR #115 rollback regression was updated to use the new no-op migration filename at head `40e8ff1e195132a7317078e3e6db3060bd495fe7`; exact-head Actions #1745 was in progress at capture.
- The 50% seed mismatch is closed in main source, but restore rehearsal remains unverified because the GitHub Actions Cloudflare token secret availability is BELUM DIKETAHUI and the current restore workflow has not been dispatched. BATCH_QUOTA/payout, Owner custody, v88 rollback, market/public/Member acceptance remain critical blockers.


## Run 295 — active Worker and live trigger conformance (2026-12-18T14:27:08+07:00)

- Active Worker version 89 / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` was re-read from Cloudflare. Active bundle markers show PROBABILITY-only behavior, no BATCH_QUOTA marker, and the 85% payout lower bound marker; this matches current main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2` lines 138, 173, 187–190, 338 and 354.
- Live D1 trigger query confirms `koin_policy_config_only_winrate` rejects Global non-PROBABILITY policies and `koin_round_probability_only` rejects BATCH_QUOTA rounds. Settlement trigger enforces `win_profit_percent BETWEEN 85 AND 95` and total multiplier 18500–19500 bp. This is direct production schema evidence, not only migration-source inference.
- Live D1 round table still restricts symbols to legacy `.vxc` values; canonical four-symbol migration 0030 is not applied (production history ends at 0028).
- The active ZIP requires both PROBABILITY and BATCH_QUOTA with isolated Global/Per User batches and payout factor 89–95%. Therefore outcome distribution, payout bounds and canonical symbol schema remain critical **NO-GO** blockers.
- No policy, outcome, round, settlement, ledger or balance mutation occurred. Evidence: [Run 295](evidence/run295-profile-ab-d1-worker-live-20261218-1427wib.md).


## Run 297 — current-main Koin runtime and production-trigger recheck (2026-12-18T15:42+07:00)

- Current `main` source re-read: `src/index.js` imports `handleKoinRequest` and `settleDueRounds` from `src/koin-engine.js`; after resolving the session user, the API router calls `handleKoinRequest`. The Admin Koin namespace uses `requireKoinAdminUser` for `/api/admin/koin/`.
- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2` confirms:
  - Global pause is checked before policy selection; active Per User policy overrides Global, otherwise Global applies; schedule/expiry are evaluated at resolution (`114–143`).
  - Distribution is hard-coded to `PROBABILITY`, with `batchSize=null` (`136–140`). Admin policy writes reject `distributionMode`, `mode`, and `batchSize` (`338–354`). No BATCH_QUOTA allocator/shuffler is present in this active source path.
  - Round outcome is selected server-side from the effective winrate and stored in a policy snapshot (`241–271`); round create uses authenticated `user.id` plus `Idempotency-Key` (`217–225`).
  - Settlement chooses the profit component from 85–95% (`163–194`), not the required 89–95%; winrate and payout factor remain separate.
  - Policy version/audit writes are batched (`383–397`); settlement uses a conditional RUNNING→SETTLED update (`178–185`).
- Applied production migration `0028_winrate_multiplier_contract.sql` blob `424607f5f8ba7c0cb1789a495315a70882dbb9f1` explicitly rejects non-PROBABILITY Global policies (lines 23–37), rejects BATCH_QUOTA rounds (39–64), and constrains win-profit to 85–95% and total multiplier to 1.85x–1.95x (lines 4–10, 66 onward).
- The source and live schema therefore confirm a working Koin runtime foundation, but **BATCH_QUOTA and the 89–95% payout contract remain critical NO-GO mismatches**. Current source also hard-codes stake bounds 100–100,000 Koin (`196–198`); the active ZIP data contract leaves nominal min/max BELUM DIKETAHUI, so those bounds are not established as approved product requirements.
- Production D1 remains empty for Koin accounts, ledger, rounds, policies, batches and policy audit; no live QA round was created. The live D1 SELECT returned `rows_written=0`, `changed_db=false`.
- No code, policy, round, outcome, settlement, balance, session, user, secret, Worker or production D1 change was made.



## Run 299 follow-up — deployed policy/outcome trigger recheck (2026-12-18T17:30:25+07:00)

- Re-read current main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: lines 136–137 force PROBABILITY; lines 189–190 and 248–253 use total multiplier 18500–19500 (1.85x–1.95x); lines 338–340 reject client distribution mode/batch fields; line 353 persists Global as PROBABILITY.
- Current main migration 0028 blob `424607f5f8ba7c0cb1789a495315a70882dbb9f1` constrains profit percent 85–95 and adds a trigger that rejects non-PROBABILITY rounds and batch IDs/positions (lines 39–47).
- Main migration 0030 blob `51fbf26192e2f14c321256c55307ba8fad6dff40` allows BATCH_QUOTA in the table CHECK (lines 23, 44–45) but recreates the PROBABILITY-only trigger (lines 100–107) and retains total multiplier 18500–19500 (lines 118–122, 173–178). It does not make BATCH_QUOTA operational or satisfy the ZIP payout range.
- Production D1 `sqlite_master` SELECT confirms active `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers. The deployed triggers enforce Global PROBABILITY, reject batch IDs/positions, and require 18500–19500 multiplier snapshot bounds. Read-only metadata: `rowsWritten=0`.
- Active ZIP requires BATCH_QUOTA with isolated Global/Per User batches and profit factor 0.89–0.95. **Outcome/Admin remains NO-GO**; do not treat migration 0030 as a conformance fix.
- Evidence: `evidence/run299-outcome-policy-contract-drift-20261218.md`.


## Run 299 follow-up — UI payout/stake/disclosure mismatch (2026-12-18T17:30:25+07:00)

- Current Member UI `memberKoinCanStart` line 4879 allows 100–100,000 Koin; current engine tests assert 100,000 maximum. Active ZIP maximum is 50,000.
- Member confirmation line 5093 and Admin Winrate panel lines 4678–4687 state total multiplier 1.85x–1.95x including stake. Active ZIP defines profit factor 0.89–0.95 and total prize 1.89x–1.95x. Current engine tests assert 85–95% profit/1.85x–1.95x total.
- Confirmation sheet shows effective rate/scope in a separate row but does not render the exact required disclosure sentence including the account's effective rate and GLOBAL/PER USER source. This remains an acceptance mismatch.
- Current Member UI/engine tests also assert the superseded bottom navigation order and PROBABILITY-only contract; no code changes made during Gate 0.
- Evidence: `evidence/run299-member-ui-api-route-map-20261218.md`.


## Run 299 follow-up — Admin Winrate UI/API controls (2026-12-18T17:30:25+07:00)

- Backend accepts `effectiveAt`/`expiresAt` and writes policy version, actor, reason and audit; Global pause endpoint exists and blocks new rounds. However the Admin UI has no effective-time/expiry inputs, no editable reason field (hidden fixed strings only), and no Koin pause control/API call.
- Admin UI has one Winrate tab containing Global and Per User sliders plus history tables, not three distinct Winrate screens. It advertises total multiplier 1.85x–1.95x including stake, which conflicts with the active ZIP profit factor 0.89–0.95.
- Engine forces PROBABILITY and exposes only GET batches; no BATCH_QUOTA allocation/creation endpoint exists. Current tests explicitly assert BATCH_QUOTA retired, which conflicts with the active ZIP.
- Evidence: `evidence/run299-admin-winrate-controls-audit-20261218.md`. Admin Winrate remains NO-GO.


## Run 300 — live engine/schema conformance refresh (2026-12-18T17:58:31+07:00)

- Current main src/koin-engine.js blob a7f05d48dc95c113fa9651cf179af580cceb95d2 forces PROBABILITY, uses total multiplier bounds 18500–19500, and does not create or allocate BATCH_QUOTA batches. Production triggers independently enforce the same restrictions.
- Active ZIP requires PROBABILITY and BATCH_QUOTA, with Global and each Per User batch isolated, and profit factor 0.89–0.95. Production/current-main contract remains incompatible; Gate 0 outcome/Admin = NO-GO.
- Migration 0030 on main (blob 51fbf26192e2f14c321256c55307ba8fad6dff40) permits BATCH_QUOTA in a table CHECK but recreates the PROBABILITY-only trigger and 18500–19500 payout snapshot bounds; do not treat it as operational BATCH_QUOTA support.
- Stake limit correction: the active ZIP has no explicit min/max stake amount. Previous report text claiming a final 50,000 maximum is unsupported by the active package. Current source's 100–100,000 bounds are observed behavior; approved limits remain BELUM DIKETAHUI.
- Production Koin account/ledger/round/policy rows remain zero; no live round or settlement was exercised. Evidence: evidence/run300-live-d1-worker-source-recheck-20261218-1758wib.md.


## Run 300 — three Admin Winrate artboards versus active UI/API/tests (2026-12-18T17:58:31+07:00)

- Active mockups 24/25/26 require distinct Global, Per User and policy Audit Log screens. Current src/ui.js adminView() has one combined Winrate panel with both sliders and a generic Audit Log panel; the UI has no mode/batch selector, effective-from/until, pause control, projection preview, Per User enable/disable toggle, member search, explicit save, or editable reason.
- Backend exposes effectiveAt/expiresAt/reason/enabled and Global pause plus Koin audit GET, but policy writes reject distributionMode/mode/batchSize and force PROBABILITY with batchSize=null. UI calls generic /api/admin/audit, not /api/admin/koin/audit or /api/admin/koin/pause. Batch endpoint is GET-only; no allocator/create path is present.
- Tests assert the old contract: admin-winrate-slider.test.mjs covers sliders only; koin-admin-ui.test.mjs asserts 1.85x–1.95x; koin-engine.test.mjs line 275 explicitly retires BATCH_QUOTA. These tests are green but incompatible with the active ZIP's BATCH_QUOTA and 0.89–0.95 profit factor.
- Admin Winrate 3-screen acceptance remains NO-GO. Evidence: evidence/run300-admin-winrate-3-screen-acceptance-20261218.md.


## Run 300 — server outcome and technical recovery audit (2026-12-18T17:58:31+07:00)

- Outcome is selected server-side at round creation from effectiveWinrateBp and stored as planned_outcome; policy snapshot is immutable. Settlement after ends_at uses that stored server record, not Market Reference.
- Settlement concurrency guard and D1 triggers prevent duplicate settlement; integration tests prove a transient write failure leaves RUNNING, concurrent retries settle once, repeated settle returns zero, and ledger balances reconcile.
- Critical unresolved: database stores only RUNNING/SETTLED technical lifecycle. Cron and Member GET reads call settleDueRounds for due RUNNING rounds. The active ZIP requires error/timeout/disconnect/restart/reconciliation to remain technical and recover from server state without automatic settlement/refund. Current implementation does not explicitly model those technical states or test their recovery; due-time auto-settlement may be compatible only if server record is authoritative, but this is BELUM TERBUKTI.
- Payout range remains 85–95% profit, not 89–95%. Evidence: evidence/run300-round-recovery-settlement-audit-20261218.md.

## Run 303 — live D1 trigger verification

- Production koin_policy_config_only_winrate trigger permits Global PROBABILITY only; BATCH_QUOTA is rejected despite the table enum and batch table existing.
- koin_round_probability_only rejects non-PROBABILITY rounds and requires the old 1.85x–1.95x payout snapshot. Settlement trigger enforces 85–95% win profit and exact old multiplier arithmetic.
- The trigger set permits only planned_outcome MENANG/KALAH and RUNNING→SETTLED; no durable technical state/reconciliation state is represented in koin_rounds. Due-round settlement can therefore convert an unresolved RUNNING record into the preplanned outcome.
- Admin Winrate runtime and D1 trigger contract do not satisfy active ZIP's BATCH_QUOTA, 0.89–0.95 profit factor, 50,000 Koin maximum, or technical recovery requirements. Outcome/Admin remains NO-GO.
- Evidence: evidence/run303-api-transport-regression-20261218.md.

## Run 303 authority correction — initial Global Winrate

- Active ZIP defines GLOBAL as the default scope and PER_USER as an override, but no active package document specifies a numeric initial Global target (including 50.00%).
- Initial Global percentage is BELUM DIKETAHUI. Main migration 0031's 50.00% seed is unsupported by the active ZIP and must not be treated as an approved product default.
- If no Global policy is configured, round readiness must remain unconfigured/disabled until an Admin configures an approved policy; do not invent a numeric seed.
- Evidence: evidence/run303-active-zip-contract-reconciliation-20261218.md.


## Run 308 — active ZIP vs live outcome contract (2026-12-18T22:24:00+07:00)

- Active ZIP requires both PROBABILITY and BATCH_QUOTA; Global and each Per User batch are isolated. It requires random win-profit factor 0.89–0.95, making total prize 1.89x–1.95x including stake.
- Current main `src/koin-engine.js` still returns PROBABILITY at lines 137/248 and rejects `distributionMode` / `batchSize` at lines 347–362. Current source uses 85–95% win-profit and 1.85x–1.95x total at lines 173–190. Migration 0033 retires batch writes; migration 0028 and live D1 triggers also reject batch rounds.
- Live `koin_policy_versions` schema can store BATCH_QUOTA, but trigger `koin_policy_config_only_winrate` rejects Global batch; trigger `koin_round_probability_only` rejects batch rounds. This is a verified critical mismatch, not a documentation-only concern.
- Active non-archive package search found no initial Global numeric value, no 50% seed, and no stake minimum/maximum. Those remain BELUM DIKETAHUI. Production's 100–100,000 Koin trigger bounds are existing DB constraints, not approved active-package limits.
- No production outcome, ledger, round or balance was changed.



## Run 311 — payout and Winrate semantic correction (2026-12-19T01:38:10+07:00)

The active ZIP has two independent parameters:

- Admin Winrate (0–100%) controls the server-side distribution of MENANG/KALAH.
- After a MENANG outcome only, the server selects a profit factor `r=0.89–0.95` in 0.01 steps. `N=M×r`; `H=M+N`. This yields a total prize of 1.89x–1.95x including the stake.

Therefore 85–95% is not Winrate. Any old source value expressed as 85–95% must be classified by its code/data field and payout formula; it cannot be treated as the outcome probability. Current main/production payout constraints remain a contract mismatch and require source/schema reconciliation after Gate 0, not an inferred product amendment.

The ZIP also requires both `PROBABILITY` and `BATCH_QUOTA`, with isolated Global and Per User batch scopes. The numeric initial Global seed and fixed stake min/max are not specified by the package and remain BELUM DIKETAHUI. Evidence: `docs/gate0/evidence/run311-owner-zip-authority-20261219.md`.



## Run 311 follow-up — exact source fields prove Winrate is not payout factor (2026-12-19)

- `src/koin-engine.js:83` derives `effectiveWinrate` from `effective_winrate_bp`.
- `src/koin-engine.js:94-95` exposes `win_profit_percent` and `total_multiplier_bp` as payout fields, separate from policy Winrate.
- `src/koin-engine.js:173-190` comments and constants explicitly label 85–95 as the profit component and 1.85x–1.95x as total return including stake. `randomWinProfitPercent()` chooses from that range on MENANG only.
- Production `koin_rounds` schema contains separate `effective_winrate_bp`, `win_profit_percent`, and `total_multiplier_bp` columns. Production triggers validate the 85–95 value as payout profit, not outcome probability.
- Therefore the earlier assistant statement treating 85–95% as Winrate was incorrect. The production source itself distinguishes the two; the active ZIP requires payout profit factor 0.89–0.95, not 0.85–0.95. The code must be reconciled only after Gate 0 GO.
- Production trigger `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA despite supporting table definitions. Gate 0 outcome/admin remains NO-GO. Evidence: `evidence/run311-owner-zip-authority-20261219.md`.


## Run 311 — Member confirmation disclosure and UI payout mismatch (2026-12-19)

- `src/ui.js:5126` displays total multiplier 1.85x–1.95x in the confirmation sheet; active ZIP requires profit factor 0.89–0.95 and total prize 1.89x–1.95x including stake.
- The current confirmation copy says `SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.` It does not contain the exact required disclosure sentence naming the configured Admin Winrate, effective value, and GLOBAL/PER_USER scope.
- `src/ui.js:4880-4890` still validates 100–50,000 Koin, a numeric range not fixed by the active ZIP.
- `src/ui.js:4960-5017` confirms preview does not submit; only explicit confirmation calls POST `/api/koin/rounds` with idempotency. This is source-level; browser test not yet available.
- These are frontend contract mismatches. No UI or API code was changed during Gate 0.


## Run 312 — deployed payout and distribution contract recheck

- The active ZIP defines `N=M×r`, `H=M+N`, with server-selected `r=0.89–0.95` in 0.01 steps. `effective_winrate_bp` separately determines MENANG/KALAH.
- Deployed v89 and current main store the payout component as `win_profit_percent=85..95` and total multiplier `18500..19500` (1.85x–1.95x). These fields are payout, not Winrate, but the bounds do not match the active ZIP's 0.89–0.95 factor and 1.89x–1.95x total.
- v89 and main force PROBABILITY; BATCH_QUOTA is absent from the active bundle and rejected by migrations 0028/0030.
- Candidate migrations 0031/0032/0033 respectively seed Global 50%, set a 50,000 Koin maximum, and retire batch writes. All three conflict with the active ZIP and are not applied to production.
- Numeric stake bounds remain BELUM DIKETAHUI in the active ZIP; production D1's 100–100,000 and current main's 100–50,000 are unsupported assumptions.
- Evidence: `evidence/run312-live-worker-v89-koin-admin-write-surface-20261219-0156wib.md`.



## Run 314 — active ZIP outcome and payout mismatch recheck

- `effective_winrate_bp` is the Admin Winrate field controlling MENANG/KALAH. `win_profit_percent` and `total_multiplier_bp` are payout fields; 85–95 must never be described as Winrate.
- Active ZIP: `N=M×r`, `H=M+N), server-selected `r=0.89–0.95` in 0.01 steps; total prize is 1.89x–1.95x.
- Current main/deployed code and applied migration 0028 accept 85–95% profit and 1.85x–1.95x total. The payout minimum is inconsistent with the ZIP.
- Production policy/round triggers reject BATCH_QUOTA; current main engine contains no BATCH_QUOTA implementation; migration 0033 further retires batch writes. This is a product-contract mismatch, not an approved removal.
- Migration 0031 seeds Global 50% and migration 0032 sets a 50,000 Koin maximum, but active ZIP leaves initial Global value and fixed stake minimum/maximum BELUM DIKETAHUI. Neither migration default is an authorized product decision.
- Production Koin policy control is not paused, but there is no Global policy or Koin account/round/ledger data. No Admin POST or settlement was invoked.
- Evidence: `evidence/run314-owner-bootstrap-koin-write-gate-20261219-0327wib.md`.

## Run 315 — live outcome/policy trigger reconciliation (2026-12-19T04:30:54+07:00)

- Production D1 has zero policy versions, batches, Admin operations, policy audit rows, Koin accounts, Koin ledger rows, and Koin rounds; Global Koin pause singleton is present with `is_paused=0`.
- Live D1 triggers still reject BATCH_QUOTA and enforce legacy payout-profit 85–95 / total 1.85x–1.95x. Current main `resolvePolicy` hard-codes PROBABILITY and the Admin policy writer stores PROBABILITY only; the Admin batch endpoint returns 410. The active ZIP requires both PROBABILITY and BATCH_QUOTA.
- Current main payout fields and live constraints are not Winrate: `effective_winrate_bp` controls MENANG/KALAH; the separate payout factor must be 0.89–0.95 and only applies after MENANG. Existing implementation still uses 85–95 profit-percent and 1.85x–1.95x total. This is a payout-contract mismatch, not a 85–95% Winrate rule.
- Stake bounds differ between current source (100–50,000 Koin) and production D1 trigger (100–100,000 Koin); the ZIP leaves numeric bounds BELUM DIKETAHUI. Initial Global Winrate is also not specified in the ZIP.
- No policy or outcome writes were sent. All D1 reads report `rowsWritten=0`.



## Run 317 — live D1 policy/payout trigger mismatch (2026-12-19T06:22:09+07:00)

Read-only inspection of production D1 confirms 19 Koin triggers. `koin_policy_config_only_winrate` requires Global mode PROBABILITY and rejects batch fields. `koin_round_probability_only` rejects non-PROBABILITY rounds and batch identifiers; its payout snapshot requires total multiplier 18500–19500 bp. `koin_round_validate_settlement` requires `win_profit_percent` 85–95 and total multiplier 18500–19500 bp. The active ZIP requires PROBABILITY and BATCH_QUOTA and a separate post-MENANG payout factor 0.89–0.95; the live trigger contract therefore remains incompatible and can permit a lower 0.85–0.88 profit factor that the active ZIP does not allow.

The live Koin stake trigger enforces 100–100,000 Koin; the active ZIP does not set numeric minimum/maximum, so those limits remain BELUM DIKETAHUI as product authority. Global Pause is 0. The live one-minute Cron Trigger is the separate due-round settlement path; five GET-triggered settlement calls were removed only in the non-production PR #126 candidate. No production writes or policy/outcome mutations were performed. Evidence: `evidence/run317-worker-source-provenance-get-readonly-20261219-0622wib.md`.


## Run 321 — required Member disclosure verification (2026-12-19T08:35:22+07:00)

Active ZIP README line 179 requires the full sentence containing Admin-configured Winrate, effective value/scope and Market Reference visual-only wording. Current `src/ui.js:5117–5126` shows a separate effective Winrate cell and the shorter generic text `SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.`; the exact required sentence is absent. The current Arena/confirmation also retains 1.85x–1.95x payout wording. This remains a Gate 0 source-level blocker; no UI change was made.

Evidence: `evidence/run321-market-reference-and-member-disclosure-20261219.md`.



## Authority correction — active ZIP contract reaffirmed (2026-12-19T08:49:22+07:00)

The current user instruction explicitly names the 11 Dec ZIP and SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` as the sole active source. Any conflicting repo amendment outside the ZIP is inactive for this execution. Therefore BATCH_QUOTA is still required, GLOBAL and each PER_USER batch pool must be isolated, and the win-profit factor remains 0.89–0.95 in 0.01 increments. Winrate is not payout factor. Initial Global numeric value and stake min/max remain BELUM DIKETAHUI. The Run 319 amendment erratum is superseded.



## Run 323 — deployed outcome, batch, payout and recovery audit (2026-12-19T08:58:26+07:00)

- Exact v89 source provenance: source-map contents match commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; not current main.
- v89 `resolvePolicy` returns `distributionMode='PROBABILITY'`; no `BATCH_QUOTA` implementation string exists in the deployed `src/koin-engine.js`. The Admin batches GET route lists existing rows only. Active production triggers reject Global BATCH_QUOTA policy insert and BATCH_QUOTA round insert.
- v89 `settleDueRounds` reads `planned_outcome` for due RUNNING rounds and performs conditional RUNNING→SETTLED updates. The conditional update plus the settlement trigger gives one-time settlement for the tested synthetic round; a second attempt changed zero rows.
- Member GET account, rounds, detail and ledger handlers call `settleDueRounds`; Admin overview GET also calls it. These GET requests can mutate round/account/ledger state. This requires a separate idempotency, read-semantics and technical-recovery decision before acceptance.
- Production round state is only RUNNING/SETTLED. Error/timeout/disconnected/pending/processing/reconciliation states are not stored separately; the active ZIP requires them to remain technical statuses, not terminal outcomes or automatic refund/settlement signals.
- Payout validator accepts `win_profit_percent` 85–95 and total multiplier 1.85x–1.95x. The active ZIP requires profit factor 0.89–0.95 and total 1.89x–1.95x. Synthetic 88% settlement was accepted by the live rule and is outside the ZIP contract.
- Production Koin policy/round tables remain empty. No Admin policy, round or settlement request was sent.


## Run 326 — live trigger/schema and candidate source recheck (2026-12-19T09:12:07+07:00)

- Production D1 table CHECK structurally admits GLOBAL BATCH_QUOTA with batch_size 2–10,000; PER_USER policy rows must leave distribution_mode/batch_size NULL. The batch table has independent `scope_key`, quota/remainder/counter/status columns and a partial unique OPEN-batch index per scope key.
- Live `koin_policy_config_only_winrate` rejects GLOBAL BATCH_QUOTA; live `koin_round_probability_only` rejects non-PROBABILITY rounds and any batch ID/position. Therefore stored batch rows do not make the mode executable.
- Main `src/koin-engine.js` remains hardcoded PROBABILITY and payout 85–95; migration 0033 retires batch inserts/updates. Candidate PR #126 corrects payout to 89–95 but still lacks the batch allocator and still rejects BATCH_QUOTA in its policy/round path.
- Candidate payout arithmetic is separate from Winrate: `effective_winrate_bp` selects MENANG/KALAH; `win_profit_percent` / `total_multiplier_bp` calculate payout only after MENANG.
- Model-only QA covers ROUND_UP examples, seven payout factors, exact integer quotas, three isolated scope pools and concurrent unique position claims. Fractional quota and partial/rollover lifecycle remain BELUM DIKETAHUI.
- Production Koin data and Owner guard remain empty; no runtime round/outcome has been exercised. Gate 0 outcome/Admin remains NO-GO.
- Evidence: `evidence/run326-exact-head-ci-and-live-batch-payout-contract-20261219-0912wib.md`.

---

## Run 331 — 19 December BOS payout and outcome authority

- The immutable 11 Dec ZIP manifest contains the historical 0.89–0.95 winning-profit component. BOS's direct 19 Dec correction supersedes only that exact value: active profit component r=0.85–0.95 inclusive, step 0.01; N=M×r; H=M+N; total return including stake is 1.85x–1.95x.
- Admin Winrate 0.00%–100.00% remains a separate server-side MENANG/KALAH distribution control. It is not the profit component or a payout factor.
- PROBABILITY only. BATCH_QUOTA is retired; residual batch tables/columns are archive compatibility only and must not be used by policy or new rounds. Main source blocks BATCH_QUOTA policy/round writes; production D1 still lacks migration 0033 batch-table INSERT/UPDATE guards.
- Koin has no IDR/Rupiah value, conversion, cash value or exchange rate. Market Reference is visual only and does not determine outcome, payout or Koin value.
- Production D1 payout trigger already accepts 85–95 and 1.85x–1.95x. Production stake cap remains 100,000 Koin until migration 0032 is safely released after Gate 0 GO. No production migration or round/ledger mutation was performed.

## Run 332 payout-sampling and production policy clarification (2026-12-19T13:37:59+07:00)

- Approved product rule: profit component r ∈ {0.85,0.86,...,0.95}; N=M×r; H=M+N; total return 1.85x–1.95x including stake. Admin Winrate 0–100% is separate server-side MENANG/KALAH distribution policy.
- Current main source calls randomWinProfitPercent() → secureRandomInt() → crypto.getRandomValues() with rejection sampling. This is a source-level implementation fact only; deployed Worker v89 parity remains BELUM DIKETAHUI. The BOS amendment does not specify uniform sampling, seed/entropy, generator or factor-lock timing; these remain BELUM DIKETAHUI until Gate 0 evidence.
- Main addendum wording that called the sampling distribution “uniform” is being corrected in PR #132; CI 50455200588 pending at checkpoint.
- Production D1 policy versions/audit rows remain 0; Global 50% seed is not live (production migration 0028). Local restored D1 applied migration 0031 and contained one Global policy row; this is QA evidence only.
- No outcome, payout, balance, ledger or settlement was changed in production.


## Run 332 addendum — sampling rule correction merged (2026-12-19T13:39:18+07:00)

- PR #132 merged as 0585fea76ab3b957595946a0a293020cf2a555dc after 422/422 exact-head tests; deploy SKIPPED.
- Product authority locks only r ∈ {0.85, 0.86, …, 0.95}; sampling distribution, entropy/seed, generator and factor-lock timing remain BELUM DIKETAHUI. Do not promote the current main secureRandomInt implementation to a product requirement.
- Production Worker v89 parity and live policy/settlement acceptance remain unverified; no production outcome or ledger change.

 
## Run 334 — PROBABILITY-only source and live trigger recheck — 2026-12-19T15:31:21+07:00

- Current main `src/koin-engine.js` blob SHA `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: no `BATCH_QUOTA` or `koin_policy_batches` allocator reference. New policy insert shape sets `distribution_mode='PROBABILITY'`.
- Production D1 trigger `koin_policy_config_only_winrate` restricts Global policy rows to PROBABILITY and requires Per User policy rows to have no distribution mode/batch size. Production trigger `koin_round_probability_only` rejects non-PROBABILITY new rounds and non-null batch identifiers/positions. Its snapshot check still requires payout rule mode RANDOM_PER_WIN and total multiplier bounds 18500–19500; exact sampling distribution remains BELUM DIKETAHUI at product level.
- Production batch table remains present for compatibility. It has immutable no-update/no-delete protection, but no evidence was found in current main source that the active engine writes or allocates batch records. Direct external SQL writer inventory remains BELUM DIKETAHUI.
- Production applied migrations remain 0028; Global policy count remains zero; no Koin accounts/rounds/ledger/policy rows exist. No writes occurred.
- These are current-main and live-schema facts, not proof that deployed Worker v89 bundle is byte-identical to current main. Deployed source parity remains BELUM DIKETAHUI.
- Full evidence: [Run 334](evidence/run334-execution-evidence-20261219.md).

 
## Run 334 continuation — deployed Worker v89 outcome and policy audit — 2026-12-19T15:42:30+07:00

The active v89 source map shows `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, total multiplier 18500–19500 bp, and `PROBABILITY` policy. `randomWinProfitPercent()` currently calls `secureRandomInt(11)`; this is implementation behavior, not a BOS-approved sampling distribution. No `BATCH_QUOTA` token or batch INSERT/UPDATE statements were found; a read-only `GET /api/admin/koin/batches` historical listing remains. The deployed Koin engine still sets maximum stake to 100,000.00 Koin, so production cap parity is NO-GO. Full evidence: [Worker v89 source parity](evidence/run334-worker-v89-source-parity.md).


## Run 336 — live production outcome/policy guard verification — 2026-12-19T16:24:29+07:00

- Live production policy and round insert triggers reject BATCH_QUOTA for new policy versions and rounds.
- The underlying koin_policy_versions and koin_rounds table CHECK constraints still contain BATCH_QUOTA compatibility values and batch fields. The koin_policy_batches table remains present and has only a no-delete trigger; production migration 0033's insert/update retirement guards are not applied.
- Production koin_policy_versions and koin_rounds are empty. No active batch policy is evidenced. The live schema therefore has partial PROBABILITY-only enforcement but incomplete batch-table write retirement.
- Live settlement trigger enforces profit component 85–95 inclusive and total multiplier 18,500–19,500 bp. This confirms the current payout range at DB level; it does not determine the sampling distribution or when a profit value is locked for a round.
- Live stake trigger still allows 100.00–100,000.00 Koin, not the approved 100.00–50,000.00 Koin.
- No production writes; SELECT-only query metadata rows_written=0, changed_db=false.



## Run 338 — live outcome and retired-batch trigger parity — 2026-12-19T18:27:04+07:00

- Live round INSERT trigger requires `PROBABILITY`, rejects batch references, and requires payout fields to remain unset at round creation.
- Live settlement trigger permits `win_profit_percent` 85–95 inclusive and validates total multiplier 18,500–19,500 bp, including the stake. This matches the 19 December 0.85–0.95 profit-component authority; it is distinct from Admin Winrate.
- Production `koin_policy_batches` currently has only a no-delete trigger. INSERT/UPDATE retirement guards from migration 0033 are not live.
- Stake trigger still permits up to 100,000.00 Koin, not the approved 50,000.00 maximum.
- Production policy/round/account/ledger rows remain empty. Sampling distribution and factor-lock timing remain BELUM DIKETAHUI at product level; do not infer them from the allowed range.
- Gate 0 remains NO-GO; no production writes.


## Run 339 — live payout, stake and retired-batch parity — 2026-12-19T19:22:50+07:00

- Current main source `src/koin-engine.js` keeps profit component 85–95 and total multiplier 18,500–19,500 bp. Winrate remains a separate server-side MENANG/KALAH distribution input; market prices are not used for outcome selection.
- Product-level sampling distribution and factor-lock timing remain BELUM DIKETAHUI. Current main source calls `randomWinProfitPercent()` using `secureRandomInt(11)` in the winning settlement path; this is source behavior, not a new BOS product rule.
- Production D1 settlement trigger accepts the 85–95 profit range and total multiplier. Production stake trigger still allows 100,000.00 Koin; migration 0032 for the 50,000.00 cap is not applied.
- Production round INSERT trigger rejects non-PROBABILITY and batch references, but `koin_policy_batches` has only a no-delete trigger. Migration 0033 INSERT/UPDATE retirement guards are not live.
- Migration 0031 Global seed is not applied; policy version count is zero. Applied production migration head remains 0028.
- Evidence: `docs/gate0/evidence/run339-current-main-live-d1-auth-market-20261219.md`. SELECT-only; rows_written=0; changed_db=false.


## Run 340 — payout-range source and sampling-authority reconciliation (2026-12-19)

Current main source facts:
- `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, `MIN_TOTAL_MULTIPLIER_BP=18500`, `MAX_TOTAL_MULTIPLIER_BP=19500`; `randomWinProfitPercent()` currently calls `secureRandomInt(11)`.
- `tests/koin-engine.test.mjs` blob `2ea4090bf5839392f106525d2eec8a2e2099552f` had a test title saying the multiplier was “uniform”, while the test body only checks the allowed 85–95 set and 1.85x–1.95x total-return bounds.
- `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md` explicitly supersedes the 15 December equal-likelihood statement and states that sampling distribution, RNG/entropy/seed and factor-lock timing are **BELUM DIKETAHUI** at product level. It explicitly says not to infer uniformity from the range.
- Therefore the current main RNG is a source implementation fact only; it is not an approved product distribution. Deployed Worker v89 is tied to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, while current main is 40 commits ahead; deployed payout implementation parity is not yet proven.
- Opened PR #135 from `fix/payout-range-test-contract-20261219`, commit `d0ac615765829a8c743bd573e3f7dda4c0b795a0`, to rename the misleading “uniform” test title and explicitly state that the test does not assert a distribution. No functional payout code is changed. CI pending.

**Outcome audit result:** allowed range/formula are source-aligned with BOS's 19 December correction; sampling distribution and factor-lock timing remain BELUM DIKETAHUI as product rules. Gate 0 outcome parity remains NO-GO until the deployed Worker and acceptance evidence are verified.

## Run 342 — live policy, stake and payout parity

- The live 0028 settlement trigger enforces `win_profit_percent` 85–95 and `total_multiplier_bp` 18,500–19,500, matching BOS's 19 December profit range and total-return formula.
- This payout component is separate from Admin Winrate. Production has no policy versions and migration 0031's initial Global 50.00% policy is absent; Koin account/round/ledger data is empty.
- The live stake trigger still permits up to 100,000.00 Koin, not 50,000.00. Migration 0032 is absent.
- Active policy/round triggers reject BATCH_QUOTA, but the legacy batch table still accepts writes because migration 0033's INSERT/UPDATE guards are not live. BATCH_QUOTA retirement is therefore incomplete at production DB level.
- Outcome and settlement source in current main is not deployed-source parity: Worker v89's `src/koin-engine.js` blob differs. Live outcome acceptance remains unverified.



## Run 343 — deployed outcome/policy source check (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- v89 source map matches deployed commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Deployed Koin engine implements profit component 85–95 and PROBABILITY-only round logic, but the stake maximum remains 100,000.00 Koin. It does not contain active `BATCH_QUOTA` code.
- Production D1 settlement trigger validates the 85–95 profit component and 1.85x–1.95x total return including stake. Admin Winrate remains a separate policy field; no active policy version exists in production.
- Current main selects the outcome server-side when creating a round and stores a policy snapshot; current main selects the profit component in `settleDueRounds()`. That is a current-source implementation fact only. Under the 19 December product clarification, sampling distribution and factor-lock timing remain **BELUM DIKETAHUI** at product level.
- Production policy-control row is unpaused; no Global seed or Koin account/round rows exist. Gate 0 remains NO-GO.



## Run 343 — deployed outcome/policy source check (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- v89 source map matches deployed commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Deployed Koin engine implements profit component 85–95 and PROBABILITY-only round logic, but the stake maximum remains 100,000.00 Koin. It does not contain active `BATCH_QUOTA` code.
- Production D1 settlement trigger validates the 85–95 profit component and 1.85x–1.95x total return including stake. Admin Winrate remains a separate policy field; no active policy version exists in production.
- Current main selects the outcome server-side when creating a round and stores a policy snapshot; current main selects the profit component in `settleDueRounds()`. That is a current-source implementation fact only. Under the 19 December product clarification, sampling distribution and factor-lock timing remain **BELUM DIKETAHUI** at product level.
- Production policy-control row is unpaused; no Global seed or Koin account/round rows exist. Gate 0 remains NO-GO.

## Run 347 — outcome and payout contract recheck (2026-12-20T01:23:12+07:00; Asia/Jakarta)

- BOS's 19 December correction controls: profit component r=0.85–0.95 inclusive in 0.01 steps; N=M×r; H=M+N; total return 1.85x–1.95x including stake. Admin Winrate 0–100% is a separate server-side MENANG/KALAH distribution.
- Current main selects the outcome server-side when a round is created and stores an immutable policy snapshot. The create-round query is atomically conditioned on Global pause being off. Settlement uses a conditional RUNNING→SETTLED transition and D1 ledger trigger.
- Current main selects the profit component in `settleDueRounds()`. BOS has not specified sampling distribution or exact factor-lock moment; both remain **BELUM DIKETAHUI** as product rules. Do not describe the implementation's secure-random call as an approved uniform policy.
- Production D1 has no Global policy/account/round/ledger rows; Global 50.00% seed migration 0031 is not live. Production Worker v89 still has old symbol and 100,000 Koin bounds. Gate 0 remains NO-GO.
