# BINER Execution State

**Checkpoint initialized:** 2026-12-11  
**Repository:** aryaandrayugabali01-hue/bin  
**Default branch:** main  
**Overall Gate 0 status:** NOT GO — legacy API/UI retirement is deployed; the Koin ledger foundation, Member balance/history UI, and Admin manual-credit UI are implemented and CI-verified on open PR #56 only. Production D1 is not migrated, the Worker is not deployed with these APIs, and round recovery/outcome/Winrate persistence remain unimplemented.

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

The following BOS decisions were made on 2026-12-11 and must be included in the active technical specification before implementation:

1. Fixed server-side valuation constant: 1 Koin = Rp100. Use it only in the backend to convert the Rupiah reference price of a tradable asset into an integer Koin price. Formula: ceil(asset_price_idr / 100). Example: XAU at Rp67,587,669 per troy ounce becomes 675,877 Koin per troy ounce. The constant and conversion calculation are not exposed as editable frontend settings.
2. Temporary Koin credit: an Admin may manually enter and credit a Koin amount to a selected Member through the Admin panel. The operation must use the authoritative ledger, enforce Admin authorization, be atomic and idempotent, and write an immutable audit record with actor, target Member, amount, reason, timestamp, and resulting reference. Member self-service top-up/payment checkout remains disabled.
3. Asset-price conversion to whole Koin is separate from the Member balance/game precision of 0.00 Koin defined in the v1.1 package.

A companion specification was generated in the prior session as BINER_PELENGKAP_KONVERSI_KOIN_DAN_TOPUP_ADMIN_MANUAL.md. It is not yet recorded as a committed repository path in this checkpoint. Its content must be reviewed and placed in the repository as a dated addendum before implementing these features. Where it amends the original package, document the exact scope so unrelated closed-loop, wallet, and game rules remain intact.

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

1. Complete the focused review and CI/local-D1 integration validation for open PR #56; do not apply migration 0023 to production.
2. Connect Admin manual credit and Member balance/history UI to the branch APIs after route/auth regression passes.
3. Implement the fixed backend-only asset-reference conversion recorded in `docs/BINER_KOIN_DECISIONS_ADDENDUM.md`.
4. Implement reservation, round lifecycle, recovery/settlement, then persisted Global/Per User Winrate and outcome engine; retain all approved public pages and auth behavior.
5. Update this checkpoint with exact changed paths and evidence after each work unit.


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

**Superseded by later main-branch work:** PR #47 (`431a01a8738d7545fa4ba40d4486e43927562db0`) removed retired legacy backend implementations, and PR #49 (`109877939349191b5951fd765bf57c581642762e`) removed retired MOU/finance polling UI code. Historical migrations and production records remain retained; this does not authorize deleting them.


## 12. Current continuation checkpoint — 2026-12-14

### Repository and production snapshot

