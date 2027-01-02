# G0-R723 — Current-main authority reconciliation, Owner QA and production read-only refresh

**Timestamp:** 2027-01-02 21:28:40 WIB (`2027-01-02T21:28:40+07:00`)  
**Task ID:** `G0-R723-CURRENT-MAIN-AUTHORITY-OWNER-QA-LIVE-D1-MARKET-RECHECK-001`  
**Mode:** GitHub branch QA; Cloudflare metadata GET; D1 SELECT/PRAGMA only; public web probes. No production mutation.

## Authority package

- `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; MANIFEST 64/64 byte-length/hash PASS.
- The 11-Dec ZIP remains immutable. Direct BOS authority of 19-Dec supersedes only Top Up, Koin valuation and four-symbol Market Reference scopes. The 15-Dec amendment remains active for PROBABILITY only, BATCH_QUOTA retired, Global default 50.00%, stake 100–50,000 Koin, initial Member Koin 0, manual Admin provisioning and disabled Top Up.

## GitHub

- Main SHA `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- PR #170 prior head `0b69e95d0204aa2799cba80a3425e4bcbdb32ae5`.
- PR #170 reconciled merge commit `442832835402bfa32fe8a242debbf59694ac803a`; branch 212 ahead / 0 behind main; Draft/unmerged.
- Current README and `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` are present. Current-main contract tests were added at canonical paths; prior candidate test suites were preserved under `*-candidate-baseline.test.mjs`.
- Candidate migration 0040 remains; migration 0041 and `src/koin-topup.js` are absent.
- Exact-head Biner CI #53310960435 and G0-537 #53310954883 were IN_PROGRESS at capture. Biner CI had completed full isolated local migration history; source/regression tests were running. No new-head PASS claimed.
- Previous exact-head G0-537 #53084309497: 519 pass, 0 fail, 1 skip. Direct Owner credential login, Owner singleton, Owner-created Admin, Admin role boundary, Global 50.00% PROBABILITY and policy audit passed on disposable local D1. Skip: restored-production-D1 Admin A/B HTTP isolation.

## PR #176/#186 checks

- PR #176 Biner CI #53242072447: 602 pass, 0 fail, 1 skip. Skip was restored-production-D1 Admin A/B HTTP isolation. Local restore through migration 0041 is synthetic/local, not production restore.
- PR #176 UI Boot QA #53242072442: PASS for workers.dev root only at 393×852; not full public/member/admin visual acceptance.
- PR #186 CI #53235613205: 422/422 PASS; deployment skipped.
- PR #176 remains Draft/unmerged due migration 0041, QRIS/Dipay Top Up and IDR_PER_KOIN=100, conflicting with current BOS authority.

## Cloudflare/D1

- Worker `biner`: version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, 100% traffic; source annotation `f7d53334da560831c409a8425130416a13dce748`, PR #176 lineage.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; migration 0028; 25 tables incl. `_cf_KV`; 34 triggers.
- Admin/CLOSED=1, Admin/ACTIVE=0, user/ACTIVE=5, user/CLOSED=11, Owner=0; owner_guard rows=0; assignment/auth_epoch tables absent.
- Koin accounts/ledger/rounds/policy versions/audit/batches/admin operations all 0 rows; policy-control singleton 1, unpaused.
- Stake trigger still permits 100.00–100,000.00 Koin. Production batch table only has no-delete trigger; candidate migration 0040 has insert/update/delete retirement guards.
- Secret binding names only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap names. No secret values read.
- Latest D1 query meta: rows_written=0, changed_db=false. No production export, restore, DML, DDL, migration, provisioning or settlement.

## Market Reference/provider

- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`: Kraken → Binance → CoinGecko, 24-hour tickers for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT. No four-pair/five-timeframe OHLC.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` has no market-data dependency.
- Twelve Data current terms: external display requires Venture/Enterprise or written agreement/add-on; Enterprise+ for redistribution; attribution; non-US regional data may require additional approval. Account tier, exact symbols and Indonesia rights remain BELUM DIKETAHUI.
- Sources: https://twelvedata.com/terms ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/pricing-business .

## Public baseline and decision

