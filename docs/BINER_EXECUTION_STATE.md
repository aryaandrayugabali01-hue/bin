# BINER Execution State

**Checkpoint initialized:** 2026-12-11  
**Repository:** aryaandrayugabali01-hue/bin  
**Default branch:** main  
**Overall Gate 0 status:** NOT GO — legacy runtime retirement is live and verified by CI/Cloudflare; Koin ledger, reservation/recovery, round outcome engine, and persisted Admin Winrate are still not implemented/verified.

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

The latest inspected commit subjects describe Member screens as visual-first/local preview and Admin Winrate as local preview with apply/save controls disabled and no backend/D1 change. This is commit-message evidence only; inspect the implementation and tests before changing those paths.

## 3. Existing infrastructure references

Repository configuration names:
- Cloudflare Worker: biner
- D1 database: biner-db
- D1 binding: DB
- Wrangler config: wrangler.jsonc
- Migration folder: migrations/
- Worker entry point: src/index.js
- UI entry point: src/ui.js

The repository README dated 2026-12-09 claims that migrations through 0022_dipay_qris_invoices.sql are recorded as applied and that Worker biner is deployed. Those are documentation claims, not a fresh live D1 or Cloudflare verification in this checkpoint. At the latest release check on 2026-12-13, Cloudflare confirms Worker `biner` deployment `57464696-7578-4857-aca3-ab457e859b19`, version `ab539ab7-505d-46ab-a8a4-1f7219e0daf6` (version number 68), at 100% traffic. GitHub Actions main push/deploy run #654 completed successfully. D1 migration history was previously read-only verified at 22 applied legacy migrations; this release made no remote D1 writes.

No remote D1 migration, production data mutation, authentication change, or payment operation was executed. Earlier docs-only main push run #432 deployed version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`. The latest verified production release is recorded below under the 2026-12-13 legacy decommission work unit.

## 4. Relevant product decisions carried forward

Keputusan produk yang dipakai untuk implementasi harus berasal dari README dan dokumen aktif ZIP v1.1, ditambah keputusan BOS yang telah dikonfirmasi secara eksplisit. Catatan tambahan yang dinyatakan tidak aktif tidak boleh mengubah acuan.

1. Saldo awal Member adalah **0.00 Koin**. Tidak ada saldo awal, fixture demo, atau provisioning otomatis.
2. Kredit Koin hanya melalui provisioning manual oleh Admin yang sah; operasi harus ledger-backed, atomik, idempotent, tercatat di audit immutable, dan ditujukan ke Member aktif. Member tidak memiliki checkout, pembayaran, top-up, transfer, penarikan, penjualan, atau penebusan Koin.
3. Semua saldo, modal, nilai menang, hadiah, dan mutasi memakai presisi **0.00 Koin**; pecahan positif dibulatkan ke atas ke 0.01 Koin.
4. Durasi ronde: **15, 30, 45, 60, dan 300 detik**. Modal per ronde: **100.00 sampai 50,000.00 Koin**.
5. Hasil final hanya **MENANG** atau **KALAH**. Faktor kemenangan server berada pada 0.89–0.95; nilai kemenangan = modal × faktor, hadiah total = modal + nilai kemenangan. KALAH mengonsumsi modal.
6. Admin Winrate mempunyai cakupan Global dan Per User; Per User mengoverride Global. Pause Global menghentikan pembukaan ronde baru. Hasil, policy snapshot, dan settlement ditentukan server-side.
7. Mode BATCH_QUOTA memerlukan aturan pembagian sisa ketika target × ukuran batch menghasilkan pecahan. Aturan ini **belum diketahui** dan mode tersebut tetap dinonaktifkan sampai diputuskan secara tertulis.
8. Batas maksimum provisioning Admin per satu request **belum diketahui**. Implementasi tidak boleh mengarang batas ini atau menyamakan dengan batas modal ronde.
9. Konversi harga aset IDR ke Koin dengan konstanta 1 Koin = Rp100 **tidak diadopsi sebagai aturan implementasi aktif**. Catatan addendum 14 Desember 2026 yang memuatnya telah ditandai nonaktif dan fungsi konversinya dikeluarkan dari branch review. Koin tidak diperlakukan sebagai kurs, alat tukar, atau nilai penebusan.

