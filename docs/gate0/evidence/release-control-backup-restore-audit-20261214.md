# Run 185 — GitHub release controls and backup/restore workflow audit

- Timestamp: 2026-12-14T21:42+07:00 (Asia/Jakarta).
- Repository: `aryaandrayugabali01-hue/bin`; main SHA `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Read-only GitHub API evidence:
  - `GET /branches/main`: `protected=false`; protection `enabled=false`; required status checks empty.
  - `GET /rulesets?per_page=100`: empty list.
  - `GET /releases?per_page=10`: empty list.
  - `GET /branches/work/koin-ledger-core-20261214`: head `27d645a04e5c8e0351607f6a81e7bc63d3577de2`; `protected=false`.
  - Direct `GET /branches/main/protection` returned 403 because the connected integration lacks access to that endpoint; the branch object and rulesets results independently show no protection/ruleset configured at this capture.

## Production deployment workflow

- `.github/workflows/deploy.yml`, blob `24b0bd78c1c200d93ca91db3696bb04e0c0a8048`:
  - Runs validation on push to `main`, pull requests to `main`, and manual `workflow_dispatch`.
  - On push to `main`, deploy job runs when runtime-affecting files changed.
  - On `workflow_dispatch` from `main`, deploy job is unconditional after validation.
  - Uses one of the existing secret names `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, or `CLOUDFLARE_TOKEN`; values were not accessed.
  - Deploy step calls `npm run deploy`; there is no configured GitHub Environment approval gate in this workflow file.
  - No automatic deploy is triggered by pull_request events. PR candidate checks show `runtime_changed=false` and deploy job SKIPPED.
- Main has no branch protection or repository ruleset evidence requiring review or status checks. A direct main push or manual dispatch can therefore reach the deploy job if repository permissions/secrets allow it. This is a release-control risk; no branch settings were changed.

## Production snapshot restore workflow

- `.github/workflows/biner-gate0-production-restore.yml`, blob `1c22324f0c6e8e9e8da063a5ac03fc239421ad53`:
  - Manual `workflow_dispatch` only.
  - Exports `biner-db` remote snapshot to ephemeral runner storage and logs only byte count/SHA-256.
  - Checks out candidate branch `work/koin-ledger-core-20261214` (head `27d645a04e5c8e0351607f6a81e7bc63d3577de2`).
  - Imports snapshot using `wrangler d1 execute --local`, applies candidate migrations with `--local`, exports the restored local D1 and runs auth/provisioning/round/settlement/legacy-route acceptance against an in-memory SQLite clone.
  - Clears Cloudflare token environment variables before local restore/migration/acceptance steps and removes snapshot files in an `if: always()` cleanup step.
  - The workflow's only remote D1 command is export; no remote D1 execute/migration command is present. No production write was performed in this audit.
  - The workflow comment asks for `CLOUDFLARE_D1_BACKUP_TOKEN` scoped to D1 Write even though the remote operation shown is export/read. Least-privilege permission and secret provenance should be reviewed before use.
  - Candidate acceptance asserts migration `0023_koin_engine.sql`, 23 applied migrations, one zeroed Koin account per existing Member, no Koin ledger seed, foreign-key integrity, and isolated transaction/settlement idempotency. This workflow has not been run in this Gate 0 audit.

## Release decision and boundary

- No formal GitHub release or rollback workflow is present in the repository's release listing/workflow directory at this capture. Exact rollback procedure remains BELUM DIKETAHUI; a prior commit can be redeployed manually through workflow dispatch, but that is not a tested rollback acceptance.
- Branch protection, required review and required status checks are absent on main; this is a critical QA/release governance risk.
- Cloudflare live Worker version/traffic, actual D1 schema and secret permissions remain BELUM DIKETAHUI because Cloudflare control-plane access requires interactive authorization in this run.
- No production Worker, D1, balance, ledger, round, settlement, user, session, secret or public/auth page changed. `rows_written=0`; `changed_db=false`.
- Gate 0 remains NO-GO. No workflow was dispatched; no production snapshot was exported.