- Current-main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` maps app shell routes `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`; legal routes `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`; `/favicon.svg` redirect; `/manifest.webmanifest`; and 17 embedded static assets. This is source-derived, not deployed-v95 HTTP proof.
- Custom-domain web probes failed to access the site; previous external probes returned 403 Cloudflare challenge. Full route smoke, same-viewport screenshots and screenshot hashes remain NOT VERIFIED.
- **Gate 0 remains NO-GO.** Critical gaps: production Owner/active Admin custody; assignment/auth_epoch and 50,000 Koin schema parity; authenticated A/B isolation; public baseline; exact Market Reference coverage/rights; production restore and compatible Worker rollback; full visual acceptance.
- No public/auth page, production Worker, D1, binding, secret, user, role, session, balance, ledger, round or settlement changed. No production deployment/export/restore/migration was run.



## G0-R723 — active Koin UI isolation source review

- Candidate `src/ui.js` blob `a0040fd9a34077d197460df90bcc4519b0a9b0cf`: the Koin Member screen block (`memberKoinHomeView` through `render`) contains no Rp, IDR or DATA CONTOH strings. It contains only the disabled Top Up placeholder; the Top Up log tab displays “Top Up Segera Hadir” and a disabled “Segera Hadir” button.
- The authenticated `userArea` page whitelist in `render()` excludes legacy `transactions`, `deposit`, `exchange`, `withdraw`, `trade` and `legacy-trade` routes and resets an unsupported page to Koin home. Legacy/public strings remain elsewhere in the shared source, but are not part of the Koin Member view block. Public landing remains frozen.
- Candidate `src/index.js` blob `90c345da83339e91614a0a7da97f8b865728c162` classifies legacy Dipay invoice/callback routes as legacy-financial routes returning HTTP 410; config reports `topUp: DISABLED`.
- This is source inspection, not live deployed proof. The current-main authority tests added in merge commit `442832835402bfa32fe8a242debbf59694ac803a` are running on exact head #53310960435.



## G0-R723 follow-up — exact-head CI failure and minimal correction (2027-01-02)

- Reconciled PR #170 head `442832835402bfa32fe8a242debbf59694ac803a` Biner CI #53310960435 failed: 555 tests, 551 pass, 3 fail, 1 skip. Full isolated migration history passed.
- Failures: (1) explicit Member `trade` → Arena route helper expectation; (2) explicit `all-symbols` secondary-route helper expectation; (3) preserved candidate-baseline test still asserted obsolete README wording.
- Minimal candidate-only fix commit: `bfefa17ca76639cf74f299288124d7df06ac3c10`.
  - `src/ui.js`: added explicit `trade` → `arena` and `all-symbols` secondary route cases in `memberNavTarget`. No public/auth route or page markup changed.
  - `tests/product-contract-reconciliation-candidate-baseline.test.mjs`: updated one stale README assertion to the current 19-Dec authority wording.
- New exact-head Biner CI #53311754030 and G0-537 #53311748377 are pending/running on `bfefa17...`. No PASS claimed yet. Older G0-537 #53310954883 remains on the pre-fix head and is not authoritative for the corrected head.
- PR #170 remains Draft/unmerged; branch compare 213 ahead / 0 behind main. No production deployment, D1 mutation, migration, export or restore.



## G0-R723 — Twelve Data exact instrument/timeframe evidence (2027-01-02)

- Twelve Data's official Forex page lists EUR/USD as a trial symbol; its Commodity page lists XAU/USD as a trial symbol. Both pages describe intraday history beginning in 2019/2020 and intervals from 1 minute to 8 hours. The API interval names for the required set are `1min`, `5min`, `15min`, `30min`, `1h`.
- The official Crypto page's trial symbol is BTC/USD, not BTC/USDT. Public pages did not establish BTC/USDT or ETH/USDT. The `/cryptocurrencies` reference endpoint is the documented way to enumerate pairs, but exact pair availability and eligible exchange mapping require an authenticated account/API lookup.
- Thus public documentation supports a plausible Twelve Data path for EUR/USD and XAU/USD and the five required interval families, but not the full four-pair catalog. Exact BTC/USDT and ETH/USDT coverage remains BELUM DIKETAHUI.
- Twelve Data Terms of Use last updated 28 November 2026. Section 2 defaults to Internal Use; external display requires an expressly permitted subscription tier/add-on or separate written agreement. Business pricing says Venture/Enterprise plans cover external display subject to exchange licensing; non-US regional price data requires additional approval. Redistribution requires a separate agreement; the support matrix places redistribution under Enterprise+. Attribution is required for external display.
- BINER Member display to its users is external display. Account tier, relevant data add-ons, exchange approvals and any Indonesia-specific commercial permission are BELUM DIKETAHUI. Do not treat a public trial symbol as proof of production rights.
- Official sources: https://twelvedata.com/terms ; https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices ; https://twelvedata.com/exchanges/digital_currency ; https://twelvedata.com/exchanges/commodity?group=core ; https://twelvedata.com/exchanges/physical_currency .



## G0-R723 — restore/rollback workflow inspection

- Candidate workflow `.github/workflows/biner-gate0-production-restore.yml` exports the production D1 snapshot read-only through the Cloudflare D1 export API, verifies it is exactly migration 0028, restores it into isolated local D1, applies candidate migrations locally, verifies integrity/foreign keys/policy seed, then removes the temporary snapshot files.
- This workflow was not triggered in this run because the current run boundary prohibits production export/restore. Prior run #53084309482 is a successful snapshot-to-local restore rehearsal on the older candidate head `0b69e95...`; it is not exact-head proof for `bfefa17...`.
- Candidate `scripts/worker-version-control.mjs` implements version inventory, schema-aware version capture and rollback re-pin at 100% traffic. `tests/release-workflow-rollback.test.mjs` verifies workflow ordering and guards, but no actual production rollback was executed or verified. Production restore and rollback remain NOT VERIFIED.



## G0-R723 — D1 Time Travel read-only bookmark check

- Cloudflare D1 Time Travel GET `/time_travel/bookmark` returned a current bookmark for `biner-db`.
- No Time Travel restore POST was sent. The current bookmark confirms a restore point identifier exists; actual production restore and seven-day historical bookmark selection remain NOT VERIFIED in this run.
- No D1 data was changed. The D1 query metadata remains `rows_written=0`, `changed_db=false`.
