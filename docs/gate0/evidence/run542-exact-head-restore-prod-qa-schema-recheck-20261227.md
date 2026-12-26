# Run 542 — exact-head restore, production D1 and QA schema recheck

**Timestamp:** 2026-12-27T05:29:04+07:00 (Asia/Jakarta)
**Task:** G0-542-EXACT-HEAD-RESTORE-AND-WORKFLOW-SECRET-ISOLATION-001
**Mode:** production read-only / isolated local restore / existing QA D1 read-only

## Authority package
- Library file: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- sha256sum PASS; unzip -t PASS; 65 archive entries.
- Main README is BINER_Rencana_Pengerjaan_Member_v1.1/README.md; governing docs are under 00_PANDUAN/. Later BOS amendments remain controlling for PROBABILITY-only, retired BATCH_QUOTA, Global default 50.00%, 50,000.00 Koin cap, non-cash Koin, disabled Top Up and payout component 0.85–0.95.

## Repository and candidate identity
- Repository: aryaandrayugabali01-hue/bin, default branch main.
- Current PR base/main SHA: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch: audit/gate0-v11; pre-run branch head 4e085f5930f8abe3d35fad62e00515e119a7eff8.
- PR #170: open, Draft, base main; candidate branch qa/gate0-owner-auth-clean-main-20261224-run468.
- Candidate head before this run: 8bb41058913f17ca8e635017a09bb23423840a98.
- Run 542 restore trigger commit: 48b8d7f321c90164d266f1ed645f6fe6adfe22dc.
- PR #170 formal review submissions: 0. Independent formal approval remains an external blocker.

## Worker and production D1 identity
- Worker biner, active v89 at 100% traffic.
- Deployment ID: f5623454-2c7c-451e-a0c2-fb59e28edff1; active version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b.
- Domain biner.my.id; D1 binding DB points to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- D1 migration high-water mark: 0028, 0028_winrate_multiplier_contract.sql.
- User aggregate: 1 Admin CLOSED, 11 user CLOSED; Owner guard count 0.
- users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments is absent.
- Koin accounts, Koin ledger, rounds, policy versions and policy audit counts are all 0.
- Production stake trigger still permits 10,000,000 cents (100,000.00 Koin).
- Production koin_policy_batches has only the no-delete trigger; direct INSERT/UPDATE retirement guards are absent.
- Every production D1 query was SELECT/metadata-only; each query reported rowsWritten=0. No DDL/DML/migration was executed.

## Existing QA D1 qualification
- Existing biner-qa-db, UUID 9e9c1359-db5b-4837-a53e-bc63ef38a07a, has 38 migrations through 0041_koin_topup_qris.sql.
- QA schema contains koin_topup_orders; migration 0041 is absent from the current candidate migration directory, whose latest 004x file is 0040_retire_batch_quota_write_paths.sql.
- QA aggregate: one ACTIVE Owner, one ACTIVE Admin, one Owner guard row, one enabled Global policy at 5000 bp / PROBABILITY / actor role Admin, and one policy audit event.
- QA Koin accounts, ledger and rounds are all 0.
- Treat remote QA as schema-drifted; its Owner/Admin/Global result is a specific rehearsal, not exact-candidate schema proof.

## Top Up and Member source contract
- Candidate src/index.js has no matches for koin_topup_orders, /api/koin/topup, /api/topup, topup-order, or topupOrder.
- Candidate Member UI renders Top Up Segera Hadir with a disabled button and no top-up API action; tests/member-koin-noncash-ui.test.mjs asserts the inert placeholder.
- The extra koin_topup_orders table is only observed in the drifted remote QA D1, not in production D1 or the current candidate migration directory.

## Workflow and security evidence
- Candidate workflow .github/workflows/biner-gate0-production-restore.yml scopes CLOUDFLARE_API_TOKEN only to the read-only snapshot export step.
- tests/production-backup-restore-workflow.test.mjs asserts no job-level token assignment, no token in dependency installation, and token availability only in the export step.
- Previous exact-head CI #52011778494 succeeded: 491 passed, 0 failed, 1 skipped; production deployment skipped.
- Run 542 exact-trigger workflows:
  - Biner CI #52018519709: in progress at evidence timestamp.
  - Owner/Admin/Global QA #52018512645: in progress at evidence timestamp.
  - Production snapshot restore #52018512654: in progress at evidence timestamp. Read-only export, exact 0028 verification, isolated local restore/migrations, and clone verifier passed; exact-candidate regression suite was still running.
- No workflow result is marked PASS until GitHub reports completion.

## Public baseline attempt
Direct web retrieval of /, /robots.txt, /sitemap.xml, and /login returned tool-level inaccessible/internal errors. No origin HTTP status is inferred. Browser screenshot retry window from Run 541 had not elapsed at this timestamp; no screenshot/hash or visual comparison was created.

## Decision
**Gate 0 remains NO-GO.** Production parity, Owner/assignment/auth_epoch, stake cap, batch write retirement, independent PR review, public screenshot baseline, market provider entitlement/coverage, restore/rollback final acceptance, and live acceptance remain incomplete.

## Production change boundary
- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Users, Owner, balances, ledger, rounds, settlements: unchanged.
- Secrets, bindings, routes and domain: unchanged.
- Production D1: SELECT-only, rowsWritten=0.
- Snapshot export in the restore workflow is read-only; restore and migrations are isolated local D1 only.

## Next exact task
G0-543-POLL-EXACT-HEAD-CI-RESTORE-AND-OWNER-QA-001: poll workflows #52018519709, #52018512654 and #52018512645; inspect any failed job logs; record exact-head outcomes; keep Gate 0 NO-GO while any critical evidence remains unknown.