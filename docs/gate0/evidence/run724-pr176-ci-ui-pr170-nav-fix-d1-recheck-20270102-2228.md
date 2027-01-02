# G0-R724 — exact-head CI, UI boot, Member navigation fix, and production D1 recheck

**Timestamp:** 2027-01-02 22:28 WIB (Asia/Jakarta)  
**Mode:** GitHub read-only inspection, Cloudflare Worker/version GET, D1 SELECT-only, non-production GitHub branch edit.  
**Authority ZIP:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** `unzip -t` PASS; MANIFEST.json 64/64 file byte-length and SHA-256 checks PASS.

## Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Existing audit branch before this run: `audit/gate0-v11`, `6d0b9d6a9724a808b74659222c0bbd1812ee8f3b`.
- Production Worker: `biner`, v95, 100% traffic; active version `64964be0-4b03-451b-a4ab-f89bad948723`; deployment `836d7011-5551-432f-9756-cbd4b7406a8e`; source annotation `f7d53334da560831c409a8425130416a13dce748` (PR #176 lineage).
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## PR #176 — CI and UI Boot QA completed

- Exact head: `ab64edd4a1dd74fbb324be38129eb543f55e02be`; Draft/open.
- Biner CI #53242072447: **SUCCESS**, 603 tests, 602 pass, 0 fail, 1 skipped. The isolated restore/rollback rehearsal applied 38 migrations through 0041, candidate runtime passed, and the v89 schema-aware rollback simulation passed on the isolated local clone.
- UI Boot QA #53242072442: **SUCCESS** at Chromium mobile viewport 393×852. `pageErrors=[]`, `failedRequests=[]`; the only console error was the expected unauthenticated `GET /api/auth/me` HTTP 401 probe; `GET /api/market` returned 200. Artifact: [biner-ui-boot-qa](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072442/artifacts/18442144028), SHA-256 `72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13`.
- The single skipped test is the restored-production-D1 Admin A/B HTTP isolation test. It requires a non-empty restored production snapshot and `BINER_RESTORED_D1_INTEGRATION=1`; no production snapshot export/restore was performed or approved. Local synthetic D1 tests do not replace this acceptance.
- PR #176 includes `migrations/0041_koin_topup_qris.sql`, `src/koin-topup.js`, Top Up tests and Dipay/QRIS documentation. This conflicts with the active BOS contract (Top Up disabled, no payment/QRIS/IDR conversion). Keep PR #176 Draft/unmerged; its green CI is not product approval.

## PR #170 — concrete navigation regression found and corrected

- Candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Exact head before correction: `bfefa17ca76639cf74f299288124d7df06ac3c10`.
- Biner CI #53311754030: **FAIL**, 555 tests, 549 pass, 5 fail, 1 skipped. The failures traced to `memberNavTarget` mapping legacy `trade` to the Arena tab and `all-symbols` to a highlighted destination. Both are secondary/legacy routes and must not highlight any primary tab under the four-tab contract.
- Minimal fix committed on the same non-production branch: `f6ffe9ddca34576d50f5e247578c6422e033ef54`, changing only `src/ui.js` function `memberNavTarget` to leave `trade` and `all-symbols` neutral. No public/auth route or page markup was changed.
- New exact-head Biner CI #53318018032 on `f6ffe9ddca34576d50f5e247578c6422e033ef54` was **IN_PROGRESS** at capture; full local D1 migration and dependency setup had passed, source/regression validation was running. No PASS is claimed yet.
- G0-537 #53311748377 failed on the superseded `bfefa17...` head during source/regression checks; its direct Owner/Admin/Global-50 acceptance step was skipped. It is not evidence for the corrected head.

## Production D1 — fresh read-only snapshot

- Latest applied migration: `0028_winrate_multiplier_contract.sql`; 28 applied migrations.
- `sqlite_master` inventory: 26 table entries (includes `_cf_KV`, `sqlite_sequence` and `d1_migrations`) and 34 triggers.
- Owner=0; active Admin=0; `owner_guard` table exists with 0 rows; `admin_user_assignments` absent; `auth_epoch` absent from the inspected schema.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, and `koin_policy_versions` each contain 0 rows; production Top Up order table is absent.
- Actual `koin_round_validate_stake_bounds` trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), exceeding the active 50,000.00 cap.
- All D1 calls were SELECT-only. Latest metadata: `rows_written=0`. No DML, DDL, migration, export, restore or provisioning was performed.

## Gate 0 decision

**NO-GO.** Critical unresolved items: production Owner custody and Owner secret bindings; Admin–Member assignment/auth_epoch schema parity and authenticated production A/B isolation; 50,000.00 D1 stake-cap parity; Market Reference exact pair/timeframe coverage and written provider rights; production restore/rollback acceptance. Public baseline remains the previously accepted Run 655 evidence (48/48 captures, 28/28 expected HTTP checks, 26/26 accepted visual pairs); no new public screenshot set was captured in this run.

## Change boundary and next task

- Changed: one Member navigation helper on PR #170 QA branch; Gate 0 evidence/report files on `audit/gate0-v11`.
- Unchanged: public pages, auth pages, production Worker, D1, bindings, secrets, users, balances, ledger, rounds, settlements and traffic.
- Next exact task: poll Biner CI #53318018032 for corrected PR #170 head `f6ffe9ddca34576d50f5e247578c6422e033ef54`. If green, trigger G0-537 on that exact head and verify Owner/Admin/Global-50 local-D1 acceptance; continue provider rights/coverage and non-destructive restore/rollback evidence.


## G0-R724A — follow-up exact-head navigation test alignment (2027-01-02)

