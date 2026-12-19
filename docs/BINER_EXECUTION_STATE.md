# BINER Execution State

## Current authoritative snapshot — 2026-12-19

This snapshot supersedes older operational summaries below where they conflict. Historical run entries remain for traceability, not as current product authority.

### Active product decisions

- Winning profit component: **0.85–0.95 inclusive**, step 0.01; total winning return is **1.85x–1.95x including stake**. The 11 December ZIP's 0.89–0.95 value is obsolete.
- Admin Global/Per User Winrate is a separate 0.00%–100.00% outcome-distribution setting. Admin does not configure the multiplier.
- Outcome distribution is **PROBABILITY only**; BATCH_QUOTA is retired by the approved 15 December amendment.
- New-round stake is 100.00–50,000.00 Koin under the approved 15 December amendment.
- Global default is 50.00% under the 15 December amendment; initial Member Koin is 0; only manual Admin provisioning may credit Koin.
- Koin is closed-loop, non-cash, non-transferable and has no IDR/Rupiah valuation or exchange rate. Market Reference is visual only. Top Up is disabled “Segera Hadir”.
- The ZIP remains immutable. The 15 December amendment and 19 December correction supersede only their explicitly stated scope.

### Current repository and production snapshot

- Main HEAD at audit start: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; exact-head Actions run #1925 succeeded.
- Audit branch: `audit/gate0-v11`; Run 327 correction and Gate 0 evidence are recorded in docs/gate0/.
- Production Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, created 2026-12-15T04:30:16Z.
- Domain `https://biner.my.id`; D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head 0028.
- Read-only production counts: users=5; owner_guard=0; Koin accounts/Admin operations/ledger/rounds/policy versions/policy audit=0.
- Migrations 0029–0033 in current main are not applied to production. Production stake trigger still permits 100,000 Koin; the approved 50,000 cap is not live.
- D1 SELECT metadata: rows_written=0; changed_db=false. No production data, schema, Worker, users or public pages were changed.

### Current implementation evidence

- Current main `src/koin-engine.js` uses profit 85–95 and total multiplier 18500–19500 basis points; `tests/koin-engine.test.mjs` asserts both.
- Current main policy writes/rounds are PROBABILITY only. Historical batch reads do not enable BATCH_QUOTA.
- Active Member Koin screens display total 1.85x–1.95x, exclude Rp/IDR/DATA CONTOH and show Top Up as disabled. A dormant Top Up detail route is being removed in PR #127; that candidate is not merged/deployed.
- Production Worker v89/D1 0028 are older than current main; source parity and live round/policy/recovery acceptance remain unproven.

**Overall Gate 0 status: NO-GO.** Owner/owner_guard readiness, deployed-source provenance, public baseline, required Market Reference symbols/timeframes, D1 restore, Worker rollback and end-to-end Koin acceptance remain incomplete.


**Checkpoint initialized:** 2026-12-11  
**Repository:** aryaandrayugabali01-hue/bin  
**Default branch:** main  
**Overall Gate 0 status:** NO-GO — current main contains the Koin engine and local-D1 regression coverage, but production remains on Worker v89/D1 migration 0028 with no Koin operational rows; live Owner, recovery, public, market and rollback acceptance remain incomplete.

This file is the single operational checkpoint. Update it after each meaningful work unit. Do not start a new baseline audit while the recorded evidence remains valid.

## 1. Verified reference baseline

- Product package: BINER Member v1.1, Gate 0, revision 7, dated 2026-12-11.
- Archive SHA-256 and 64/64 manifest verification: see BASELINE_MANIFEST.md.
- Package root README is the highest active authority within the package; 99_ARSIP_NON_AKTIF is historical.
- The package is specification/mockup material, not the source code or deployment package.

## 2. Repository snapshot captured

The original 2026-12-11 snapshot below is historical. Current main HEAD at the 2026-12-19 audit is `a50563416a4ae7a969aeba8c26a7555a7058b4a5`. Current main includes `src/koin-engine.js`, Koin API dispatch, migrations 0023–0033 and local-D1 regression tests for provisioning, reservations, idempotency, settlement, recovery, policy and ownership. Main exact-head Actions run #1925 succeeded. Production Worker/D1 remain older and must be evaluated separately.

## 3. Existing infrastructure references

Repository configuration names:
- Cloudflare Worker: biner
- D1 database: biner-db
- D1 binding: DB
- Domain: https://biner.my.id
- Wrangler config: wrangler.jsonc
- Migration folder: migrations/
- Worker entry point: src/index.js
- UI entry point: src/ui.js

