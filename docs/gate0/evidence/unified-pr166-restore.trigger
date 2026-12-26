GATE0_CANDIDATE_RESTORE: RUN
CANDIDATE_BRANCH: qa/biner-v11-12-symbols-qris-sync-20261224
CANDIDATE_PARENT: 3f63f5e4799e30492bd318bced11ea996343b9b0
ROLLBACK_BUNDLE_BUILD: REQUIRED
PURPOSE: Exact-head read-only production snapshot restore through migration 0041, validate expected fail-closed auth/password/assignment/Koin schema gates, explicit Top Up schema assertion, full regression suite, and pinned v89 negative / retained candidate rollback positive proof. No production writes or deployment.

RUN 2 AFTER OWNER ROUTE TEST CORRECTION
EXPECTED_PARENT: 2805d31d49d989f62512fcb64e74493a3d5be02c
CHECKOUT: exact commit from push event; migrations and Worker requests only on isolated local D1.

RUN 3 STRICT EXACT BRANCH HEAD
CHECKOUT: exact push-event SHA, verify git rev-parse HEAD equals GITHUB_SHA.
PURPOSE: Re-export production D1 read-only, restore only to isolated local D1, apply migrations through 0041, verify all schema/policy/data invariants, run exact-candidate source and regression suite. No production writes or deployment.

RUN 4 STRICT BRANCH HEAD
CHECKOUT: exact push-event SHA; verify git rev-parse HEAD equals GITHUB_SHA. Run production snapshot read-only export, restore to isolated local D1, migrate through 0041, verify schema/policy/data invariants and full exact-candidate regressions. No production writes or deployment.
RUN 5 EXACT CANDIDATE HEAD
Restore read-only production schema-0028 snapshot only into isolated local D1; apply through 0041; validate integrity, settings, ledger invariants and the complete 532+ regression suite on this exact HEAD. No production writes/deploy.

RUN 6 EXACT HEAD ADMIN HTTP + RESTORE VERIFICATION
PARENT: b748b1b956cf2294733d4d9033265ff1201017f0
SCOPE: Add Worker-level HTTP regressions for GET /api/admin/users, POST /api/admin/users/{id}/claim and POST /api/admin/users/{id}/status. Exercise Admin A/B session isolation, claim payload ownership spoofing, competing claims, assignment-scoped status changes, Member session revocation and atomic audit writes.
RESTORE: Export production D1 read-only, verify source schema 0028, restore only into ephemeral local D1, apply this exact candidate's complete migration chain, run restored-schema verifier and full test suite including Admin HTTP tests, then remove temporary snapshot files.
RELEASE BOUNDARY: No production D1 write/migration, Worker deployment, traffic change, secret mutation, Owner bootstrap, Koin provisioning or payment action.

RUN 7 RESTORED CLONE FIXTURE GUARANTEE
The Admin A/B HTTP integration fixture loads the exact exported biner-restored-local.sql generated after production snapshot restore and candidate migrations. It asserts that the restored clone contains users, sessions, admin_user_assignments, audit_logs and system_control, then clears system_control.is_paused only in the in-memory copy used by tests. The test falls back to full local migration setup only in the ordinary exact-head CI runner when no restored-snapshot path is supplied. Queue assertions tolerate historical production users and do not assume the restored snapshot is empty.

RUN 8 EXACT HEAD FX TEST FIXTURE
The previously failing Market Reference unit test used a fixed Frankfurter FX date of 2026-12-23 while its test clock was the current runtime date. The fixture now derives the FX date from the same test clock and asserts that exact value. Production freshness remains unchanged at the existing 72-hour policy. Re-run exact-head CI and restored local D1 Admin A/B HTTP regression suite on this exact HEAD.

RUN 9 FINAL CURRENT BRANCH HEAD
This trigger commit is the current QA branch head after the adjacent Member UI artboard and countdown updates. Run exact-head Biner CI and read-only production snapshot restore at this SHA. The restored clone must execute Admin A/B HTTP tests from the exported local D1 SQL; apply migrations through 0041; verify restore invariants; full regression suite; always clean temporary snapshot files. No production D1 write and no Worker deployment.

RUN 10 LATEST MEMBER UI ALIGNED HEAD
Candidate includes the Member profile/top-navigation, chart-grid and related UI regression updates committed after RUN 9. Run the complete exact HEAD CI and production-read-only snapshot restore at this SHA; restore/migrate only the local D1 clone through migration 0041; run all Worker HTTP Admin A/B regressions against the restored SQL export; verify invariants and cleanup. No remote D1 writes and no Worker deployment.