- Current `main` HEAD at inspection: `109877939349191b5951fd765bf57c581642762e` (retired MOU/finance polling code removed).
- Open implementation PR: [#56 — Add BINER Koin ledger foundation](https://github.com/aryaandrayugabali01-hue/bin/pull/56), branch `work/koin-ledger-foundation-2026-12-14`, based on the inspected `main` HEAD above.
- PR #56 adds `migrations/0023_coin_ledger_foundation.sql`, `src/koin.js`, Member Koin account/history routes, an Admin manual-credit route, Member Home/Tas Koin data views, and an Admin manual-credit form. It does not yet implement the round lifecycle, reservation/recovery service, Admin Winrate persistence, or outcome engine.
- The branch also records the BOS decision addendum at `docs/BINER_KOIN_DECISIONS_ADDENDUM.md`; this narrowly supersedes earlier undecided statements about zero provisioning, Admin manual credit, 1 Koin = Rp100 backend-only asset-reference conversion, round durations, and round stake boundaries.
- The PR's original `validate` check completed successfully and its production-deploy job was skipped because the head is not `main`. Additional SQLite tests and documentation were added after that run; their new PR-head checks must be verified separately.

### SQLite verification added

- Added `tests/coin-ledger-sqlite.test.mjs` to execute the exact 0023 migration and the four-statement Admin-credit transaction using Node 22's built-in SQLite.
- Local result: **6/6 tests passed** on Node v22.16.0.
- Verified: existing/future Member zero balance; Admin/Owner exclusion; one atomic Admin-credit ledger/projection/audit/idempotency batch; duplicate-key rejection; round reserve/win/loss reconciliation; overdraft rejection; immutable ledger rows; and full rollback when the audit insert fails.
- This is local SQLite evidence, not yet Wrangler local-D1 integration evidence or Worker route integration evidence.

### Live D1 and Worker safety boundary

- Live D1 was inspected read-only: 22 legacy migrations applied through `0022_dipay_qris_invoices.sql`; migration 0023 is not applied. No `coin_accounts` or `coin_ledger` table exists in production yet.
- Existing Member Koin provisioning and all Koin ledger events remain absent in production; the legacy `wallets` and `ledger` tables were retained and inspected without mutation.
- Live Worker `biner` still runs the existing 100%-allocated production version `86341029-5724-49d2-8f1d-5a91d4e4109b`. It has not received PR #56's Koin routes.
- No production D1 migration, data mutation, Worker deployment, new repository, Worker, database, domain, or identity source was created.

### Updated task state

| Workstream | Status | Evidence / next exact action |
|---|---|---|
| Reference ZIP | DONE | SHA-256 matches pinned baseline; no re-extraction required. |
| Legacy runtime removal | DONE for retired API/UI paths | PRs #47 and #49 merged; historical D1 migrations/data retained. |
| Koin accounting foundation | IN PROGRESS | PR #56; complete CI and Wrangler local-D1 integration checks. |
| Admin manual-credit API | IN PROGRESS | Route exists on PR branch; add Worker route/auth regression tests before release. |
| Member balance/history API | IN PROGRESS | Routes exist on PR branch; verify owner scoping and response behavior on local D1. |
| Admin credit UI / Member Koin UI wiring | IN PROGRESS | Connected on PR #56; latest PR-head CI run #782 passed 304/304 tests. Complete Wrangler local-D1 and authenticated Worker-route checks. |
| Backend-only asset-reference conversion | NOT STARTED | Implement fixed `ceil(IDR / 100)` rule without exposing a conversion control or treating Koin balance as cash. |
| Reservation, round lifecycle, settlement and recovery | NOT STARTED | Design against `coin_ledger` invariants; cover every technical recovery state. |
| Admin Winrate Global/Per User and outcome engine | NOT STARTED | Persist versioned policy, enforce Global pause precedence, batch/probability modes, and immutable round snapshots. |
| Public pages/authentication baseline and full GO acceptance | IN PROGRESS | Reconcile the current source/deployment baseline and rerun all required regression tests. |

**Gate 0 remains NOT GO.** The PR #56 foundation is not production-ready until its updated CI, local-D1/Worker route tests, UI/auth regression, and follow-on round/Winrate invariants are complete. Production migration and deployment remain separate release steps with rollback evidence.


## 13. Continuation checkpoint — 2026-12-14 (PR #56 UI integration)

### Branch and CI

- PR: [#56 — Add BINER Koin ledger foundation](https://github.com/aryaandrayugabali01-hue/bin/pull/56)
- Branch: `work/koin-ledger-foundation-2026-12-14`
- Base: `main` at `109877939349191b5951fd765bf57c581642762e`.
- Head at this checkpoint: `46e291f87a5cfea7732618ae3d188a6aae54b97a`.
- GitHub Actions run **#788** passed **306/306 tests, 0 failures**. The run also applied migration 0023 to Wrangler local D1 and verified all seven expected Koin tables/views/triggers. The Worker deployment job was skipped for the pull-request event. This is branch validation, not production validation.

### UI work completed on the branch

- Member refresh now loads the authenticated Koin account and ledger history through `GET /api/koin/account` and `GET /api/koin/ledger?limit=30`.
- Member Home and Tas Koin display exact available/reserved/total values using integer hundredths and render ledger entries. The UI does not calculate authoritative balances or submit account adjustments.
- Admin Members view now exposes manual Koin credit for active Member accounts only, requiring amount and reason and submitting to `POST /api/admin/koin/credits` with the existing idempotency mechanism. Backend owns permission checks, amount validation, ledger projection, and audit.
- Added `tests/koin-ui-integration.test.mjs`; legacy user-flow assertions were updated to allow only the new authenticated Koin reads while continuing to exclude retired money APIs.
- The Member screens retain the read-only round preview. No round-start request was added, and no Winrate save/apply control was enabled.

### Verified boundaries

- 306 CI tests pass on PR head; local SQLite foundation tests separately pass 6/6; Wrangler local D1 migration 0023 and seven-object schema verification passed.
- UI/API source contract and Admin-only credit checks are in automated CI. Wrangler local D1 has applied migration 0023 and verified the seven Koin schema objects. Authenticated Worker-route HTTP integration has not yet been executed.
- No migration 0023 was applied to live D1. No live data was modified. No Worker was deployed.
- Gate 0 remains **NOT GO** pending local-D1/route integration, reservation and round lifecycle/recovery, persisted Global/Per User Winrate and outcome engine, backend-only asset reference conversion, and final authentication/public-page regression.

## 14. Backend-only asset-reference conversion — 2026-12-14

- Added `convertIdrAssetReferencePriceToKoin()` to `src/koin.js`.
- It accepts only a positive integer IDR price string, uses BigInt arithmetic for `ceil(IDR / 100)`, and rejects malformed or unsafe results.
- Tests include Rp67,587,669 → 675,877 Koin, exact boundaries, invalid input, and unsafe output.
- The active live market providers in `src/market-data.js` produce USD/USDT reference quotes. They do not provide an IDR-denominated asset reference, so the converter is intentionally not applied to those quotes. An authoritative IDR source / conversion-feed contract is still unknown.
- This helper is server-side only and does not create a Koin cash-equivalent, Member conversion control, or redemption path.


## 15. Local D1 validation — CI run #788

- Added CI steps to run `npm run db:local` and query the local D1 schema catalog for seven Koin objects.
- GitHub Actions run #788 completed successfully on `a883e3415ff61813107a00967ee3ab20d3abd031`.
- `0023_coin_ledger_foundation.sql` was applied successfully in Wrangler local D1.
- Verified: `coin_accounts`, `coin_ledger`, `coin_account_reconciliation`, `coin_ledger_apply_to_account`, `coin_ledger_no_update`, `coin_ledger_no_delete`, and `users_create_zero_coin_account`.
- Regression suite: **306 passed, 0 failed**. Worker production deployment job skipped.
- Next exact implementation task: test authenticated Worker routes against local D1, including Admin/User/Owner role separation, Member account/history scoping, idempotent credit replay and audit rollback.


## 16. Koin ledger integrity hardening — 2026-12-14

**Candidate branch:** `fix/koin-ledger-integrity-2026-12-14`  
**Base:** PR #56 branch `work/koin-ledger-foundation-2026-12-14`, head `ae58030411eabfe6837738d4510ec28cfeda91d4`.  
**Commits:** migration hardening `51b102f947cb6ab9019fa1e4167ddf31bbdf5d80`; regression cases `7740ca4c717da88b3270182f901c4d3fce710d60`.

### Changes made on the candidate branch

- Koin account and ledger subunit columns now require SQLite INTEGER storage via `typeof(...)= 'integer'` checks, in addition to numeric bounds.
- Ledger `user_id` now references `coin_accounts(user_id)`, preventing Admin/Owner or any non-account identity from receiving Member ledger events.
- A BEFORE INSERT guard rejects duplicate ledger IDs and per-user idempotency keys, including `INSERT OR REPLACE` attempts, preserving append-only event history.
- Member-to-Admin/Owner role transition removes an unused zero-balance account. A funded account or any account with ledger history blocks role promotion atomically, preserving the account and its history rather than orphaning Koin records.
- Four SQLite regression cases cover fractional REAL rejection, REPLACE tampering, role promotion, and non-Member ledger writes.

### Verification boundary

- Changes are committed on the hardening branch only. No merge, production migration, Worker deployment, D1 write, account change, or public-page change has occurred.
- The four new regression cases and full CI are **pending execution**. The prior 306/306 result applies to PR #56's earlier head, not these new commits.
- PR #56's authenticated Worker-route integration, round reservation/recovery/settlement, persisted Admin Winrate Global/Per User, and final Gate 0 acceptance remain outstanding.

**Next exact action:** run the new branch's full GitHub Actions checks and local D1 migration/regression tests; address any failures before opening a hardening PR against PR #56's branch. Keep Gate 0 **NOT GO** and production read-only.
