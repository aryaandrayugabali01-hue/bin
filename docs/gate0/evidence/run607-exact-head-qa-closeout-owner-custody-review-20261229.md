# Run 607 — exact-head QA closeout and Owner custody review

**Timestamp:** 2026-12-29T17:30:19+07:00 Asia/Jakarta  
**Task:** G0-607-EXACT-HEAD-QA-CLOSEOUT-AND-OWNER-CUSTODY-REVIEW-001  
**Mode:** GitHub and Cloudflare metadata GET; production D1 SELECT/PRAGMA only; disposable local D1 QA; no production release.

## Authority package

- Library file: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original source filename: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad — exact match.
- ZIP integrity: PASS; all 64 manifest entries match SHA-256.
- Reopened root README, Master Plan, final product decisions, 11 December revision notes, Admin Winrate specification and Gate 0 checklist.
- Applied the later BOS amendments only to their stated scope: PROBABILITY only; BATCH_QUOTA retired; Global default 50.00%; stake 100.00–50,000.00 Koin; non-cash closed-loop; initial Member Koin 0; manual Admin provisioning; Top Up disabled; profit component r=0.85–0.95 inclusive in 0.01 steps; N=M×r; H=M+N; total winning return 1.85x–1.95x including stake. Admin Winrate remains a separate 0.00%–100.00% outcome-distribution setting. Koin has no IDR/Rupiah conversion.

## Repository and production identity

- Repository: aryaandrayugabali01-hue/bin.
- Main HEAD: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch before this update: 21744bd793e14b48f25f4a8d5f29110596efc4ad; this run writes evidence only to audit/gate0-v11.
- Candidate QA branch: qa/gate0-owner-auth-clean-main-20261224-run468.
- Candidate exact HEAD: 0ea7c5c3082b27946f225871e6c0e9f14ccb34d0.
- PR #170: OPEN / DRAFT / UNMERGED; no formal review submissions and no requested reviewers.
- Worker: biner, active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic.
- Domain: https://biner.my.id.
- D1 binding: DB → biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## Exact-head CI, restore and Owner/Admin acceptance

All three workflows have now completed on candidate commit 0ea7c5c3082b27946f225871e6c0e9f14ccb34d0:

1. Biner CI run 52495459245: SUCCESS.
   - Canonical source packing and full local D1 migration history passed.
   - npm run check passed.
   - npm test: 516 tests, 515 passed, 0 failed, 1 skipped.
   - Production Worker deployment job: SKIPPED.
   - The one skipped test is the restored-production-D1 Admin A/B HTTP integration test; it is executed by the dedicated restore workflow below.

2. Production snapshot restore run 52495449413: SUCCESS.
   - Production D1 export was read-only and verified at migration 0028 before candidate migration.
   - Snapshot was restored only into ephemeral local D1; candidate migrations through 0040 were applied.
   - Restored clone integrity, foreign keys, migration history and Global-policy checks passed.
   - Exact candidate source/regression suite: 516 passed, 0 failed, 0 skipped.
   - Temporary snapshot files were removed from the ephemeral runner. No production restore or overwrite occurred.

3. G0-537 Owner/Admin/Global-50 QA run 52495449377: SUCCESS.
   - QA ran against a disposable local D1 and local Wrangler Worker only.
   - Direct Owner credential login passed without using a bootstrap key.
   - Singleton owner_guard, Owner-created Admin, Admin direct login and role boundary passed.
   - Initial Global Winrate was 50.00% / 5000 bp, PROBABILITY, enabled; the policy actor was the created Admin, not Owner; one immutable policy audit event passed.
   - The script used random disposable QA credentials and removed its local D1 and temporary files at exit.
   - Test suite: 516 total, 515 passed, 0 failed, 1 skipped. The restored-production-D1 Admin A/B HTTP integration test is covered by the successful restore workflow.

These are candidate and isolated-QA results only. They do not establish production Owner custody, production policy seed, live Admin assignment, or production acceptance.

## Owner credential custody — production blocker confirmed

- Cloudflare Worker secret metadata names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Secret values were not retrieved.
- Candidate scripts/check-owner-secrets.mjs requires OWNER_USERNAME and OWNER_PASSWORD for direct Owner credentials, or BINER_BOOTSTRAP_KEY for the first Owner claim. It reads secret name/type metadata only.
- All three Owner secret names are absent in current production metadata.
- Production D1 has Owner=0, owner_guard rows=0 and active Admin=0. Applying the candidate resolver to these live facts returns OWNER_AUTH_MODE_NOT_CONFIGURED.
- Candidate QA direct credentials are generated only for disposable local D1; they are not production credentials and do not provide production Owner custody.
- PR #170 has zero formal review submissions and no requested reviewers. An independent human security reviewer remains outstanding.

## Fresh production D1 schema and ledger snapshot

- Applied migrations: 28; latest is 0028_winrate_multiplier_contract.sql (ID 28, applied 2026-12-15 04:30:11).
- User role/status aggregate: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11. There is no Owner and no active Admin.
- users and sessions definitions do not contain auth_epoch; admin_user_assignments is absent.
- owner_guard exists but contains 0 rows.
- koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; legacy koin_policy_batches=0.
- koin_policy_control and system_control each contain one row.
- koin_policy_batches has only its no-delete trigger; INSERT and UPDATE retirement guards are absent.
- Production koin_round_validate_stake_bounds still permits 10,000,000 cents = 100,000.00 Koin; the approved 50,000.00 cap is not live.
- Production koin_policy_versions and koin_rounds table constraints still mention BATCH_QUOTA. The current round insert trigger rejects batch-mode rounds, but the batch table itself still lacks INSERT/UPDATE retirement guards.
- Koin account and ledger schema uses integer cents, with available/reserved balances and immutable/idempotent ledger keys; production Koin account, ledger, round and policy rows remain empty.
- Direct Cloudflare D1 query metadata: changed_db=false, rows_written=0. D1 Studio checks were SELECT/PRAGMA only and reported rows_written=0.

## Gate 0 decision

**GATE0_DECISION: NO-GO.**

Run 607 closes the exact-head CI, isolated production-snapshot restore and local Owner/Admin/Global-50 QA checks. It does not close the production prerequisites: Owner credential custody, active Owner/Admin state, migration parity, batch write retirement, 50,000.00 production cap, production Global policy, candidate Worker publication/rollback acceptance, independent security review, market feed integration/rights/freshness, full 14-state frontend acceptance, external consumer inventory and live post-deploy acceptance.

## Change boundary

- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements and users: unchanged.
- Secrets, bindings, domain and traffic: unchanged.
- All production D1 access was read-only; no migration, DDL, DML, provisioning, deployment or production release occurred.

**Next exact task:** G0-608-FRONTEND-14-STATE-AND-RESPONSIVE-ACCEPTANCE-RECONCILIATION-001 — verify all nine Member artboards, fourteen derived states and three Admin screens against source routes, controls, data hooks, loading/error/empty states, tests and 360/390/430/desktop coverage; record only source/test evidence and leave functional implementation gated.
