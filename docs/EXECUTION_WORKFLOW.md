# BINER Persistent Execution Workflow

**Status:** Active operating procedure  
**Applies to:** Every BINER development, audit, repair, implementation, and release session  
**Primary objective:** Continue from verified progress while revalidating the exact authoritative ZIP on every execution.

## 1. Source and decision authority

Keep these categories separate:

1. **Product authority:** [BOS Product Authority — 1 January 2027](BOS_PRODUCT_AUTHORITY_2027-01-01.md) is the only active product-rule source and contains exactly three rules: QRIS Top Up active, exactly 12 symbols, and 1 Koin = Rp100. The Revisi 8 ZIP, its root README, detailed documents, and mockups are immutable historical reference material; none of their additional product clauses is active.
2. **Later BOS decisions:** an explicit, dated BOS decision may amend an earlier product rule only in the exact scope it addresses. Record the decision and its effective scope in the execution checkpoint and a dedicated specification/addendum before implementing it.
3. **Implementation evidence:** current repository source, migrations, test results, D1 state, Worker configuration, and deployment records establish what is actually implemented. Product documents do not prove implementation.
4. **Operating procedure:** AGENTS.md and this document govern how work is resumed, executed, tested, and recorded. They do not override product decisions.

When sources conflict, identify the exact conflicting statements, apply the precedence above, record the resolution, and continue on unaffected work. If an essential decision is genuinely absent, mark it **belum diketahui** and isolate only the blocked task.

## 2. First five-minute session start

Do these checks once at the start of each session:

1. Read AGENTS.md, this workflow, BINER_EXECUTION_STATE.md, and BASELINE_MANIFEST.md.
2. Inspect the current repository branch, latest commit, clean/dirty state, and differences from the checkpoint. In Git use: **git status --short --branch**, **git rev-parse HEAD**, and **git log -1 --oneline**. When using GitHub tools, retrieve the same information from the branch and commit endpoints.
3. Compare the actual project state with the checkpoint. Verify only changed files, changed migrations, changed configuration, relevant live service state, and stale evidence that could affect the current task.

At every execution, reopen the exact Library ZIP, verify its filename and SHA-256, then resume from the latest checkpoint. Do not repeat unrelated baseline inventory when its evidence is still current.

## 3. Reference ZIP policy: reopen and hash every execution

- Every execution must reopen the exact authoritative Library ZIP, confirm the current Library filename and original source filename, and recompute SHA-256.
- The required pinned SHA-256 is recorded in BASELINE_MANIFEST.md. A matching hash confirms the same immutable package; reuse the prior 64-file manifest verification, but still read the active authority documents relevant to the current task.
- If the hash differs, a manifest entry is missing, or a required document cannot be read, create a dated comparison record and verify all manifest entries before applying product rules.
- Do not ask the user to re-upload a file already available in the Library. If it is genuinely unavailable, record the exact blocker and continue independent checks.
- The ZIP is specification/mockup material, not source code or a deployment artifact. Do not rebuild application code from mockups.
- The current BOS Product Authority is the sole active authority for AC-1, AC-2, and AC-3. All other product clauses in the ZIP and older amendments are historical only, not active instructions. Keep the ZIP immutable. Record new decisions in the single authority document and update the execution checkpoint; do not create parallel active decision files.

## 4. Persistent checkpoint and task ledger

BINER_EXECUTION_STATE.md is the single operational checkpoint. Update it at the end of each meaningful work unit and before ending a session.

Every task entry must contain:
- task identifier and intended outcome;
- status: NOT STARTED, IN PROGRESS, BLOCKED, or DONE;
- exact files, routes, APIs, tables, migrations, and services affected;
- dependency and compatibility impact;
- tests executed, exact commands, and pass/fail counts;
- evidence links or commit references;
- unresolved risks and the next exact action.

A task is DONE only when implementation and its acceptance evidence are complete. A task is not DONE because a screen exists, a plan was written, a mockup looks correct, or a command was not run.

Keep only the current checkpoint and concise history of completed work. Do not create multiple competing status documents.

## 5. Change-based audit and implementation loop

For each task:

1. Define the smallest scope and map dependencies from the current code. Inspect relevant files and their callers; do not rescan unrelated areas.
2. Identify active implementation, legacy paths, duplicate handlers, stale documentation, and compatibility constraints. Preserve public pages and routes unless the accepted task explicitly changes them.
3. Implement the smallest coherent change in the existing architecture. Do not introduce a second balance, ledger, identity, database, or parallel API.
4. Add or update focused regression tests for each changed invariant.
5. Run focused tests first, then the complete repository validation before declaring completion.
6. Review the final diff for unintended changes, duplicate code, leaked secrets, destructive migrations, and stale documentation.
7. Update BINER_EXECUTION_STATE.md with evidence and the next exact action.

Do not format or rewrite unrelated files. Do not delete legacy code until its callers, routes, data dependencies, and public-page impact have been mapped.

## 6. Validation and evidence rules

Current package scripts in package.json:
- npm run source:pack
- npm run check
- npm test
- npm run db:local
- npm run db:remote
- npm run dev
- npm run deploy

Expected validation for a source change:
1. Run the relevant targeted regression tests.
2. Run npm run source:pack when source distribution bundles are affected.
3. Run npm run check && npm test.
4. For database changes, apply migrations to the local D1 database first, then test invariants, rollback/recovery assumptions, and existing regressions.
5. Verify GitHub Actions and the resulting Cloudflare deployment separately. A successful local test is not a successful deployment; a successful deployment is not proof of business invariants.

Never run a remote migration, destructive operation, or production data mutation as a shortcut around local validation. Confirm the exact target database and migration history before any remote operation. Preserve production state and establish recovery steps.

## 7. BINER infrastructure and compatibility guardrails

- Continue using the existing repository aryaandrayugabali01-hue/bin, Worker biner, D1 database biner-db, binding DB, and domain already defined in the repository.
- Do not create a new repository, Worker, D1 database, domain, or user identity source.
- Keep one authoritative backend, one D1 data source, one ledger/balance source, and one authorization model.
- Keep public pages and existing authentication behavior protected by regression tests.
- Do not activate payments, deposits, withdrawals, transfers, or other money movement merely to make a UI appear functional.
- Do not interpret local-only Admin Winrate preview controls as persisted backend configuration.

## 8. Main branch, CI, and deployment

The current .github/workflows/deploy.yml runs validation on pushes and pull requests to main; a push to main can also deploy the existing Worker biner when a supported Cloudflare token secret is configured.

Therefore:
- Before a main-branch change, inspect the workflow and know whether the push can deploy production.
- A docs-only commit does not prove source correctness and may still trigger the existing workflow.
- Prefer a review branch and pull request for risky source, schema, or infrastructure changes.
- Never state that a change is production-safe merely because it changes documentation.
- After a main merge or deploy, inspect the workflow run and Worker deployment version/traffic before reporting production status.

## 9. Completion and handoff

A handoff must answer, in the checkpoint:
- What was completed?
- Which exact evidence proves it?
- What is still blocked or unverified?
- What is the next exact action?
- What state must remain unchanged?

End each session with one precise next action, not a generic instruction to restart the audit. The next session begins at that action.
