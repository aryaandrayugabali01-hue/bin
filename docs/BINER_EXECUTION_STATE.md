
> **Authority correction — 2027-01-01 18:32 WIB:** The active product authority is the direct BOS instruction effective 19 December 2026, as restored on current main by commit `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. For the exact amended scopes: Top Up is disabled; Koin has no Rupiah value or exchange rate; Market Reference is exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, visual only. PROBABILITY only, BATCH_QUOTA retired, Global Winrate default 50.00%, stake 100.00–50,000.00 Koin and winning profit component 0.85–0.95 remain active. Any older 1 January AC-1/2/3/5 wording below is superseded for these scopes.

# BINER Execution State

## Current authoritative snapshot — 2027-01-01

**Single active product authority:** [BOS Product Authority — 1 January 2027](BOS_PRODUCT_AUTHORITY_2027-01-01.md). Older decision records below are historical audit entries and do not override it.

### Active product decisions

- **AC-1:** Member Koin Top Up through QRIS Dipay is mandatory and must be functional.
- **AC-2:** Market Reference contains exactly these 12 symbols: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD.
- **AC-5:** exactly five chart timeframes: 1m, 5m, 15m, 30m and 1H. 4H is not part of the approved chart contract.
- **AC-3:** 1 Koin = Rp100; 0.01 Koin = Rp1. Use the invoice base amount for Top Up credit, not provider total/fees/unique code.
- Koin remains closed-loop, non-transferable and non-withdrawable. The Rp100 ratio does not allow cash-out or redemption.
- Market Reference is visual only and cannot determine round outcome, Winrate, payout or settlement.
- Other active rules retained: PROBABILITY only; BATCH_QUOTA retired; stake 100–50,000 Koin; round durations 15, 30, 45, 60 and 300 seconds; initial Global Winrate 50%; winning profit 0.85–0.95 and total return 1.85x–1.95x including stake.
- Top Up minimum amount and merchant maximum remain **BELUM DIKETAHUI** until confirmed from the actual merchant limits or approved configuration.

### Current repository and candidate state

- Repository: aryaandrayugabali01-hue/bin.
- Main HEAD at audit: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Consolidation branch created from that main HEAD: `qa/bos-authority-consolidation-20270101`.
- Authority document created in this branch at commit `ccba9478fa3704814e6534d937e69660dff799bd`; README, AGENTS and execution workflow have been aligned in subsequent commits.
- PR #166 remains OPEN / DRAFT, 83 changed files and 474 commits at the inspected head `751a151698a41249cdaf70857fc587ecd49a476d`; it has no formal independent review and was not mergeable at inspection.
- PR #166's candidate contains a 12-symbol catalogue and Dipay Top Up implementation, but its chart adapter currently exposes six timeframes (M1, M5, M15, M30, H1, H4). AC-5 requires removing H4 and keeping the five approved timeframes.
- Current main runtime does not yet implement the approved 12-symbol live Market Reference and mandatory Dipay Top Up as a unified, tested release candidate. Source integration, exact provider acceptance and parity tests remain open.

### Current production evidence — read-only, 2027-01-01

- Cloudflare Worker `biner`: deployed version 89, 100% traffic; no production Worker deployment was performed during this work.
- D1 `biner-db`: latest applied migration 0028.
- `admin_user_assignments` and `koin_topup_orders` tables are absent in production.
- Owner and Owner Guard rows are 0; Koin account and round rows are 0 in the inspected production baseline.
- No production D1 writes/migrations, Worker deployment, traffic change, secret change, Owner bootstrap, Koin credit or payment operation was performed in this work.
- Repository `main` branch was reported unprotected by the GitHub branch endpoint at audit time. Protected production environment required reviewers and independent review remain to be configured/verified separately.

### Gate 0 decision

**GATE 0: NO-GO.** Product AC-1/2/3/5 are now explicitly decided. Remaining blockers are implementation parity and exact-head CI, feed/provider acceptance for all 12 symbols, five-timeframe enforcement, Top Up minimum/merchant limits and live/sandbox acceptance, production secrets and Owner setup, public/auth visual acceptance, independent review, production protection, and schema-aware backup/restore/Worker rollback evidence.

No production action is authorised by this checkpoint. All following dated entries are historical execution records; where their product wording conflicts with the 1 January 2027 authority, the authority document above prevails.

---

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


## 18. File hygiene audit and safe cleanup — 2026-12-30

**Task:** BINER file hygiene — duplicate files, dead files, and accumulated/overlapping files.  
**Branch:** `chore/file-hygiene-20261230` (based on `main`).  
**Base commit:** `242fe22363af465aa926dbb27acfd1e89f68d711`.  
**Status:** PARTIAL — one provably empty file removed; runtime orphan and historical-file candidates remain under dependency review.

### Verified evidence

- Supplied authority archive `BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip`: SHA-256 `e1194d621f1ad96e9220086e3949d8652acd198f77aa28d5f2460cfbd7641934`; ZIP integrity check PASS; manifest count 84/84 with no missing or hash/size mismatch; 0 exact duplicate files; 0 broken relative Markdown links.
- Repository `main` inventory at the base commit: 168 tracked files; no repeated Git blob SHA across different paths.
- `tests/shar.md` was 0 bytes and the test script only runs `tests/*.test.mjs`; it was deleted from this cleanup branch.
- Existing CSS regressions `tests/css-cascade-dedup.test.mjs` and `tests/css-empty-rule-hygiene.test.mjs` enforce duplicate-declaration and empty-rule hygiene. The latest recorded cleanup document reports zero identical CSS declarations and zero empty CSS rules. No new CSS rewrite was justified by the current checks.

### Kept by dependency or history contract

- `src/index.js.gz.b64` and `src/ui.js.gz.b64` are generated by `scripts/pack-source.mjs`; `predev` and `predeploy` regenerate them. They are build/distribution outputs, not dead files.
- Public image/logo assets and the Worker static-asset maps have linked serving/tests; they were not removed as apparent duplicates.
- The 33 sequential migration files are schema history. Historical migrations are not removable just because later migrations supersede their behavior.
- Revision 6 and Revision 8 reference ZIPs, dated amendments, and the `99_ARSIP_NON_AKTIF` package folder are distinct authority/history records, not byte-identical duplicates.
- `src/trade-quote.js` has no import from active `src/index.js`, but `tests/trade-quote-regression.test.mjs` imports it. Existing PR #149 proposes broader removal/refactor (21 files, 5,328 deletions) and remains open; this cleanup deliberately does not duplicate or bypass that review. Exact-head validation of that PR remains **belum diketahui** from this audit.
- `tests/Biner_Execution_Status_2026-11-16.md` is a historical Markdown note, not an executable test. It remains until references and archival destination are checked.

### Validation and boundaries

- ZIP/hash/manifest/link checks and repository tree/blob checks: PASS.
- Full `npm run check && npm test`: NOT RUN in this connector-only cleanup; GitHub PR CI is the required source validation.
- No source module, CSS, public route, product contract, migration, D1, Worker, secret, domain, binding, user, Koin balance/ledger/round, or production traffic was changed.

**Next exact action:** reconcile PR #149 with current `main`, confirm its full regression coverage on the exact head, then decide whether the unused Trade helper and its isolated test can be retired together. Re-check the historical Markdown note's inbound references before moving it out of `tests/`.


### Follow-up CI evidence — 2026-12-30

- Existing broad cleanup PR #149 exact recorded head `d1b1abdb0f293f8c6c2ce1ac4a69ad5d3bc4bec1` was rechecked. Validation run `50882093326` failed after packaging and isolated D1 migration passed; regression tests 307 (Member Log history) and 352 (legacy financial/Dipay API guards) failed. Its Worker deploy job was skipped. This confirms PR #149 is not a validated deletion path for the orphaned Trade code yet.
- File-hygiene PR #172 validation run `52714554017` was observed as: validate=in_progress. No PASS is claimed at this checkpoint update.


## 19. Deep file cleanup — 2026-12-30

**Task:** remove verified runtime-orphan files, duplicate test coverage and stale file placement.  
**Branch:** `chore/deep-file-cleanup-20261230`, based on main `84b2853831928b7988ad82562423b026ee1e8723`.  
**Status:** IN PROGRESS — narrow source cleanup applied; exact-head CI required before merge.

### Changes in this work unit

- Deleted `src/trade-quote.js` and `tests/trade-quote-regression.test.mjs`: the helper had no importer in any active `src/` module; its only importer was the dedicated unit test. BINER's current active product is the non-cash Koin game and legacy trading is retired.
- Removed one semantically duplicate test case from `tests/member-koin-ui.test.mjs`. The same test name and the same four assertions were present twice; one equivalent assertion block remains.
- Removed `public/hero/biner-market-workspace.webp` and its `STATIC_ASSETS_EXTRA` entry. Repository-wide source/test inspection found no consumer; the asset was only exposed through the static-asset map.
- Moved the 8 December 2026 imported-source status note from `tests/Biner_Execution_Status_2026-11-16.md` to `docs/archive/BINER_EXECUTION_STATUS_2026-11-16.md`. Its text is preserved as historical context; it is not an executable test.

### Preserved intentionally

- All 33 migrations remain as ordered schema history, including superseded legacy migrations.
- Generated `.gz.b64` distribution files and static asset modules remain because the pack script, Worker imports and deployment lifecycle rely on them.
- The narrow/light brand images remain for compatibility pending a separate public URL usage review; no deletion is claimed for them.
- The larger stale UI/Trade cleanup in PR #149 is not copied wholesale: its exact-head CI failed two unrelated regression assertions and its base predates later Owner/Admin/Koin changes. The current cleanup removes only independently verified orphans.

### Validation boundary

- Prior PR #172 CI and post-merge main validation both passed; deploy job was skipped.
- This work unit's `npm run check && npm test` is pending exact-head GitHub Actions.
- No Cloudflare Worker, D1 table/data/migration, secret, binding, domain, user, balance, ledger, round, settlement or production traffic was changed.
- Live production remains Worker v89 / 100% and D1 migration 0028. Gate 0 latest Run 632 remains NO-GO; no production deployment or migration is authorized by current release evidence.

**Next exact action:** run exact-head CI, inspect all failures, then re-inventory the repository tree and source/static asset references before proposing the next deletion batch.


### Follow-up cleanup — obsolete dotenv template

- Deleted root `.env.example`, which contained only `APP_NAME` and `APP_BRAND`; neither variable is referenced by the runtime, build, package scripts or deployment workflow. No dotenv package or loader is present.
- Kept `.dev.vars.example` as the single documented local Cloudflare Worker secret template; README instructs developers to copy it to `.dev.vars`, and Wrangler uses that path.
- Removed the now-unneeded `!.env.example` exception from `.gitignore`.
- Retained `biner-logo-dark.webp` and `biner-logo-light.webp` for public-URL compatibility: no current UI consumer was found, but historical/external direct requests are **belum diketahui**. They remain candidates pending production request evidence.


## 20. Dead-code and retired asset pruning — 2026-12-30

**Task:** remove code/assets proven unreachable from the active BINER v1.1 runtime.  
**Branch:** `chore/deep-prune-legacy-orphans-20261230`, based on `main` `41f0116a1629fdaedbdd035d454d587c6a737f7c`.  
**Status:** COMPLETE IN MAIN — merged by PR #174 as commit `4d38dbf663f786be069184ddbedfee24112c0f80`; exact-head and post-merge CI both PASS.

### Removed in this work unit

- Removed the uncalled `beginIdempotency`, `completeIdempotency`, `releaseIdempotency` and `runIdempotentBatch` helper cluster from `src/index.js`. The old `idempotency_requests` migration history remains untouched.
- Removed the unused single-key `rateLimitAuth` and `authBlocked` helpers. Active authentication uses the dual-key admission path and its dedicated regression tests.
- Removed unused `DIPAY_BASE_URL` and `DIPAY_CALLBACK_URL` constants; the old Dipay routes remain centrally retired with HTTP 410.
- Removed the unimported legacy Trade candle/order-book provider from `src/market-data.js` and its dedicated regression test. The active `getLiveMarketSnapshot` ticker path remains imported by the Worker.
- Removed unused Member `assetPrice` and `walletValue` helpers, the unrendered pre-Koin `HERO_SLIDES` carousel/controller, its stale state and event hook, and its orphan CSS rules.
- Removed four legacy carousel WebP files and their Worker static-map entries. The active public landing artwork `biner-landing-hero.svg`, `biner-landing-promo.svg` and `biner-landing-cta.svg` is preserved.
- Updated the retired-hero, Stage 1 source-boundary, and public-landing test contracts; added regression checks against reintroducing these dead modules/assets.

### Preserved intentionally

- All 33 ordered SQL migrations remain intact, including historical idempotency/legacy schema records.
- Active ticker providers, Admin/Owner authentication, Koin engine, `publicLandingView`, current artwork, all live routes, `.gz.b64` packaging, and static assets with active runtime references remain.
- Legacy Trade UI and its source tests remain for a separate dependency-aware cleanup because removing the whole route requires a wider UI/event-handler regression review. This patch only removes the unimported data provider and orphan carousel cluster.

### Validation and production boundary

- PR CI run `52755039182` and main CI run `52755928274` both PASSED: 419/419 tests, 0 failed, 0 skipped; source packing and full local D1 migration passed.
- No Worker, D1, migration history, secret, binding, domain or production traffic is changed.
- Live Worker remains v89 / 100%; production D1 remains migration 0028. Gate 0 Run 632 is NO-GO, so no production deployment or remote migration is authorized.

**Live production:** not deployed. Gate 0 Run 633 remains NO-GO; production Worker remains v89/100% and D1 remains migration 0028.


### Final local-variable sweep — 2026-12-30

- Removed the unused `orderRows` local renderer in `legacyTradeView()` and the unused `moneyKoin` formatter local in `adminView()`; neither identifier had a caller/reference beyond its declaration.
- Added assertions in `tests/legacy-decommission.test.mjs` to prevent either unused local from returning.
- The legacy Trade page itself is still retained as a separate compatibility surface; this change removes only the unused local helper.


### Legal-page local-variable sweep — 2026-12-30

- Removed the unused `privacyActive` and `termsActive` locals in `src/legal-pages.js`; neither flag was inserted into the returned HTML.
- Extended the legacy-decommission regression guard so the unused flags cannot return.


### Persistent file-hygiene regression guard — 2026-12-30

- Added `tests/file-hygiene.test.mjs`, automatically included by `npm test`.
- CI now asserts: zero-byte file count is zero; no byte-identical files exist under multiple paths; numbered SQL migrations remain unique and sequential; every public image/SVG asset has one matching Worker static-map key and no orphan/missing map entries.
- Local-only secrets and generated folders (`.dev.vars`, `.env`, `.wrangler`, `node_modules`, `coverage`, `dist`) are excluded from the scan.


### Live screenshot parity check — 2026-12-30

- Compared the supplied biner.my.id Member Home screenshot with the canonical source. The screenshot contains the retired label `Quote Arena` and five `.vxc` symbols; these labels are absent from `main/src/ui.js`, whose `memberKoinHomeView()` renders the current `Market Reference` section.
- Added a regression guard so `Quote Arena` and `.vxc` market labels cannot re-enter the canonical Member UI source.
- Live Cloudflare Worker remains version 89 at 100% traffic, deployed 2026-12-15. Production D1 remains migration 0028, with `owner_guard=0`, no Admin–Member assignment table, and no Koin Top Up table. Read-only queries confirmed no rows written or DB changes.
- The workflow intentionally does not deploy on push. Production deploy requires manual `workflow_dispatch`, Gate 0 `GO`, backup/restore PASS, Worker rollback PASS, and three explicit YES inputs. Gate 0 Run 633 is `NO-GO`; no Worker/D1/secret/binding/domain change was made. `Market Reference` data integration and failure-state acceptance remain unresolved in current Gate 0 evidence.


### CI failure diagnosis and exact correction — 2026-12-30

- PR #174 exact-head CI run `52739732671` executed 419 tests: 418 passed, 1 failed. The only failure was `tests/trade-ui-regression.test.mjs` still slicing `tradeView()` to the deleted `assetPrice()` boundary.
- Corrected the test boundary to `legacyTradeView()`. No production/runtime logic was changed for this test-only failure.
- The same run confirmed the retired Quote Arena guard, source/static-asset alignment, Admin login extraction, and new hygiene suite pass.
- Exact-head CI for commit `4c6e4ba8ba503caef66920998956f41f4129bebf` must still be run before merge; no passing result is claimed yet.

## 21. Live Worker Quote Arena source confirmation and closeout — 2026-12-30

- Read-only download of the currently deployed Worker script (version 89, upload/deploy recorded 2026-12-15) confirms its `memberKoinHomeView()` still builds the old `Quote Arena` card and old `.vxc` symbols visible in the supplied screenshot.
- Current `main/src/ui.js` does not contain `Quote Arena` or the old `.vxc` symbol labels. The PR #174 regression guard asserts those strings cannot return to canonical UI source.
- This separates repository cleanup from the stale production artifact: the old UI remains in the active Worker version, not in the cleaned `main` source.
- PR #174 is merged at `4d38dbf663f786be069184ddbedfee24112c0f80`; exact-head PR CI and post-merge main CI both pass 419/419.
- Production Worker, D1, secrets, bindings, domain and live traffic were not mutated. Gate 0 Run 633 remains NO-GO; D1 migration 0028, owner_guard 0, assignment table absent, and top-up table absent. Production release remains blocked until the release gate is GO.

## Run 645 — 2026-12-30T23:38:14+07:00 Asia/Jakarta

- Authority ZIP SHA-256 verified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.
- Audit branch synchronized to current main through merge commit 7b1daced745225d5489f7a7a2bbba8d2b27ff3d2; main unchanged.
- Main CI #52756784966: 419/419 PASS; deploy skipped.
- QA candidate source head 7e924972a947b264eba9e95d83c922e8406a3fe8: restore #52789285372 520/520 PASS; Owner/Admin/Global-50 #52789285067 519 passed, 0 failed, 1 skipped. Local D1 only.
- Production D1 read-only recheck: migration 0028; Owner 0; owner_guard 0; Admin 1 CLOSED/0 active; members 16 with 5 ACTIVE; auth_epoch and admin_user_assignments absent; Koin account/ledger/round/policy rows all 0; stake cap 100,000.00; rows_written=0; changed_db=false.
- Worker biner v89 at 100%. Owner secret names absent. Main deploy workflow lacks protected environment and schema-aware rollback scripts; protected workflow remains in Draft PR #170 with 0 reviews.
- Gate 0 remains NO-GO. No production changes.
- Next exact task: close Owner custody and protected GitHub environment prerequisites, then secure independent review of PR #170; continue Market Reference runtime/rights and rollback verification before any release.


## Run 673 — 2027-01-01T01:31:17+07:00 Asia/Jakarta

- Reopened the exact authoritative Gate 0 ZIP; SHA-256 matched and embedded manifest verified 64/64. BOS 15/19 December amendments applied over the immutable package where explicitly scoped.
- Main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-run HEAD `927d17cf9a46af642b8552f00ec5d9297676b4f7`; Worker v89/100%; D1 `biner-db` migration 0028.
- Direct D1 SELECT/PRAGMA recheck: Owner/owner_guard=0; admin/CLOSED=1; Member ACTIVE=5/CLOSED=11; Koin accounts/ledger/rounds/policies/audit/batches/Admin operations=0; 50,000 cap and batch-table write guards are not live. `rows_written=0`, `changed_db=false`.
- PR #175 exact-head candidate guard inspected; local synthetic Node matrix 5/5 PASS. GitHub Actions exact-head rerun still failed before steps with `BlobNotFound`; no CI PASS claimed.
- Market source/Member UI and current official provider terms rechecked; required symbols/timeframes and licensing proof remain incomplete.
- Evidence: `docs/gate0/evidence/run673-live-d1-market-pr175-recheck-20270101.md`. Gate 0 remains NO-GO; production resources unchanged.

## Run 674 — 2027-01-01 (2027-01-01T02:32:06.452+07:00 Asia/Jakarta)

- Authority ZIP reopened and SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; PR #170 QA head `f27ce70fe7a79b5126e4912f65871a9e920fff62`; PR #175 head `b09962dce1d34280b48cc515e50d8fed7310fb2a`.
- Worker biner v89 / 100%; D1 biner-db migration 0028. Owner=0, owner_guard=0, active Admin=0, assignment table absent; Koin accounts/ledger/round/policy rows=0; rows_written=0; changed_db=false.
- Inspected PR #170 Owner singleton, auth_epoch, direct Owner credential/bootstrap, Owner-created Admin, Admin–Member assignment and local D1 acceptance source. No production Owner custody exists; Owner secrets/bootstrap names are absent.
- Fixed G0-537 QA workflow checkout to exact triggering SHA and added a regression test. Commits: `9ad92c65ab20c7d6d020ea47dbaee9065d742272`, `7c8948c6b4ab061c65a7abe939649f364c2b071e`, current PR #170 head `f27ce70fe7a79b5126e4912f65871a9e920fff62`.
- G0-537 run #53025596966 and restore #53025596904 failed before runner allocation; no test or restore ran. PR #175 validate job also has runner_id=0; no rerun performed.
- Rechecked actual market provider chain, Member Arena placeholder, timeframe mismatch and current provider terms. Market rights and BINER classification remain BELUM DIKETAHUI.
- Evidence: `docs/gate0/evidence/run674-owner-assignment-restore-workflow-review-20270101.md`. Gate 0 remains NO-GO. Production public/auth pages, Worker, D1, bindings, secrets, users, balances, ledger, rounds, settlements and traffic unchanged.

- **Next exact task:** `G0-675-EXACT-HEAD-RUNNER-RECOVERY-OWNER-CUSTODY-AND-RESTORE-RECHECK-001` — recheck runner allocation for PR #170 workflows and PR #175; if runners are assigned, execute exact-head CI/Owner QA/restore and collect full logs. If still unassigned, continue source-level A/B/rollback audit and close independent Gate 0 evidence.

### Run 674 addendum — CI/protection

PR #170 exact-head Biner CI #53025600238 / job #164189242926 failed before runner allocation (`runner_id=0`, `steps=[]`, 404 `BlobNotFound`); deploy skipped. The G0-537 and restore jobs also failed pre-runner. Branch metadata shows `protected=false`, but branch-protection/rulesets APIs returned 403, so actual protection state is BELUM DIKETAHUI.

- Static source assertion suite against exact PR #170 head passed 12/12 (workflow exact SHA, local D1 isolation/cleanup, Admin session/assignment and A/B tests, market provider/symbol mismatch, Member placeholder, outcome-market separation). Full npm/Worker/restore tests remain unexecuted because Actions jobs never received runners.

- Final D1 trigger check confirms the production 100,000.00 Koin ceiling and no batch INSERT/UPDATE guards; read-only metadata `rows_written=0`, `changed_db=false`.


## Run 690 — 2027-01-01T19:30:21+07:00 Asia/Jakarta

**Task:** `G0-690-LIVE-PRODUCTION-D1-OWNER-MARKET-RECHECK-001`  
**Status:** IN PROGRESS — Gate 0 remains NO-GO.  
**Authoritative ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 PASS.

### Verified this run
- GitHub main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; existing audit branch pre-run: `e36921b8ec20f08a9129b54d2c14864984ad838b` (2,391 ahead / 2 behind main).
- Worker `biner` v89 at 100%; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production D1 latest migration 0028.
- D1 SELECT-only schema, trigger and aggregate checks: no Owner/owner_guard/active Admin or Koin account/ledger/round/policy rows; stake trigger still allows 100,000 Koin; batch INSERT/UPDATE retirement guards absent. Every query rows_written=0; changed_db=false.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names absent; no values read.
- Main CI #53107088704 SUCCESS; PR #183 CI #53119331234 SUCCESS (422/422), deploy skipped. PR #183 open/unmerged; reviews and requested reviewers empty; code review service hit usage limit.
- Source recheck: legacy six-base ticker is not wired to authenticated Member; Arena remains placeholders with no required chart timeframes; exact disclosure absent; result renderer accepts WIN/LOSS while server uses MENANG/KALAH.

### Files updated in this work unit
- `docs/gate0/GATE0_BASELINE.md`
- `docs/gate0/DATABASE_LEDGER_MAP.md`
- `docs/gate0/AUTH_ISOLATION_AUDIT.md`
- `docs/gate0/MARKET_REFERENCE_AUDIT.md`
- `docs/gate0/OUTCOME_ADMIN_AUDIT.md`
- `docs/gate0/QA_RELEASE_BASELINE.md`
- `docs/gate0/GATE0_DECISION.md`
- `docs/gate0/evidence/run690-live-production-owner-market-recheck-20270101-1930.md`
- `docs/BINER_EXECUTION_STATE.md`

### Commands / checks / results
- `sha256sum` authoritative ZIP: PASS; `unzip -t`: PASS; manifest: 64/64 PASS.
- GitHub Actions main #53107088704: SUCCESS; PR #183 #53119331234: SUCCESS, 422/422; production deploy SKIPPED.
- D1 SELECT-only schema/trigger/count queries: PASS as read-only evidence; rows_written=0; changed_db=false.
- Local `git clone`/npm commands not run because the container cannot resolve github.com. No local test result is claimed.

### Production boundary
Public pages, auth pages, Worker, D1, bindings, secrets, users, balances, ledger, rounds, settlements and traffic were unchanged. No production migration, deploy, backup restore or rollback was executed.

### Blockers
Owner custody/secret setup and independent review of PR #183; live D1 migration parity; Member Market Reference feed/timeframes and exact disclosure; UI outcome label mismatch; production restore/Worker rollback rehearsal; protected release controls.

### Next exact task
`G0-691-MARKET-REFERENCE-PROVIDER-COVERAGE-AND-RELEASE-RECOVERY-EVIDENCE-001` — inspect official provider endpoint/rights and current workflow recovery controls, then update the corresponding Gate 0 evidence without touching production.

## G0-R697 — 2027-01-02 01:31 WIB

- Reopened and verified the exact authority ZIP: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive CRC PASS.
- Rechecked GitHub main `7a6f04e`, audit branch, PR #176, PR #184, Cloudflare Worker v95/100%, D1 migration 0028, Koin triggers, aggregate account state and market source.
- Found live contract drift: Top Up UI/API/config and Dipay callback remain in Worker v95; source still contains Rp100/Koin; 12 unverified instruments remain; Owner binding and Owner record absent; stake ceiling is 100,000.00 Koin; archival batch table lacks INSERT/UPDATE retirement guard.
- Main CI 419/419 PASS; PR #184 420/420 PASS (deploy skipped); PR #176 UI QA 598 PASS/6 FAIL, browser steps skipped; restore rehearsal not completed.
- Gate 0 remains NO-GO. No production changes.
- Next exact task: `G0-R698-OWNER-BOOTSTRAP-AND-PRODUCTION-ROLLBACK-PROVENANCE`.


## G0-R724 — 2027-01-02 22:28 WIB

**Task ID:** `G0-R724-PR176-QA-PR170-NAV-AND-LIVE-D1-RECHECK`  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` — SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; MANIFEST 64/64 PASS.  
**Main:** `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. **Audit branch pre-run:** `6d0b9d6a9724a808b74659222c0bbd1812ee8f3b`.

### Work completed
- Re-polled PR #176 exact-head Biner CI #53242072447 and UI Boot QA #53242072442: both SUCCESS. CI 602/603 pass, 0 fail, 1 skipped; UI boot 393×852, no page errors or failed requests, only expected unauthenticated `/api/auth/me` 401. The skipped test is restored-production-D1 Admin A/B HTTP isolation.
- Rechecked production D1 schema and stake guard with SELECT-only queries: migration 0028; 26 raw table entries; 34 triggers; Owner=0; owner_guard rows=0; active Admin=0; assignment/auth_epoch absent; Koin account/ledger/round/policy rows=0; Top Up table absent; stake max still 100,000.00 Koin.
- Inspected PR #170 current-head CI #53311754030: 555 tests, 549 pass, 5 fail, 1 skipped. Five failures were caused by `memberNavTarget` mapping legacy `trade` to Arena and secondary `all-symbols` to a highlighted tab.
- Fixed only `src/ui.js::memberNavTarget` on PR #170 QA branch; commit `f6ffe9ddca34576d50f5e247578c6422e033ef54`. No public/auth route or markup changed.
- Triggered new exact-head Biner CI #53318018032; status IN_PROGRESS at capture. No PASS claimed.

### Files / commits
- PR #170 QA branch: `src/ui.js`, commit `f6ffe9ddca34576d50f5e247578c6422e033ef54`.
- Audit branch: `docs/gate0/evidence/run724-pr176-ci-ui-pr170-nav-fix-d1-recheck-20270102-2228.md`, plus Gate 0 baseline, database, auth, QA and decision updates in this run.

### Test / acceptance result
- PR #176 Biner CI and UI Boot QA: PASS with the one production-snapshot A/B test skipped.
- PR #170 corrected exact-head CI: IN_PROGRESS.
- Gate 0: NO-GO.

### Production boundary
No public/auth page, Worker, D1 row/schema, binding, secret, user, balance, ledger, round, settlement or traffic changed. D1 queries were SELECT-only; `rows_written=0`.

### Blockers
Production Owner custody and bindings; Admin assignment/auth_epoch parity and authenticated A/B isolation; 50,000 Koin D1 stake cap; Market Reference rights and full pair/timeframe coverage; production restore/rollback proof; exact-head PR #170 CI/G0-537 acceptance.

### Next exact task
`G0-R725-PR170-EXACT-HEAD-CI-AND-G0537` — poll #53318018032; after it passes, trigger G0-537 on the exact corrected head and verify Owner/Admin/Global-50 local-D1 acceptance.


## G0-R724A — 2027-01-02, corrected candidate rerun

- Task ID: `G0-R724A-PR170-ALIGN-LEGACY-SECONDARY-NAV-TESTS`.
- Code fix commit: `f6ffe9ddca34576d50f5e247578c6422e033ef54` (`src/ui.js`, remove legacy `trade` and secondary `all-symbols` tab mappings).
- Regression-test alignment commit: `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1` (`tests/member-koin-ui.test.mjs`, assert both routes remain unhighlighted).
- Run #53318018032 was cancelled after the test-alignment commit. New exact-head Biner CI #53318332171 and G0-537 #53318327783 are IN_PROGRESS on `32600d8...`; source packing and dependency setup have passed, full regression and Owner acceptance are pending.
- No production/public/auth data or infrastructure changed. Next: poll both exact-head runs and update Gate 0 evidence from their final output.


## G0-R724C — source-level Top Up conflict and isolated Owner QA harness

- Task ID: `G0-R724C-PR176-TOPUP-CONTRACT-AND-G0537-SAFETY-AUDIT`.
- PR #176 source evidence: migration `0041_koin_topup_qris.sql` creates `koin_topup_orders` and `TOPUP_CREDIT`; `src/koin-topup.js` implements Dipay/QRIS invoice creation and ledger credit; `src/index.js` imports the handlers, exposes Dipay/Top Up routes, and reports `topUp.enabled=true`. This remains a direct conflict with the 19-Dec disabled-placeholder authority. PR #176 stays Draft/unmerged.
- PR #170 G0-537 script `scripts/run-g0-537-qa-acceptance.mjs` explicitly uses disposable local D1, Wrangler `--local`, checks Top Up schema absent, and states no Cloudflare API token, remote D1 or deployed Worker is used.
- Exact-head Biner CI #53318332171 and G0-537 #53318327783 are IN_PROGRESS on `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`. No final acceptance result claimed.
- Next: poll both runs; if green, retain local Owner/Admin/Global-50 acceptance as candidate evidence only, then continue production custody, market-provider and restore/rollback blockers.



## G0-R724D — official Twelve Data display-rights and coverage conditions (checked 2027-01-02)

- Twelve Data states that individual plans are for personal/internal use and data must not be shown outside the user's own company/institution; Basic is not licensed for commercial use. If data is shown to app/site users or the public, a business plan is required.
- Twelve Data business plans permit commercial external display subject to exchange licensing. Its business pricing page states that price data for regions outside the United States needs additional approval for commercial use, and redistribution requires a separate agreement.
- Twelve Data support documents intraday intervals from 1 minute to 8 hours, but says specific data availability depends on subscription tier and instrument and may be limited by historical licensing agreements. This establishes broad interval capability, not acceptance of the exact BTC/USDT, ETH/USDT, XAU/USD, EUR/USD × 1m/5m/15m/30m/1H matrix for the user's account.
- Fresh Cloudflare Worker settings inventory contains no Twelve Data/API-provider key binding. The actual BINER account plan, commercial classification, regional approvals, exchange licences, redistribution rights and per-symbol access are BELUM DIKETAHUI.
- Therefore Twelve Data is not cleared as the production provider. Market Reference remains visual-only, but provider rights and exact pair/timeframe coverage must be evidenced before Gate 0 GO.
- Official sources checked: [Twelve Data business pricing](https://twelvedata.com/pricing-business), [individual pricing](https://twelvedata.com/pricing), and [API introduction / data coverage](https://support.twelvedata.com/en/articles/5609168-introduction-to-twelve-data).



## G0-R724E — latest exact-head workflow poll (2027-01-02 22:38 WIB)

- Audit branch latest commit before this update: `c61466fb8b78a2e54db72242db32968cf0da348b`.
- PR #170 head remains `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`.
- Biner CI #53318332171: IN_PROGRESS. Checkout, Node setup, source packing, dependency install and full isolated D1 migration application completed successfully; regression validation is still running.
- G0-537 #53318327783: IN_PROGRESS. Checkout, Node setup, dependency install and source packing completed; source/regression checks are still running; direct Owner credential/Admin/Global-50 local-D1 acceptance is pending.
- No final PASS/FAIL is claimed for either run. No production change.