Catatan addendum nonaktif: `docs/BINER_KOIN_DECISION_ADDENDUM_20261214.md`. ZIP v1.1 dan keputusan BOS yang dikonfirmasi secara terpisah tetap menjadi sumber otoritatif.
 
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

## 12. Current status update — 2026-12-14

### Latest verified main and production evidence

- Latest main commit inspected: `109877939349191b5951fd765bf57c581642762e`, PR #49, removal of retired MOU and finance notification polling from the Member UI.
- PR #47 physically removed retired backend handler implementations: commit `431a01a8738d7545fa4ba40d4486e43927562db0`.
- GitHub Actions run #667 for commit #49 completed successfully. Both `validate` and `Deploy existing BINER Worker` jobs passed. `npm run source:pack`, `npm run check`, and `npm test` were completed in the validation job.
- Cloudflare Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, version **71** (`86341029-5724-49d2-8f1d-5a91d4e4109b`), created `2026-12-12T23:40:41.144535Z`, with **100%** traffic allocation.
- Existing D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, remains bound to Worker binding `DB`. Existing Admin and Google OAuth secret binding names remain present; secret values were not read.
- Read-only production SQL confirms **22 applied migrations** through `0022_dipay_qris_invoices.sql`. Tables `wallets` and `ledger` are legacy integer-unit structures. No Koin-specific ledger, account, reservation, round, or persisted Winrate policy tables exist.
- Production checks used SELECT/PRAGMA only; query metadata reported `changed_db=false` and `rows_written=0`. No production data, balance, ledger, or migration was changed.

### Current source findings

- `src/index.js` keeps registration/login/session restoration, Google OAuth, Member profile/notifications, Admin Member management, Owner Admin/system controls, audit, public market reference, health, and config routes.
- Health/config report `KOIN_PREVIEW`, `realExecution:false`, initial provisioning `0`, manual Admin provisioning, durations `[15,30,45,60,300]`, stake minimum `100`, maximum `50000`, and engine/Winrate `NOT_CONFIGURED`.
- Admin Winrate UI is status-only. Inputs remain disabled; the UI states policy persistence, round snapshot, and outcome engine are not available.
- Member Arena remains preview-only. It does not create a round, reserve Koin, or call a live round API.
- The central legacy-route guard remains active. PR #47/#49 supersede the older physical-cleanup next-action statements in Sections 9 and 11; those sections remain historical records.

### Addendum and foundational arithmetic work in review branch

Review branch: `work/koin-ledger-core-20261214`, created from `main`. No production deployment was triggered by this branch.

Files added:
- `docs/BINER_KOIN_DECISION_ADDENDUM_20261214.md`: records initial Member balance 0.00, Admin-only manual Koin provisioning (not Member Top Up/payment), backend-only asset reference conversion `ceil(asset_price_idr / 100)`, approved round durations/stake limits, settlement and Winrate boundaries, and current unresolved parameters.
- `src/koin-math.js`: fixed-point primitives for Koin hundredths, ROUND_UP behavior, whole-Koin asset reference conversion, and MENANG/KALAH payout calculation.
- `tests/koin-math.test.mjs`: regression tests for precision, ceiling conversion, payout, loss consumption, and invalid outcomes/factors.

These arithmetic primitives are foundational and are not yet imported into `src/index.js` or connected to D1 routes. Branch CI has not yet been run at this checkpoint; do not describe these tests as passed until GitHub Actions reports the review run.

### Current Gate 0 status and remaining blockers

**Overall Gate 0: NOT GO.** The legacy cleanup and production release are verified, but the core Koin engine remains preview-only. No production schema or saldo changes have been made.

Remaining work:
1. Run CI for the current review branch and resolve any arithmetic/test issues.
2. Complete the technical contract for the two unresolved parameters in the addendum: maximum Admin provisioning amount per request and the BATCH_QUOTA fractional remainder rule.
3. Implement a new Koin-specific schema and ledger on local D1, then provisioning, balance, reservation, recovery, policy resolver, outcome selection, immutable round snapshot, settlement, and Admin Winrate APIs/UI. Keep legacy `wallets`/`ledger` history untouched.
4. Complete auth/public-page baseline and regression evidence, then perform local invariant and rollback/recovery tests. Production migration and deployment remain a separate release step.

