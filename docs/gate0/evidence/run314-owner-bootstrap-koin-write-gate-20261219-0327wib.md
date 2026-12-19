# Run 314 — Owner bootstrap deadlock, Koin write surface, and exact-head QA

**Task ID:** `G0-RUN314-OWNER-BOOTSTRAP-AND-KOIN-WRITE-GATE-QA`  
**Timestamp:** 2026-12-19T03:27:32+07:00 (Asia/Jakarta)  
**Mode:** production read-only; GitHub audit/candidate branches only; no production mutation.

## 1. Active package re-verification

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP entries: 65; manifest entries: 64.
- CRC: PASS; manifest SHA-256: 64/64 match; missing: 0; mismatches: 0.
- Re-read root README, Master Plan, Keputusan Produk Final, Catatan Revisi 11 Desember, and Spesifikasi Admin Winrate Final. README remains highest authority; `99_ARSIP_NON_AKTIF` remains historical.

## 2. Current resource identity

- Repository `aryaandrayugabali01-hue/bin`, current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Existing audit branch `audit/gate0-v11` before this run: `c22e23cdcdf1573f881f2d3884cd18cbe3af13b1`; its progress ledger still ended at Run 312, so Run 313 had not been appended there.
- Production Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%. Version created `2026-12-15T04:30:15.055542Z`.
- Domain: `https://biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 3. Production D1 — SELECT only

- 24 application tables plus Cloudflare internal `_cf_KV`.
- 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Counts: users 5; `owner_guard` 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; Admin provisioning operations 0.
- `koin_policy_control` singleton exists with `is_paused=0`; no Global policy row exists.
- All database calls in this run were SELECT-only. D1 Studio metadata reports `rows_written=0`; `changed_db=false`.
- Worker version 89 binding names: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

## 4. Active deployed Worker v89 — Owner bootstrap and Koin write surface

The deployed Worker bundle was retrieved through Cloudflare's read-only Worker Script Content API and inspected without changing the deployment.

### Owner authentication

- Deployed `currentUser()` reads the session and active user but does not verify `owner_guard` or exactly-one-Owner consistency.
- Deployed route selection sends every `/api/owner/*` request, including first-time `/api/owner/bootstrap`, through `biner_owner_session`. The bootstrap handler therefore requires an Owner session before it can establish the first Owner. No Owner row or guard exists, and Owner credentials/bootstrap-key bindings are absent: first-claim bootstrap is operationally deadlocked.
- The deployed bootstrap body performs separate D1 `INSERT owner_guard`, `UPDATE users.role`, and audit writes rather than one atomic `DB.batch()`. A failure between writes can leave a partial Owner state.
- The deployed Worker is therefore behind current `main` for Owner session enforcement and first-claim routing.

### Koin Admin write routes

The deployed Worker exposes the following authenticated Admin routes:

- GET `/api/admin/koin/overview`
- GET `/api/admin/koin/policies`
- POST `/api/admin/koin/policies/global`
- POST `/api/admin/koin/policies/per-user`
- POST `/api/admin/koin/pause`
- GET `/api/admin/koin/audit`
- GET `/api/admin/koin/batches`
- GET `/api/admin/koin/accounts/{userId}`
- POST `/api/admin/koin/accounts/{userId}/provision`

The deployed Global and Per User forms have active submit handlers. Global Pause is currently off. Koin tables are empty, so rounds cannot yet start, but the live Admin write surface can create policy and provisioning records that would enable the Koin path. **No POST request was sent.**

## 5. Current main and candidate PR #126

- Current `main/src/index.js`: `currentUser` includes an `owner_guard` match and exactly-one-Owner check (line 82 onward, guard predicate at line 94); `requireKoinAdminUser` uses the dedicated Admin/Owner cookies (line 107 onward); first-time Owner bootstrap is routed through the Member session unless an Owner session is already present; the Owner guard, role, session, audit and Member-session removal are submitted through `env.DB.batch(statements)` (Owner bootstrap begins at line 834; batch at line 900).
- Current `main/src/koin-engine.js`: no `BATCH_QUOTA` implementation; `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`; stake bounds 100–50,000 Koin (lines 187–200). These are implementation values, not product authority.
- Current migrations 0031/0032/0033: seed Global 50%, cap stake at 50,000, and retire BATCH_QUOTA. These values/conflicts are not accepted as product rules. The active ZIP does not set an initial numeric Global Winrate or fixed stake bounds.
- PR #126 remains draft/open, head `7e7751f7ac9e41be4660331aab0a42514903ec99`, based on current main, mergeable. Exact-head CI run ID `50364024468` (run #1984) passed: source packing, full migrations on isolated local D1, `npm run check`, `npm test`; 412 passed, 0 failed, 0 skipped. The Wrangler D1 integration tests for Owner bootstrap/recovery and concurrent first claim ran and passed. Production deployment job was skipped.
- PR #126 has only an automated Codex review, not independent human security approval. Two review findings remain: P1 requires the candidate checkout to link to the tracked Gate 0 ledger/decision files on `audit/gate0-v11`; P2 identifies that public config advertises 1.89x minimum/no stake bounds while backend still uses 1.85x–1.95x and 100–50,000 Koin. The P2 is a known implementation mismatch, not a reason to change the ZIP contract.
- Current main CI run ID `50320485056` passed validation; deployment was skipped.
- GitHub reports `main.protected=false`. The current workflow's production deploy job is manual `workflow_dispatch` only and additionally requires explicit release, D1 migration, Worker deploy, Gate 0 GO, backup/restore evidence, rollback evidence, and a change reference. Push/PR events run validation only.

## 6. Product contract cross-check

- `effective_winrate_bp` is the Winrate control for MENANG/KALAH.
- `win_profit_percent` and `total_multiplier_bp` are payout fields, not Winrate.
- The active ZIP requires `N=M×r`, `H=M+N`, with server-selected `r=0.89–0.95` in 0.01 steps. Current main/deployed payout implementation uses 85–95% profit and 1.85x–1.95x total, so the payout minimum is wrong; the correct total range from the ZIP is 1.89x–1.95x.
- The active ZIP requires both `PROBABILITY` and `BATCH_QUOTA`. Production migration 0028 triggers reject batch policy/round inserts; main engine has no batch implementation; migration 0033 further retires batch writes.
- Numeric initial Global Winrate and stake minimum/maximum are **BELUM DIKETAHUI** in the active ZIP. Migration 0031's 50% and migration 0032's 50,000 maximum are not authorized by the ZIP.

## 7. Official recovery/deployment references

- Cloudflare D1 `batch()` executes prepared statements in order in one SQLite transaction: https://developers.cloudflare.com/d1/sql-api/sql-statements/
- D1 Time Travel restore overwrites the database in place and is destructive; no restore was run: https://developers.cloudflare.com/d1/reference/time-travel/
- Worker rollback creates a deployment directing 100% traffic to the selected version; it does not roll back D1 state: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- GitHub manual workflow execution requires `workflow_dispatch`: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow

## 8. Gate 0 decision and change record

**GATE0_DECISION: NO-GO**

Critical blockers remain: deployed Owner bootstrap deadlock/guard gap; missing Owner credentials and bootstrap key; active unpaused Koin Admin write surface; payout contract mismatch; BATCH_QUOTA absent/blocked; unsupported seed/stake defaults; incomplete public HTTP/screenshot evidence; and unverified D1 restore/Worker rollback rehearsal.

Production pages/auth, Worker, traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, and secrets were not changed. No migration, DDL, DML, deployment, provisioning, or settlement was performed.


## Run 314 follow-up — candidate checkout evidence link fix

- Updated `AGENTS.md` on candidate branch `candidate/gate0-zip-contract-owner-20261219`, commit `6babdd4e45aa2958535168232a1a590c2060f581`, to link the tracked Gate 0 ledger, decision matrix, and evidence folder on `audit/gate0-v11`. This addresses the automated P1 review's missing local evidence path without copying or duplicating audit files into the candidate.
- Added PR #126 comment ID `7852621681` requesting a fresh Codex review of the new candidate head. Review and exact-head CI for `6babdd4e45aa2958535168232a1a590c2060f581` are pending; the Contents API commit did not produce a new Actions run at the time of this check.
- P2 payout/config mismatch remains unresolved and is intentionally not changed before Gate 0 GO.


## Run 314 D1 enforcement follow-up

- Read-only inspection of `sqlite_master` confirms `owner_guard` has `singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1)` and `owner_user_id TEXT NOT NULL REFERENCES users(id)`.
- No D1 trigger SQL references `owner_guard`; current DB enforcement of the Owner/session relationship therefore depends on Worker code, not a database trigger. Owner rows and guard rows remain 0/0. Query metadata reports `rowsWritten=0`.


## Run 314 final candidate-branch state

- Candidate PR #126 `AGENTS.md` now links to the live audit branch; `docs/BINER_EXECUTION_STATE.md` was also corrected to link directly to the progress ledger, decision matrix, and Run 314 evidence. Latest candidate commit is `7129473e6ce54b15c516954c0c7b86b69cd1d299`; PR remains draft/open and mergeable.
- Candidate validation run #2002 (run ID `50382994890`) for preceding commit `6babdd4e45aa2958535168232a1a590c2060f581` completed as **cancelled** after the branch advanced. The last completed code-bearing candidate head `7e7751f7ac9e41be4660331aab0a42514903ec99` still has CI #1984: 412/412, 0 failed, 0 skipped, including Owner Wrangler/D1 integration. No exact-head CI run is visible for final docs-only commit `7129473`.
- PR review request comment `7852621681` asked for a fresh review. The review bot has not yet posted a new review; prior P1 checkout-path and P2 runtime-config findings remain in the timeline. P1 links are now present in both candidate instruction/state docs; P2 remains unresolved.
