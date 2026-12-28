# Run 591 — Biquote upstream-rights, current Koin source and production D1 recheck

**Timestamp:** 2026-12-29T01:30:31+07:00 (Asia/Jakarta)  
**Task:** G0-591-MARKET-REFERENCE-LICENSING-AND-KOIN-INTEGRATION-RECONCILIATION-001

## 1. Authority and repository identity

- Reopened /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; original source name BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip.
- Package SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.
- ZIP integrity check passed; MANIFEST.json contains 64 file entries and all 64 SHA-256 values verified.
- Root README and 00_PANDUAN/00_MASTER_PLAN.md were reopened. The package's 0.89–0.95 payout statement is superseded only by BOS's 19 December correction: r=0.85–0.95 inclusive, step 0.01; Admin Winrate remains separate. BATCH_QUOTA remains retired.
- Repository: aryaandrayugabali01-hue/bin. Current main: 242fe22363af465aa926dbb27acfd1e89f68d711. Audit branch pre-run HEAD: 506a08fab1384356ffaee29faab045b4cf609f27.
- PR #170 remains OPEN / DRAFT / UNMERGED at candidate head 8ccf8b4d41fba21bc86197e6fb78c3286d29a887. GitHub review endpoint returned an empty array (0 submitted reviews).
- Biner CI #4734, run ID 52348800960, completed SUCCESS. Validation job succeeded; production deployment job was SKIPPED. This is candidate CI evidence, not production release approval.

## 2. Current production identity and read-only D1 snapshot

- Cloudflare account contains the existing BINER account only; Worker biner active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b.
- Active deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1 routes 100% traffic to version 89.
- Worker version bindings: DB -> D1 biner-db, ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. No Owner credential binding is present in v89 metadata. Secret values were not read.
- Domain remains https://biner.my.id.
- D1 biner-db UUID: 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Direct sqlite_master inventory via D1 Studio lists 24 tables. The D1 database-list metadata field num_tables returned 0, which conflicts with the direct 24-table inventory; schema conclusions use the direct read-only SQL inventory.
- d1_migrations latest row is id 28, 0028_winrate_multiplier_contract.sql. Migrations 0031/0032/0033 are not live.
- Aggregate-only user counts: 15 role=user; one role=admin with status=CLOSED; active Admin count 0; Owner count 0; owner_guard count 0. No PII was retrieved.
- admin_user_assignments table is absent. auth_epoch is absent from users and sessions.
- koin_accounts=0, koin_ledger=0, koin_rounds=0.
- Production koin_round_validate_stake_bounds trigger still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum.
- koin_policy_batches has only koin_policy_batches_no_delete. INSERT/UPDATE retirement guards are absent.
- D1 Studio query metadata reported rowsWritten=0 on all queries. No DML, DDL, migration, provisioning or production mutation was performed.

## 3. Current-main BINER source audit

File blobs on main:
- src/market-data.js: d6913319fcdf4268022f8ef6cee02b157f24fc43
- src/koin-engine.js: 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4
- src/ui.js: bb73f7d4692acde9a56854ede8ba950310c8e3b9
- src/index.js: c2cd7b2ba170b2858e347dc96e1bc340ec1b2735
- tests/member-koin-ui.test.mjs: 504ba906ad31609dc993dbb60da262a347087d00
- tests/market-fallback.test.mjs: c9424f34a5c99b0dc3d30ec06028136ea2ef547a
- tests/trade-market-data-regression.test.mjs: 18146f221fdb72e779f7c5f72efd828f8d6c56db

Findings:
- src/koin-engine.js validates only the four canonical display symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. It has no market-data import or provider fetch call.
- src/ui.js lines 5068–5074 render four Market Reference rows with em-dash prices and “Feed visual belum tersedia”; lines 5080–5108 keep the four canonical symbol labels and show “Market Reference belum tersedia” / “Grafik referensi belum tersedia”.
- src/index.js imports getLiveMarketSnapshot and exposes the legacy GET /api/market path. No Koin-specific quote/chart endpoint is wired to the Member Arena.
- src/market-data.js is legacy-only. Ticker fallback is Kraken -> Binance -> CoinGecko, with a 5-second cache and 60-second stale ceiling. Chart data uses Binance then Kraken, also with a 5-second cache and 60-second stale ceiling. Its supported chart symbols are PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and intervals are 1m/5m/15m/1H/4H/1D/1W/1M. It does not implement the exact four-symbol/five-timeframe Koin contract.
- tests/member-koin-ui.test.mjs asserts the placeholder state. Existing market-fallback and trade-market-data-regression tests cover the legacy module, not the Koin Market Reference feed, loading/stale/disconnect/rate-limit recovery or reconnect re-subscription.
- Market data remains isolated from Koin outcome logic. This satisfies the visual-only boundary but does not establish an integrated Koin reference feed.

## 4. Current public Biquote documentation and source-rights review

Official documentation checked 2026-12-29:
- https://api.biquote.io/docs/
- https://api.biquote.io/terms.html

