# G0-R714 — live D1, Worker source, PR and public-source parity

**Timestamp:** 2027-01-02 15:28 WIB (2027-01-02T08:28Z)  
**Mode:** read-only production inspection + QA evidence review  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authority package verification

- Exact Library file materialized from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256 matches the supplied authority hash.
- ZIP CRC test PASS; 65 archive entries (64 manifest files + MANIFEST.json).
- `MANIFEST.json` is under `BINER_Rencana_Pengerjaan_Member_v1.1/`; all 64 listed files match byte length and SHA-256.
- Root package README exists at `BINER_Rencana_Pengerjaan_Member_v1.1/README.md` and was reopened. It confirms its authority over the package and Top Up disabled placeholder. The README's 11-Dec historical payout/mode text is superseded only by BOS's direct 19-Dec correction (r=0.85–0.95) and 15-Dec amendment (PROBABILITY only).

## 2. GitHub state

- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`, commit message `chore: restore BOS 19 December product authority`.
- PR #127 is **merged** at 2026-12-19T06:30:17Z; the latest product reconciliation is already in main, not still awaiting PR #127.
- PR #176 remains Draft/open/unmerged, head `ab64edd4a1dd74fbb324be38129eb543f55e02be`. Exact-head Biner CI #53242072447: 602 pass, 0 fail, 1 skipped; the skipped test is restored-production-D1 Admin A/B HTTP isolation. UI Boot QA #53242072442 and Production Live Observation #53242072485 succeeded. Deploy job skipped.
- PR #176 still contains `src/koin-topup.js`, `migrations/0041_koin_topup_qris.sql`, Dipay/QRIS routes, and `IDR_PER_KOIN=100`; this conflicts with the active 19-Dec Top Up-disabled/no-IDR authority. It also contains public/auth/shared UI source changes (details below).
- PR #186 remains Draft/open/unmerged, head `bc30161458f47dd7c093280d782a127234460756`; exact-head CI #53235613205: 422/422 pass, deploy skipped.
- Audit branch `audit/gate0-v11` head before this run: `4411889d9f28c1f8e30826736b66dd89af7bcc3f`. Its two latest Biner CI runs #53266860943 and #53266855880 both completed SUCCESS; job logs show 440/440 pass, 0 fail, 0 skipped; deploy jobs skipped.

## 3. Active production Worker

Cloudflare read-only settings/deployments/versions GET:
- Worker: `biner`, version number 95, version ID `64964be0-4b03-451b-a4ab-f89bad948723`.
- Deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`, created 2027-01-01T17:42:34.072586Z, 100% traffic.
- D1 binding `DB` points to existing `biner-db`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- Active Worker source annotation previously recorded as `f7d53334da560831c409a8425130416a13dce748`; exact source files at that commit were fetched and compared to main.