Current Cloudflare production snapshot (2026-12-19):
- Worker version 89 / ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head 0028.
- Production Koin accounts, Admin operations, ledger, rounds, policies and audit rows all 0.
- Migrations 0029–0033 are in current main but not applied to production. No remote migration or data write was performed.

The earlier 2026-12-13 version 68 / migration 0022 deployment record below is historical and must not be used as current infrastructure evidence.

## 4. Current product decisions and supersession ledger

1. **Payout correction, 2026-12-19:** profit component r=0.85–0.95 inclusive, step 0.01; N=M×r; H=M+N; total return 1.85x–1.95x including stake. The ZIP's 0.89–0.95 value is obsolete. This is not Admin Winrate.
2. **Admin Winrate:** Global/Per User 0.00%–100.00% controls MENANG/KALAH distribution server-side. The multiplier is independent and not an Admin setting.
3. **Outcome mode:** PROBABILITY only. BATCH_QUOTA was retired by the approved 15 December amendment; retained batch schema is historical compatibility only.
4. **Round stake:** 100.00–50,000.00 Koin under the approved 15 December amendment. Production D1 remains at migration 0028 and still permits 100,000; migration 0032 is not live.
5. **Koin boundary:** closed-loop, non-cash, non-transferable, no IDR/Rupiah valuation or conversion. Market Reference is visual only and never determines outcome or Koin value.
6. **Provisioning:** initial Member Koin is 0; manual Admin provisioning is the only credit path. Top Up is disabled “Segera Hadir”, without payment, invoice, API or ledger mutation.
7. The older 2026-12-11 decision to convert Rupiah asset prices using 1 Koin=Rp100 is superseded by the current non-cash/no-valuation boundary.
8. The 11 December ZIP remains immutable. The approved 15 December amendment and direct 19 December correction supersede it only within their stated scope.

## 5. Current workstreams

| Workstream | Status | Evidence / next action |
|---|---|---|
| Product contract reconciliation | DONE on audit branch | 19 December amendment records 0.85–0.95 profit / 1.85x–1.95x total; 15 December amendment retains PROBABILITY-only, 50% Global default, 50,000 cap and non-cash boundary. |
| Current main Koin engine | IMPLEMENTED IN SOURCE; production parity unproven | src/koin-engine.js, migrations 0023–0033 and unit/local-D1 tests; production Worker v89/D1 0028 are older. |
| Member UI | IMPLEMENTED IN SOURCE; responsive/production acceptance incomplete | Nine Koin view functions and derived states; active views exclude Rp/IDR/DATA CONTOH. PR #127 removes dormant Top Up detail route. |
| Admin Winrate | IMPLEMENTED IN SOURCE; live policy acceptance unproven | Global/Per User, PROBABILITY, pause, version/snapshot/audit source; production has zero policy rows. |
| Production stake cap | NO-GO | Production trigger still permits 100,000; migration 0032 (50,000 cap) not applied. |
| Owner/auth/account isolation | NO-GO | Production Owner=0 and owner_guard=0; deployed parity and A/B live tests not proven. PR #102 remains an auth/security candidate. |
| Public baseline | PARTIAL | Existing route/screenshot evidence; same-version screenshot and pixel/SSIM comparison remain incomplete. |
| Market Reference | NO-GO | Exact XAU/USD, EUR/USD and 30m support not present in current provider mapping; stale/disconnect UX remains unproven. |
| D1 restore / Worker rollback | NOT VERIFIED | Run a non-destructive local/QA restore and rollback rehearsal before release. |
| Production Koin data | NO WRITE | Current production Koin account/ledger/round/policy tables have zero rows; no provisioning or settlement performed. |

## 6. Validation baseline

- Main exact-head Actions run #1925: SUCCESS.
- Audit branch exact-head Actions run #50432870654: SUCCESS; source pack, isolated local D1 migrations and validation/regression tests passed; deploy skipped.
- PR #127 exact-head Actions run #50433180284: IN_PROGRESS at the latest checkpoint after local D1 migration; wait for test result before claiming pass.
- Production D1 checks were SELECT/catalog only; rows_written=0; changed_db=false.
- Production Worker/D1 were not changed. No migration, provisioning, balance, ledger, round or settlement mutation was performed.
- For schema work, verify the local D1 schema and migration history first. Remote migrations and production data mutations remain separately controlled operations.

## 7. Immediate next actions

