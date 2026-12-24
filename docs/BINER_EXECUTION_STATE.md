## Latest continuation audit — 2026-12-22

### Reference package
- Reopened \`BINER_Member_v1.1_ACUAN_FINAL_REVISI_6_2026-12-20.zip\`; outer archive SHA-256: \`123e345331f9036aac7d33f11abc0925cc2bf99008f61abb936264b99dac5533\`.
- The embedded revision-7 \`MANIFEST.json\` declares 64 files; all 64 paths matched both recorded byte sizes and SHA-256 values. Latest overlay authority is under \`00_ACUAN_TERKINI/\`.
- BOS's explicit 2026-12-22 instruction to activate Member Top Up supersedes the 2020-12-20/ZIP disabled placeholder only for Top Up. The scoped addendum is \`docs/KOIN_TOPUP_AMENDMENT_2026-12-22.md\`; other non-cash, role and Koin constraints remain active.

### Member implementation and exact-head validation
- Working branch / PR: \`fix/member-post-login-final-20261222\` / PR #153, based on \`main\`.
- Exact tested HEAD: \`c6a0d9e43ec0d86df1e24d8e1fe8e76e706a255c\`; GitHub Actions PR run #2441: **SUCCESS**.
- CI evidence: compressed source packing passed; dependency installation passed; full local D1 migration chain passed; \`npm run check\` passed; \`npm test\` passed **455/455 tests, 0 failures**.
- Member fixes in the validated branch: single frozen Member page map and duplicate route cleanup; Asia/Jakarta daily Home/Stats boundaries; verified Top Up ledger label in Tas Koin list/detail; Koin-specific \`koinCredited\` response property; stale assertions updated. Dipay credential validation now treats API keys as opaque values and accepts HTTPS hosts within \`dipayuk.com\` without relaxing scheme/domain checks.
- PR #153 remains open/draft. No merge, production migration, Worker deployment, payment, Koin credit, or secret mutation was performed.

### Fresh production read-only check — 2026-12-22
- Worker \`biner\` latest 100% deployment remains version ID \`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b\`, deployment \`f5623454-2c7c-451e-a0c2-fb59e28edff1\`, created 2026-12-15. Worker settings still expose only \`ADMIN_PASSWORD\`, \`ADMIN_USERNAME\`, \`GOOGLE_CLIENT_ID\`, and \`GOOGLE_CLIENT_SECRET\` secret names; Dipay live/sandbox secrets are absent.
- Production D1 \`biner-db\` applied migration head remains **0028**. Users: 11; Koin accounts: 0; rounds: 0; policy versions: 0. Current production \`koin_ledger\` constraint allows only the four pre-Top-Up event types and does not allow \`TOPUP_CREDIT\`.
- Production inspection used SELECT-only D1 queries. No rows written, schema changed, balance, ledger, policy, round, user, secret, Worker, or traffic mutation was made.
- Therefore Member source validation is **PASS**, but Top Up and the new 12-symbol schema are **not live**. Migrations \`0038\`/\`0041\` remain unapplied and Dipay secrets are absent.

### Gate and integration boundary
- Gate 0 remains **NOT GO** until the reviewed Owner/Admin assignment/auth foundations, true migration dependency order, production backup/restore, Worker rollback, provider runtime evidence and live acceptance are proven.
- The open PRs #150/#152 carry the separate Admin-User assignment / Owner-auth work. Keep those changes isolated from the Member UI PR until their own tests and dependency review pass.
- Do not mark the Member UI as live based on PR CI. Production release still requires the protected workflow's explicit Gate 0 GO, backup/restore and rollback evidence.

## Latest Member Top Up activation — 2026-12-22

- BOS explicitly instructed activation of Top Up on 2026-12-22; this supersedes only the previous disabled placeholder. Product amendment: `docs/KOIN_TOPUP_AMENDMENT_2026-12-22.md`.
- Top Up implementation candidate: `src/koin-topup.js`, Member UI in `src/ui.js`, route integration in `src/index.js`, migration `0041_koin_topup_qris.sql`, tests `tests/koin-topup.test.mjs` and `tests/member-koin-ui.test.mjs`.
- Contract: QRIS Dipay classic API; 1 Koin = Rp100; minimum 20,000 Koin (Rp2,000,000). Sandbox never credits Koin. Live invoice must pass HMAC callback or provider status validation, invoice identity/amount/reference matching, and idempotent ledger posting.
- Migration 0041 expands append-only Koin ledger event types and creates invoice records; rebinds Admin provisioning, round reservation and round settlement triggers to the new ledger table.
- Latest verified source candidate before this checkpoint: PR #153 branch `fix/member-post-login-final-20261222`; earlier CI #2412 failed at local migration due to a wrong SELECT column name, corrected in migration 0041 to `balance_reserved_after_cents`. Exact-head CI after this correction remains pending.
- Production remains unchanged: Worker version 89 at 100%; D1 migration 0028; no `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY` Worker secrets; 11 users and zero Koin accounts/rounds/policies. Production SELECT checks report `rows_written=0`, `changed_db=false`.
- No deployment is safe yet: migration 0038 and 0041 are not applied in production, required Dipay mode secret is not installed, and Gate 0 backup/restore + Worker rollback evidence remains outstanding.
## Latest Member post-login completion candidate — 2026-12-22

### Reference and change set
- Reopened `BINER_Member_v1.1_ACUAN_FINAL_REVISI_6_2026-12-20.zip`; SHA-256 verified as `123e345331f9036aac7d33f11abc0925cc2bf99008f61abb936264b99dac5533` (82 ZIP entries; prior full manifest verification 81/81 remains valid for this exact hash).
- Applied only to the Member-area candidate branch `fix/member-post-login-final-20261222`; PR #153 targets `main`.
- Base Member implementation: PR #146 head `4e78aae440718dec6240c8050493b0fb7527f225`; prior effective-Winrate disclosure fix: PR #147. Added changes: duplicate `all-symbols -> arena` mapping removed, duplicate equivalent test removed, and focused regression tests added.
- `src/ui.js`: confirmation now renders the server-resolved effective Winrate as a percentage with GLOBAL/PER USER scope, and uses duration-specific wording. 15s/30s/45s/60s remain PROBABILITY-only; five-minute language preserves Hybrid 2-pip conditions and current blocked state. Client readiness and Koin API continue to fail closed for 5m until Resolution Feed runtime QA passes.
- `tests/member-koin-ui.test.mjs`: added assertions for exactly one All Symbols navigation mapping and the dynamic effective Winrate/scope disclosure; removed one equivalent duplicate test.

### Production state and release boundary — read-only verification
- Cloudflare Worker `biner`: version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`) at 100% traffic; no production deployment performed.
- Production D1 `biner-db`: latest applied migration is 0028. Current `koin_rounds.symbol` CHECK contains the six legacy `.vxc` symbols; it does not yet contain the final 12-symbol Market Master v3.0 set or migration 0038.
- Production D1 tables inspected read-only; `d1_migrations`, `sqlite_master`, and `PRAGMA table_info(koin_rounds)` queries returned `rows_written=0` and `changed_db=false`. No production DDL/DML, balance, ledger, policy, round, user, or Worker change was made.
- Member candidate requires migration 0038 before its twelve-symbol round API can safely operate against production D1. No live rollout is safe while Worker/D1 parity is unresolved.