**Next exact action:** open a review PR for `work/koin-ledger-core-20261214`, run the full GitHub validation pipeline, and fix all failures before extending the Koin backend.


## 13. Execution update — 2026-12-14 (continuation)

### Branch and CI

- Review PR: #58, branch `work/koin-ledger-core-20261214`, remains **DRAFT / OPEN / NOT MERGED**.
- Latest inspected branch head: `4c3e04c7e615b6a27183c8467765d2c46806b65c`.
- GitHub Actions run #853 completed successfully. The validation job passed source packing, dependency installation, `npm run db:local`, `npm run check`, and `npm test`.
- The CI local D1 environment applied migrations 0001–0023 successfully. Test total: **323 passed, 0 failed**.
- The production deploy job was **skipped** because the run came from a pull request. No Worker source deployment was triggered by this branch.
- The first run against the revised round API test failed because the test expected a literal SQL assignment that the parameterized implementation does not use. The assertion was replaced with checks of the server-side outcome calculation and independence from market snapshot data. The subsequent validation passed.
- The workflow now applies the complete migration chain to isolated local D1 before source checks/tests. This strengthens CI; it does not apply migrations to production.

### Product-rule correction

- The 14-Dec Koin addendum is marked **DRAFT HISTORIS — TIDAK AKTIF**.
- The proposed IDR asset-price to Koin conversion at Rp100 per Koin is not an active implementation rule. Its function and tests were removed from `src/koin-math.js` and `tests/koin-math.test.mjs`.
- The remaining Koin math covers exact hundredths and approved MENANG/KALAH settlement calculations.
- The provisioning request maximum and BATCH_QUOTA fractional remainder rule remain **belum diketahui**.

### Current implementation inventory

- Branch `src/index.js` exposes authenticated Member Koin account/ledger/round APIs, Admin Koin account/provisioning APIs, Admin Winrate Global/Per User APIs, and existing authentication/profile/notification/Admin/Owner controls.
- Koin round create/list/detail routes exist server-side in the review branch. The current Member Arena and round screens in `src/ui.js` remain preview-only and their start/confirmation action is disabled; source and regression tests show no Member UI call to `/api/koin/rounds`.
- Older withdrawal/exchange/trading/proof API call fragments remain in the monolithic `src/ui.js`. The Worker has an unconditional legacy-route guard returning HTTP 410 before D1 access for retired endpoints. Reachability of each stale fragment has not been proven; physical removal is not claimed complete.
- Authentication and public route source exists in `src/index.js`; tests cover auth/session, Google OAuth, role isolation, public landing regression, Admin/Owner controls, Koin schema/service/round engine, and legacy route retirement. Authenticated browser/device acceptance for Member and Admin is **not yet evidenced**.
- See `docs/API_CONSUMER_INVENTORY.md` for the route/caller matrix and evidence boundaries.

### Production D1 and recovery evidence

- Production D1 remains at **22 applied migrations** through `0022_dipay_qris_invoices.sql`. No Koin account/ledger/reservation/round/persisted Winrate tables exist in production.
- Production SQL checks were read-only and reported `changed_db=false` and `rows_written=0`. No production saldo, ledger, user row, or schema was changed.
- A full D1 SQL export completed on 14-Dec-2026 at bookmark `0000030c-00000000-00005141-522ea2d99e2632d289ec01df74c6f32b`. Export filename: `25ca82bc-ff0a-48ef-8a53-71cfa9832485-0000030c-00000000-00005141-522ea2d99e2632d289ec01df74c6f32b.sql`.
- The temporary signed download URL could not be retrieved from this tool environment. Therefore export completion is verified, but backup file download, import into a separate test database, restore validation, and rollback rehearsal are **not verified**.
- No production Time Travel restore was performed. Restoring the live database merely as a test would be destructive to current state.
- Current external HTTP probes of `biner.my.id`, `/privacy`, `/terms`, `/api/health`, and `/api/config` could not be completed from this environment. Current public/live smoke status is **belum diketahui**. Older 9-Dec browser evidence in historical audit documents is not a current probe.

### Gate 0 status

**Overall Gate 0: NOT GO.**

