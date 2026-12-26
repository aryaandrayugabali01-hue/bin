# Run 533 — Candidate Admin/Owner route-isolation regression extension

**Task ID:** G0-534-EXTERNAL-API-CONTRACTS-AND-ROUTE-LEVEL-OWNER-ASSIGNMENT-REGRESSION-001  
**Timestamp:** 2026-12-26T21:36+07:00 (Asia/Jakarta)  
**Target:** Existing PR #170 QA branch `qa/gate0-owner-auth-clean-main-20261224-run468`  
**Production boundary:** QA branch only

## Change made

Extended `tests/role-isolation.test.mjs` with a table-driven negative-auth matrix:

- Owner session must receive 403 `OWNER_ADMIN_OPERATIONS_FORBIDDEN` on all nine Admin Koin GET/POST routes: overview, policies, account detail, audit, retired batches, global policy, per-user policy, pause and provisioning.
- Member session must receive 401 across all Admin Koin, general Admin and Owner routes in the test matrix.
- Owner cookie must not authenticate general Admin routes.
- Admin cookie must not authenticate Owner routes.
- POST requests carry an empty JSON body; rejection is expected before protected route dispatch, so no D1 mutation is performed.

Candidate commits:
- Test change: `ce32db97b912146d8ad16acf5ab47c994e7a0e43`.
- Existing restore trigger updated for the exact candidate: `b72f2191ce4c07f634f0ea5197d723b6b84bb413`.
- PR #170 remains Draft/unmerged.

## Verification status

- GitHub PR head confirms the trigger commit is on the existing PR branch.
- `fetch_commit_workflow_runs` returned no workflow runs for the exact candidate commits; combined commit status returned no checks. Therefore this new test is **NOT YET VERIFIED**.
- Previous PR #170 exact-head CI #3676 (485 passed, 1 skipped) and restore #589 (486/486) are from the earlier candidate HEAD and do not include this new test.
- The separate audit-branch Biner CI #3731 is still in progress and does not validate the PR #170 candidate.

## Next action

Obtain an exact-head Biner CI and restored-production-D1 run for candidate HEAD `b72f2191ce4c07f634f0ea5197d723b6b84bb413`. If GitHub App commits do not trigger Actions, the workflow must be dispatched by an authorized repository operator; no production deployment or D1 write is involved.

No production Worker, D1, users, Owner, balances, ledger, rounds, settlements, secrets, bindings, domain, public pages or auth pages were changed.


## Verification poll — 2026-12-26T21:40+07:00

- Candidate PR #170 head is now `b72f2191ce4c07f634f0ea5197d723b6b84bb413`, still Draft/open/unmerged.
- Biner CI #3734 / run `51962270530` is **IN_PROGRESS** on the exact trigger HEAD. Source packing, dependency installation and full local D1 migration completed successfully; `Validate source and regression tests` is still running. No PASS is claimed yet.
- No restored-production-D1 workflow run was returned for the exact candidate HEAD via `workflow_dispatch`; the prior restore #589 applies to the earlier candidate HEAD only.
- Formal PR review count remains zero.