1. Close exact-head CI for PR #127 and fix only evidence-backed failures; do not merge until all required tests pass.
2. Continue Gate 0 on deployed Worker v89 and production D1 migration 0028: Owner/owner_guard, source parity, stake cap mismatch, public baseline, Market Reference and account isolation.
3. Verify local/QA D1 backup/restore and Worker rollback without touching production.
4. Update this checkpoint and Gate 0 decision matrix with exact evidence after each work unit.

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



## 14. Member visual rollout — Phase 5 and live Gate 0 recheck — 2026-12-15

**Phase 5 commit:** `38c5998dcdb11eb49f3b150d4f19836ef637239c`  
**GitHub Actions:** run #1028 / `49356210543` — source pack, `npm run check`, and `npm test` succeeded; **307/307 tests passed, 0 failed**; production deployment succeeded.  
**Production Worker:** `biner`, version number **79**, ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`.  
**Deployment:** `d730e6c5-9e88-417b-8e7e-4ebe62c88412`; 100% traffic; created `2026-12-14T18:08:22.110488Z`.

### Phase 5 delivered
- Dedicated searchable All Symbols page with six approved symbols and Bid/Ask/change placeholders.
- WIN/LOSS result overlays are rendered only from a matching authoritative result payload. Missing fields remain placeholders.
- No sample settlement values are used; Arena confirmation remains disabled; no ledger/game engine or round execution was activated.
- The full 20-screen Member reference is now covered by phases 1–5. Bottom navigation remains **Home → Arena → Log → Profil**.

### Current production recheck
- Existing Worker D1 binding remains `DB` → `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`).
- D1 inventory: 19 tables, 22 migration records (latest recorded `0022_dipay_qris_invoices.sql`); no object matches Koin/Coin, Round, Policy, Winrate or Settlement. Owner user count = 0; `owner_guard` count = 0. All reads had `rows_written=0`.
- Worker secret-name inventory does not include `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`.
- Current-main `/api/health` and `/api/config` source reports Koin Engine and Admin Winrate `NOT_CONFIGURED`, and `rounds.enabled=false`.
- Current main still has Owner-session guard/bootstrap routing gaps; PR #62 contains a candidate but remains draft/unmerged, based on an older main SHA, lacks independent review and lacks real Wrangler D1/Worker integration evidence.
- Public API HTTP probes and end-user browser screenshot verification were not accessible in this environment. D1 restore and Worker rollback have not been demonstrated.

### Exact audit branch validation
- Audit PR #60 exact head `cd0ae98b2512582b6bb65a34da66a02139cd7664`, Actions #1059 / `49373883562`: **318/318 passed**, source pack/check successful, production deploy skipped.
- Supporting read-only evidence and detailed Gate 0 blockers: `docs/gate0/evidence/member-visual-phase5-gate0-recheck-20261215.md`.

**Overall Gate 0 remains NO-GO.** Visual completion is not backend acceptance. The Koin ledger/provisioning, reservation/recovery, authoritative outcomes and snapshots, persisted Admin Winrate, Owner bootstrap/security readiness, isolated real D1/Worker integration, backup/restore/rollback, and public browser/API acceptance must pass before Gate 0 can be changed to GO.

**Next work units:** (1) rebase, independently review, and Wrangler-D1-test the Owner security candidate; (2) implement and test Koin ledger/reservation/recovery/outcome/Admin Winrate against the active package and reconciled addendum; (3) prove backup/restore/rollback, public API/browser baseline, market-reference contract, and release controls before production data changes.


### Run 197 — CI #1125 verified (2026-12-15T00:58:04.697Z)

- Candidate head `eb374f2042ab41d21701d7875ce860654b5d8fe1`; Actions #1125 `49433460895` passed 322/322 with 0 skipped. Owner and Member concurrency throttling tests passed on isolated local D1.
- Production Worker/D1/users/balances/ledger/rounds/secrets unchanged. Gate 0 remains NO-GO.

## Run 220 — live identity, D1 and Owner security recheck (2026-12-15T22:28:56+07:00)

**Reference ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 PASS.

- Main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch `audit/gate0-v11`.
- Worker `biner` v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 remains at 0028. Owner/guard 0/0; Koin accounts/ledger/policies/batches/rounds 0; legacy wallets 18. SELECT-only; `rows_written=0`; `changed_db=false`.
- PR #102 head `e5d20905b4afb343ba25251f740536b5328be3a2` exact-head Actions #1320 passed 364/364 and 30 local migrations; production deployment skipped. PR is open/unmerged and has no independent review.
- Time Travel bookmark exists; production snapshot export/restore and Worker rollback have not been rehearsed. The package-vs-15-December amendment discrepancy remains a critical product-contract blocker.
- Public web retrieval was unavailable in this run; existing route/screenshot evidence remains partial.
- No production Worker, D1, public page, balance, ledger, round, settlement, user, session or secret was changed.

**Decision: GATE 0 NO-GO.** Next: independent human review of PR #102, public pixel-diff/full route baseline, and controlled local restore verification under the existing explicit export-confirmation workflow. Detailed evidence: `docs/gate0/evidence/run220-live-identity-d1-owner-review-20261215-2228wib.md`.
\n\n## Run 290 checkpoint — 2026-12-18T09:27+07:00\n\n- Active product authority: 11 December ZIP, exact SHA and manifest PASS. Repository's 15 December amendment is superseded by the latest explicit user instruction.\n- Current main: `5702e7ca2e8552db7540ec57668956df495e8967`; existing audit branch pre-run head `2c27bb820b9093bfa23a8add391988a93b2b1ad8` (808 ahead / 5 behind).\n- Worker v89 at 100%; D1 `biner-db` version production, 24 tables, migration 0028. Owner secrets missing, Owner/owner_guard 0/0.\n- Owner preflight mode bug reproduced from `src/index.js` and patched in draft PR #114; CI pending at checkpoint time.\n- Production Koin tables remain empty; BATCH_QUOTA and 89–95% mismatch confirmed. No production mutation; SELECT-only; rows_written=0; changed_db=false.\n- Evidence: [Run 290](gate0/evidence/run290-authority-owner-preflight-worker-d1-20261218-0927wib.md).\n- Next exact task: `G0-RUN291-VERIFY-PR114-EXACT-HEAD-CI; RECONCILE-OWNER-PREFLIGHT-AND-LIVE-V89-SECRET-MODES; CONTINUE-LOCAL-D1-ZIP-CONFORMANCE-TESTS`.\n

### Run 290 PR #114 CI completion — 2026-12-18T09:38+07:00

- Owner authentication mode preflight fix: draft PR #114, commit `49c4b9654a61015cd03fff2752464bb2c3152358`.
- Exact-head Actions run 50210292224: SUCCESS; source pack, local D1 migrations, `npm run check`, `npm test`; 378/378 pass, 0 failed, 0 skipped; Worker deploy SKIPPED.
- Targeted isolated tests: 9/9 PASS. PR remains draft/unmerged. Live Owner secret names are still missing and Owner/owner_guard remain 0/0.


## Current execution checkpoint — Run 319 (2026-12-19T08:30:31.450+07:00)

**Task:** `G0-RUN319-OUTCOME-PAYOUT-BATCH-TRIGGER-CONTRACT-RECONCILIATION-QA`  
**Status:** BLOCKED — Gate 0 remains NO-GO.

- Main HEAD: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit-only evidence branch: `audit/gate0-v11`; current candidate PR #126 is draft/open/unmerged.
- Owner bootstrap: current-main Actions `50320485056` passed 412/412 with 33 migrations on isolated local D1. Test #195 proves four concurrent Member claims create one Owner singleton, guard, Owner session, and audit; three losing Member sessions remain valid. Audit-failure rollback coverage is also present.
- Contract: production CHECK/trigger rules reject BATCH_QUOTA and permit payout 85–95% / 1.85x–1.95x. Active ZIP requires PROBABILITY and BATCH_QUOTA with independent scope batches, and winning-profit factor 0.89–0.95 / total payout 1.89x–1.95x. Main migrations 0031–0033 and current production triggers do not yet satisfy all of this.
- D1 production: migration 0028/28; Owner/owner_guard and all checked Koin operational/policy tables are empty. All inspection queries were SELECT-only; rowsWritten=0.
- Worker: v89 at 100%; Owner secret binding names absent. No deployment, secret change, migration, provisioning, or production data change.
- Exact evidence: `docs/gate0/evidence/run319-payout-batch-trigger-contract-20261219.md`; progress and decision entries in `docs/gate0/PROGRESS_LEDGER.md` and `docs/gate0/GATE0_DECISION.md`.
- Remaining blockers: Owner identity/custody/secrets; ZIP-conformant BATCH_QUOTA and payout implementation/acceptance; production Worker source parity; live Koin A/B isolation; D1 restore and Worker rollback rehearsal; market pair/licensing acceptance; positive MOU bearer and pixel/SSIM evidence.
- **Next exact task:** `G0-RUN320-D1-RESTORE-AND-WORKER-ROLLBACK-REHEARSAL-ON-ISOLATED-COPIES`, with production database and Worker unchanged.



## Current execution checkpoint — Run 322 (2026-12-19T08:39:38.259+07:00)

**Task:** `G0-RUN322-OWNER-CUSTODY-SECRET-BINDING-AND-DEPLOYED-SOURCE-PARITY`  
**Status:** BLOCKED — Gate 0 remains NO-GO.

- Main HEAD: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; current audit branch: `audit/gate0-v11`.
- Active ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Production D1 aggregate: Admin 1, Member 4, Owner 0, owner_guard 0, sessions 4; Koin account/ledger/round/policy/batch/audit rows all 0. Query SELECT-only, `rows_written=0`.
- Worker `biner` v89 / 100%; exact version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Owner binding names absent. Cron unchanged.
- Run 317 source-map hashes prove v89 matches commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, not current main. The current active deployment ID has not changed.
- Owner identity, approver, custodian utama/cadangan, and recovery authority: BELUM DIKETAHUI. No Owner provisioning/secret writes.
- PR #102 open/unmergeable. PR #126 open/draft/unmerged; exact-head CI 413/413 local test pass, deploy skipped.
- Run 319 Per User policy-row interpretation corrected in `docs/gate0/evidence/run319-contract-audit-erratum-20261219.md`.
- Run 322 evidence: `docs/gate0/evidence/run322-owner-custody-source-parity-20261219-0839wib.md`.
- No production DDL/DML, migration, Worker upload/deploy, traffic change, secret write, or data mutation.
- **Next exact task:** `G0-RUN323-ISOLATED-A-B-KOIN-OWNERSHIP-AND-RECOVERY-ACCEPTANCE`, synthetic local D1 only.



## Product contract authority correction (2026-12-19T08:46:01.081+07:00)

The approved 15 December amendment `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` (main SHA `99b021f169ea5daaa26a056fafb8cb9b8ddc3f6e`) supersedes selected 11 December ZIP rules:
- PROBABILITY only; BATCH_QUOTA retired; migration0033 is aligned.
- Win outcome: total multiplier 1.85x–1.95x including stake; profit component 85%–95%, only after MENANG and not Winrate.
- Initial Global Winrate 50%; migration0031 aligned.
- Stake min/max 100–50,000 Koin; migration0032 aligned.
- Production D1 still at 0028, so migrations0031–0033 remain pending production change control.
- Run319's previous payout/BATCH_QUOTA/migration0031/0032 mismatch findings are superseded by `docs/gate0/evidence/run319-approved-amendment-override-erratum-20261219.md`.
- Gate 0 remains NO-GO for independent Owner/source parity, production recovery rehearsals, A/B and public baseline acceptance.



## Current execution checkpoint — Run 324 (2026-12-19T09:02:15+07:00)

**Status:** BLOCKED — Gate 0 NO-GO.
- Active authority: verified ZIP `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 64/64 files match; README is highest authority. External 15 Dec repo amendment is non-authoritative.
- Candidate PR #126 exact head `200e0fcbd4f6d4ba3efa3e66fe9a20230641afc9`; Actions `50428758330` still in progress. Candidate payout code min89/max95, total18900–19500; migration0034 adds forward trigger validation without rewriting history.
- Payout selection distribution/seed/generator remains BELUM DIKETAHUI; candidate currently uses secureRandomInt(7), this implementation behavior is not a source-approved probability distribution.
- BATCH_QUOTA missing allocator; current source hardcodes PROBABILITY; live 0028 blocks Global mode and batch rounds; migration0033 blocks batch writes. Exact batch size and quota integer rounding/carry unknown.
- Migration0031 50% initial seed and 0032 50k cap lack ZIP support, not applied in production.
- Owner bootstrap QA main 412/412; A/B isolated QA passed 413/413 on prior exact head, enhanced spoof acceptance pending latest CI. PR102 unmergeable; PR126 open draft.
- Production D1 still 0028; Owner/owner_guard 0/0; Koin accounts/ledger/round/policy/batch/audit 0; rows_written=0. Worker v89 at 100%; Owner binding/custody, source parity, D1 restore and Worker rollback unresolved.
- Evidence: `docs/gate0/evidence/run324-zip-authority-payout-range-and-batch-blocker-20261219.md`. Next task `G0-RUN325-BATCH_QUOTA_ALLOCATION_SEMANTICS-AND-ATOMIC-ENGINE-QA`. No production change.
