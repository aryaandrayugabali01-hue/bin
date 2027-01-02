# G0-R711A — current main release workflow and Owner preflight audit

**Timestamp:** 2027-01-02T12:34+07:00 (Asia/Jakarta)  
**Task ID:** G0-R711A  
**Mode:** GitHub source read-only; no workflow dispatch or production mutation.

## Source evidence

- `.github/workflows/deploy.yml` on `main`: blob `c9a38807d3f474a11d7d1ed832dda6cced61f0e8`.
- `scripts/check-owner-secrets.mjs` on `main`: blob `1bacdec90e9d001280298ab44965fdb04f8ed52e`.
- GitHub branch API: `main` protection disabled; no required status checks.

## Release workflow findings

- Production deploy is manual-only through `workflow_dispatch`.
- Required inputs include `release_authorized=YES`, `approve_d1_migrations=YES`, `approve_worker_deploy=YES`, exact audit branch HEAD SHA, backup/restore evidence path, Worker rollback evidence path, and a change reference.
- Deploy validation compares the supplied SHA to the current `audit/gate0-v11` HEAD, then requires exact `GATE0_DECISION: GO`, `BACKUP_RESTORE_VERIFIED: PASS`, and `WORKER_ROLLBACK_VERIFIED: PASS` markers.
- Owner preflight, D1 remote migration and Worker deploy steps execute only when a supported GitHub Actions Cloudflare token is present. Otherwise those steps are skipped and the workflow emits a missing-token notice. Token presence is **BELUM DIKETAHUI**; secret values were not read.
- The deploy job has no GitHub `environment:` declaration. Combined with disabled branch protection, the manual YES inputs and evidence checks exist, but protected-environment reviewer enforcement is not evidenced.

## Owner preflight findings

- The current main preflight requires `OWNER_USERNAME`, `OWNER_PASSWORD`, and/or `BINER_BOOTSTRAP_KEY` according to Owner singleton state.
- Bootstrap key is only for first claim. If an Owner exists, direct Owner username/password are required for re-authentication and recovery.
- Production currently has Owner=0, owner_guard=0 and no Owner secret bindings, so first-claim Owner custody cannot pass until the required secret binding is supplied through approved credential custody.

## Decision

Gate 0 remains **NO-GO**. The exact audit-HEAD and evidence-marker checks provide a hard workflow gate, but production Owner custody is absent, production restore/rollback is not proven, and protected GitHub environment approvals are not configured/evidenced. No workflow was dispatched; no secret values were read; no Worker, D1, user or public/auth state changed.

**Next exact task:** inspect the existing main release workflow's historical dispatch/job logs and current GitHub environment settings for evidence of actual reviewer enforcement and token availability; continue with non-mutating public baseline and restore/rollback evidence.
