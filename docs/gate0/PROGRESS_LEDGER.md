## Run 347 — G0-RUN347-LIVE-PARITY-OWNER-RESTORE

- Timestamp: 2026-12-20T01:23:12+07:00 (Asia/Jakarta).
- Authority: exact ZIP SHA-256 match; ZIP CRC PASS; manifest revision 7, 64/64 files verified.
- Main HEAD: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`. Audit branch before update: `audit/gate0-v11` at `df8c690147910044cec7c9fd13b1739431c37594`.
- Worker v89/version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100%. D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, migration head 0028.
- Verified: Owner=0, owner_guard=0, users/sessions lack auth_epoch, Owner bootstrap bindings absent; Koin accounts/admin operations/ledger/rounds/policies/audit/batches=0; legacy wallets=18; global pause=0.
- Verified: production v89 uses legacy .vxc symbols and 100,000 Koin cap; current main uses canonical symbols and 50,000 cap. Live D1 trigger still allows 100,000; migration 0032 is not live. Migration 0033 batch-table write guards are not live.
- PR #133: exact head current-main comparison 55 ahead/0 behind; CI #2169 passed 433/433; deployment skipped. Stale Member-bootstrap thread replied to and resolved. Independent human APPROVED review remains absent.
- Safe restore rehearsal: existing trigger file updated; workflow exports production D1 read-only, restores only to isolated local D1, applies current-main migrations and runs checks/tests. Result pending.
- D1 queries: SELECT/catalog only; all successful queries returned rows_written=0 and changed_db=false.
- No public/auth source, production Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed. Only PR review metadata and audit-branch docs/trigger changed.
- Deliverables: Run 347 evidence and updates to decision/auth/database/progress/evidence index; restore trigger refreshed. No application source or migration changed.
- Next exact task: collect restore workflow result; then finish current public route/asset HTTP inventory and paired same-browser screenshot/pixel comparison. Keep PR #133 unmerged until independent security approval and release gates pass.

### Run 347 post-write verification

- Audit branch docs commit 1: `5c0e9b9bf6a792704bc02030dbae2cb63daea40d`; docs commit 2: `bceea3a86d84fe29b66428b153a772dbf37d75f8`. Compare from pre-run head `df8c690147910044cec7c9fd13b1739431c37594` shows 12 changed paths, all under `docs/gate0/**`.
- PR #133 review threads: 9/9 resolved. No review submission is APPROVED by an independent human reviewer; PR remains open/unmerged.
- Restore workflow #14 / run `50524594749`: production D1 export SUCCESS (read-only); isolated local restore SUCCESS; current-main migrations SUCCESS; restored clone integrity/migration/Global-policy verifier SUCCESS; source/check/test step IN_PROGRESS. No production D1 writes or Worker deploy.
- Next exact task: collect final restore workflow conclusion and record its test counts; then complete current public route/asset HTTP inventory and paired same-browser screenshot/pixel comparison.

### Run 347 restore workflow final result

- Workflow #14 / run `50524594749` completed SUCCESS. Steps passed: production D1 read-only export; isolated local restore; current-main migrations; restored clone integrity/migration/Global-policy verifier; source/check/test; temporary SQL cleanup.
- Test summary from job log: 422 passed, 0 failed, 0 skipped. This verifies export and local restore, not remote replacement-D1 restore or Worker rollback.
- Public baseline is still the next checklist item: full current route/asset HTTP inventory and paired same-browser screenshot/pixel comparison.
