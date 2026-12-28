# Gate 0 Run 571 — production v89 parity and Owner readiness reconciliation

**Timestamp:** 2026-12-28T05:54:08+07:00 Asia/Jakarta  
**Task ID:** G0-571-PRODUCTION-V89-PARITY-AND-OWNER-READINESS-RECONCILIATION-001

## Authority and repository identity

- Authoritative package: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original source name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad — PASS.
- ZIP integrity: unzip -t PASS. Embedded MANIFEST.json: 64/64 file hashes and byte counts PASS.
- Current main HEAD: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch: audit/gate0-v11; pre-run HEAD: 2e7f8acd17d49a4293c28a612e5b5ccf8115522b.
- Inspection mode: production control-plane and D1 SELECT-only; QA evidence inspected on the existing non-production branch. No production mutation or deployment.

## Production Worker v89

- Worker: biner; active version 89; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1; traffic allocation 100%.
- Cloudflare version metadata: created 2026-12-15T04:30:15.055542Z; compatibility date 2026-11-16; handlers fetch and scheduled.
- Deployed module SHA-256 pinned by the existing Run 570 artifact inspection: da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7.
- Current Worker settings returned binding names/types only: ADMIN_PASSWORD, ADMIN_USERNAME, DB (D1 UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485), GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not requested or read.
- Read-only deployed bundle inspection reconfirmed MAX_ROUND_STAKE_CENTS = 1e5 * 100, legacy .vxc symbols, and the Owner bootstrap path's BINER_BOOTSTRAP_KEY dependency. Owner direct login reads OWNER_USERNAME and OWNER_PASSWORD. No auth_epoch or admin_user_assignments implementation was found in v89.
- Payout code in v89 is aligned with the BOS 19 December correction: profit component 85–95 inclusive, step 1; total return 1.85x–1.95x including stake.
- v89 exposes a read-only GET /api/admin/koin/batches history route. No BATCH_QUOTA literal or batch write route was found in the deployed bundle; the production D1 batch table still lacks INSERT/UPDATE retirement triggers.
- Run 570 records the deployment provenance as Actions run 49463356231 from commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. The active v89 module hash and source behavior remain older than current main.

## Production D1 — current SELECT-only verification

- Database: biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; binding DB; backend version production; 24 tables; file size 446,464 bytes.
- Applied migration count: 28. Latest row: 0028_winrate_multiplier_contract.sql, applied 2026-12-15 04:30:11. Migrations 0029–0033 remain unapplied.
- User role/status aggregate: 1 Admin/CLOSED; 4 Member/ACTIVE; 11 Member/CLOSED. No Owner row.
- owner_guard=0; koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0.
- users.auth_epoch and sessions.auth_epoch are absent. admin_user_assignments is absent.
- koin_round_validate_stake_bounds still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum.
- Existing policy/round INSERT triggers block BATCH_QUOTA for new policy and round rows, but the table CHECK constraints retain historical values and koin_policy_batches has no INSERT/UPDATE retirement trigger; only the no-delete trigger is present.
- koin_admin_operation_validate_user checks that the target is an ACTIVE Member but does not enforce an Admin-to-Member assignment.
- koin_policy_control and system_control each have one row and are unpaused.
- All successful D1 requests were SELECT-only. Each returned rows_written=0 and changed_db=false. No SQL write, DDL, DML or migration was issued.

## Current main versus non-production Owner/Auth candidate

- Current main src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735: Owner direct login requires OWNER_USERNAME/OWNER_PASSWORD; when direct credentials are absent, /api/owner/bootstrap requires BINER_BOOTSTRAP_KEY. Current production v89 has none of these Owner bindings.
- Current main src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 uses the 50,000.00 Koin cap and PROBABILITY-only policy. Current main migration directory contains 0031 seed, 0032 cap and 0033 batch retirement, but these are not applied to production.
- Existing QA branch qa/gate0-owner-auth-clean-main-20261224-run468 is at exact HEAD a73b425045ae9987c36cdb62842108285da48eb6, based on current main. Its candidate migration chain contains 0035_auth_session_generation.sql, 0039_admin_user_assignments.sql and 0040_retire_batch_quota_write_paths.sql.
- Candidate source blob a86799abf53b08a8d5f6572bba3e8066b5f2014c includes auth_epoch session binding, assignment-scoped Admin routes and Owner/Admin session-generation checks.
- Candidate rollback compatibility test blob ba2664b82a3025246d5dd98c4aead122fc3bcabf explicitly demonstrates that v89 accepts stale-generation sessions and does not enforce Admin assignment after migrations 0035/0039. It also checks the schema-aware candidate behavior. This is isolated QA compatibility evidence, not a production rollback drill.

## Exact-head QA and release evidence

All three workflows below target the current PR #170 head a73b425045ae9987c36cdb62842108285da48eb6:

| Workflow | Run | Result | Evidence |
|---|---:|---|---|
| Biner CI | 52160334450 | SUCCESS | source pack, full local D1 migration history, npm run check and npm test; 494 tests, 493 pass, 0 fail, 1 skipped; production deploy SKIPPED |
| G0-537 Owner/Admin/Global-50 acceptance | 52160328770 | SUCCESS | disposable local D1; direct Owner credential login, Owner singleton guard, Owner-created Admin, Admin login/role boundary, Global 50.00% PROBABILITY policy and audit; 494 tests, 493 pass, 0 fail, 1 skipped |
| Production snapshot restore rehearsal | 52160328769 | SUCCESS | read-only export of production schema 0028; isolated local restore and candidate migrations through 0040; integrity, foreign-key, Global policy and 494/494 regression checks PASS; temporary snapshot files removed |

- PR #170 remains OPEN / DRAFT / UNMERGED. GitHub currently reports zero formal review submissions and zero inline review threads. A separate authorized reviewer is still required for independent security sign-off.
- These QA runs did not deploy the Worker, migrate production D1, provision a production Owner/Admin, write production Koin data or change secrets.
- Snapshot export plus isolated local restore is not a production restore. The candidate v89 compatibility test is not a completed production Worker rollback rehearsal.

## Gate 0 decision

**NO-GO.** Production remains on Worker v89 and D1 migration 0028. The production stake cap is still 100,000.00 Koin; Owner credential/bootstrap bindings are absent; no active Owner or Admin exists; owner_guard is empty; auth_epoch is absent; Global 50.00% is not seeded; and production batch write retirement is incomplete. Candidate QA is green on its exact head but remains unmerged and without independent security review. No production release or functional-phase transition is supported by this evidence.

## Next exact task

G0-572-EXACT-HEAD-WORKER-ROLLBACK-COMPATIBILITY-AND-OWNER-SECURITY-REVIEW-PREFLIGHT-001 — inspect the exact retained schema-aware Worker rollback artifact and its compatibility tests against 0035/0039/0040; verify the manual release preflight's Owner secret, active Admin and Gate 0 evidence checks; keep production unchanged.
