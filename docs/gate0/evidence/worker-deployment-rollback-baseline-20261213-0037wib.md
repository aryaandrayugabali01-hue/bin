# Run 93 — Worker deployment and rollback baseline

- Timestamp: 2026-12-13T00:37:34.508+07:00 Asia/Jakarta / 2026-12-12T17:37:34.508Z UTC.
- Authoritative ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity and manifest 64/64 file hashes PASS; README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- Production main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; active Worker v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic.

## Source-to-deployment proof

- GitHub Actions run #432 / `48749169535` started 2026-12-11T08:55:03Z on head `e11a6a5e5370b452828a695d638af722f05c9adf`; validate and deploy jobs both SUCCESS. Worker v65 was created 2026-12-11T08:55:44Z, matching that run.
- Current main `1f05f2d` is one docs-only commit ahead of deployed commit; changed file is `docs/BINER_EXECUTION_STATE.md`. No code drift.
- v65 and v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7` have identical script etag `a7414c3cfc8f686765dab1b13c3720d3058d49d7ebd73688f9e5ef102274dca7`, compatibility date and binding set. Rollback to v64 would be code-identical.
- First distinct previous version v63 `b8707b65-e8ee-405e-8ebd-bbd156706029` (deployment `e40de573-1cc8-4da0-931d-8e71c96ea512`) uses etag `d3ef13ad81a3594dcd582a319a1ec7bbeea86c24b1230234188078bb0ebe97f1`, same D1 binding UUID and same secret binding names.
- Only GitHub commit between v63 and v64 is `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1` (2026-12-10T18:38:23Z), which changes Admin Winrate UI labels/disabled controls, tests and docs only. No backend, D1 migration, public route or auth route change. v63 rollback would revert that Admin UI refinement.
- All 22 D1 migrations were applied by 2026-12-09T03:28:10Z, before v63 was created. No later migration is present in the applied list.

## Workflow and rollback

- `.github/workflows/deploy.yml` validates with `npm run source:pack`, `npm install`, `npm run check && npm test`; production deploy is only after validation and only on main push or workflow_dispatch on main. It uses `npm run deploy`.
- No canary, gradual rollout, automatic rollback job, or D1 restore step exists. Cloudflare deployment history shows the 20 latest deployments as one version at 100% traffic.
- Cloudflare rollback command: `npx wrangler rollback b8707b65-e8ee-405e-8ebd-bbd156706029 --name biner --message "Gate0-approved rollback to Worker v63"`. It creates a new 100%-traffic deployment and does not revert D1. It is a candidate command only; **not executed**.
- Cloudflare retains the 100 most recent versions for rollback; v63 is among the recent versions. Rollback requires code/schema and asset compatibility checks; the D1 binding is unchanged and migrations predate v63, but no rollback rehearsal was performed.

## Decision

- Active source provenance is verified; candidate rollback target v63 is identified, and v64 is code-identical to v65.
- Release/rollback remains PARTIAL/NO-GO until safe QA rollback rehearsal and post-rollback smoke acceptance are evidenced. No production rollback/deploy occurred.


## Exact historical CI/source mapping — 2026-12-13T00:38:24.954+07:00 (Asia/Jakarta)

- Worker v63 `b8707b65-e8ee-405e-8ebd-bbd156706029` maps to GitHub Actions run #315 / `48616761745`, source commit `23fd0943d00131526c7202321820a5c58d7c6fe5`; run completed 2026-12-10T18:30:14Z and both validate and deploy jobs SUCCESS. Version v63 was created 2026-12-10T18:30:08Z.
- Worker v64 maps to run #319 / `48618574693`, source commit `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; both validate and deploy SUCCESS. Version v64 was created 2026-12-10T18:39:16Z.
- Worker v65 maps to run #432 / `48749169535`, source commit `e11a6a5e5370b452828a695d638af722f05c9adf`; both validate and deploy SUCCESS. Version v65 was created 2026-12-11T08:55:44Z.
- Commit `23fd0943` explicitly adds the nine Member Koin visual-first screens and says no backend/D1/wallet/ledger/public-page changes. Commit `db34a260` is the only change between v63 and v64 and only adjusts Admin Winrate UI terminology/disabled visual controls plus docs/tests. Thus v63 is a previously production-deployed, CI-validated rollback target that preserves the public-page source baseline but reverts the later Admin Winrate UI refinement.
- This closes the historical source/version mapping. It does not constitute an actual rollback rehearsal.
