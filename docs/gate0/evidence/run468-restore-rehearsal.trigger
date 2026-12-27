BINER Gate 0 exact-head restored-D1 Owner/Admin/Global acceptance trigger — Run 543, 2026-12-27T06:28:49+07:00 Asia/Jakarta.
Task: G0-543-EXACT-RESTORE-OWNER-DIRECT-CREDENTIAL-ADMIN-GLOBAL-50-HTTP-001.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
Candidate test commit before trigger: aa48ad36736617e228b41ae4b9e9d9648e078af9.

Reason: extend the existing restored-production-D1 HTTP integration test so the exact snapshot clone now exercises the complete Owner-to-Admin path, not only pre-seeded Admin sessions.

Required proof:
1. Restore production D1 read-only snapshot at migration 0028 into ephemeral local D1.
2. Apply the exact candidate migrations locally through 0040.
3. Start the candidate Worker locally against that same restored local D1.
4. Configure random, ephemeral OWNER_USERNAME/OWNER_PASSWORD through a temporary .dev.vars file with exclusive creation and cleanup.
5. Log in directly as Owner without a bootstrap key; verify exactly one active Owner and one owner_guard row.
6. Create two managed Admins through the Owner API; log in with both credentials.
7. Verify Owner is denied Admin Koin APIs and Admin is denied Owner management APIs.
8. Verify the first Global policy is 50.00%, PROBABILITY, enabled, and attributed to Admin A; verify exactly one matching immutable policy audit event.
9. Retain Admin A/B Member-assignment isolation, foreign user_id tampering rejection, freeze/reactivate auth_epoch and session-revocation assertions.
10. Run source:pack, npm run check, npm test and restored-D1 HTTP integration; remove snapshot SQL and Wrangler local state.

Production boundary: read-only production D1 snapshot export only. No production D1 writes/migrations, Worker deployment, traffic shift, secrets/bindings changes, Owner/Admin provisioning, balances, ledger, rounds, settlements or public/auth source changes. All Owner/Admin fixtures, temporary credentials and HTTP requests target only the isolated local restored clone.

Run 544 — 2026-12-27T07:30:37+07:00 Asia/Jakarta.
Task: G0-544-POLL-EXACT-RESTORE-OWNER-ADMIN-GLOBAL-HTTP-AND-CI-001.
Fix: restored-D1 integration fixture and temporary .dev.vars now use actual newline characters instead of literal backslash-n text.
Rerun exact candidate CI, read-only production snapshot restore into isolated local D1, and Owner/Admin/Global QA acceptance.