- The first post-code-fix run #53318018032 was cancelled when a newer commit arrived. Its in-progress log showed two remaining failures in the older `tests/member-koin-ui.test.mjs`: stale assertions still expected `trade` → Arena and an explicit highlighted `all-symbols` route.
- Updated only those obsolete test expectations to assert that `trade` and `all-symbols` remain neutral secondary/legacy routes. Test commit: `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`. The product behavior fix remains in `src/ui.js` commit `f6ffe9ddca34576d50f5e247578c6422e033ef54`.
- Current PR #170 exact head: `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`.
- New exact-head Biner CI #53318332171 and G0-537 Owner/Admin/Global-50 QA #53318327783 are both IN_PROGRESS. The CI has completed checkout, source packing and dependency setup; G0-537 has completed checkout, dependency install and source packing and is running source/regression checks. No PASS is claimed yet.
- The direct Owner/Admin/Global-50 acceptance step has not yet run in G0-537. This is disposable local D1 QA only; production Owner custody and A/B isolation remain unverified.
- No public/auth route, production Worker, D1, binding, secret, user, balance, ledger, round, settlement or traffic was changed. Evidence remains [G0-R724](run724-pr176-ci-ui-pr170-nav-fix-d1-recheck-20270102-2228.md).



## G0-R724B — direct Cloudflare Worker binding-name verification

- Read-only Cloudflare GET of Worker script settings confirms bindings: `ADMIN_PASSWORD` (secret_text), `ADMIN_USERNAME` (secret_text), `DB` (D1), `GOOGLE_CLIENT_ID` (secret_text), and `GOOGLE_CLIENT_SECRET` (secret_text).
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the deployed Worker settings. No secret values were requested or read.
- GET of active version `64964be0-4b03-451b-a4ab-f89bad948723` confirms source annotation `f7d53334da560831c409a8425130416a13dce748`, PR #176 lineage.
- This confirms the Owner custody blocker remains live. No binding or secret was changed. Exact-head Biner CI #53318332171 and G0-537 #53318327783 remain IN_PROGRESS at this evidence point.



## G0-R724C — source-level Top Up conflict and safe Owner QA harness

- Reopened PR #176 candidate source. `migrations/0041_koin_topup_qris.sql` lines 118–153 creates `koin_topup_orders` and indexes; the replacement ledger allows `TOPUP_CREDIT`.
- `src/koin-topup.js` lines 3–4 defines the Dipay API and callback; lines 137–184 implement invoice creation, QRIS configuration, provider API calls and ledger credit.
- `src/index.js` line 8 imports the Top Up handlers; lines 620 and 675–689 expose Dipay invoice/callback routes; line 752 reports `topUp.enabled: true`; lines 912–950 route Koin Top Up requests. The production D1 Top Up table is absent and readiness is false, but the deployed v95 source lineage is PR #176 and its configuration is not the required disabled placeholder. This is a direct product-contract conflict; PR #176 remains Draft/unmerged.
- Reopened PR #170 `scripts/run-g0-537-qa-acceptance.mjs`: it explicitly uses disposable local D1, applies migrations with Wrangler `--local`, checks Top Up schema is absent, and states no Cloudflare API token, remote D1 binding or deployed Worker is used. It then tests direct Owner login, Owner-created Admin, role boundaries, and initial Global 50.00% policy/audit. This is an acceptable non-production QA harness.
- Exact-head Biner CI #53318332171 and G0-537 #53318327783 remain IN_PROGRESS on PR #170 head `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1` at this capture.



## G0-R724D — official Twelve Data display-rights and coverage conditions (checked 2027-01-02)

- Twelve Data states that individual plans are for personal/internal use and data must not be shown outside the user's own company/institution; Basic is not licensed for commercial use. If data is shown to app/site users or the public, a business plan is required.
- Twelve Data business plans permit commercial external display subject to exchange licensing. Its business pricing page states that price data for regions outside the United States needs additional approval for commercial use, and redistribution requires a separate agreement.
- Twelve Data support documents intraday intervals from 1 minute to 8 hours, but says specific data availability depends on subscription tier and instrument and may be limited by historical licensing agreements. This establishes broad interval capability, not acceptance of the exact BTC/USDT, ETH/USDT, XAU/USD, EUR/USD × 1m/5m/15m/30m/1H matrix for the user's account.
- Fresh Cloudflare Worker settings inventory contains no Twelve Data/API-provider key binding. The actual BINER account plan, commercial classification, regional approvals, exchange licences, redistribution rights and per-symbol access are BELUM DIKETAHUI.
- Therefore Twelve Data is not cleared as the production provider. Market Reference remains visual-only, but provider rights and exact pair/timeframe coverage must be evidenced before Gate 0 GO.
- Official sources checked: [Twelve Data business pricing](https://twelvedata.com/pricing-business), [individual pricing](https://twelvedata.com/pricing), and [API introduction / data coverage](https://support.twelvedata.com/en/articles/5609168-introduction-to-twelve-data).



## G0-R724E — latest exact-head workflow poll (2027-01-02 22:38 WIB)

- Audit branch latest commit before this update: `c61466fb8b78a2e54db72242db32968cf0da348b`.
- PR #170 head remains `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`.
- Biner CI #53318332171: IN_PROGRESS. Checkout, Node setup, source packing, dependency install and full isolated D1 migration application completed successfully; regression validation is still running.
- G0-537 #53318327783: IN_PROGRESS. Checkout, Node setup, dependency install and source packing completed; source/regression checks are still running; direct Owner credential/Admin/Global-50 local-D1 acceptance is pending.
- No final PASS/FAIL is claimed for either run. No production change.
