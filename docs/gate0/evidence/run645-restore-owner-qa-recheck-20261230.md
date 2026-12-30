# Run 645 — Gate 0 evidence snapshot

Timestamp: 2026-12-30T23:38:14+07:00 Asia/Jakarta
Authority package: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad

## QA restore and acceptance

- Restore workflow: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52789285372
- Exact tested source head: 7e924972a947b264eba9e95d83c922e8406a3fe8
- Result: SUCCESS; 520 tests, 520 passed, 0 failed, 0 skipped.
- Production D1 snapshot export was read-only; snapshot was restored into isolated local D1; candidate migrations reached 0040; integrity/foreign-key and policy checks passed.
- Owner/Admin/Global-50 workflow: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52789285067
- Result: SUCCESS; 519 passed, 0 failed, 1 skipped. Direct Owner login, owner_guard singleton, Owner-created Admin A/B, Admin role boundary, Global Winrate 50.00% PROBABILITY and policy audit passed on disposable local D1.
- Current main CI: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52756784966
- Result: npm run check PASS; npm test 419/419 PASS; production deploy skipped.

BACKUP_RESTORE_VERIFIED: PASS
Scope: read-only production snapshot export plus isolated local D1 restore and verification. This is not a destructive restore into production.

WORKER_ROLLBACK_VERIFIED: FAIL
Scope: no production rollback was executed. Existing rollback audit proves v89 is not a safe rollback target after auth_epoch/assignment migrations. Unit/QA checks do not replace a live schema-aware rollback rehearsal.

## Production snapshot and safety

Worker biner v89 at 100%; version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration 0028.
Production counts: no Owner, no active Admin, owner_guard=0, no admin_user_assignments, no users.auth_epoch or sessions.auth_epoch, Koin accounts/operations/ledger/rounds/policies all 0.
Production stake cap remains 100,000.00 Koin and legacy .vxc symbols remain.
Owner secret binding names are absent. Secret values were not accessed.
D1 metadata: rows_written=0; changed_db=false.

## Release boundary

PR #170 remains OPEN/DRAFT with no formal review. The protected environment workflow and schema-aware rollback scripts are only in the unmerged QA candidate; current main deploy workflow does not contain those protections. Main branch reports protected=false. Existing Run 617 recorded production Environment GET 404. Market Reference runtime/rights and fresh public retrieval remain incomplete.

Gate 0: NO-GO. No production Worker, D1, secrets, bindings, domain, traffic, users, balances, ledger, rounds, settlements or public/auth pages were changed.
