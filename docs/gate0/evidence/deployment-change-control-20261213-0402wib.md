# Gate 0 Evidence — repository change-control and deployment gates

**Task:** `G0-RELEASE-CHANGE-CONTROL-114`  
**Captured:** 2026-12-13T04:02:40+07:00 (Asia/Jakarta)

## Repository metadata

- Repository: `aryaandrayugabali01-hue/bin`, public, not archived, default branch `main`.
- Connected GitHub principal has repository Admin permission. This is connector/account permission evidence, not proof of branch protection.
- Auto-merge is disabled.
- PR review inventory at capture: PR #40, #41, #42 each has zero submitted reviews. All remain open/unmerged.

## Workflow and environment gate

- Main `.github/workflows/deploy.yml` has no GitHub Actions `environment:` declaration and no explicit required-review environment gate.
- Production deploy job runs only on push/workflow_dispatch with ref `refs/heads/main`; PR runs validate only.
- Workflow references repository/organization secret names `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, `CLOUDFLARE_TOKEN`; values were not read.
- Worker runtime secret binding names currently include Admin credentials and Google OAuth credentials only; Owner bootstrap and Dipay secret names are absent as recorded in prior evidence.

## Unknowns

- Branch protection/rulesets, required status checks, required approving review count, CODEOWNERS enforcement and bypass actors: **BELUM DIKETAHUI**. The available GitHub connector exposes repository metadata and PR reviews but no branch-protection/ruleset endpoint.
- GitHub Actions environment protection reviewers and environment-level secrets: no environment is declared in the workflow; repository/org secret ownership and values remain uninspected.

## Decision

Change-control is only partially evidenced. The deploy event condition is source-proven, but branch protection and required review gates are unverified; the open PRs currently have no submitted reviews. No PR was merged, no workflow dispatched, no secret changed, and no production deployment occurred.
