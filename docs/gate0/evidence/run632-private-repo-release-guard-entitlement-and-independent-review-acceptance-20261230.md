# Run 632 — Private-Repository Release Guard and Independent Review Acceptance

**Timestamp:** 2026-12-30T15:31:36.212+07:00 (Asia/Jakarta)  
**Task ID:** G0-632-PRIVATE-REPO-RELEASE-GUARD-ENTITLEMENT-AND-INDEPENDENT-REVIEW-ACCEPTANCE-001  
**Mode:** Production read-only; GitHub audit-branch documentation only.

## 1. Authority package integrity

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Archive integrity: 65 entries, CRC PASS.
- Embedded manifest: 64 declared files; 64/64 byte counts and SHA-256 values verified.
- The root README remains the package's highest authority. The 15 December and 19 December BOS amendments supersede only their stated clauses; the 19 December profit component is 0.85–0.95 inclusive, step 0.01, with total return 1.85x–1.95x. No Koin-to-IDR value is permitted.

## 2. Fresh repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`, visibility **private**, default branch `main`.
- Current main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD: `78f7fd452581cadc1d064f08ab0458e05d221e06`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 applied migration head: `0028_winrate_multiplier_contract.sql`; 28 migrations applied.
- Cloudflare architecture read at `2026-12-30T08:30:11.204Z` confirms the custom domain, D1 binding, workers.dev endpoint and one-minute scheduled trigger.

## 3. Production D1 — read-only parity checks

- User role/status aggregate: one `admin/CLOSED`, four `user/ACTIVE`, eleven `user/CLOSED`; no Owner role row.
- `owner_guard` rows: 0. Active Admin rows: 0.
- `koin_accounts`, `koin_ledger`, and `koin_rounds`: 0 rows each.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT or UPDATE retirement guard is present.
- `koin_round_validate_stake_bounds` still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin), so the approved 50,000.00 cap is not live.
- `koin_round_probability_only` requires PROBABILITY and null batch identifiers and validates the 18,500–19,500 basis-point payout snapshot.
- All database statements in this run were SELECT-only. D1 query metadata reported `rows_written=0`. No migration, DDL, DML, restore, provisioning or settlement was attempted.

## 4. GitHub release protection and independent review

- Main branch metadata reports `protected=false`.
- The branch-protection endpoint returned HTTP 403, `Resource not accessible by integration`.
- The repository rulesets endpoint returned HTTP 403 with the message: `Upgrade to GitHub Pro or make this repository public to enable this feature.`
- The repository is private. Its exact GitHub plan remains **BELUM DIKETAHUI**.
- GitHub's current official documentation says required reviewers are available only on public repositories for Free, Pro and Team plans; a private repository requires Enterprise for this deployment-protection rule. This is a product-plan limitation, not proof that the production Environment has a reviewer configured:
  - https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
  - https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments
- The connected GitHub fetch integration did not expose the repository Environment configuration endpoint. Actual `production` environment protection rules therefore remain **BELUM DIKETAHUI**.
- PR #170 is OPEN / DRAFT / UNMERGED; base `main` at `242fe22363af465aa926dbb27acfd1e89f68d711`; head `0acfa1cbdfa98558907480fbee969c6940d5558e`; 60 changed files. Review submissions: 0. Requested reviewers: none.
- PR #170's candidate workflow (blob `a060e0f3db34a79ad32160d67860097cf5dbd4fd`) adds `environment: production` and a fail-closed check requiring a non-empty `required_reviewers` rule and `prevent_self_review=true` before production access. The exact-head CI #52618328309 is SUCCESS; the production job was not executed.
- Current main deploy workflow (blob `c9a38807d3f474a11d7d1ed832dda6cced61f0e8`) does not declare `environment: production` and places the Cloudflare token at deploy-job scope. PR #170 narrows the token to individual preflight/deploy/migration steps, but this security fix remains unmerged.
- Current audit-branch HEAD CI #52704102496 is SUCCESS. This validates the documentation-only audit branch commit, not production release.

## 5. Decision

**GATE0_DECISION: NO-GO.**

Critical blockers confirmed:
1. Production Owner credential binding names are absent (`OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`); Owner=0 and `owner_guard`=0.
2. Production D1 remains at migration 0028; active Admin=0; the approved 50,000.00 Koin cap and batch INSERT/UPDATE retirement guards are not live.
3. The repository main branch is unprotected. The private-repository ruleset entitlement is denied by the connected API; Environment reviewer configuration is not accessible and remains unverified.
4. PR #170 remains Draft/unmerged with zero formal reviews and no requested reviewer. Candidate CI success is not independent security approval.
5. Market upstream display rights and integrated Koin feed/failure-recovery acceptance remain unresolved from prior Gate 0 evidence.
6. Public baseline is retained from accepted prior evidence; no new screenshot or live HTTP result was captured in this run.

## 6. Change boundary

No public/auth page, production Worker, D1 schema/data, secret, binding, domain, traffic, account, balance, ledger, round, outcome, settlement or user was changed. No workflow was dispatched. No production migration, restore, provisioning or deployment occurred.
