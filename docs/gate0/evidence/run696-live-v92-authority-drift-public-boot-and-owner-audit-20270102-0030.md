# Run G0-R696 — live Worker v92, product-contract drift, public boot and Owner recheck

- **Timestamp:** 2027-01-02T00:30:43+07:00 (Asia/Jakarta).
- **Authority package:** \`BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip\`; source name \`BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip\`; SHA-256 verified as \`37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad\`.
- **Repository:** \`aryaandrayugabali01-hue/bin\`; current \`main\` = \`7a6f04e0846617e91a0cd6b0dd75bf91856b85ab\`; audit branch \`audit/gate0-v11\` = \`7ff2258b25a9fa16a8b63f4c2ae9dcce49ffb995\`.
- **Mode:** read-only production inspection plus non-production source fix PR. No production data mutation.

## Current production identity

- Worker \`biner\` current active version **v92**, version ID \`04294302-3e7d-4ccc-993b-4e8a6a35f503\`, deployment ID \`f172405b-46e4-4ff0-9b44-0e16bbc90d36\`, traffic **100%**.
- Version v92 was created \`2027-01-01T17:28:14.807016Z\`; deployment created \`2027-01-01T17:28:20.585804Z\`.
- Cloudflare version annotation maps the deployed source to commit \`1a70f4ef6da5004443571ce33a534929696e5e85\`, PR #176, branch \`arena/02e8dc21-bin\`. PR #176 remains **OPEN / DRAFT / UNMERGED**, 254 commits and 134 changed files.
- Immediately preceding v91 (version ID \`30cbab81-7100-43ad-9e99-ec586b2ac490\`) was deployed at \`2027-01-01T17:25:43.292022Z\` from PR #176 commit \`1b891754de3917b78a5dd1a875b93aa337aea855\`. The current run did not initiate either deployment.
- D1 binding \`DB\`: database \`biner-db\`, UUID \`25ca82bc-ff0a-48ef-8a53-71cfa9832485\`.

## Deployed Worker source compared with BOS authority

Source inspected at the exact v92 commit \`1a70f4ef6da5004443571ce33a534929696e5e85\`:

- \`src/config/catalog.js\` defines **12** symbols: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD. It also exports \`INTERNAL_NOMINAL_PER_COIN_IDR = 100\`.
- \`src/ui.js\` includes H4 in the Member market timeframe set; the inspected source has 6 intervals, not the five allowed by the current contract.
- \`src/koin-topup.js\` defines \`IDR_PER_KOIN = 100\` and exposes GET/POST handling for \`/api/koin/topups\`.
- \`src/ui.js\` still includes the Top Up tab/form/detail UI, displays Rp amounts in Top Up detail, and calls \`GET /api/koin/topups?limit=50\` during Member page loading.
- \`migrations/0041_koin_topup_qris.sql\` exists on the PR #176 candidate branch. It is not applied to production D1. The v92 Worker checks \`capabilities.topupOrders\` and returns \`TOPUP_SCHEMA_UPGRADE_REQUIRED\` when the table/migration is absent; this is a schema gate, not the required inert disabled placeholder. Authenticated live Top Up behavior was not exercised.
- The v92 source has no remaining \`stopHeroCarousel\` reference; the source test added in commit \`1a70f4\` asserts this.

These are direct conflicts with the 19 December BOS authority: no Rupiah value or exchange rate, no active Top Up/API, exactly four visual symbols (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD), and five timeframes (1m, 5m, 15m, 30m, 1H).

## Production D1 — SELECT-only evidence

- \`d1_migrations\`: 28 rows; maximum ID **28**; latest \`0028_winrate_multiplier_contract.sql\`, applied \`2026-12-15 04:30:11\`. Migrations 0031/0032 and later are not applied.
- Database API reports 24 application tables / 34 triggers. SQLite catalog queries include Cloudflare/internal objects in addition to application tables.
- Aggregate counts: users 17; ACTIVE users 5; CLOSED users 11; Admin users 1 (CLOSED); Owner users 0; \`owner_guard\` rows 0; \`admin_user_assignments\` table absent; \`koin_accounts\` 0; \`koin_ledger\` 0; \`koin_rounds\` 0; \`koin_policy_versions\` 0; \`koin_policy_audit\` 0; \`koin_policy_batches\` 0; \`koin_admin_operations\` 0; \`koin_topup_orders\` table absent.
- \`koin_policy_control\` has one row and \`is_paused=0\`.
- Trigger \`koin_round_validate_stake_bounds\` still enforces 10,000–10,000,000 cents = **100–100,000 Koin**, not the approved 100–50,000 range.
- \`koin_policy_batches\` still exists. The only matching batch trigger is \`koin_policy_batches_no_delete\`; INSERT/UPDATE retirement guards are absent. Production schema still has the legacy batch write surface.
- The round reservation trigger moves stake from available to reserved and inserts a \`ROUND_RESERVED\` ledger row after round insertion. No live round/ledger rows exist to prove end-to-end settlement or recovery.
- All successful D1 calls were SELECT-only; Cloudflare metadata reports \`rows_written=0\` and \`changed_db=false\`.

## Owner/Admin custody

- Worker secret-name inventory: \`ADMIN_USERNAME\`, \`ADMIN_PASSWORD\`, \`GOOGLE_CLIENT_ID\`, \`GOOGLE_CLIENT_SECRET\`. No \`OWNER_USERNAME\`, \`OWNER_PASSWORD\`, or \`BINER_BOOTSTRAP_KEY\`. Secret values were not read.
- Deployed v92 \`src/index.js\` control login accepts Owner credentials only from Owner bindings; Admin login requires an already provisioned ACTIVE managed Admin record. Legacy Admin secret bindings are not used by that login path.
- Production has zero Owner records and one CLOSED Admin; \`owner_guard\` has zero rows and the Admin assignment table is absent. Owner/Admin control access cannot currently be exercised.
- PR #183 remains open/unmerged with zero formal reviews. Exact-head CI #53119331234 passed; deployment job was skipped.

## Public baseline and QA

- PR #176 workflow #53173054675 checked \`biner.my.id\` and \`biner.premiumdigital-id.workers.dev\`. The custom domain returned HTTP 403 Cloudflare challenge pages for all probed routes; this does not establish origin status. On workers.dev, \`/\`, \`/api/health\`, \`/api/ready\`, and \`/api/config\` returned 200; unauthenticated \`/api/member/instruments\`, \`/api/auth/me\`, and \`/api/koin/topups\` returned 401.
- The same workflow's 393×852 browser check on v91 returned HTTP 200 but failed with \`ReferenceError: stopHeroCarousel is not defined\`; app content remained \`Memuat Biner…\` with \`appHtmlLength=38\`. It also recorded one console 401; no failed network requests.
- v92 source commit removes the stale carousel reference, but post-deployment browser verification is still pending: UI Boot and Mobile QA run #53173251957 is in progress; follow-up production observation run #53173251925 was cancelled.
- PR #184 is open on non-production branch \`fix/public-landing-boot-referenceerror-20270102\`, head \`58218d724a73e2291fc75efcb6d3a7ee0c747202\`. It removes the two stale calls from current-main \`src/ui.js\` and adds \`tests/public-landing-boot-regression.test.mjs\`. Exact-head Biner CI #53173480980 is in progress. No production deployment was initiated by PR #184.
- The PR #176 live-observation workflow still encodes the superseded 12-symbol / Top Up QRIS / IDR-per-Koin expectation; it is not a valid acceptance contract for the 19 December BOS authority.

## Decision

**GATE 0 = NO-GO.** Critical blockers: live Worker v92 is sourced from an unmerged draft PR and conflicts with the current product authority; D1 remains at migration 0028 with the 100,000 Koin cap and legacy batch write surface; Top Up/IDR code remains in the deployed Worker; Owner custody and active Admin access are absent; custom-domain public smoke is blocked by Cloudflare challenge and post-v92 browser verification is pending; market feed runtime coverage and restore/rollback rehearsal remain incomplete.

## Change boundary

This run did not change public pages, production Worker, production D1, secrets, bindings, balances, ledger, rounds, settlements, or users. The observed v91 and v92 deployments are Cloudflare control-plane records sourced from PR #176 during this run, not deployments initiated by this audit execution. Production D1 writes: **0**.


## Provider documentation recheck — Biquote (2027-01-02 00:30 WIB)

- Official API docs identify `https://biquote.io` as the REST base URL, public read endpoints without API keys, and batch tick retrieval through `/api/latest` with repeated `symbols` parameters. The docs specify 15,000 requests/minute/IP, `Retry-After` handling for 429, and 503 retry guidance.
- Tick responses expose `marketState`, `stale`, `quoteAgeSeconds`, and `lastQuoteAt`; `allowStale=false` returns 404 once a quote is older than five minutes. OHLC docs list 1m, 5m, 15m, 30m, 1h, 4h and 1d.
- Terms prohibit reselling/redistributing raw feed data and say in-product use is permitted, subject to applicable source terms. Upstream source rights/SLA remain BELUM DIKETAHUI.
- Public `/health` retrieval returned `status=healthy` with timestamp `2027-01-01T15:42:44.6812241Z`; this snapshot was about 1h48 old at the audit timestamp. Direct raw JSON symbol/latest endpoints were inaccessible to the web retrieval layer. The required 4-symbol × 5-timeframe runtime matrix therefore remains BELUM DIKETAHUI.
- Official sources: https://api.biquote.io/docs/ and https://api.biquote.io/terms.html.


