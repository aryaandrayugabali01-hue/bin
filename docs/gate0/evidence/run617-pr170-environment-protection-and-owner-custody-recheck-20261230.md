# Run 617 — PR #170 environment-protection verification and Owner custody recheck

**Timestamp:** 2026-12-30T00:27:20+07:00 Asia/Jakarta  
**Mode:** GitHub candidate branch + Cloudflare production read-only inspection; no production mutation.

## Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS.
- Manifest: 64/64 file hashes verified, 0 mismatches.
- Root `README.md` was re-read as the package's highest authority. BOS's later 15/19 December amendments remain authoritative for their exact scopes: PROBABILITY only, BATCH_QUOTA retired, Global default 50.00%, stake 100.00–50,000.00 Koin, non-cash closed loop, Top Up disabled, and winning profit component r=0.85–0.95 inclusive in 0.01 steps. The package remains immutable; its obsolete 0.89 lower bound and BATCH_QUOTA instructions are not restored.

## Repository and candidate identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD observed: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run: `a13d74d6bf4d0a9cc872d09005a998c11032879b`.
- PR #170: OPEN, DRAFT, base `main`.
- PR #170 current candidate HEAD after Run 617 changes: `060bf8e3f4d2e23d3d1846922d0f98706d5912e5`.
- Candidate-only commits in this run: `c033e5df5a8f3007336d573306104c60e888fbfb` (environment preflight) and `060bf8e3f4d2e23d3d1846922d0f98706d5912e5` (corrected regression assertions).

## Exact-head CI evidence

Prior exact PR #170 HEAD `0eae9c4ca8c33763fc21c12c23462e5a07d61747` completed workflow run #5005 (`52564073903`) successfully:
- Source packing, dependency installation, isolated full D1 migration, `npm run check`, and `npm test` all completed successfully.
- Test log summary: 517 tests, 516 passed, 0 failed, 1 skipped.
- Production deployment job: SKIPPED.
- This result applies only to that prior HEAD, not the new Run 617 HEAD.

New exact-head workflow run #5017 (`52575860538`) started for `060bf8e3...`:
- `verify-production-environment` job failed closed.
- Its GitHub Actions token had `Actions: read` and `Contents: read`.
- `GET /repos/aryaandrayugabali01-hue/bin/environments/production` returned HTTP 404 Not Found.
- The `validate` job was still applying the complete migration history to isolated local D1 at evidence capture; its final test result is pending.
- No deployment job ran.

## Protected environment finding

The PR candidate workflow already declares `environment: production` on the manual production deployment job, requires three explicit YES inputs, checks exact current Gate 0 GO plus backup/restore and rollback evidence, and keeps Cloudflare credentials step-scoped.

Run 617 added a PR-validation preflight that reads the actual `production` environment through the GitHub REST API and fails unless:
1. a `required_reviewers` protection rule exists;
2. at least one reviewer is configured; and
3. `prevent_self_review` is true.

The preflight returned 404. The production environment record is not visible to the workflow token; this is consistent with the environment not yet being created. The exact environment record and protection settings remain **BELUM DIKETAHUI** until repository Settings exposes a successful GET. GitHub documents that referencing an environment in a workflow does not itself configure protection rules, and that an implicitly created environment may have no protection rules. Required reviewers and prevent-self-review must be configured separately.

Official documentation:
- https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
- https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments
- https://docs.github.com/en/rest/deployments/environments

A Run 617 note was added to PR #170 (comment ID `8194124570`) with the exact owner-side Settings action. The connected GitHub toolset exposes repository/PR/file actions but no environment-settings write operation; the environment must be configured by the repository owner in GitHub Settings.

## Independent review

- PR #170 formal review list: empty (0 reviews).
- Connected secondary bot account permission on the repository: `none`.
- No independent reviewer identity or formal security approval is available in the connected context.
- PR #170 remains DRAFT and unmerged.

## Cloudflare production recheck

- Worker: `biner`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%.
- Worker settings returned secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential binding name was present. Secret values were not read.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Cloudflare version `production`, file size 446,464 bytes.
- Applied migration head: 0028, `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- Read-only counts: `owner_guard=0`, `owner_users=0`, `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`.
- D1 metadata for all SQL: `rows_written=0`, `changed_db=false`.
- Cloudflare subscription lookup requested interactive input in this scheduled run; plan and actual Time Travel retention remain **BELUM DIKETAHUI**. Prior 403 billing-permission evidence remains unresolved.

## Decision

**GATE0_DECISION: NO-GO.**

Critical blockers remain:
- production Owner custody, Owner credentials and owner_guard are absent;
- production D1 remains at 0028 and does not have the required parity;
- GitHub production environment record/protection rules are not visible (HTTP 404);
- independent formal security review is absent;
- backup retention, live restore/rollback and live acceptance remain unverified;
- market rights/runtime evidence remains open from prior runs.

## Production boundary

No public/auth pages, production Worker, D1 schema/data, secrets, bindings, domain, traffic, users, balances, ledger, rounds, settlements or payment state were changed. All production D1 operations were SELECT/PRAGMA only.
