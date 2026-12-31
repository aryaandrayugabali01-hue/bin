# BINER Agent and Contributor Rules

This repository uses a persistent, evidence-based execution workflow. These instructions apply to every AI-assisted or human development session.

## Mandatory reading order

1. Read this file.
2. Read [docs/EXECUTION_WORKFLOW.md](docs/EXECUTION_WORKFLOW.md).
3. Read [docs/BINER_EXECUTION_STATE.md](docs/BINER_EXECUTION_STATE.md).
4. Read [docs/BASELINE_MANIFEST.md](docs/BASELINE_MANIFEST.md).
5. Inspect only the source files, migrations, tests, or configuration relevant to the current task.

## Non-negotiable rules

- Resume from the latest execution checkpoint; do not restart completed audits.
- Reopen the exact authoritative Library ZIP and recompute its SHA-256 on every execution. If it matches the pinned value, reuse the prior 64-file manifest verification; if it differs or is incomplete, verify the full manifest before applying product rules.
- Verify the current Git branch, HEAD, and working-tree changes before editing. Preserve uncommitted user work.
- Treat the active BINER v1.1 package README and later explicit, dated BOS decisions as product authority. A later decision supersedes an earlier rule only within the specific scope it explicitly changes.
- The active dated product amendments are `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` followed by the scoped payout clarification in `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md`. Do not resurrect superseded clauses from older documents, PR comments, branches or run logs.
- `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md` is the single technical mapping/acceptance reference for Winrate and multiplier. It does not create new product decisions.
- Treat code, database, deployed Worker, and test outputs as separate evidence sources. A document or UI preview is not proof of backend implementation.
- Record unknown facts as **belum diketahui**. Never fill gaps with guesses.
- Make the smallest coherent patch. Reuse the existing repository, Worker, D1 database, domain, identity, and architecture.
- Do not create a replacement repository, Worker, database, domain, or duplicate source of truth.
- Do not perform destructive production data or infrastructure changes without explicit authorization and a verified recovery plan.
- Do not report GO, complete, deployed, or passing unless the relevant evidence was actually checked.
- After each meaningful work unit, update the execution checkpoint with changed paths, test commands, outcomes, commit, blockers, and the next exact action.

The workflow documents describe how work is performed. They do not silently alter product rules; product changes must be captured as dated decisions and reconciled with the active specification.