### Verification and next action
- PR #146 exact-head CI: PASS, 437 tests; PR #147 exact-head CI: PASS.
- PR #153 candidate HEAD after the final disclosure-test correction: `b5290185dae009fe793571accb409ecdd8cd492d`. Earlier run #2398 was cancelled when the branch advanced; run #2399 was created against the preceding checkpoint commit `749684d360cb28840d5a168b88064388b7c9b75a`, so neither is evidence for the current HEAD. Exact-head validation is still pending; do not mark this task DONE until source packing, full local D1 migration history, `npm run check`, and `npm test` pass.
- Gate 0 remains NOT GO. Market provider runtime evidence, production backup/restore, Worker rollback, Owner provisioning/assignment integration and live Koin acceptance are outside this Member UI PR and remain release blockers.
- Next exact action: complete PR #153 CI, fix any exact-head failures, then re-check mergeability and preserve the Gate 0 production release boundary.

# BINER Execution State

## Latest Member-area audit — 2026-12-21

### Reference and source baseline
- Active user-provided package: `BINER_Member_v1.1_ACUAN_FINAL_REVISI_6_2026-12-20.zip`; SHA-256 `123e345331f9036aac7d33f11abc0925cc2bf99008f61abb936264b99dac5533`.
- ZIP manifest verification: 81 of 81 listed files matched their recorded byte sizes and SHA-256 values.
- Active market master: `00_ACUAN_TERKINI/12_MARKET_SYMBOL_MASTER_SPECIFICATION.md`, version 3.0 dated 2026-12-20. It fixes the 12-symbol order and the categories METALS/FOREX/CRYPTO. It requires feed state UNAVAILABLE until per-symbol runtime validation passes.
- Screenshot mockup contains historical/illustrative values and legacy `.vxc` labels; those values were not copied as live feed or configuration.

