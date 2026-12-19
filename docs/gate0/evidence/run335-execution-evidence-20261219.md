# BINER Gate 0 — Run 335 Execution Evidence

**Timestamp:** 2026-12-19T15:54:47+07:00 (Asia/Jakarta)  
**Mode:** production metadata + SELECT-only D1 inspection; GitHub candidate branches only.  
**Decision:** Gate 0 remains **NO-GO**.

## 1. Authoritative package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS; `unzip -t` reports no compressed-data errors.
- Internal manifest: 64/64 file SHA-256 entries verified.
- Package root: `BINER_Rencana_Pengerjaan_Member_v1.1/`; root authority file is `README.md`.
- BOS's 15 December amendment remains active for PROBABILITY-only, BATCH_QUOTA retirement, 50.00% initial Global Winrate, 100.00–50,000.00 Koin stake, closed-loop non-cash, initial Member Koin 0, manual Admin provisioning and disabled Top Up.
- BOS's 19 December correction supersedes only the payout range and the two older payout claims: allowed profit component 0.85–0.95 inclusive, step 0.01; N=M×r; H=M+N; total return 1.85x–1.95x. Sampling distribution and factor-lock timing remain product-level BELUM DIKETAHUI. Admin Winrate remains a separate 0.00%–100.00% outcome-distribution setting.

## 2. GitHub execution

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `0585fea76ab3b957595946a0a293020cf2a555dc`.
- Audit branch: `audit/gate0-v11`.
- PR #133 security candidate: branch `security/owner-csrf-main-sync-20261219`, latest head `b9727f93d18ed4c63d050b08ce92c53c6adb73a1`. Candidate includes auth-generation-bound session issuance and migration 0034. Run #2144 / `50468299860` is IN_PROGRESS at capture. The prior #2143 test failure was caused by test fakes not modelling the new auth_epoch session contract; four test files were updated. The latest integration regression now reproduces a pre-freeze login attempting session insertion after reactivation using the same conditional INSERT shape as `sessionForUser`; stale epoch must insert zero rows and remain unauthorized. Independent security review remains pending.
- PR #134 payout-authority docs: branch `docs/payout-sampling-authority-20261219`, latest head `29402d1ca71604fccbebb8c0f52963cd35aa801e`. Latest changes explicitly mark both 15 December payout claims (equal likelihood and winning-settlement-only timing) as superseded, update the payout contract/decision note, and assert the supersession in tests. Latest-head workflow status had not yet appeared in the workflow-run listing at capture; no pass is claimed. Review re-run requested.
- Both PRs remain open/unmerged. No production deployment.

## 3. Cloudflare Worker identity

- Worker: `biner`.
- Active version: **v89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- Worker D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Live secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap names and `TWELVE_DATA_API_KEY` are absent. Secret values were not read.
- Live cron remains `* * * * *`.