## PR #184 CI follow-up (2027-01-02 00:34 WIB)

- First exact-head run #53173480980 completed with `npm run check` successful and 420 tests: 419 passed, 1 failed. The only failure was the pinned public/auth block fingerprint: expected pre-fix `b8027b49554935d4`, actual post-fix `cd163ffdd26abd24`.
- Updated `tests/product-contract-reconciliation.test.mjs` to pin the verified post-fix fingerprint and clarify the allowed stale-call removal. PR #184 now has 3 changed files and head `d523e6d2d53c1c47d19e5317ee24d01454379148`.
- Exact-head rerun #53173998820 is queued. No production deployment or D1 write occurred.


## PR #176 post-v92 UI Boot QA result (2027-01-02 00:36 WIB)

- Run #53173251957 completed **FAILURE** before Chromium/browser validation; the browser step was skipped. Regression suite: 605 tests, 600 passed, 4 failed, 1 skipped.
- Failures: CSS empty-rule hygiene; historic Worker v89 rollback test cannot archive commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` in the shallow checkout; public/auth source-block fingerprint still expects `b8027b49554935d4` instead of post-fix `cd163ffdd26abd24`; boot splash test expects `class="nx-boot-loader"` which is absent.
- Therefore no post-v92 mobile browser boot evidence was produced. Run #53173251925 was cancelled. The v92 source contains no `stopHeroCarousel` reference, but live browser acceptance remains BELUM DIKETAHUI.
- PR #176 remains draft/unmerged and its candidate branch still contains the superseded 12-symbol / H4 / IDR-per-Koin / active Top Up contract.


## PR #184 exact-head rerun status (2027-01-02 00:35 WIB)

- New Biner CI run #53173998820 for head `d523e6d2d53c1c47d19e5317ee24d01454379148` is **in progress**. Source packing, dependency installation, and isolated local D1 migration history have completed; source/regression validation is running.
- No final pass/fail is claimed yet.


## Live deployment v93 addendum (2027-01-02 00:35 WIB)

- Cloudflare now reports Worker **v93** at 100% traffic: version ID `fc0819b2-8433-4271-af61-f3aa86eb3c32`, deployment ID `4f08410e-d33e-41d6-a9e9-c58b27eae368`, deployed `2027-01-01T17:34:38.516918Z`. Source commit is `5b37d86efd7141f8c38c5500ff0f167d57703c5a`, PR #176, branch `arena/02e8dc21-bin`. PR #176 remains OPEN/DRAFT/UNMERGED, now 256 commits and 134 changed files.
- Exact v93 source still defines 12 catalog symbols and `INTERNAL_NOMINAL_PER_COIN_IDR=100`; `src/koin-topup.js` still defines `IDR_PER_KOIN=100` and GET/POST Top Up handlers.
- The Member UI still calls `GET /api/koin/topups?limit=50`, retains the Top Up tab and Top Up QRIS Dipay status/card, and renders Rp payment estimates/details when the gateway is ready. When the D1 schema is not ready it displays a schema/gateway status note, not the required inert `Segera Hadir` placeholder. The API is still called.
- v93 source contains no `stopHeroCarousel` reference. The prior UI Boot QA run #53173251957 failed before Chromium/browser validation on the preceding commit: 605 tests, 600 passed, 4 failed, 1 skipped. The new v93 commit has no exact-head CI run yet; post-v93 browser acceptance is BELUM DIKETAHUI.
- D1 recheck: 28 migrations, latest `0028_winrate_multiplier_contract.sql`; `koin_topup_orders` table count 0. Successful SELECT metadata: `rows_written=0`, `changed_db=false`.
- PR #184 exact-head CI #53173998820 remains in progress.
- Gate 0 remains **NO-GO**.


## v93 CI lineage note (2027-01-02 00:35 WIB)

- Commit `5b37d86efd7141f8c38c5500ff0f167d57703c5a` changes only `tests/runtime.test.mjs`, updating readiness expectations to 503 / `NOT_READY` when required schema is absent.
- It does not modify the files/tests behind the four failures in UI Boot QA #53173251957 (CSS empty rule, historic Worker shallow-history archive, public/auth fingerprint, and boot-loader selector). No exact-head CI run exists for v93 at this snapshot.


## PR #184 exact-head CI acceptance (2027-01-02 00:37 WIB)

- Run #53173998820 completed **SUCCESS** for PR #184 head `d523e6d2d53c1c47d19e5317ee24d01454379148`.
- `npm run check` passed; `npm test` passed **420/420**, 0 failed, 0 skipped. Full migration history applied to isolated local D1 successfully.
- The `Deploy existing BINER Worker` job was **skipped**. PR #184 remains OPEN and mergeable; no production deployment occurred.
- This validates the minimal main-branch stale-carousel fix only. It does not validate the current Worker v93 public runtime, custom-domain routes, or Gate 0 as a whole.


## Restore rehearsal attempt result (2027-01-02 00:38 WIB)

- Existing workflow `BINER Gate 0 Production Snapshot Restore` was triggered by the run696 trigger-file push. Run #53174614083 failed at the read-only production export step; local restore, migrations, integrity verification and regression suite were skipped.
- GitHub Actions secret name `CLOUDFLARE_API_TOKEN` is configured, but Wrangler received Cloudflare API authentication error 10000 for D1 export and reported missing account-membership read permission. No token value was exposed.
- A direct Cloudflare D1 export request through the connected Cloudflare account completed and generated a one-part SQL export URL. The current container could not resolve the R2 download host, so the signed SQL snapshot could not be downloaded or restored locally. The signed URL was not copied into repository evidence.
- No production D1 write occurred; no local restore was completed. Restore/rollback acceptance remains **BELUM TERBUKTI**.


## Live deployment v94 addendum (2027-01-02 00:40 WIB)

- Cloudflare current Worker is **v94** at 100% traffic: version ID `4ab5af0c-ff36-40f3-94df-f4720e7518fc`, deployment ID `983248cb-3b13-4c7b-94af-1cd5a75bf028`, deployed `2027-01-01T17:40:18.401812Z`. Version source commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`, PR #176, branch `arena/02e8dc21-bin`.
- PR #176 remains OPEN/DRAFT/UNMERGED, 260 commits and 134 changed files.
- Exact v94 source still has 12 catalog entries, all provider mappings candidate/unverified; it exports `INTERNAL_NOMINAL_PER_COIN_IDR=100`. `src/koin-topup.js` still uses `IDR_PER_KOIN=100`; Member UI still calls the Top Up API and renders the Top Up QRIS Dipay card/form. H4 remains in the timeframe set.
- v94 source has no `stopHeroCarousel` reference. UI Boot QA run #53174725169 is in progress; production live observation #53174725160 is cancelled. The v94 commit changes only `.github/workflows/biner-ui-boot-qa.yml`, not the source/tests behind the four failures in prior UI Boot QA #53173251957. No post-v94 browser result yet.
- Production D1 remains at migration 0028; `koin_topup_orders` table is absent. No production D1 write.
- PR #184 exact-head CI passed 420/420; deployment job skipped; PR remains open.
- Restore rehearsal #53174614083 failed at read-only export due GitHub Actions token permission error 10000; no local restore occurred.
- Gate 0 remains **NO-GO**.


