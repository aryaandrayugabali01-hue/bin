# Run G0-R680 — Live production and exact-head QA recheck

**Timestamp Asia/Jakarta:** 2027-01-01T10:24:50+07:00  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** `unzip -t` PASS; root README and required Gate 0 documents reopened.  
**Mode:** production read-only; QA branch test-only.

## Repository and candidate identity

- Current `main`: `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`.
- Audit branch before this evidence commit: `audit/gate0-v11` at `f089d2d94bf607385849952ddf7af6408fbd5420`.
- PR #170: Draft/open/unmerged; branch `qa/gate0-owner-auth-clean-main-20261224-run468`; latest QA commit `91564df2320e7090ddd9074c686ba1a5a76cc146`. Its PR base remains `ebcc6e2c430c268e30fb44556391907f58cd8e6b`, older than current main.
- PR #179: Draft/open/unmerged; head `556ae4b797aa1ea6ca8486a99f8ad01469382c08`, base `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`, 87 changed files. Its source contains QRIS Top Up, migration 0041, Koin/Rupiah conversion and a 12-symbol catalog, which conflict with the direct BOS 19-Dec authority supplied for this run. Not eligible for acceptance or merge.
- PR #178: Draft/open/unmerged; head `b23a93cfe2e6814bd323d56be387d95ef2b56a4a`; its authority sweep also promotes the conflicting 1-Jan product document. Its CI #5913 succeeded, but that does not resolve the active authority conflict.
- Main CI #5898 succeeded; deployment job skipped. Main branch metadata reports `protected=false`.

## Deployed Worker and bindings

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- D1 binding: `DB`; database `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker settings binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential or bootstrap-key binding was returned. Secret values were not read.

## Production D1 read-only evidence

- `d1_migrations` latest row: `0028_winrate_multiplier_contract.sql`.
- 24 application tables; `admin_user_assignments` absent.
- User counts by role/status: 1 Admin/CLOSED, 5 Member/ACTIVE, 11 Member/CLOSED; no Owner.
- `owner_guard`: 0 rows. `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0; `koin_policy_versions`: 0; `koin_policy_audit`: 0.
- `users.auth_epoch` absent; `sessions.auth_epoch` absent; `admin_user_assignments` absent.
- Stake trigger accepts 100.00–100,000.00 Koin (10,000–10,000,000 cents); the active product cap is 50,000.00 Koin. Migration 0032 is not live.
- Insert triggers on `koin_policy_versions` and `koin_rounds` reject non-PROBABILITY/batch fields. `koin_policy_batches` still exists and has only a no-delete trigger; no insert/update retirement trigger was found.
- Reservation and settlement triggers exist; ledger update/delete guards exist. No live Koin rows exist to exercise end-to-end settlement or recovery.
- All D1 Studio queries were SELECT-only. `rowsWritten=0`; `changed_db=false`.

## QA work and exact results

### PR #170 — minimal Owner/Admin test correction

- Prior exact-head run #53062232799 failed one assertion in `tests/owner-admin-management.test.mjs:124`.
- Source inspection proved the handler uses local variable `managedAccount`; the regression test incorrectly expected `managed`.
- Updated only the test assertion to `verifyPassword(password, managedAccount.password_hash)`.
- Commit: `91564df2320e7090ddd9074c686ba1a5a76cc146`.
- Exact-head G0-537 run #53081911717 started on this commit. At the latest poll, setup, checkout and Node setup passed; dependency installation was in progress. Source/regression and Owner/Admin/Global-50 acceptance had not started. No PASS claimed.

### PR #179 — exact-head failure diagnosis

- CI #53070661824: 555/559 PASS, 4 FAIL; isolated full D1 migration passed; Worker build was skipped after test failure.
- Failures: `tests/source.test.mjs:282` expects the obsolete CSS variable alias `--gold:#00d5e8`; `tests/stage1-visual-first.test.mjs:28` rejects orange in public legal pages; line 53 rejects the approved Orange token `#FF6B2C`; line 80 again expects `--gold:#00d5e8`.
- The active 11-Dec ZIP palette specifies Cyan `#00D5E8` and Orange `#FF6B2C`; it does not require a `--gold` alias. Public pages are frozen. These assertions require correction against the active palette and public baseline, not removal of the approved Orange token or public-page changes.

## Gate 0 decision

**NO-GO.** Critical blockers: no Owner custody/binding; no Owner row or guard; Admin–Member assignment and auth-generation schema absent; production stake cap still 100,000; current main contains a conflicting 1-Jan authority document; public HTTP/same-viewport screenshot evidence incomplete; market provider acceptance incomplete; exact-head Owner QA and restore/rollback acceptance incomplete; main branch unprotected.

## Safety

No production Worker, D1, secret, user, Koin balance, ledger, round, settlement, public page or auth page was changed. No production deployment or migration occurred.
