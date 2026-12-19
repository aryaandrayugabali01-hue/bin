# Gate 0 Evidence — deployment workflow and rollback procedure

**Task:** `G0-RELEASE-ROLLBACK-PROCEDURE-113`  
**Captured:** 2026-12-13T04:02:40+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Current-main workflow

- `.github/workflows/deploy.yml` blob `396d8d33421a8c761d3e393ef58e08acd7ce5dc1`.
- Triggers: push to `main`, pull request targeting `main`, and `workflow_dispatch`.
- Validation runs `npm run source:pack`, `npm install`, then `npm run check && npm test`.
- Production deploy job runs only when event is `push` or `workflow_dispatch` **and** ref is `refs/heads/main`. PR events validate only; deploy job is skipped.
- Deploy uses `npm run deploy` after `predeploy` source packing. Cloudflare token fallback names are `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, `CLOUDFLARE_TOKEN`; values were not inspected.
- `package.json` blob `1ea736de9b20ea4923714895b04354ccdd27557a` includes `db:local`, `db:remote`, `deploy`, `check`, and `test`. The current-main deploy workflow does not run `db:local`, `db:remote`, D1 export, or restore validation. `db:remote` is a separate manual production migration script.
- No explicit rollback job or npm rollback script was found in current-main workflow/package.

## Candidate CI improvement

- PR #40 candidate `.github/workflows/deploy.yml` blob `61b723f58074d871ff9315348fa06da1a9e59fed` adds:
  1. existing migrations applied to isolated local D1;
  2. local D1 exported and restored into isolated SQLite;
  3. required tables, 22 migration rows and foreign-key integrity asserted;
  4. normal source/test validation.
- Exact PR #40 head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, CI #597 passed 420/420 and the deploy job was skipped. This is candidate-only; PR remains unmerged.

## Existing rollback targets and API

- Active Worker deployment v65: `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`.
- Previous Worker deployment v64: `37de8b00-b381-4313-b99f-d1671c47bffd`, version `921bb7a3-0e26-43e5-8f6b-85911d1364c7`. GET for both version records succeeded.
- Cloudflare API `POST /accounts/{account_id}/workers/scripts/{script_name}/deployments` accepts a `versions` array with traffic percentages; this can create a new deployment routing 100% to the prior v64 version. No deployment request was sent.
- D1 current Time Travel bookmark GET succeeded. Cloudflare exposes restore by bookmark/timestamp and returns the pre-restore bookmark for undo. The bookmark token is not stored in this report. No restore request was sent.

## Decision

- PR/push event separation and current production deploy gate are source-proven.
- Candidate CI adds local D1 migration/export/restore verification and passes its suite.
- A prior Worker version and D1 Time Travel bookmark exist, but no explicit rollback runbook, no production restore rehearsal, and no D1 retention/RTO/RPO evidence are available.
- Branch protection/required-review enforcement remains BELUM DIKETAHUI.
- **Release rollback: PARTIAL / NO-GO.** No production deployment, migration, rollback or D1 write was performed.
