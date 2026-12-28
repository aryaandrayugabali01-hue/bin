# Run 488 — API Ownership and Account Isolation

**Timestamp:** 2026-12-25T04:24:32+07:00 (Asia/Jakarta)  
**Mode:** Read-only production inspection + isolated QA branch.  
**Authority:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. ZIP integrity test PASS; 65 entries. Later BOS amendments dated 15 and 19 December override only their exact product decisions, including PROBABILITY-only, retired BATCH_QUOTA, 50,000 Koin cap, non-cash closed loop, and profit component r=0.85–0.95.

## Repository and deployed identity

- Repository: aryaandrayugabali01-hue/bin
- Current main: 242fe22363af465aa926dbb27acfd1e89f68d711
- PR #127 merge commit 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd is an ancestor of current main; GitHub compare reports main six commits ahead and zero behind, so the product reconciliation is present in current main.
- Audit branch: audit/gate0-v11; latest observed audit PR #60 head 910c996a20e44f4562c883bce4585dc5edb519c7
- QA candidate PR #170 branch: qa/gate0-owner-auth-clean-main-20261224-run468
- QA candidate head after this run's regression-test commit: 871f5634118a59d36845db4f1bd9db47b892d93f
- Cloudflare Worker: biner, active version 89 at 100%; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b.
- Domain: biner.my.id
- D1: biner-db; binding DB; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Cloudflare architecture snapshot fetchedAt: 2026-12-24T21:27:10.647Z.

## Deployed-v89 API ownership findings

The exact deployed source provenance remains commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f:
- src/index.js blob 10ba2752bc426e1678fba64361c849df13e9471e.
- src/koin-engine.js blob 4affc928b4700af7db2c58a5f0486c3e5c7fb45f.

Member identity is resolved from the hashed session cookie and server-side sessions.user_id join. The inspected Member Koin account, policy, round creation, round list/detail and ledger queries use the resolved user.id. Profile and notification reads/updates also bind to user.id. No client-provided user_id was found as the authenticated owner on these inspected Member routes.

Production-v89 gaps:
- Session validation has no auth_epoch generation check.
- Owner authentication does not enforce the current owner_guard singleton predicate.
- Admin Koin routes authorize by role but do not enforce Admin–Member assignment on provisioning, policy target or account-detail reads.
- The deployed D1 schema has no assignment table, so the missing assignment enforcement cannot be activated by data alone.
- External HTTP caller identities and API consumers beyond the configured public hostname remain BELUM DIKETAHUI.

## Production D1 read-only evidence

Direct Cloudflare D1 SELECT-only snapshot:
- Latest applied migration: 0028_winrate_multiplier_contract.sql (2026-12-15 04:30:11).
- Roles/status: 1 ACTIVE Admin, 11 ACTIVE Member; no Owner row.
- owner_guard rows: 0.
- users.auth_epoch column: absent.
- sessions.auth_epoch column: absent.
- admin_user_assignments table: absent.
- koin_accounts: 0 rows.
- koin_ledger: 0 rows.
- koin_rounds: 0 rows.
- koin_policy_versions: 0 rows.
- koin_policy_audit: 0 rows.
- koin_policy_batches: 0 rows.
- legacy wallets: 18 rows.
- legacy ledger: 0 rows.
- system_control.is_paused: 0.
- koin_admin_operation_validate_user checks target role/status only; it has no assignment predicate.
- koin_policy_batches_no_delete exists; no batch INSERT/UPDATE retirement trigger was found.
- koin_round_validate_stake_bounds still permits 100.00–100,000.00 Koin, not the approved 100.00–50,000.00 Koin range.
- D1 query metadata rows_written=0; changed_db=false.

No production user rows, PII, credential values, or secret values were retrieved.

## Candidate source and A/B regression coverage

PR #170 candidate source:
- src/index.js blob ae55a2932a2af4e99e5cb391451b5c9e8b09064f: role-specific sessions, auth_epoch equality, Owner guard check, assignment-aware route gates.
- src/koin-engine.js blob aeff9c20291c84456547e4188b7905d551a5d2b4: Member queries scoped to authenticated user.id; Admin Koin reads/writes scoped to active assignment.
- src/admin-member-assignment.js blob e4f017634ef3ab02636830cec68c31334ea61197: exclusive Admin claim and assignment lookup.

Existing candidate regression evidence:
- tests/koin-engine-d1.integration.test.mjs blob 9289860bce0f66a09a1a8b17088bec611dd7dc6f: cross-Member round detail returns 404 at lines 240–242; A/B account and statistics, round-list and ledger user_id tampering coverage at lines 323–350.
- tests/user-runtime.test.mjs blob fdcde659a7b2d7b4cdb01cd8b33160bdf98ba7ba: profile updates remain session-owned for Member A and B despite foreign user_id body input at lines 64–83.
- tests/admin-user-assignment.test.mjs blob 60dccf796b50e7f05c84d30377821ee57454fae1: cross-Admin provisioning and Per User policy rejection at lines 46–55; Admin Member detail assignment scope at lines 65–85.
- tests/role-isolation.test.mjs blob 2d36d6f4eed9703bf53759d70b3e0a8eb04694aa: cross-role cookie and unauthenticated route rejection at lines 61–130.

New regression added during Run 488:
- tests/notifications-runtime.test.mjs new blob ec941313835ba027501bb28888ffc5a1e0408d04.
- New A/B test at lines 178–221 verifies separate session identities, foreign user_id query/body tampering, foreign notification ID returns 404, mark-all-read affects only the session owner, and Member B's notification remains unread.
- Commit: 871f5634118a59d36845db4f1bd9db47b892d93f.
- PR #170 Biner CI run #3066 / run ID 51670111299 is IN_PROGRESS. Source packing, dependency install and full local D1 migration completed; validate source/regression step is still running. No test PASS is claimed for this new commit yet.
- Local clone was unavailable because the runtime could not resolve github.com; no local npm test result is claimed.

## Gate 0 decision

Member A/B ownership is supported by candidate source and regression tests for account/statistics, round detail/list, ledger, profile and notifications. Admin A/B assignment controls are covered by candidate tests. These are QA-candidate findings only.

Production v89 still lacks auth_epoch and Admin–Member assignment enforcement; production D1 lacks Owner, owner_guard and assignment schema. PR #170 remains Draft/unmerged and has no independent formal security review. External consumers remain BELUM DIKETAHUI.

**Overall Gate 0: NO-GO.** No production Worker, D1 schema/data, public page, auth page, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed.