## 4. Production D1 read-only snapshot

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Tables: 24 application tables.
- Applied migration head: `0028_winrate_multiplier_contract.sql`; migrations 0031–0034 are not live.
- Aggregate user counts: 1 active Admin, 4 active Members, 0 Owner; `owner_guard` rows 0.
- `koin_policy_control`: one row, `is_paused=0`.
- Koin operational rows: accounts 0; Admin operations 0; ledger 0; rounds 0; policy versions 0; policy audit 0; policy batches 0.
- Legacy wallet rows: 18; these are not the Koin balance source.
- Production `users` and `sessions` table definitions do not contain `auth_epoch`; candidate PR #133 migration 0034 is therefore not deployed.
- Production `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap.
- Production `koin_policy_versions` and `koin_rounds` table CHECK constraints still include BATCH_QUOTA. Existing triggers reject non-PROBABILITY Global policy inserts and non-PROBABILITY/batch round inserts, but `koin_policy_batches` has only its no-delete trigger; 0033 insert/update retirement guards are not live.
- Production settlement trigger enforces profit component 85–95 and total multiplier 18,500–19,500 bp.
- All D1 operations were SELECT-only. D1 API metadata: `rows_written=0`, `changed_db=false`. No production DDL/DML/migration was sent.

## 5. Gate 0 status

- Fresh homepage snapshot: HTTP 200, final URL https://biner.my.id/, title Biner | BINER; CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy and Permissions-Policy present. No screenshot was captured in this request; Run 334 raster evidence remains current. Privacy/terms Browser Rendering requests were rate-limited by the Cloudflare API (429), not by the origin.

- Identity: PARTIAL (Worker and D1 identifiers verified; deployed source-to-main commit parity remains incomplete).
- Public baseline: PARTIAL (home route returned HTTP 200 with security headers at 390×844; privacy/terms follow-up was API-rate-limited, and complete route set/approved same-version comparison remain BELUM DIKETAHUI).
- Frontend/API: PARTIAL (source maps and endpoint inventory exist; complete deployed route/API and external-consumer acceptance remain incomplete).
- DB/ledger: NO-GO (migration 0028, stake cap mismatch, Owner absent, Koin operational tables empty, auth_epoch migration not live, batch write-retirement guards absent).
- Outcome/Admin: NO-GO (no live Koin policy/round/ledger acceptance; product-level payout sampling/timing intentionally unspecified).
- Market: NO-GO (external-display entitlement, exchange rights, exact required symbol/timeframe mapping and deployed provider secret remain unverified).
- Auth/Owner: NO-GO (Owner/owner_guard absent, Owner secret bindings absent, PR #133 CI and independent security review pending).
- Restore/rollback: PARTIAL (production snapshot-to-local restore evidence exists; production restore and Worker traffic rollback rehearsal not performed).
- QA/release: PARTIAL (PR #133/#134 exact-head checks in progress; no production release).

## 6. Change boundary

- Public pages: unchanged.
- Auth pages: unchanged in production.
- Production Worker: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions, secrets and traffic: unchanged.
- SQL metadata: `rows_written=0`; `changed_db=false`.

## 7. Next exact task

`G0-RUN336-PR133-PR134-EXACT-CI-REVIEW-CLOSEOUT-OWNER-BOOTSTRAP-QA-REHEARSAL`

Close exact-head CI/review findings, complete the Owner bootstrap rehearsal on isolated local D1, and continue public/market/rollback evidence. Gate 0 remains NO-GO until all critical decision-matrix items have source/deployment-backed acceptance evidence.


## Run 335 continuation — PR #133 exact-head CI result — 2026-12-19T16:04:30+07:00

- PR #133 head b9727f93d18ed4c63d050b08ce92c53c6adb73a1; GitHub Actions run #2144 / 50468299860 SUCCESS. Source packing, full isolated D1 migration chain, npm run check, and npm test passed: 424/424, 0 failed, 0 skipped. Deploy job SKIPPED.
- PR #133 independent security review remains pending. Production migration 0034, Owner bootstrap and auth_epoch schema parity are not live.
- PR #134 head 29402d1ca71604fccbebb8c0f52963cd35aa801e; CI #2145 still IN_PROGRESS. No pass claimed.
- Public home snapshot returned HTTP 200 at 390×844 with CSP and security headers; privacy/terms follow-up API requests were rate-limited (429), so their origin status remains BELUM DIKETAHUI.
- Production D1 SQL remains read-only: rows_written=0; changed_db=false.


## Run 335 continuation — exact-head CI closeout — 2026-12-19T16:08:30+07:00

- PR #133 exact-head run #2144 / 50468299860 SUCCESS: npm run check PASS, full isolated D1 migration chain PASS, npm test 424/424 PASS, 0 failed, 0 skipped, deploy SKIPPED. Active P2 post-reactivation late-login thread was answered and resolved with a regression using the sessionForUser conditional INSERT.
- PR #134 exact-head run #2145 / 50468349354 SUCCESS: npm run check PASS, full isolated D1 migration chain PASS, npm test 422/422 PASS, 0 failed, 0 skipped, deploy SKIPPED. Five outdated review threads were resolved after latest docs/test corrections; fresh review receipt for the latest head has not appeared.
- PR #133/#134 remain open/unmerged. No production deployment or data mutation.


## Run 335 continuation — PR #134 merge — 2026-12-19T16:10:00+07:00

- PR #134 merged into main as 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5 after exact-head CI #2145 passed 422/422; npm run check, isolated D1 migrations and source pack passed; production deploy SKIPPED.
- Main now contains explicit supersession of the 15 December equal-likelihood and winning-settlement-only timing claims. Sampling distribution and factor-lock timing remain BELUM DIKETAHUI at product level.
- PR #133 remains open/unmerged; exact-head CI 424/424 PASS, security re-review pending. No production Worker/D1 change.


## Run 335 continuation — Owner bootstrap local acceptance

- PR #133 exact-head CI #2144 passed the isolated Wrangler/D1 Owner bootstrap integration suite as part of 424/424 tests after applying the full candidate migration chain.
- This is synthetic QA acceptance only. Production Owner identity/custody, Owner secrets and migration 0034 remain absent; no production provisioning or secret change occurred.


## Run 335 continuation — privacy HTTP 200

- Browser Rendering /content returned HTTP 200 for https://biner.my.id/privacy, title “Kebijakan Privasi | BINER”, 19,368 HTML characters, CSP with script-src 'none' and frame-ancestors 'none', X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy and Permissions-Policy.
- A subsequent /terms request was rate-limited by the Cloudflare API (429); terms origin status remains BELUM DIKETAHUI.


## Run 335 continuation — terms HTTP 200

- Browser Rendering /content returned HTTP 200 for https://biner.my.id/terms, title “Syarat dan Ketentuan | BINER”, 19,794 HTML characters, restrictive CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy and Permissions-Policy.
- Canonical public route status now verified 200 for home, privacy and terms. Run 334's same-viewport 390×844 screenshots remain the current raster evidence; no new screenshots were captured.
