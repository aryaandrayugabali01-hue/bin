# QA, Deployment and Rollback Baseline — Current

**Task ID:** G0-QA-RELEASE-057  
**Captured:** 2026-12-12T17:29:36+07:00 (Asia/Jakarta)  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.

## 1. Current Worker deployment

- Worker: `biner`; active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`.
- Active deployment: `96b26110-9432-4d9d-915b-2e7193fd9c54`, created `2026-12-11T08:55:44.383269Z`, source `wrangler`, serving 100% traffic.
- Previous deployable version: `921bb7a3-0e26-43e5-8f6b-85911d1364c7`, deployment `37de8b00-b381-4313-b99f-d1671c47bffd`, created `2026-12-10T18:39:17.040334Z`. Additional earlier versions remain listed.
- Production domain and D1 binding unchanged: `biner.my.id`, `biner-db`, binding `DB`.

## 2. GitHub workflow

Current `.github/workflows/deploy.yml` blob: `396d8d33421a8c761d3e393ef58e08acd7ce5dc1`.

- Only one workflow exists under `.github/workflows/`: `deploy.yml`.
- Triggers: push to `main`, pull request targeting `main`, and `workflow_dispatch`.
- Validation job runs `npm run source:pack`, `npm install`, then `npm run check && npm test`.
- Production deploy job depends on validation and runs only for push/workflow_dispatch where ref is `refs/heads/main`; it invokes `npm run deploy` when a supported Cloudflare token secret is present.
- Secret names referenced by the workflow: `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, `CLOUDFLARE_TOKEN`. No values were read.
- Pull-request runs validate only; production deployment is skipped. CI #568 for PR #40 passed validation and its production deploy job was skipped.

## 3. Backup and restore evidence

- D1 Time Travel current bookmark read successfully: `0000021d-00000000-0000513f-2563f377d6ae4fbdbb283abd6a6b090b`.
- Cloudflare API exposes the D1 Time Travel bookmark and restore operations. The restore operation was not invoked against production.
- GitHub root has no backup/restore/rollback-named file; `scripts/` contains only `pack-source.mjs`; no scheduled D1 backup workflow is present in the repository.
- CI #568 successfully applied the 22 existing migrations to isolated local D1 and exported/restored into isolated SQLite: 19 tables, 0 foreign-key violations. This is local verification, not production restore verification.
- D1 Time Travel retention horizon, scheduled backup policy and a verified production restore procedure remain BELUM DIKETAHUI.

## 4. Rollback

- Cloudflare currently lists prior Worker versions/deployments, so previous versions remain available as rollback candidates.
- The repository workflow has no automated rollback job or rollback script. No rollback was executed.
- A manual redeployment of a previously retained version is operationally possible through the Worker deployment/version mechanism, but the project-specific rollback runbook and required D1 compatibility check remain BELUM DIKETAHUI.

## 5. Test result and release boundary

- PR #40 candidate commit `da17d319dc19b5aac3b2475535e663769ab9f2f1`: CI #568 SUCCESS, `npm run check` PASS, `npm test` 415/415 PASS, isolated D1 migration/export/restore PASS.
- PR #40 remains OPEN/draft/unmerged; PR #41 remains OPEN/unmerged. No production deployment was performed.
- Current-main commit had no push workflow run returned during the audit; no local checkout/test was executed in this environment.
- Public/auth pages, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions and secrets were not changed.

## 6. Decision

**QA/release baseline is PARTIAL.** CI validation and isolated local D1 export/restore are proven. Production deployment gating is clear. Production D1 restore verification, Time Travel retention, and a tested project-specific rollback runbook are not proven. Gate 0 remains NO-GO.