Documented API contract:
- REST read endpoints are public and unauthenticated; CORS is open.
- Anonymous rate limit is 15,000 requests/minute/IP. 429 returns Retry-After; 503 means the market-data store is unreachable and also provides Retry-After.
- Tick API exposes timestamp (UTC), source, marketState, stale, quoteAgeSeconds and lastQuoteAt. allowStale defaults true; allowStale=false returns 404 once a quote is over five minutes old.
- OHLC supports 1m, 5m, 15m, 30m and 1h, matching the requested five timeframes after mapping 1H -> 1h. Bars use UTC openTime and mid-price aggregation. The rolling windows documented are 300 M1, 288 M5, 192 M15/M30 and 168 H1 bars.
- SignalR has no sequence numbers; older updates may be dropped under load. After reconnect the client must subscribe again and fill short gaps from /api/{symbol}/history. Candle subscriptions do not survive reconnect.
- The current docs use BTCUSD, XAUUSD and EURUSD examples. ETHUSD is not present in the current docs text. The approved BINER crypto labels are BTC/USDT and ETH/USDT; BTCUSD/ETHUSD cannot be assumed equivalent to USDT pairs without an explicit, verified mapping. No currency conversion or price equivalence is inferred.
- The docs' sample quote source is arwenprime.com. Historical Run 573 runtime evidence labelled crypto upstream as aggr and XAUUSD/EURUSD as ScoreCM.com. The source label is therefore not stable across the available evidence. Current per-symbol runtime source/availability could not be refreshed in this execution because live endpoint access failed; Run 573 remains historical, not a current runtime PASS.

Rights findings:
- Biquote's published terms describe use inside a product as permitted, while prohibiting raw-feed resale/redistribution, bulk download and sublicensing; they also state that third-party source terms may apply and Biquote can grant only rights it holds.
- ScoreCM official Terms & Conditions §8.4 says content from its Electronic Systems is confidential and may not be republished, distributed, reproduced or disclosed without prior written consent. Whether the historical ScoreCM-labelled Biquote feed is within that scope, whether BINER is a ScoreCM client, and whether Biquote has a downstream licence remain BELUM DIKETAHUI.
- Arwen Prime's official legal page lists Terms last updated 16 October 2026 and describes prices as derived from liquidity providers. No public downstream market-data display/API licence for BINER was found on that page.
- No executed Biquote/upstream permission, sublicence or product-specific written display authorisation was found in the available evidence. This is a rights-verification blocker, not a legal conclusion of infringement.

Potential provider path, not approved:
- Twelve Data's current business-pricing page says business plans may display data to customers/users/public subject to exchange licensing; price data for regions outside the US needs additional approval; redistribution needs a separate agreement. Its free Basic tier is not licensed for commercial use. Its attribution guidance requires “Data provided by Twelve Data” near customer-facing data. Exact symbol/timeframe coverage, BINER classification, plan and exchange permissions remain unverified. No Twelve Data account/plan/license is assumed.

## 5. Decision and next action

- Market Reference remains NO-GO: current Koin UI/API has no integrated feed; exact BTC/USDT and ETH/USDT source mapping is not proven; current upstream source per symbol is not refreshed; downstream rights are not evidenced; Koin-specific failure/reconnect acceptance tests are absent.
- Overall Gate 0 remains NO-GO because production Owner/Admin/schema parity, API/auth acceptance, market acceptance and release/rollback evidence are not all PASS.
- No public page, production Worker, D1 row, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed.
- Next exact task: G0-592-BIQUOTE-UPSTREAM-DATA-RIGHTS-AND-EXACT-SYMBOL-MAPPING-REVALIDATION-001. Obtain written downstream-display rights for the actual source behind each required symbol, refresh live symbol/source evidence when the endpoint is reachable, and verify the exact BTC/USDT and ETH/USDT semantics. Twelve Data remains a candidate only if its business and exchange licensing conditions are met.


### Run 591 public-docs clarification — Biquote catalogue and SLA (2026-12-29)

- Biquote homepage currently lists BTCUSD, ETHUSD, XAUUSD and EURUSD. This confirms USD-quoted showcase symbols, not the approved BTC/USDT and ETH/USDT pairs. The current API docs' sample quote source is arwenprime.com, while the Tick data model uses ScoreCM.com as an example source. Per-symbol live source still needs a current runtime response.
- Biquote Terms last updated 30 September 2026 permit in-product display only to the extent Biquote can grant rights; upstream terms may still apply. The free service has no SLA and Biquote may change/remove instruments or sources without notice. A separate written agreement is the documented route for contractual guarantees/support.
- Twelve Data's current Terms require customers to independently monitor third-party provider/exchange licensing. Business-plan display rights remain subject to those exchange rules; a business tier alone does not prove all requested instrument rights.
- Official homepage: https://api.biquote.io/ . Biquote terms: https://api.biquote.io/terms.html . Twelve Data terms: https://twelvedata.com/terms .


### Run 591 final D1 policy-control SELECT addendum (2026-12-29)

- koin_policy_versions=0; enabled GLOBAL policies=0; koin_policy_audit=0; koin_policy_batches=0; koin_admin_operations=0.
- koin_policy_control contains one row with is_paused=0; system_control contains one row with is_paused=0. Both are currently unpaused, but no Global policy or Koin account exists.
- All queries were read-only; rowsWritten=0. No production mutation occurred.
