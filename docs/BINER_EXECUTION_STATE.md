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

The repository README dated 2026-12-09 claims that migrations through 0022_dipay_qris_invoices.sql are recorded as applied and that Worker biner is deployed. Those are documentation claims, not a fresh live D1 or Cloudflare verification in this checkpoint. Historical snapshot only (2026-12-12): Cloudflare then reported Worker `biner` deployment `57464696-7578-4857-aca3-ab457e859b19`, version `ab539ab7-505d-46ab-a8a4-1f7219e0daf6` (version number 68), at 100% traffic, after main run #654. This is not the current production release. The current main and Worker v71 snapshot is recorded in Section 12 below.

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
| Production Worker state after retirement | HISTORICAL SNAPSHOT (2026-12-12; SUPERSEDED) | Cloudflare deployment ID `57464696-7578-4857-aca3-ab457e859b19`; version `ab539ab7-505d-46ab-a8a4-1f7219e0daf6` (68) was the release at that historical checkpoint. It is superseded by Section 12, which records production Worker v71 at 100% traffic. |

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
- Historical probe status at the time of this 2026-12-13 legacy-decommission work unit: a live HTTP probe of `biner.my.id/api/health` and `/api/config` could not be completed because direct external HTTP access was restricted. This is superseded for `/api/health` by the same-day live Browser Rendering evidence in Section 12 and the linked Gate 0 evidence report, which recorded HTTP 200 and D1 connectivity. A separate live `/api/config` probe is not recorded there; its behavior remains covered by CI route tests and deployed Worker configuration evidence.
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
- Cloudflare control-plane and Wrangler deployment output were verified at that historical checkpoint. A direct external HTTP probe of `https://biner.my.id/api/health` and `/api/config` was unavailable at that time. This limitation is superseded by the later live route evidence recorded in Section 12 and `docs/GATE0_BASELINE_API_BACKUP_ROLLBACK_EVIDENCE_2026-12-13.md`.
- **Physical source cleanup is not complete.** Retired handler/helper implementations and some non-active UI/template code still exist in `src/index.js`, `src/ui.js`, and supporting modules, although the API boundary now blocks the routes unconditionally. Historical migrations and production data remain intentionally retained. Physical removal must follow an exact dependency/caller and retention audit, then full public-page, auth, Member, Admin, Owner, and regression validation.
- Overall Gate 0 remains **NOT GO**: Koin ledger, Admin manual credit persistence, reservation/recovery, outcome engine, and persisted Admin Winrate Global/Per User are not implemented/verified.

**Next exact action:** map and remove unreachable legacy backend handlers/helpers and non-active UI/template fragments in a separate review branch; preserve active market snapshot, public pages, Google OAuth, Member/Admin/Owner controls, D1 history, and all production data; rerun the complete suite before deploying the source-pruned build.


## 12. Gate 0 evidence closure — 2026-12-13

**Evidence report:** `docs/GATE0_BASELINE_API_BACKUP_ROLLBACK_EVIDENCE_2026-12-13.md`  
**Audited main commit:** `109877939349191b5951fd765bf57c581642762e`  
**Documentation / rehearsal branch:** `docs/gate0-public-api-recovery-evidence-20261213`

### Public baseline — PASS, screenshot archived

- Cloudflare Worker Domain confirms `biner.my.id` is enabled and bound to the existing production Worker `biner`.
- Live Browser Rendering observed `/`, `/privacy`, and `/terms` at HTTP 200. The pages use no-store caching and expected security headers; legal pages use CSP with `script-src 'none'`.
- Live `/api/health` returned HTTP 200 and reported D1 connected.
- Homepage screenshot was captured at mobile viewport 320×693 and archived at `docs/evidence/public-home-mobile-320x693-2026-12-13.svg`; SHA-256: `b3edeed5ec6128b01e57862bcfc2c95d4954d628ee187de30abd77b5dacad240`.

### API consumer inventory — PASS WITH FOLLOW-UP

- Active Member, Admin, Owner, auth, profile, notification, market and runtime consumers and backend route groups are mapped in the evidence report.
- Legacy finance, Dipay, MOU, exchange, wallet, settlement and Long/Short API paths are rejected by the central guard as HTTP 410 before D1 access. Current regression coverage checks the fail-closed behavior.
- Stale UI source callsites remain for some retired market/exchange/finance paths; they require caller reachability review before physical deletion. They do not restore endpoint availability.

### D1 export and restore — EXPORT PASS; SQLITE IMPORT PASS

- Latest D1 SQL export bookmark: `00000292-00000000-00005140-e3a5683227e686963fe934b0647c2b10`.
- Artifact filename: `25ca82bc-ff0a-48ef-8a53-71cfa9832485-00000292-00000000-00005140-e3a5683227e686963fe934b0647c2b10.sql`.
- Exported SQL was retrieved through Browser Run and imported into a fresh SQLite WASM in-memory database.
- Restore checks passed: 19 tables, 22 migrations, latest `0022_dipay_qris_invoices.sql`, 15 triggers, expected row counts, `PRAGMA integrity_check=ok`, and zero `PRAGMA foreign_key_check` violations.
- Snapshot row counts: users 4, sessions 3, auth_identities 3, wallets 18, ledger 0, idempotency_requests 0, audit_logs 10, user_notifications 0, deposit_requests 0, withdrawal_requests 0, positions 0, exchange_trades 0.
- A D1-native import of the export into another Cloudflare D1 was not run. No staging D1 exists, and the GitHub Actions token had HTTP 401 for the D1 export API. No new database or Worker was created.
- No production D1 rows were inserted, updated or deleted. Production Time Travel restore was not run.

