# G0-R718 — exact-head CI, live Worker/D1 and provider-coverage recheck

**Run timestamp:** 2027-01-02T17:32:08+07:00  
**Mode:** read-only production observation + isolated CI evidence review  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authority integrity

- Reopened the exact Library package at `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256 matches the required digest.
- ZIP CRC test: PASS.
- `MANIFEST.json`: 64 declared files, 64 SHA-256/byte-length matches, 0 failures.
- Later BOS authority dated 19 December 2026 remains controlling for the exact amended scope: PROBABILITY only, BATCH_QUOTA retired, no Koin/IDR exchange rate, Top Up disabled, profit component 0.85–0.95 separate from Admin Winrate.

## 2. GitHub and exact-head CI

- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Existing audit branch pre-run HEAD: `4948ac2b20d56eb36ef039b041a8d544870dc320`.
- PR #176: OPEN / Draft / unmerged; head `ab64edd4a1dd74fbb324be38129eb543f55e02be`.
- PR #186: OPEN / Draft / unmerged; head `bc30161458f47dd7c093280d782a127234460756`.
- PR #176 Biner CI run `53242072447`: SUCCESS, 603 tests, 602 pass, 0 fail, 1 skipped. The skipped test is exactly `Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone`.
- Source `tests/admin-assignment-restored-d1-http.integration.test.mjs`, line 10, enables this test only when `CI=true` and `BINER_RESTORED_D1_INTEGRATION=1`; lines 171–200 require a non-empty restored production snapshot and explicitly reject a fresh fixture database. The manual restore workflow requires `confirm_export=YES` and `ALLOW_PRODUCTION_D1_EXPORT=true`. No production export or restore was run.
- The same CI run's isolated rehearsal passed using a synthetic local 0028 snapshot and candidate migrations through 0041; candidate runtime and synthetic v89 rollback passed. This is local QA evidence only, not production restore/rollback proof.
- PR #176 UI Boot QA run `53242072442`: SUCCESS. Artifact `18442144028`, ZIP SHA-256 `72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13`. At 393×852, root returned 200, splash hid, breathing logo animation was observed, old spinner/orbit absent, page errors 0, failed requests 0. `/api/auth/me` returned the expected unauthenticated 401; `/api/market` returned 200. Root screenshot SHA-256 `7fafc9b5cb5e448892d16fcf7b5ae99218077d451644db3059a073f6dbae26ef`.
- The screenshot/report also confirms the public landing page still advertises a digital-asset wallet/trading ecosystem. This is an observed frozen legacy public page, not an accepted v1.1 Member screen.
- No CI failure was found, so no candidate code change was made in this run.

## 3. Current production Worker and D1

Cloudflare Worker architecture was re-read at `2027-01-02T10:32:08.241Z`:

- Worker `biner`, active version `64964be0-4b03-451b-a4ab-f89bad948723`, traffic 100%.
- Active deployment `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Existing custom domain `biner.my.id`, workers.dev hostname `biner.premiumdigital-id.workers.dev`, D1 binding `DB` to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Existing cron schedule: `* * * * *`.

Fresh D1 read-only checks:

- Application table inventory: 24 tables; trigger count: 34.
- Latest applied migration: id 28, `0028_winrate_multiplier_contract.sql`, applied_at `2026-12-15 04:30:11`.
- `owner_guard` rows 0; users with role Owner 0; active Admin rows 0.
- Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0.
- `admin_user_assignments` is absent. The `users` and `sessions` table definitions have no `auth_epoch` column.
- `koin_round_validate_stake_bounds` still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin), twice the approved maximum.
- `koin_rounds` CHECK still admits six legacy `.vxc` symbols and BATCH_QUOTA columns/values. The `koin_round_probability_only` insert trigger rejects new BATCH_QUOTA rounds, but the legacy batch table has only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement trigger is present.
- `koin_ledger` has no-update/no-delete triggers. Settlement validation enforces profit 85–95 and total multiplier 18,500–19,500 bp, with `payout_factor_bp` required NULL on settlement.
- Every production SQL query was SELECT-only; metadata showed `rows_written=0`, `changed_db=false`, `changes=0`. No DDL/DML, migration, export, restore or provisioning occurred.

## 4. Market Reference provider terms and coverage

Fresh official-source review:

- Twelve Data supports `1min`, `5min`, `15min`, `30min`, and `1h` time-series intervals. Public catalog pages confirm XAU/USD and EUR/USD examples; the public crypto example is BTC/USD, not the required BTC/USDT. Exact BTC/USDT and ETH/USDT coverage for the intended account/plan remains unproven.
- Twelve Data's current terms/pricing distinguish internal-use plans from business plans for external display. Customer-facing display requires a business tier; non-US regional price data may require additional approval; redistribution requires a separate agreement. No BINER account tier, exchange add-on or written external-display permission is evidenced.
- Kraken requires prior permission for certain non-personal commercial use of public market-data endpoints.
- Binance commercial utilization of API datasets requires a separate written enterprise data licence.
- CoinGecko API terms prohibit use for or to promote gambling. Whether BINER's closed-loop non-cash game falls within this restriction remains BELUM DIKETAHUI.
- Twelve Data is a possible provider to investigate, not an approved provider. Market Reference remains NO-GO until exact symbol coverage and account-specific external-display rights are evidenced.
- No provider API request, key read, secret change or Worker configuration change occurred.

Official sources:
- https://twelvedata.com/terms
- https://twelvedata.com/pricing-business
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- https://twelvedata.com/markets/300755/commodity/xau-usd
- https://twelvedata.com/exchanges/physical_currency
- https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md
- https://www.coingecko.com/en/api_terms

## 5. Backup/restore boundary

Cloudflare's current D1 documentation states Time Travel restore overwrites the database in place and is destructive; the restore endpoint requires D1 Write. Current and historical bookmark GETs are not restore acceptance. No production restore was attempted. The only restore/rollback evidence remains the synthetic local rehearsal above.

Sources:
- https://developers.cloudflare.com/d1/reference/time-travel/
- https://developers.cloudflare.com/api/d1/time-travel/methods/restore/

## 6. Gate 0 decision

**GATE 0: NO-GO.**

Critical blockers remain:
1. Owner custody/re-authentication and Admin–Member assignment/auth-generation schema absent in production.
2. Production D1 schema and stake-cap parity not met; legacy batch table is not write-locked.
3. Production-snapshot Admin A/B HTTP isolation test is skipped without the explicitly approved read-only production snapshot.
4. Top Up remains enabled in deployed config, contrary to BOS authority.
5. Market Reference exact pairs/timeframes and provider rights remain unverified.
6. Full public route baseline remains incomplete because custom-domain routes are challenged; root-only boot screenshot is not full acceptance.
7. Production D1 restore and Worker rollback remain unverified.

**Production boundary:** no public/auth page, Worker, D1, binding, secret, user, role, session, balance, ledger, round, settlement, migration, export or restore was changed.


## 7. Twelve Data crypto catalog nuance

Twelve Data's current product page advertises all crypto pairs and 10,000+ exchange rates across 180+ exchanges, and documents a daily-updated `/cryptocurrencies` reference endpoint. That broad statement does not prove that the exact BTC/USDT and ETH/USDT symbols are available under BINER's intended account/plan. The public trial symbol is BTC/USD. Exact symbol rows, exchange mappings, plan entitlements and Indonesia commercial-display approval remain BELUM DIKETAHUI. Source: https://twelvedata.com/cryptocurrency.