## v94 deployed browser-script syntax defect and v95-candidate fix (2027-01-02 00:43 WIB)

- Exact deployed v94 source commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`, `src/ui.js` near line 3923, declares `const $` twice in the same scope:
  `const $=(s,r=document)=>r.querySelector(s),$=(s,r=document)=>[...r.querySelectorAll(s)];`
  This is a JavaScript parse-time duplicate-identifier error and prevents the browser script from executing. The v94 deployment remains 100% traffic at this snapshot.
- Current PR #176 head `f7d53334da560831c409a8425130416a13dce748` contains commit `d6edc4acc98c96ed199d6f57a4853b9d966960d9` fixing the declaration to use `$$` for query-all. This fix is not yet deployed; Worker v94 still points to `1ef83c0`.
- New UI Boot and Mobile QA run #53175000265 on PR #176 head is in progress. Production Live Observation run #53175000285 was cancelled. Browser confirmation for the live v94 syntax failure is therefore BELUM DIKETAHUI, while the source-level defect is proven.
- PR #176 remains draft/unmerged and still contains the 12-symbol / H4 / Top Up / IDR-per-Koin contract drift. No production fix was deployed by this audit.


## Live deployment v95 addendum (2027-01-02 00:43 WIB)

- Cloudflare current Worker is **v95** at 100% traffic: version ID `64964be0-4b03-451b-a4ab-f89bad948723`, deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`, deployed `2027-01-01T17:42:34.072586Z`. Source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176.
- v95 source fixes the duplicate browser declaration by changing the query-all helper from a second `const $` to `const $$`; the exact v94 parse-time defect is therefore corrected in v95 source. This does not resolve the product-contract mismatch.
- v95 still contains 12 catalog symbols, H4, IDR-per-Koin constants, Top Up UI and Top Up API. D1 remains at migration 0028 with no Top Up orders table.
- UI Boot QA #53175000265 on PR #176 head remains in progress at the full regression-suite step; Chromium/browser validation has not started. Production Live Observation #53175000285 was cancelled. No post-v95 browser result yet.
- PR #176 remains open/draft/unmerged. PR #184 CI passed 420/420; its deploy job was skipped.
- Gate 0 remains **NO-GO**.


## v95 catalog and provider mapping detail (2027-01-02 00:43 WIB)

- Deployed v95 `src/config/catalog.js` has 12 rows: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD. Every row is `providerSymbolStatus: CANDIDATE` and `feedStatus: UNVERIFIED`; all rows have `is5mEnabled: false`.
- Required visual BTC/USDT and ETH/USDT are not present as such; the candidate catalog uses BTCUSD and ETHUSD. XAUUSD and EURUSD are present. The Biquote public docs illustrate BTCUSD/ETHUSD, not BTCUSDT/ETHUSDT, and the docs state that instrument availability may change. Exact mapping/runtime acceptance is therefore BELUM DIKETAHUI. <Cite ref="turn979772search1" />
- Provider docs expose batched `/api/latest`, REST tick endpoints, OHLC intervals 1m/5m/15m/30m/1h/4h/1d, 429 Retry-After and 5-minute stale handling. Terms allow in-product display but provide no SLA and describe data as indicative and potentially delayed/incomplete. <Cite ref="turn979772search0" /><Cite ref="turn979772search1" />
- Runtime 4-symbol × 5-timeframe acceptance remains unverified; no raw live quote matrix was obtained in this run.
