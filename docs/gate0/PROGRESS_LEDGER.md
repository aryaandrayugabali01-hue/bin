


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


## Run 665 — restore, market and public parity (2026-12-31T17:25:30+07:00)

- **Task ID:** `G0-665-RESTORE-ROLLBACK-AND-MARKET-REFERENCE-ACCEPTANCE-001`.
- **Authority:** exact ZIP SHA-256 verified; ZIP integrity PASS; root README and priority docs re-read; BOS 19 December and 15 December overrides applied.
- **Identity:** main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-run HEAD `ae802c6ec7b08eb360bbf9606fbeba1f4de26659`; Worker v89 at 100%; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028.
- **Evidence:** current D1 aggregates/schema/triggers SELECT-only; public source files identical to Run655 baseline; market provider rights and API source rechecked; D1 Time Travel bookmarks available through 2026-12-08 17:00 UTC; main CI 419/419 PASS.
- **QA:** exact PR #170 CI, G0-537 and isolated restore retries again failed before runner allocation; `steps=null`, log 404 `BlobNotFound`; no candidate tests or restore ran.
- **Files:** updated Gate0 baseline, public baseline, database/ledger, auth isolation, market, QA/release and decision reports; added `evidence/run665-restore-market-public-recheck-20261231.md`.
- **Result:** PARTIAL / NO-GO. Public source parity PASS; D1 bookmark availability PASS; current market rights/coverage, Owner custody, production parity, exact-head restore/rollback and live acceptance remain open.
- **Production boundary:** public/auth pages, Worker, D1, bindings, secrets, balances, ledger, rounds, settlements and users unchanged; `rows_written=0`, `changed_db=false`.
- **Next exact task:** `G0-666-EXACT-HEAD-RESTORE-RUNNER-RECOVERY-AND-OWNER-CUSTODY-RECHECK-001`.