## 4. Production D1 — direct SELECT/PRAGMA only

Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:
- 24 application tables, 34 triggers.
- `d1_migrations` latest row ID 28: `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11. Migrations 0031/0032/0033/0040/0041 are not in the applied migration list.
- Role/status aggregate: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0; `owner_guard` rows=0.
- `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches` each contain 0 rows. `koin_policy_control` has singleton row with `is_paused=0`.
- `koin_rounds` CHECK still allows six legacy `.vxc` symbols and retains BATCH_QUOTA columns/constraints.
- `koin_round_validate_stake_bounds` enforces max 10,000,000 cents = 100,000.00 Koin; required maximum is 5,000,000 cents = 50,000.00 Koin.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; production INSERT/UPDATE retirement guards are absent.
- Existing `koin_policy_config_only_winrate` trigger rejects new non-PROBABILITY GLOBAL policy inserts and Per User batch fields. Existing `koin_round_probability_only` trigger rejects new BATCH_QUOTA rounds, batch linkage, and client payout fields.
- Settlement trigger validates winning profit 85–95 and total multiplier 18,500–19,500 bp, consistent with BOS's 19-Dec correction. `payout_factor_bp` must remain NULL for new rounds.
- All D1 reads returned `rows_written=0`, `changed_db=false`, `changes=0`. No DDL/DML/migration was issued.

## 5. Production source parity and public baseline

Main vs active Worker source commit `f7d53334da560831c409a8425130416a13dce748`:
- `src/public-shell.js`: main blob `6434c250fd31318fcda08d19b8545d2073522eec`; deployed-source blob `bad5154e77f7a440a86f6885cde7c32a214106ba`; different. Shared boot-splash CSS changed from rotating loader to breathing logo/caption.
- `src/legal-pages.js`: main blob `9d39a58421f2041edd02a5189b56f594ad4e2c13`; deployed-source blob `59948ccbb9d4e8c392e74735817794fb8ea9eaae`; different. Public legal notice left-border and navigation CTA colors changed from orange to cyan.
- `src/ui.js`: main blob `42ff35cb316b221f7deb80b0598f4f821d11be34`; deployed-source blob `da89b8dc87088668b992f5a104904d41f45018b7`; different. Public landing CTA hover color and shared boot-splash/auth CSS differ; full same-viewport visual parity is not established.
- `src/index.js`: main blob `d44b03c4647336718de6e3e606899743bdec4a81`; deployed-source blob `fc3a895faebabb3977d8c07c0f87aca77c7a31d5`; different. Deployed source contains Top Up/Dipay routes.
- Direct container HTTP probes failed at DNS resolution; direct web open of the domain/workers.dev was inaccessible. These failures do not establish origin route status. Previous live observation remains: workers.dev home/health 200, readiness 503/NOT_READY; custom-domain probes 403 Cloudflare challenge. Full public route statuses and same-viewport screenshots remain BELUM DIKETAHUI.

## 6. Release controls and restore

- GitHub repository rulesets GET returned an empty list. Branch-protection endpoint returned 403 `Resource not accessible by integration`; current branch protection/reviewer enforcement cannot be freshly verified through this connection.
- D1 Time Travel bookmark lookup was proven in prior runs; no production restore was sent. Production restore and Worker rollback acceptance remain BELUM TERBUKTI.
- No public/auth page, production Worker, D1, binding, secret, user, role, session, balance, ledger, round, settlement, export or restore was changed.

## 7. Gate 0 decision

**NO-GO.** Critical blockers remain: Owner custody/re-authentication and Admin assignment/auth-generation schema; 50,000.00 stake cap and canonical market symbol migration; full BATCH_QUOTA write retirement; Top Up disabled production parity; four-pair/five-timeframe Market Reference and provider rights; full public-route same-viewport baseline; production restore/rollback; authenticated Member/Admin live acceptance; and release protection evidence.

**Next exact task:** complete public baseline evidence against the deployed v95 source (route statuses + same viewport screenshots/hash), then continue Owner custody and QA A/B isolation/restore proof. Keep all production changes blocked until Gate 0 GO.

## G0-R714A — deployed Market Reference contract audit (2027-01-02T15:31+07:00)

Exact active Worker source commit `f7d53334da560831c409a8425130416a13dce748` was inspected:
- `src/member-market.js` blob `90f5ab2f73ee85ac7ee033e5d2aed1f506443daa` defines five interval IDs M1/M5/M15/M30/H1, but its market master is derived from a 12-symbol catalog.
- `src/config/catalog.js` blob `ecb356002f320037518a1553b8af464048163b0d` includes XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD. Required BTC/USDT and ETH/USDT are absent; XAU/USD and EUR/USD appear as XAUUSD/EURUSD labels. All provider mappings are CANDIDATE/PENDING and feedStatus UNVERIFIED; every catalog row has is5mEnabled=false.
- `member-market.js` calls Frankfurter `/v2/rates?base=USD&quotes=IDR` and EUR/IDR, then emits `fx_rate`, `bid_koin`, `ask_koin`, `price_koin`, and `conversion_status`. `catalog.js` also exports `INTERNAL_NOMINAL_PER_COIN_IDR=100`. This is a direct conflict with BOS's active no-IDR/no-exchange-rate/no-Koin-valuation rule and Market Reference visual-only scope.
- The current QA script `scripts/market-reference-live-qa.mjs` probes 12 symbols and M15 only; it does not verify the four required pairs across all five timeframes. Its current QA branch workflow is not evidence of the active contract.
- Source-level outcome separation remains: market reference is not an input to the Koin outcome engine. Runtime provider rights, fresh quote/ohlc acceptance and exact four-pair/five-timeframe production data remain BELUM TERBUKTI.

No production or QA market request was made in this sub-check; this was source inspection only. Full run evidence: [G0-R714](run714-live-d1-worker-source-public-parity-20270102-1528.md).

## 8. Current public provider and recovery documentation

- Biquote Terms of Use (last updated 2026-09-30) explicitly permit commercial product use, display and caching of quotes/OHLC, while prohibiting raw-feed resale/redistribution and warning that data are indicative, may be delayed/incomplete/wrong, may be subject to underlying third-party terms, and have no SLA. Official source: https://api.biquote.io/terms.html. This supports Biquote's own display permission but does not establish underlying rights for each instrument/feed or guarantee runtime availability.
- Cloudflare D1 Time Travel documentation updated 2026-12-31 states restore overwrites the database in place and is destructive; the restore API requires D1 Write. Current bookmark lookup is read-only. No production restore is authorized or performed. Official sources: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/api/d1/time-travel/methods/restore/.

## G0-R714F — current D1 Time Travel bookmark recheck (2027-01-02T15:43+07:00)

Cloudflare D1 Time Travel GET (read-only) succeeded for the current bookmark and the nearest bookmark at/before 2026-12-26T08:43:00Z (seven days prior). Current bookmark: `000003e9-00000000-00005154-b52f14e07cbe2aca92745f67f709ff45`. Seven-day-prior bookmark: `000003b1-00000002-0000514d-5b970d7167b00e7ebbf5ff796c6402ab`. No restore POST was sent. Cloudflare docs state restore overwrites the database in place and requires D1 Write; production restore remains a destructive release operation and is not part of Gate 0 inspection. Official docs: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/api/d1/time-travel/methods/restore/.

## 9. Public API configuration from Run 15 (2027-01-02T15:42Z)

Public baseline workflow #53273539790 completed successfully on exact QA harness commit `5500811c6f48afcb395e3297599a4ad3d5a70e10`; artifact ID 18454709397 (28,506,381 bytes), SHA-256 `0238f353730764b104548d22ba831d818f288470a1d97247f70fe13af2061f8f`. Manifest SHA-256 `1dbbd0c1347bb4affc6dd8b0d2f78d441db4ef2b99e970d3a437c1834ffa36bc`; HTTP smoke JSON SHA-256 `9d643cd62a38860ad971990294508272bd629b8b8a0ac9f65a8cb0fe8a35df92`.

The allowlisted live `GET /api/config` summary is identical on biner.my.id and workers.dev: mode KOIN_PREVIEW; koinEngine READY; initialProvisioning=0; provisioning=ADMIN_MANUAL; minimumPerRound=100; maximumPerRound=50000; closedLoop=true; topUp.enabled=true; topUp.provider=DIPAY_QRIS; topUp.mode=sandbox; topUp.configured=false; topUp.schemaReady=false; topUp.ready=false; roundsEnabled=false; adminWinrateGlobal=NOT_CONFIGURED. `GET /api/health` returns 200, but `GET /api/ready` returns 503 with database/control_table/koin_tables/owner_guard_schema true and topup_schema/admin_assignment_schema/auth_epoch_schema false. This proves the Worker advertises Top Up as enabled even though it is not ready, contrary to the active disabled-placeholder contract. It also proves Worker max stake is 50,000 while production D1 trigger still allows 100,000.00 Koin.

Run 15 visual/HTTP totals remain 48 screenshots (all hashes verify), workers.dev 24/24 capture PASS, custom domain 24/24 challenge 403, HTTP 72 PASS / 16 NO_GO / 2 OBSERVED. Five hero assets remain 404 on both hosts. Admin/Owner login API calls return 503; unauthenticated /api/auth/me returns 401. No production changes. Workflow: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53273539790.
