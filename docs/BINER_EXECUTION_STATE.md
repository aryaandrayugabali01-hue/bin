# BINER Execution State

**Checkpoint initialized:** 2026-12-11  
**Repository:** aryaandrayugabali01-hue/bin  
**Default branch:** main  
**Overall Gate 0 status:** NOT GO — backend invariants and live D1/deployment evidence are not yet verified.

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

The repository README dated 2026-12-09 claims that migrations through 0022_dipay_qris_invoices.sql are recorded as applied and that Worker biner is deployed. Those are documentation claims, not a fresh live D1 or Cloudflare verification in this checkpoint. Current production Worker version, traffic allocation, remote migration history, and latest CI run are **belum diketahui** and must be checked when a task depends on them.

No remote D1 migration, production data mutation, authentication change, or payment operation was executed. The docs-only main push automatically triggered the repository's existing deployment workflow; GitHub Actions run #432 reported deployment success. Cloudflare's read-only deployment API confirms latest deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, Worker version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, 100% allocation, created 2026-12-11T08:55:44.383269Z.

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
| Production D1 and Worker state | NOT VERIFIED | Check only when required for the task; no production status is inferred from repository README. |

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

## 8. Session update log

| Date | Change | Evidence |
|---|---|---|
| 2026-12-11 | Initialized persistent workflow and pinned reference ZIP baseline | 64/64 package manifest hashes verified; repository main snapshot recorded |
| 2026-12-11 | Committed and verified persistent execution rules | Commit e11a6a5e5370b452828a695d638af722f05c9adf; all 5 files verified; Actions #432 validate/deploy passed; Cloudflare Worker version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100% |
