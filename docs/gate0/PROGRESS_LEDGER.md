


## Run 664 — Owner custody, D1 parity and exact-head runner recheck (2026-12-31T16:27:24.705+07:00)

- **Task ID:** `G0-664-OWNER-BOOTSTRAP-AND-RELEASE-REVIEW-PROOF-001`.
- **Authority:** exact ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 hashes PASS; root README re-read. The 19 December correction remains authoritative for r=0.85–0.95.
- **GitHub:** main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit pre-run HEAD `d7d6ce312f6174d32b011fb7fe4f4b7c4be365d7`; audit branch is 1,965 ahead / 0 behind / 300 changed paths. PR #170 is Draft at `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`, 199 commits / 62 files, no formal reviews or requested reviewers.
- **Cloudflare/D1:** Worker v89 at 100%; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration 0028. Owner=0, owner_guard=0, active Admin=0, no assignment/auth_epoch schema. Koin account/ledger/round rows=0; Global policy=0; stake trigger remains 100,000.00 Koin. All D1 operations SELECT-only, `changed_db=false`, `rows_written=0`.
- **QA:** rerun attempts 5 and 6 for Biner CI #52916636429, G0-537 #52916630320 and restore #52916630321 all failed before runner allocation. Attempt 6 jobs report `runner_id=0`, `steps=[]`, and log fetch 404 `BlobNotFound`; no test or restore executed.
- **Files:** updated `GATE0_BASELINE.md`, `AUTH_ISOLATION_AUDIT.md`, `DATABASE_LEDGER_MAP.md`, `QA_RELEASE_BASELINE.md`, `GATE0_DECISION.md`; added `evidence/run664-owner-bootstrap-and-runner-recheck-20261231.md`. No runtime source/test/workflow/public/auth file changed.
- **Result:** PARTIAL / NO-GO. Owner secret custody, production auth/assignment parity, 50,000 cap, Global seed, batch-write retirement, independent review, market rights and exact-head QA/restore remain open; public baseline is PASS per Run 655.
- **Production change boundary:** public pages, auth pages, Worker, D1, bindings, secrets, balances, ledger, rounds, settlements and users unchanged.
- **Next exact task:** `G0-665-PUBLIC-BASELINE-AND-RESTORE-ROLLBACK-EVIDENCE-RECONCILIATION-001`. Reconcile canonical public route/HTTP/screenshot evidence and retry the exact-head restore only after GitHub Actions runner allocation is confirmed healthy; continue independent rollback and market-rights evidence meanwhile.


### Run 664A — D1 Time Travel evidence

- **Task:** `G0-664-RESTORE-BOOKMARK-READONLY-001`.
- **Evidence:** current D1 bookmark available; historical bookmark at 2026-12-24T00:00:00Z available; database created 2026-12-08T16:39:40.339Z.
- **Result:** bookmark availability PASS; restore/rollback acceptance NOT RUN. No production D1 write or restore occurred.
- **Next exact task remains:** `G0-665-RESTORE-ROLLBACK-AND-MARKET-REFERENCE-ACCEPTANCE-001`.