### Source audit and changes in review
- Main base SHA at start of this task: `ecb380da49182cdf749b28ec846e5fab3eb993b9`.
- Working branch: `fix/member-post-login-market-watch-20261221`; pull request: [#146](https://github.com/aryaandrayugabali01-hue/bin/pull/146).
- Last source/test commit before this checkpoint update: `35dccac3f914dc545dad7c25090f3da82118b997`.
- `src/ui.js`: final 12-symbol registry in exact master order, METALS/FOREX/CRYPTO category filter, working search on Arena and All Symbols, per-account browser-local favorites, honest UNAVAILABLE feed status, and initial zero Koin presentation only after account data loads. Search/category state is reapplied after page render. Home identifies its four-row watchlist as a preview of 4 from 12, so it does not imply all 12 are shown there.
- `migrations/0038_koin_market_master_v3_symbols.sql`: rebuilds the Koin rounds symbol CHECK with the exact final twelve Market Master v3.0 symbols while retaining four previous slash-symbol codes and six `.vxc` symbols for historical rows. It reinstalls reservation, probability-only, 50,000-Koin stake-limit, settlement and ledger triggers.
- `src/koin-engine.js`: new round API validation now accepts exactly the final 12 symbols. The UI permits 15s/30s/45s/60s Probability rounds subject to the existing account-provisioning and active Winrate checks. Historical slash-symbol and `.vxc` codes are readable only, not valid for new rounds.
- `src/koin-engine.js`: direct 300-second round requests fail closed with HTTP 503 `MARKET_RESOLUTION_NOT_READY` until the 5m Hybrid feed and resolver pass runtime acceptance. 15s/30s/45s/60s Probability behavior is unchanged.
- `src/koin-engine.js`: Member daily metrics distinguish rounds opened today from rounds settled today using Asia/Jakarta UTC+7 boundaries. Home daily P/L and Statistics “Hari Ini” use the settlement date in the WIB calendar day; 7/30-day Statistics remain rolling periods.
- Tests updated in `tests/member-koin-ui.test.mjs`, `tests/koin-engine.test.mjs`, `tests/koin-engine-d1.integration.test.mjs`, and `tests/koin-release-contract-migrations.test.mjs`; the branch contains 39 Member UI static regression tests, 22 Koin engine tests, a SQLite D1 integration scenario that calls the API for all 12 symbols, and 7 release-contract migration tests. Coverage includes the final 12-symbol API/schema contract, Member inbox polling, Hybrid 5m disclosures, confirmation rules, WIB statistics, favorites, search and account rendering. Legacy sample-data wording was removed from active Arena copy, and duplicate CSS declarations were removed.
- Migration inventory correction (2026-12-22): PR #153 contains `0038` and `0041`; PR #152 contains `0035`, `0039`, and `0040`; PR #150 contains `0039` and `0040`. Migrations `0034`, `0036`, and `0037` were not found in the inspected `main`, PR #150, PR #152, PR #153, or active Gate 0 audit branch. The earlier statement that `0034`–`0037` were staged is withdrawn. Reconcile the actual Gate 0 dependency/migration order before any production migration. No production D1 migration, DDL/DML, ledger, balance, policy, round, Worker deployment, or public landing-page change was made in this task.
- Favorites currently persist per authenticated user on the current browser/device only. Cross-device server synchronization is not implemented and remains a known limitation.
- Market prices, Bid/Ask, spreads, OHLC, and live/fresh status remain unavailable until provider QA for each symbol. This task adds the UI catalog and safety gates, not live market-data adapters.

### Verification and release gate
- Integration numbering correction: the Market Master migration has been moved from the former standalone slot `0034` to `0038` so it does not collide with the Gate 0 market-cache migration `0034`; historical CI run numbers below refer to the earlier standalone branch layout.
- Source packing and local D1 full migration history completed successfully on the previous PR workflow run. That run executed 429 tests and failed on 9 checks, including duplicate CSS declarations and stale assertions tied to the old four-symbol catalog. The source and assertions have since been corrected.
- CI run `50794066252` applied the full local migration chain including `0034` and completed source checks, then reported 4 failures: two account-stat mock assertions assumed the wrong query bind order, the unit-test validator export was missing, and the Member Hybrid disclosure test had invalid regex syntax. Those causes were corrected.
- CI run `50795141991` then reported 3 failures: the Member round-list isolation assertion used the last bind instead of the first, and the market-filter static test used regex semantics for literal parentheses. These assertions have also been corrected.
- Final CI run `50795945221` succeeded on HEAD `e81eac1718e49166853c778f3c23c45a15394311`: source packing, dependency install, full local D1 migration history including `0034`, `npm run check`, and all **437 tests** passed with **0 failures**. The last runtime-source/test changes are in commit `35dccac3f914dc545dad7c25090f3da82118b997`; HEAD `e81eac...` adds only this audit checkpoint update.
- Gate 0 remains **NOT GO**. Production Worker/D1 state was not freshly queried in this task; the 2026-12-19 read-only evidence above remains the last recorded production snapshot, not a new verification.
- No production changes or deployment were authorized or attempted.

## Current authoritative snapshot — 2026-12-19

This section supersedes older operational summaries below where they conflict. Historical run entries remain for traceability, not as current product instructions.

### Active product decisions

- Winning profit component: **0.85–0.95 inclusive**, step 0.01; total winning return is **1.85x–1.95x including stake**. The ZIP's 0.89–0.95 value is obsolete. This range is not Winrate.
- Admin Global/Per User Winrate is a separate 0.00%–100.00% outcome-distribution setting. Admin does not configure the multiplier.
- Outcome distribution is **PROBABILITY only**; `BATCH_QUOTA` is retired. Retained batch tables/columns are historical compatibility only.
- Current documented new-round cap is **100.00–50,000.00 Koin**; current main code and migration 0032 enforce 50,000.
- Current 15 December amendment documents initial Global Winrate 50.00%; migration 0031 applies that seed only when no Global policy exists and an active Admin/Owner actor is available.
- Initial Member Koin is 0; only manual Admin provisioning credits Koin. Top Up remains disabled “Segera Hadir”.
- Koin is closed-loop, non-cash, non-transferable and has no IDR/Rupiah valuation or conversion. Market Reference is visual only and cannot determine outcomes or Koin value.
- The 11 December ZIP remains immutable. Later dated BOS amendments are authoritative only for their stated scope.

### Current source and production evidence

- Current repository main HEAD at audit start: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; exact-head GitHub Actions run #1925 succeeded.
- Audit branch: `fix/product-contract-reconciliation-20261219`, based on that main HEAD.
- Production Worker: `biner`, version **89**, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**, created 2026-12-15T04:30:16Z.
- Production D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`. Read-only migration check shows the applied head is **0028**; migrations 0029–0033 in current main are not applied.
- Read-only production counts: 5 users; 0 owner_guard rows; 0 Koin accounts, Admin Koin operations, Koin ledger rows, Koin rounds, policy versions, or policy audit rows.
- D1 Studio SELECT metadata reported `rows_written=0`; `changed_db=false`. No production balances, ledger, rounds, policies, users, Worker or public pages were changed in this reconciliation.
- Because production remains at migration 0028 and Worker version 89 predates the current main-head changes, production does not yet prove the 50,000 cap, 0031 Global seed, or 0033 batch-policy retirement. These remain release blockers, not reasons to mutate production during Gate 0.

### Evidence for the payout correction

- `src/koin-engine.js` defines profit bounds 85–95 and total multiplier bounds 18500–19500 basis points.
- `tests/koin-engine.test.mjs` checks the 85–95 profit component and 1.85x–1.95x total return.
- `tests/member-koin-ui.test.mjs` checks active Member Koin screens for absence of IDR, Rupiah and “DATA CONTOH” content; legacy simulator functions remain in source but the authenticated Member view map overrides those routes with the Koin screens.
- Active Member UI displays the total 1.85x–1.95x multiplier. The profit component is not presented as Admin Winrate.


**Checkpoint initialized:** 2026-12-11  
**Repository:** aryaandrayugabali01-hue/bin  
**Default branch:** main  
**Overall Gate 0 status:** NOT GO — current main contains the Koin engine, ledger/reservation/settlement logic, persisted Winrate policy, migrations and local-D1 regression tests, but production is still on Worker v89 and D1 migration 0028 with zero Koin accounts/rounds/policies. Production acceptance, recovery and release evidence remain incomplete.

This file is the single operational checkpoint. Update it after each meaningful work unit. Do not start a new baseline audit while the recorded evidence remains valid.

## 1. Verified reference baseline

- Product package: BINER Member v1.1, Gate 0, revision 7, dated 2026-12-11.
- Archive SHA-256 and 64/64 manifest verification: see BASELINE_MANIFEST.md.
- Package root README is the highest active authority within the package; 99_ARSIP_NON_AKTIF is historical.
- The package is specification/mockup material, not the source code or deployment package.

## 2. Repository snapshot captured

The repository default branch was inspected on 2026-12-11. The source snapshot before adding these workflow documents was:

- HEAD: db34a2608b48de7ac52a9d8d8c442a1dfd12feb1
- Recent commit subject: "Align Admin Winrate Control with Koin rounds"
- Repository tree SHA: 28da23633f02dfec85e13280da9b3ef1253d1c1c
- Workflow documentation commit now on main: e11a6a5e5370b452828a695d638af722f05c9adf (documentation-only; 5 paths; no application source or migration changes).
- Main implementation paths: src/index.js and src/ui.js, with supporting source modules, migrations/, tests/, public/, scripts/, and .github/workflows/deploy.yml.
- package.json provides source:pack, check, test, db:local, db:remote, dev, and deploy scripts.
- The checked deployment workflow validates on push/PR to main and can deploy Worker biner on a main push when a supported Cloudflare token is configured.

That 2026-12-11 commit-message summary is historical and superseded by the current main implementation. Current main includes `src/koin-engine.js`, migrations 0023–0033 and local-D1 tests for provisioning, reservations, idempotency, settlement, recovery, policy and account isolation. Production deployment and production D1 state remain separate evidence.

## 3. Existing infrastructure references

Repository configuration names:
- Cloudflare Worker: biner
- D1 database: biner-db
- D1 binding: DB
- Wrangler config: wrangler.jsonc
- Migration folder: migrations/
- Worker entry point: src/index.js
- UI entry point: src/ui.js

The earlier 2026-12-09 migration/deployment statements are historical only. Use the 2026-12-19 Cloudflare and D1 read-only snapshot at the top of this checkpoint for current production state. At the latest release check on 2026-12-13, Cloudflare confirms Worker `biner` deployment `57464696-7578-4857-aca3-ab457e859b19`, version `ab539ab7-505d-46ab-a8a4-1f7219e0daf6` (version number 68), at 100% traffic. GitHub Actions main push/deploy run #654 completed successfully. D1 migration history was previously read-only verified at 22 applied legacy migrations; this release made no remote D1 writes.

No remote D1 migration, production data mutation, authentication change, or payment operation was executed. Earlier docs-only main push run #432 deployed version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`. The latest verified production release is recorded below under the 2026-12-13 legacy decommission work unit.

## 4. Superseded and retained product decisions

The 11 December checkpoint originally carried a backend-only valuation of 1 Koin = Rp100 for converting Rupiah asset prices. That rule is **superseded** by the current closed-loop non-cash boundary: Koin has no IDR/Rupiah valuation or exchange rate, and Market Reference is visual only. No asset-price-to-Koin conversion is part of the active Member game.

The following provisioning rule remains active: initial Member Koin is 0; manual Admin provisioning is the only Koin credit path. Member Top Up/payment checkout remains disabled. Provisioning must use the authoritative ledger, Admin authorization, atomic/idempotent operation and immutable audit record.

## 5. Current workstreams

| Workstream | Status | Evidence / next action |
|---|---|---|
| Persistent execution workflow | DONE | Commit e11a6a5e5370b452828a695d638af722f05c9adf; five files verified on main; GitHub Actions run #432 validation and Worker deployment succeeded. |
| Gate 0 baseline and dependency map | IN PROGRESS | Source and repository structure have only been sampled. Complete auth, public-page, legacy API, data ownership, Worker, and D1 dependency mapping from current code. |
| Koin valuation and Admin manual credit specification | NOT STARTED in repository | Add the companion addendum and reconcile it against the active package. |
| Koin provisioning, balance, reservation, ledger, recovery | NOT STARTED / NOT VERIFIED | Design against actual D1 tables, APIs, and migration history before modifying schema or routes. |
| Admin Winrate Global / Per User backend | NOT STARTED / NOT VERIFIED | Trace current code and persisted policy model; preview UI is not backend proof. |
| Outcome engine and regression invariants | NOT STARTED / NOT VERIFIED | Verify server authority, immutable round snapshot, outcome distribution, idempotency, isolation, failure recovery, and settlement. |
| Public pages and authentication regression | NOT STARTED / NOT VERIFIED | Map exact routes and dependencies, then test before and after relevant changes. |
| Production D1 data | RETAINED / NO WRITE | Legacy rows and existing migration history preserved; no production D1 mutation in this work unit. |
| Legacy runtime retirement | LIVE / CLOUDFLARE CONTROL-PLANE VERIFIED | PR #45 hardening merged; main commit `7283ad8ecad2e3ee4120ac4052273da76ea10fd1`; Actions #653 validation and #654 production deploy passed; Worker version `ab539ab7-505d-46ab-a8a4-1f7219e0daf6` at 100%. |
| Production Worker state after retirement | LIVE / 100% ALLOCATION | Cloudflare deployment ID `57464696-7578-4857-aca3-ab457e859b19`; version `ab539ab7-505d-46ab-a8a4-1f7219e0daf6` (68). External HTTP probe could not be performed from this tool environment; API behavior is covered by CI route tests. |

## 6. Validation baseline

Commands declared by package.json:
- npm run source:pack
- npm run check
- npm test
- npm run db:local
- npm run db:remote

The commands were not run manually during checkpoint initialization. For the documentation commit e11a6a5e5370b452828a695d638af722f05c9adf, GitHub Actions run #432 completed successfully: source packing, npm run check, npm test, and deployment of the existing Worker all reported success. A read-only Cloudflare deployment query confirmed version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100%. This validates the repository pipeline and deployment for that commit only; it does not prove Gate 0 business invariants, D1 schema correctness, or Member backend functionality.

For schema work, verify the local D1 schema and migration history first. Remote migrations and production data mutations remain separately controlled operations.

## 7. Immediate next actions

1. Read current source, migrations, and tests only for the Gate 0 workstream; finish the authentication, public-page, legacy API, and data dependency map.
2. Commit and reconcile the Koin valuation/Admin manual-credit addendum against the package rules.
3. Design and implement provisioning, balance, reservation, ledger, recovery, and Admin Winrate persistence on local D1; add invariant and regression coverage before any production migration.
4. Update this checkpoint with exact changed paths and test evidence after each work unit.


## 9. Legacy decommission work unit — 2026-12-13

**PR:** #44, merged into `main`  
**Main commit:** `2adf2fef8287caae0c723c0ec88fded018e8b30f`  
**Validated review head:** `4fd7d30d682a82e0c5e4e4f55635f35627b8d7e3`  
**GitHub Actions:** PR validation run #648 success; main push/deploy run #651 success; `npm run source:pack`, `npm run check`, and `npm test` passed. Test total: **359 passed, 0 failed**.  
**Production Worker:** `biner`  
**Cloudflare deployment ID:** `96443d16-9e2f-4594-a7cd-ea3ccfa27849`  
**Worker version:** `d2e174cf-23b4-49d8-8257-05aa479f3b4e`  
**Traffic allocation:** 100%  
**Deployment timestamp:** `2026-12-12T22:37:49.376539Z`  
**Worker bindings shown by deploy log:** D1 `biner-db` via `DB`; legacy API retirement is enforced unconditionally in Worker source.

### Delivered runtime changes

- `src/index.js`: central guard retires legacy wallet, IDR deposit/withdrawal, exchange, Dipay invoice/callback, Long/Short trading, Admin finance/settlement, Owner finance/proof, MOU, and legacy market query endpoints with HTTP 410 and `LEGACY_FEATURE_DISABLED`, before D1 access. A release hardening patch removes the environment-variable bypass; no `enabled` value may opt into historical handlers.
- The public `/mou/:id` document route is also HTTP 410 before D1 access.
- Password and Google OAuth registrations no longer create the old six-asset wallet rows. Initial Koin remains zero.
- Admin Member list no longer aggregates USDT wallet values or exposes bank/account/IP fields.
- Admin UI is reduced to Member management, audit, and an explicitly non-operational Winrate status view. Old finance dashboard and sample Winrate prototype were removed from the active UI.
- Owner UI is reduced to Admin access, system pause/resume, and audit. Old finance/proof/activity dashboard was removed from active UI.
- Member refresh no longer calls legacy wallet, transaction, or Long/Short endpoints; invalid Member page routes fall back to the Koin-era page allowlist.
- Admin/Owner finance notification pollers are disabled.
- README, retirement note, and persistent checkpoint document the new runtime boundary.

### Data and infrastructure boundary

- The existing Worker, D1 database, binding, repository, and domain were reused.
- Existing historical D1 records and the 22 applied legacy migrations were retained.
- No remote D1 migration, SQL row deletion, ledger rewrite, production data mutation, credential update, or new infrastructure resource was made.
- Legacy handlers/helpers, historical schema/migrations, and some non-active UI utilities remain physically in source behind the central guard or outside the active views. Runtime exposure is retired, but physical removal of every archived implementation is **not claimed complete**; it requires a dependency and retention audit before deletion.
- Public landing, Privacy Policy, Terms, and Google OAuth configuration were preserved.
- Koin engine, ledger-backed Admin credit, reservation, recovery, round outcome, and persisted Admin Winrate remain NOT IMPLEMENTED / NOT VERIFIED. Therefore overall Gate 0 remains NOT GO.

### Verification boundary

- PR validation and main push validation both passed. The final suite recorded 359/359 passing tests, including tests that old APIs return 410 before D1, public MOU returns 410, and absence of the Worker flag remains fail-closed.
- Cloudflare control-plane confirms the deployed version and 100% traffic.
- A live HTTP probe of `biner.my.id/api/health` and `/api/config` could not be completed from the current tool environment because direct external HTTP access was restricted. Do not describe those external probes as completed. API route behavior is covered by CI tests and the deployed Worker configuration is verified from Wrangler output.
- No production D1 state was changed.

**Next work unit:** continue the active BINER v1.1 backend implementation from the existing checkpoint: complete authentication/public dependency mapping where still missing, reconcile the Koin valuation/Admin-credit addendum, then implement and test provisioning, Koin balance, reservation, ledger, recovery, round outcome, and Admin Winrate persistence on local D1 before any remote migration.

## 10. Session update log

| Date | Change | Evidence |
|---|---|---|
| 2026-12-11 | Initialized persistent workflow and pinned reference ZIP baseline | 64/64 package manifest hashes verified; repository main snapshot recorded |
| 2026-12-11 | Committed and verified persistent execution rules | Commit e11a6a5e5370b452828a695d638af722f05c9adf; all 5 files verified; Actions #432 validate/deploy passed. |
| 2026-12-13 | Retired active legacy wallet/payment/trading/Admin/Owner finance runtime and deployed to production | PR #44; main commit `2adf2fef8287caae0c723c0ec88fded018e8b30f`; Actions #648/#649; 359/359 tests pass; Worker version `d2e174cf-23b4-49d8-8257-05aa479f3b4e`, 100% traffic; existing D1 data/migrations preserved. |


## 11. Legacy runtime reactivation hardening — 2026-12-13

**PR:** #45, merged into `main`  
**Review head:** `b27a8269f766784a5f9c8e84b853668f64d7cb4a`  
**Main commit:** `7283ad8ecad2e3ee4120ac4052273da76ea10fd1`  
**GitHub Actions:** PR run #653 success; main push/deploy run #654 success.  
**Validation:** `npm run source:pack`, `npm run check`, and `npm test` passed in CI; final test output **329 passed, 0 failed**.  
**Production Worker:** `biner`, version number 68, ID `ab539ab7-505d-46ab-a8a4-1f7219e0daf6`.  
**Cloudflare deployment:** `57464696-7578-4857-aca3-ab457e859b19`, created `2026-12-12T23:10:23.875721Z`, allocation **100%**.

### Delivered changes

- Removed the `BINER_LEGACY_FEATURES` environment variable from `wrangler.jsonc`.
- Changed the central `isLegacyFinancialApiRoute(path, method, url)` check to unconditional enforcement. No environment value, including `enabled`, can reactivate legacy wallet, money-movement, Dipay, trading, MOU, Admin finance, or Owner finance routes.
- Health/config always report `legacyFeatures: DISABLED`.
- Expanded legacy route regression tests across environment flag states and verified retired handlers return HTTP 410 before D1 access.
- Replaced old tests that expected the retired deposit, withdrawal, Dipay, trading, and Admin settlement features to remain operational. Preserved Member authentication and Admin/Owner role-isolation coverage on active routes.
- Preserved the existing Worker, custom domain, D1 binding, D1 database, Admin credentials, Google OAuth secret bindings, and production data.

### Verification boundary and remaining cleanup

- Cloudflare's version detail confirms the production version still has the existing D1 binding `DB` to database `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, plus the existing Admin and Google OAuth secret bindings. Traffic allocation is 100%.
- No remote D1 migration, historical row deletion, balance/ledger mutation, secret rotation, authentication redesign, or infrastructure replacement occurred.
- Cloudflare control-plane and Wrangler deployment output are verified. A direct external HTTP probe of `https://biner.my.id/api/health` and `/api/config` was not available from this environment; do not claim the external probe succeeded.
- **Physical source cleanup is not complete.** Retired handler/helper implementations and some non-active UI/template code still exist in `src/index.js`, `src/ui.js`, and supporting modules, although the API boundary now blocks the routes unconditionally. Historical migrations and production data remain intentionally retained. Physical removal must follow an exact dependency/caller and retention audit, then full public-page, auth, Member, Admin, Owner, and regression validation.
- Overall Gate 0 remains **NOT GO**: Koin ledger, Admin manual credit persistence, reservation/recovery, outcome engine, and persisted Admin Winrate Global/Per User are not implemented/verified.

**Next exact action:** map and remove unreachable legacy backend handlers/helpers and non-active UI/template fragments in a separate review branch; preserve active market snapshot, public pages, Google OAuth, Member/Admin/Owner controls, D1 history, and all production data; rerun the complete suite before deploying the source-pruned build.

## 10. Member visual rollout work unit — 2026-12-15

**Official visual authority:** `BINER_Member_Area_Mockup_Individual_Screens(2).zip` supplied in the BINER project conversation. It contains 20 individual screen images plus README.md and INDEX.txt. The README and individual screens govern the after-login Member visual direction.  
**Phase 1 PR:** #63 — https://github.com/aryaandrayugabali01-hue/bin/pull/63  
**Merged main commit:** `5f842acb635bfcfadb3ad4579ecd6707cc470eda`  
**Review head:** `f0bb5ecff12340009e357d030b5acd01785c5ade`  
**GitHub Actions main run:** `49348718960` — completed successfully. Source packing, `npm run check`, and `npm test` passed. Regression summary: **294 passed, 0 failed**.  
**Production Worker:** `biner`  
**Cloudflare deployment ID:** `8de6d76d-06dc-463e-8b1c-faf5c343a43b`  
**Worker version:** `6861f2a1-6607-40e0-b315-1f06d3030faa` (**version number 75**)  
**Traffic allocation:** 100%  
**Deployment timestamp:** `2026-12-14T17:32:11.800539Z`

### Phase 1 delivered
- `src/ui.js`: Member-only visual styling is scoped to `body.user-portal-active`; Public, authentication, Admin, and Owner surfaces remain outside this theme change.
- Member header, card shell, palette, and fixed bottom navigation are aligned to the v1.1 dark navy/cyan direction.
- Bottom navigation is now **Home → Arena → Log → Profil**.
- Member Home hierarchy now includes greeting/status, Koin balance card, daily activity summary, and Arena quote preview slots.
- Koin balance and transaction-derived numbers remain unavailable placeholders until the authoritative ledger/backend is implemented. The mockup's sample figures are not exposed as real production account balances.

### Safety and evidence boundary
- No D1 migration or production data write was performed.
- No ledger, Koin credit, reservation, round start, outcome settlement, top-up, payment, or withdrawal path was activated by this visual rollout.
- Cloudflare control-plane confirms Worker version 75 is deployed at 100%.
- External browser/DNS smoke check against `https://biner.my.id` was unavailable from the execution environment. CI and Cloudflare deployment evidence are verified; end-user visual rendering on a live browser remains not independently verified.

### Remaining visual rollout
| Phase | Scope | Status |
|---|---|---|
| 1 | Member shell, Home, and bottom-navigation order | LIVE — Worker version 75 |
| 2 | Arena assets, Arena trading, symbols, UP/DOWN confirmation, modal behavior | LIVE — Worker version 76 |
| 3 | Log tabs, filters, round detail, win/loss result, top-up detail visual-only | LIVE — Worker version 77 |
| 4 | Profile, account data, password, verification, notifications, settings, Drawer, Help Center | LIVE — Worker version 78 |

Overall Gate 0 remains **NOT GO**. This visual release does not change the outstanding Koin ledger, reservation/recovery, game outcome engine, or persisted Admin Winrate gates.

## 11. Member visual rollout work unit — Phase 2 Arena — 2026-12-15

**PR:** #64 — https://github.com/aryaandrayugabali01-hue/bin/pull/64  
**Merged main commit:** `cf400c0b91ec39be1d60ddd9e5cbf27140c2fc48`  
**Review head:** `803cd12a67030056e7171475f53b6f72b7d5337b`  
**GitHub Actions main run:** `49350245726` (run #988) — completed successfully. Source packing, `npm run check`, and `npm test` passed. Regression summary: **297 passed, 0 failed**.  
**Production Worker:** `biner`  
**Cloudflare deployment ID:** `00d00819-2af4-4ec5-bac9-bf2db508f1e7`  
**Worker version:** `81175b0c-ed7b-4e32-9afe-a3be61f8e59c` (**version number 76**)  
**Traffic allocation:** 100%  
**Deployment timestamp:** `2026-12-14T17:39:46.293139Z`

### Phase 2 delivered
- `src/ui.js`: Arena asset selector lists XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, and XAGUSD.vxc with local symbol search.
- Selecting a symbol opens the Arena trading presentation. The duration controls are 15s, 30s, 45s, 60s, and 5m.
- The wager control follows the mockup's 25:75 split between available Koin and the wager input, with local minus/plus controls.
- UP and DOWN each open an accessible confirmation dialog. The Confirm action remains disabled pending the authoritative Koin ledger, reservation, round outcome engine, and Gate 0.
- Prices, available balance, multipliers, potential win, and result remain unavailable placeholders; the sample values from mockup PNGs are not used as production data.
- State for symbol, duration, wager, and confirmation is local UI state only. No Arena API mutation is performed.

### Safety and evidence boundary
- No D1 migration or production data write was performed.
- No round creation, Koin reservation, result settlement, payment, or top-up path was activated.
- Cloudflare control-plane confirms Worker version 76 is deployed at 100%.
- External browser/DNS smoke check against `https://biner.my.id` remains unavailable from the execution environment; CI and Cloudflare deployment evidence are verified.

### Updated visual rollout status
| Phase | Scope | Status |
|---|---|---|
| 1 | Member shell, Home, and bottom-navigation order | LIVE — Worker version 75; superseded by 76 |
| 2 | Arena assets, Arena trading, symbols, UP/DOWN confirmation | LIVE — Worker version 76 |
| 3 | Log tabs, filters, round detail, win/loss result, top-up detail visual-only | NOT STARTED |
| 4 | Profile, account data, password, verification, notifications, settings, Drawer, Help Center | NOT STARTED |

Overall Gate 0 remains **NOT GO**. The visual work does not implement the outstanding ledger, reservation/recovery, outcome engine, or persisted Admin Winrate.

## 12. Member visual rollout work unit — Phase 3 Log — 2026-12-15

**PR:** #65 — https://github.com/aryaandrayugabali01-hue/bin/pull/65  
**Merged main commit:** `bba23696b62a5861adc0f662f01bf1f7741da7c4`  
**Review head:** `95983463f94661f9ca3e3a52ff005749b93d701f`  
**GitHub Actions main run:** `49352038448` (run #1008) — completed successfully. Source packing, `npm run check`, and `npm test` passed. Regression summary: **299 passed, 0 failed**.  
**Production Worker:** `biner`  
**Cloudflare deployment ID:** `1a5cb6e4-4056-46a7-81a1-75ff5eb7fcd9`  
**Worker version:** `1afc34fe-a103-4d7a-8efb-6c7a3058faaf` (**version number 77**)  
**Traffic allocation:** 100%  
**Deployment timestamp:** `2026-12-14T17:48:17.935256Z`

### Phase 3 delivered
- Member Log now follows the v1.1 hierarchy with **Permainan** and **Top Up** tabs.
- Shared date-from/date-to controls are available on both tabs.
- Games tab includes **Semua**, **Profit**, and **Loss** filters.
- Added separate detail screens for game rounds and Top Up transactions, with navigation back to Log.
- Balances, P&L, nominal, multiplier, result, timestamps and transaction references remain unavailable placeholders until authoritative data exists.
- No sample transaction rows or mock financial values are shown.

### Safety and evidence boundary
- No D1 migration or production data write was performed.
- No Top Up invoice, payment, Koin credit, ledger mutation, round settlement or withdrawal path was activated.
- Log and detail screens are UI-only and do not call payment or ledger APIs.
- Cloudflare control-plane confirms Worker version 77 is deployed at 100%.
- End-user browser/DNS smoke check against `https://biner.my.id` remains unavailable from the execution environment.

### Updated visual rollout status
| Phase | Scope | Status |
|---|---|---|
| 1 | Member shell, Home, and bottom-navigation order | LIVE — superseded by Worker version 77 |
| 2 | Arena assets, Arena trading, symbols, UP/DOWN confirmation | LIVE — superseded by Worker version 77 |
| 3 | Log tabs, date and result filters, game and Top Up details | LIVE — Worker version 77 |
| 4 | Profile, account data, password, verification, notifications, settings, Drawer, Help Center | NOT STARTED |

Overall Gate 0 remains **NOT GO**. The visual release does not implement the Koin ledger, reservation/recovery, game outcome engine, or persisted Admin Winrate.

## 13. Member visual rollout work unit — Phase 4 Profile and Drawer — 2026-12-15

**PR:** #66 — https://github.com/aryaandrayugabali01-hue/bin/pull/66  
**Merged main commit:** `cf1d55440356a43f84a80813817e36593dce071a`  
**Review head:** `2a1bd5871d997f3c32ea2b2af515538bf22bee2b`  
**GitHub Actions main run:** `49353711980` (run #1014) — completed successfully. Source packing, `npm run check`, and `npm test` passed. Regression summary: **302 passed, 0 failed**.  
**Production Worker:** `biner`  
**Cloudflare deployment ID:** `95ad55a9-1b2e-457f-9d81-8324a861a312`  
**Worker version:** `58a582fe-4618-42bc-af7e-71df975fc125` (**version number 78**)  
**Traffic allocation:** 100%  
**Deployment timestamp:** `2026-12-14T17:56:32.404644Z`

### Phase 4 delivered
- Member Profile now presents identity and account status with menu groups for account/security and preferences/information.
- Data Akun uses the existing authenticated profile update flow; email and phone are masked read-only.
- Ubah Kata Sandi uses the existing authenticated password update endpoint.
- Verifikasi reflects only the existing account verification flag. Document upload and approval remain unavailable.
- Pengaturan reflects the currently implemented dark theme and Indonesian language; unsupported persistent preferences are not shown as fake controls.
- Member Drawer destinations: Home, Arena, Log, Profil, Data Akun, Ubah Kata Sandi, Verifikasi Akun, Notifikasi, Pengaturan, Pusat Bantuan.
- Drawer state and modal state remain separate.
- Notification and Help styles follow the Member dark navy/cyan theme.

### Safety and evidence boundary
- No new KYC upload or approval endpoint was introduced.
- No fake persisted settings or preference toggles were introduced.
- No Koin, ledger, payment, reservation, or settlement behavior changed.
- Cloudflare control-plane confirms Worker version 78 is deployed at 100%.
- External browser/DNS smoke check against `https://biner.my.id` remains unavailable from the execution environment.

### Visual coverage after Phase 4
| Mockup screen group | Status |
|---|---|
| Member shell, Home and bottom navigation | LIVE — Worker version 78 |
| Arena asset picker and trading preview | LIVE — Worker version 78 |
| Log Games, Top Up, filters and detail screens | LIVE — Worker version 78 |
| Profile, account data, password, verification, notifications, settings, Drawer and Help | LIVE — Worker version 78 |
| All Symbols dedicated screen | NOT STARTED |
| Dedicated Win Result and Loss Result screens | NOT STARTED |

Overall Gate 0 remains **NOT GO**. Win/Loss visual screens must remain non-settling presentation until the authoritative game result and Koin ledger backend are ready.

## 12. Admin Winrate and automatic multiplier contract — 2026-12-15

**Status:** MERGED, MIGRATED, AND DEPLOYED TO PRODUCTION. Production transaction acceptance remains blocked by the absence of configured policy and controlled Member data.

**PR:** #93 — https://github.com/aryaandrayugabali01-hue/bin/pull/93 (merged)  
**Main commit:** `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`  
**GitHub Actions main push:** run #1232, conclusion SUCCESS. Validation includes local D1 migration history, source packing, `npm run check`, and `npm test`: **330 passed, 0 failed**.  
**Production D1 migration:** `0028_winrate_multiplier_contract.sql` applied at `2026-12-15 04:30:11`.  
**Worker:** `biner`  
**Cloudflare deployment ID:** `f5623454-2c7c-451e-a0c2-fb59e28edff1`  
**Worker Version ID:** `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`  
**Traffic allocation:** **100%**  
**Deployment timestamp:** `2026-12-15T04:30:16.168586Z`.

### Product contract

- Admin controls only **Winrate Global** and **Winrate Per User** percentages.
- Active, effective Per User policy overrides Global; without an active override, Global is used. Without an effective Global policy, new rounds are blocked.
- Initial Global percentage remains blank and is not seeded. Admin must explicitly choose the value.
- On MENANG, the system generates a random total multiplier from **1.85x–1.95x inclusive**, in 0.01x increments, including the original stake. Profit component is 85%–95% of the stake. The same rule applies to UP and DOWN.
- On KALAH, the round returns 0 Koin. Market prices are reference visuals; server-side outcome is generated from the effective Winrate policy.
- Legacy `payout_factor_bp` remains for historical compatibility. New rounds store `win_profit_percent` and `total_multiplier_bp`; public round output exposes `payoutMultiplier` as total return.
- Legacy `tradeMultiplier` / `.nx-trade-multipliers` refers to old Long/Short leverage, not Koin payout; those routes remain retired.

### Implemented files and safeguards

- `src/koin-engine.js`: Global fallback and Per User override; per-round probability outcome; rejection of legacy payout/distribution Admin input; UP/DOWN aliases; separate profit and total multiplier fields; snapshotting; duplicate-order replay; policy and provisioning idempotency.
- `src/ui.js`: Admin Global and Per User Winrate forms; manual ledger-backed Koin provisioning; persistent idempotency keys on Admin submissions; consistent Member Arena multiplier copy. Member round confirmation remains preview-only.
- `src/index.js`: public config exposes system multiplier range and `adminConfigurable: false`.
- `migrations/0028_winrate_multiplier_contract.sql`: explicit profit/multiplier columns; historical data backfill; Winrate-only policy triggers; probability-only round trigger; payout-rule snapshot validation; settlement arithmetic and state-transition guards.
- `README.md`, `docs/KOIN_WINRATE_MULTIPLIER_RULES.md`, `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md`: terminology and technical contract aligned.
- Regression tests cover multiplier bounds/math, Global/Per User precedence, duplicate round identity, idempotent provisioning replay, concurrent settlement, retry/recovery, cross-Member ownership, payout snapshot and migration guards.

### Production verification

- Cloudflare D1 migration history confirms `0028_winrate_multiplier_contract.sql` is applied; `koin_rounds` has `win_profit_percent` and `total_multiplier_bp`.
- Production still has 4 users and 0 Koin accounts, 0 rounds, 0 Winrate policy versions, 0 Koin ledger rows, and 0 policy audit rows. No sample or dummy Global Winrate and no test Koin balance were inserted.
- Current balance-ledger reconciliation checked **0 accounts** with **0 mismatches**. This is an empty-data check, not a transaction reconciliation with real records. Orphan ledger rows, orphan round owners, and overdue RUNNING rounds are 0.
- Current user eligibility: 3 active Members, none verified; therefore Per User override selection is unavailable until at least one Member is verified.
- Cloudflare control-plane confirms Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100% traffic. Direct HTTP reads of `/api/health` and `/api/config` could not be completed from this tool environment; do not claim a separate browser-level smoke test.
- Production transaction acceptance (real provisioning, duplicate orders, simultaneous live settlement, recovery with real rounds, and non-empty ledger reconciliation) remains **NOT EXECUTED** because there is no initial Global policy, Koin account, or controlled verified test Member. The automated regression tests use isolated/mock database fixtures and are not live production transaction evidence.

### Next exact action

Admin must set the approved Global Winrate percentage, then provision Koin to an authorized active Member. Verify that Member's identity and eligibility first. After there is a valid test account and configured policy, complete production acceptance with duplicate order, concurrent settlement, recovery, ownership isolation, and non-empty balance-ledger reconciliation. Do not seed a demo percentage or use dummy balances to make the system appear active.

## 14. Default Global Winrate and Admin slider amendment — 2026-12-15

**BOS decision:** Initial Global Winrate is **50.00%**. This supersedes the prior Section 12 statement that the initial value remained blank; that statement was accurate at PR #93 merge time but is no longer the active product decision.

**Admin interaction:** Global and Per User Winrate are adjusted only through 0.00%–100.00% sliders with 0.01% steps. The displayed percentage follows the thumb while moving; the existing authenticated policy endpoints save automatically when the slider is released. A Per User slider is available only for active, verified Members. An active, effective override applies only to its selected Member; all other Members inherit Global.

**Changed paths:** src/ui.js, migrations/0029_seed_global_winrate_50.sql, tests/admin-winrate-slider.test.mjs, README.md, docs/KOIN_WINRATE_MULTIPLIER_RULES.md, docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md, docs/KOIN_GLOBAL_WINRATE_DEFAULT_2026-12-15.md.

**Migration behavior:** Migration 0029 creates Global version 1 at 5000 basis points only when no Global policy exists. It records a POLICY_ENABLED audit event and does not replace an existing Global policy. If no active Admin/Owner identity exists at migration time, the migration creates no actor or policy; runtime remains fail-closed until the authorized identity and policy are present.

**Production boundary at this checkpoint:** Production D1 currently has migration 0028 applied and no Global policy rows. The new migration has not been applied to production. The Admin slider change and default seed require PR validation and the existing Gate 0 release approvals before production rollout. Current production has three active Members and zero verified Members, so Per User override remains unavailable until verification.

**Validation evidence:** GitHub Actions PR run #1237 / run ID 49465728016 completed with SUCCESS on commit `ce03353b84830b441403284eec96bd16a9a997d1`. Source packing passed; all D1 migrations through 0029 applied successfully to the isolated local database; `npm run check` passed; `npm test` recorded **338 passed, 0 failed**. PR #95 contains the implementation and is mergeable.

**Production boundary:** Production D1 remains at migration 0028. Read-only verification after CI showed no migration 0029, no Global policy row, and no policy audit row. No production policy seed, Koin account, balance, round, ledger write, or Worker deployment was performed. The current production Worker continues unchanged. Per User controls remain unavailable until at least one active Member is verified.

**Merge result:** PR #95 was merged into `main` on 2026-12-15. Merge commit: `3f30cd459e585ad9b5e0c99b1bbe8dd283814483`. The PR head was `6f350c8b02629f04bb6b597ab95b694da38df636`. Final PR validation run #1238 / ID `49465939682` passed; `npm run source:pack`, full local D1 migration history through 0029, `npm run check`, and `npm test` passed with **338 passed, 0 failed**.

**Post-merge production verification:** main push run #1239 is validating only. `.github/workflows/deploy.yml` allows production migration/deploy only through manual `workflow_dispatch` with Gate 0 GO, D1 migration, and Worker deployment approvals and required evidence. Cloudflare still shows the previous Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%. Production D1 remains at migration 0028; migration 0029 is not applied, `koin_policy_versions` and `koin_policy_audit` remain empty. No production write or deploy was made.

**Next exact action:** keep production unchanged until `audit/gate0-v11` contains an approved `GATE0_DECISION: GO`, plus verified backup/restore and Worker rollback evidence. Only then use the protected manual release workflow to apply migration 0029 and deploy the existing Worker. Per User overrides still require an active verified Member.


## 15. Live production and Winrate mainline refresh — 2026-12-15

**Evidence report:** `docs/gate0/evidence/run203-live-production-winrate-mainline-20261215.md` on `audit/gate0-v11`.  
**Main HEAD:** `0f531fa2e4e44ded7f15af839a466540c62b5693`.  
**Current Gate 0:** **NO-GO**.

- PR #95 merged Global/Per User sliders and initial Global Winrate 50.00%. Exact PR CI #1238 passed 338/338. Main push run #1240 passed validation; production deploy was skipped.
- Production Worker remains `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. The slider source change is not deployed.
- Production D1 `biner-db` has migration 0028 latest; 0029 not applied. Eight Koin tables exist, but Koin accounts, rounds, ledger rows, policy versions and policy audit rows are all zero.
- Production users: 1 active Admin, 3 active Members, 0 verified active Members, 0 Owner. Therefore Global 50.00% is not yet persisted/active; Per User is unavailable.
- Winrate controls are the only Admin policy settings: 0.00%–100.00%, step 0.01%, save on release. Total system return is random 1.85x–1.95x including stake, equivalent to 85%–95% profit; UP and DOWN share the range. Stake is 100.00–100,000.00 Koin.
- Production remains gated by Gate 0 GO and release evidence. Production D1 restore/undo and Worker traffic rollback remain untested; owner security, public/auth, external-consumer and market-reference acceptance remain open.
- Run 203 used only D1 SELECT statements: `rows_written=0`, `changed_db=false`. No production migration, policy seed, Koin provisioning, settlement, secret change or Worker deploy was made.

**Next exact action:** close the remaining Gate 0 blockers and verify production backup/restore and Worker rollback before a controlled release of migration 0029 and the current main Worker.


## 16. Backend acceptance recheck — 2026-12-15

**Evidence:** `docs/gate0/evidence/run204-backend-acceptance-and-open-blockers-20261215.md` on `audit/gate0-v11`.  
**Decision:** **GATE 0 NO-GO**.

- Current main validation run #1241 passed, deploy skipped.
- Owner security PR #89 validation #1235 passed 356/356; independent security review and merge remain open.
- Member integration PR #96 exact-head validation #1245 passed; it remains draft/unmerged and browser acceptance is pending.
- Koin backend exists in main and automated CI validates local D1, policy resolution, snapshots, idempotency, settlement and scheduled recovery. These do not yet constitute production transaction acceptance.
- Production D1 is at 0028; 0029 Global 50% seed remains unapplied. There are no production Koin accounts, balances, rounds, ledger or policy rows; zero verified Member and zero Owner/owner_guard.
- Production D1 backup/restore/undo and Worker traffic rollback remain unverified. GitHub main branch protection is disabled/no rulesets.
- Product baseline discrepancy remains open: official package includes PROBABILITY + BATCH_QUOTA while main accepts PROBABILITY only. Explicit BOS amendment required. The 15 December multiplier decision 85–95% profit / 1.85x–1.95x total also needs an explicit package amendment record.
- No production migration, policy seed, account credit, round, settlement, deployment, traffic shift or recovery operation was performed.

**Next exact actions:** obtain an independent Owner security review and integrate PR #89 against exact current main; complete PR #96 browser acceptance; record explicit product amendments for BATCH_QUOTA and payout range; verify production restore/rollback and branch protection before any controlled production release.


## 17. Run 206 — Member Koin integration and backend acceptance — 2026-12-15

**Evidence:** `docs/gate0/evidence/run206-member-koin-probability-backend-acceptance-20261215.md` on `audit/gate0-v11`.  
**Decision:** **GATE 0 NO-GO**.

- PR #99 merged Member Koin API/UI integration and canonical symbol support; exact CI #1286 passed 344/344; main CI #1287 passed.
- PR #101 merged refreshed production snapshot restore workflow; main CI #1292 passed 347/347 through migration 0030. Fresh snapshot workflow has not yet been manually dispatched.
- BOS decision removed BATCH_QUOTA from BINER v1.1; only PROBABILITY is active. Product docs and regressions updated.
- SQLite D1 integration accepts full migration/trigger behavior including provisioning, reservation, idempotency, retry, concurrency, settlement, ledger reconciliation and historical .vxc round preservation through migration 0030.
- Owner security PR #102 current-main CI #1291 was in progress and no independent security review was present at this capture.
- Production D1 remains at migration 0028; 0029/0030 unapplied. Verified Members 0; Owner/guard 0; Koin accounts/rounds/ledger/policy/audit all zero. SELECT-only recheck: rows_written=0, changed_db=false.
- Worker remains the previous version at 100%. No production deployment, traffic shift, seed, provisioning or settlement.
- Open: independent Owner security review; Owner and verified Member setup; production policy/migration acceptance; manual snapshot restore run; production D1 restore/undo; Worker rollback; branch protection; public/auth browser and live Market Reference acceptance.

**Next exact action:** finish PR #102 exact-head tests and independent security review; then run the manual snapshot workflow against the current production snapshot into local D1, and gather the remaining production/browser/recovery evidence before any controlled release.

- Candidate revision after amendment and migration-column correction: commit `7edb2c37c620c99b4835a8475ef5e698f2030ed3`; exact-head validation is re-triggered after this checkpoint update. No production changes made.


## Member post-login cleanup candidate — 2026-12-22

**Working candidate:** PR #153, branch `fix/member-post-login-final-20261222`. The Member UI and regression tests are being consolidated on this existing candidate rather than creating another overlapping release path.

- Member route validation and page rendering now share one immutable `MEMBER_PAGE_VIEWS` map. The duplicate two-stage map override and redundant `trade` → `arena` navigation mapping have been removed.
- Home and statistics use Asia/Jakarta calendar boundaries. Daily metrics are based on settlement time; only terminal `MENANG` and `KALAH` outcomes contribute to net results and win-rate counts. Non-terminal/unknown technical records remain visible in the recovery screen and do not become losses.
- The canonical 12-symbol Market Watch remains in place, with unavailable quotes until feed runtime QA.
- Member QRIS Top Up follows the later BOS decision recorded in `docs/KOIN_TOPUP_AMENDMENT_2026-12-22.md`; this supersedes the older Top Up disabled placeholder only for Top Up. Production credit still requires the mode-specific Dipay credential, migration/release safeguards and live acceptance.
- Exact-head validation is pending after the cleanup commits. No production D1 migration, Koin provisioning, QRIS charge, Worker deployment or production traffic change is part of this candidate update. Gate 0 remains **NO-GO** until the documented backup/restore, Worker rollback and remaining release evidence pass.