Remaining acceptance work:
1. Integrate Member Arena/round screens with the server-side Koin round APIs, add browser-level tests for create/list/status/recovery, and verify the UI on an authenticated Member session.
2. Complete dependency-aware cleanup and reachability review of stale legacy UI consumers; preserve public pages, Google OAuth, current sessions, Admin/Owner controls, and historical D1 data.
3. Prove backup download and restore/rollback using a separate safe test target, then complete current public/authenticated smoke evidence. Resolve the two explicitly unknown product parameters before enabling dependent features.

**State that must remain unchanged:** production Worker `biner`, production D1 `biner-db`, custom domain, authentication and secret bindings, existing Member/Admin/Owner accounts, historical tables/rows, and all production balances. No remote migration, production data write, merge, or deploy is authorized by this review work unit.

**Next exact action:** continue with the Member round UI/API integration and targeted regressions on the same review branch; keep PR #58 draft and keep production untouched.


## 14. Execution update — 2026-12-14 (Member round UI integration)

This section supersedes the earlier Section 13 statements that the Member round UI was still preview-only.

### Member UI and API integration

- The review branch now connects Member Arena confirmation to `POST /api/koin/rounds`.
- The request is bound to the authenticated Member session and includes a supported asset symbol (`PAXG`, `BTC`, `ETH`, `BNB`, `SOL`, or `XRP`), direction (`NAIK` or `TURUN`), Koin amount, and approved duration.
- Member stake input exposes the approved per-round range **100.00–50,000.00 Koin** with a 0.01 step. Server validation remains authoritative.
- Round submission uses the existing persisted `idemFor()` mechanism and `Idempotency-Key` header. Duplicate submissions for the same payload reuse the same key.
- Member refresh now reads `GET /api/koin/rounds?limit=50`. The Ronde page renders ACTIVE and RECONCILIATION_REQUIRED snapshots; Log renders SETTLED MENANG/KALAH receipts. Refreshing the list invokes the server's due-round recovery path.
- The per-round detail endpoint `GET /api/koin/rounds/:uuid` has no dedicated Member UI consumer yet.
- The integrated UI was source-checked and regression-tested. This is not the same as an authenticated, real-device acceptance test; that evidence is still **belum diketahui**.

### CI evidence after UI integration

- Validated code commit: `4d0b43e267b22b6943c4f11c2bbbf456b00446ef`.
- GitHub Actions run **#864** completed successfully: source packing passed; `npm run db:local` applied migrations 0001–0023 to isolated local D1; `npm run check` passed; `npm test` passed **322/322, 0 failures**.
- Existing Worker deploy job was **skipped**. This run did not deploy or modify production.
- `docs/API_CONSUMER_INVENTORY.md` now records the active Member round callers and the detail endpoint gap.
- `docs/AUDIT_REPORT.md` is explicitly marked as a historical 9-Dec snapshot and points to the current route inventory and execution state.

### Production safety and remaining Gate 0 evidence

- Production D1 remains at migration 0022, without the Koin schema. No remote migration, balance/ledger mutation, user-row mutation, Worker deployment, or merge was performed.
- The production SQL export completed at the recorded bookmark in Section 13, but its signed download could not be retrieved in this tool environment. Backup file import, restore validation and rollback rehearsal remain **not verified**.
- Current external public HTTP checks and authenticated Android/browser checks for Member, Admin and Owner remain **belum diketahui**.
- Legacy finance/trading/proof call fragments remain in `src/ui.js` behind the server's HTTP 410 retirement guard. Their exact runtime reachability and dependency-safe physical removal are not yet proven.

### Gate 0 decision

**NO-GO remains.** The following are still release blockers:

1. Authenticated Member acceptance covering create, reservation, active round, expiry, recovery, settlement, ledger and balance; plus Admin Winrate Global/Per User and Owner access checks on a browser/device.
2. Download the completed export, import it into an isolated D1 test target, exercise backup restore and rollback there, and retain reproducible evidence.
3. Re-probe current public routes and complete the dependency-aware stale legacy UI cleanup.
4. Obtain explicit decisions for the Admin provisioning request maximum and BATCH_QUOTA fractional remainder rule before enabling those dependent paths.

**Current safety boundary:** keep PR #58 in DRAFT; preserve the existing `biner` Worker, `biner-db`, domain, bindings, secrets, authentication, users and legacy history. Production remains untouched until Gate 0 evidence is complete and a separate release authorization exists.