### Worker v70 — LOCAL ROLLBACK REHEARSAL PASS; PRODUCTION ROLLBACK NOT RUN

- Production Worker v71: `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic.
- Previous Worker v70: `e351eadc-1f96-475b-b238-1576beef7673`, deployed from exact main commit `431a01a8738d7545fa4ba40d4486e43927562db0`.
- Compare v70 commit to v71 commit `109877939349191b5951fd765bf57c581642762e`: one intervening commit changed UI/template and tests only; no migration or Wrangler D1 binding/config changes.
- Workflow `.github/workflows/gate0-recovery-rehearsal.yml`, run #2 (`49078838660`) and latest run #3 (`49079013479`), passed. It checked out exact v70 source, ran source pack/check/tests, rebuilt D1 locally from migrations, started `wrangler dev --local`, and passed health/config/public-route/legacy-API smoke checks.
- The local Worker rehearsal used the migration-built local D1 schema, not the exported production row data. Exported rows were restored and integrity-tested separately in SQLite WASM.
- Worker preview URLs are disabled (`previews_enabled=false`). No public preview was enabled. No production traffic percentage was changed. Actual production rollback remains NOT RUN.

### Current production and CI

- Main commit `109877939349191b5951fd765bf57c581642762e`; GitHub Actions main run #667 (`49041397913`) passed validation and production deploy. Evidence branch head `060ccb5e79c85970f2c9f2600716cc4bfd155fd1` passed CI run #692 (`49079013439`) with deploy skipped and local v70 rehearsal run #3 (`49079013479`).
- Production Worker v71 continues at 100% allocation.
- Latest live health remains `KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`.
- Evidence PR #52 runs CI without deploying the Worker. Local v70 rehearsal is repeatable through its dedicated workflow.

### Closure decision

Public route baseline is verified and screenshot archived. API consumers are mapped with stale-callsite cleanup follow-up. D1 export and SQLite import/integrity restore test passed. The exact v70 code passed a local runtime rollback rehearsal. Cloudflare D1-native import and production traffic rollback remain untested. **Overall Gate 0 remains NOT GO** because Koin engine, manual provisioning, reservation/recovery, outcome engine and persisted Admin Winrate are not yet implemented and verified.

**Next exact action:** continue the approved BINER v1.1 backend implementation using the existing D1 and Worker. Do not treat local rehearsal as production rollback; production v71 remains at 100% traffic.

## 12. Current production and PR verification — 2026-12-13 17:24 WIB

- Authoritative package reopened from Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Archive integrity PASS. The package README and required active master/decision/Winrate documents were read; `99_ARSIP_NON_AKTIF` was not used as active instruction.
- GitHub `main` ref was fetched directly: `109877939349191b5951fd765bf57c581642762e`.
- Worker `biner`: current deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; version `86341029-5724-49d2-8f1d-5a91d4e4109b` (version 71); 100% traffic. Existing custom domain is `biner.my.id`. Worker runtime settings show `2026-11-16`, `nodejs_compat`, `standard`, observability enabled, and previews disabled.
- Worker binding names only: `DB` → D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, plus `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding names are present; secret values were not read.
- Production D1 read-only SQL snapshot: `biner-db`, binding `DB`, UUID above; 18 application tables plus `d1_migrations` and internal `_cf_KV`; 22 applied migrations through `0022_dipay_qris_invoices.sql`. Counts: users=4, role=owner=0, owner_guard=0, wallets=18, ledger=0, sessions=3. Koin balance/ledger/round/reservation/policy/batch/outcome tables are absent. All SQL statements were SELECT-only; each query reports `rows_written=0`, `changed_db=false`.
- Current Cloudflare deployment metadata still allocates 100% traffic to Worker v71. The previous v70 deployment remains recorded. No deployment, traffic shift, D1 write, migration, account provisioning, or secret operation was performed.
- Public route evidence from the same-day Browser Rendering run in this PR records `/`, `/privacy`, `/terms`, and `/api/health` as HTTP 200, with the fixed-viewport public homepage capture and SHA-256 documented in the evidence report. These are prior same-day probe results, not a new HTTP probe from this control-plane-only refresh.
- PR #51 Owner bootstrap candidate exact head `248841a585acf613ea67a2dbb2373bde907dc18a` remains open and unmerged. GitHub Actions run `49092701854` completed successfully: `npm run check` PASS; `npm test` 313/313 PASS, zero failures/skips; both isolated local-D1 integration tests PASS; production deployment SKIPPED. Codex's exact-head review reported no major issues. A separate explicit security review remains a pending request.
- PR #52 API-consumer review findings are corrected in this documentation branch: the notification poller is mapped only to `GET /api/notifications`; login/register, notification mutations, logout, Admin status changes, and Owner system/Admin mutations are attributed to their actual form/click handlers. Historical v68 and unavailable-probe statements above are explicitly labeled and superseded rather than presented as current. A fresh Codex re-review is requested on the updated documentation head.
- Production public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets, traffic and deployment were unchanged by this run. Overall Gate 0 remains NO-GO because the production Owner prerequisites, Koin engine/schema/APIs, persisted Admin Winrate, complete external-consumer inventory, D1-native restore and production rollback evidence remain incomplete.
