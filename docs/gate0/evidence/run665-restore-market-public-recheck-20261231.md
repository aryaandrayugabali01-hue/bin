# Run 665 — Gate 0 live parity, public source, market rights and restore recheck

**Timestamp:** 2026-12-31T17:25:30+07:00 Asia/Jakarta
**Task ID:** `G0-665-RESTORE-ROLLBACK-AND-MARKET-REFERENCE-ACCEPTANCE-001`
**Mode:** production read-only + isolated QA workflow retry; no production mutation.

## Authority
- Reopened `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` matches the declared authority. ZIP integrity check passed; root README and priority documents were re-read.
- The 19 December BOS correction remains controlling: winning profit component r=0.85–0.95 inclusive in 0.01 steps; total return 1.85x–1.95x including stake; Admin Winrate remains a separate 0–100% outcome-distribution setting. The 15 December amendment retires BATCH_QUOTA and keeps Koin closed-loop/non-cash, initial Member Koin 0, manual Admin provisioning, and Top Up disabled.

## Repository and deployment identity
- Current `main` HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `ae802c6ec7b08eb360bbf9606fbeba1f4de26659`.
- PR #170 remains Draft/open/unmerged; candidate HEAD `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; formal reviews=0; requested reviewers=0.
- Cloudflare Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Version created `2026-12-15T04:30:15.055542Z`; deployed Worker etag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Worker v89 binding names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; current production migration history has 28 rows, latest `0028_winrate_multiplier_contract.sql` applied `2026-12-15 04:30:11`.

## Production D1 — SELECT-only evidence
- Aggregate roles: users=17; admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. `owner_guard`=0; `auth_identities`=1.
- Koin state: `koin_accounts`=0; `koin_admin_operations`=0; `koin_ledger`=0; `koin_rounds`=0; `koin_policy_versions`=0; `koin_policy_audit`=0; `koin_policy_batches`=0; `user_notifications`=0.
- Schema: `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent. Existing legacy `wallets` and `ledger` tables remain. `koin_accounts` stores materialized available/reserved integer hundredths; `koin_ledger` is immutable audit history.
- Production triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject new BATCH_QUOTA policy/round writes. However `koin_policy_versions` and `koin_rounds` schemas still contain BATCH_QUOTA compatibility fields, and `koin_policy_batches` remains without the candidate insert/update retirement guards.
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 internal hundredths (100.00–100,000.00 Koin), while current main source caps new rounds at 50,000.00. Migration 0032 is not live.
- Settlement triggers enforce win-profit 85–95 and total multiplier 18,500–19,500 basis points, consistent with the 19 December correction. Admin Winrate is not used as the payout multiplier.
- All D1 operations in this run were SELECT-only. Query metadata reported `rows_written=0` and `changed_db=false`.

## D1 Time Travel / backup and restore
- Current bookmark retrieved successfully: `000003d8-00000000-00005152-dfa4214aab13c5c32be340821547a790`.
- Historical bookmarks retrieved successfully for `2026-12-23T00:00:00Z`, `2026-12-16T00:00:00Z`, and `2026-12-08T17:00:00Z`. The oldest successful lookup is more than 23 days before this run.
- Cloudflare's current D1 documentation states Time Travel retention is 7 days on Workers Free and 30 days on Workers Paid; the observed 23-day bookmark proves at least 23 days of availability, but the exact account plan/retention setting is not directly exposed.
- Cloudflare documents restore as destructive and in-place. No production restore was invoked. A restore into the isolated local D1 remains the required acceptance path.

## Public baseline
- Run 655 remains the accepted baseline: 48/48 route/viewport captures, 28/28 expected HTTP checks, and 26/26 accepted visual pairs.
- Compared `src/public-shell.js`, `src/legal-pages.js`, and `src/ui.js` at baseline commit `993d4e9d877b01773c94932e39e01a2a0a191d4c` against current `main`; all three file contents are byte-identical.
- This run's direct web-open and curl probes could not resolve/retrieve `biner.my.id` from the tool runtime (`curl` DNS error 6; web reader reported origin inaccessible). These are tool/runtime retrieval failures, not origin HTTP statuses. No fresh screenshot or HTTP result is inferred.
- No public/auth source or production route was changed.

## Market Reference source and rights
- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` uses Kraken, Binance and CoinGecko 24-hour ticker endpoints. It maps PAXG, BTC, ETH, BNB, SOL and XRP to USDT plus a fixed USDT/USD display; it does not implement the required exact BTC/USDT, ETH/USDT, XAU/USD and EUR/USD set or 1m/5m/15m/30m/1H OHLC timeframes. PAXG is not XAU/USD.
- Cache TTL is 5 seconds; maximum stale cache age is 60 seconds; provider request timeout is 5 seconds. Provider order is Kraken → Binance → CoinGecko. If all providers fail and cache is older than 60 seconds, the API returns `MARKET_DATA_UNAVAILABLE`; `/api/market` returns an unavailable/empty visual state. No market value is consumed by `src/koin-engine.js` to determine outcome.
- Official rights recheck: Twelve Data business plans allow external customer-facing display subject to exchange licensing; non-US price data needs additional approval and redistribution requires a separate agreement. Binance API market data terms grant CC BY-NC-SA 4.0 non-commercial rights and require a separate written enterprise licence for commercial use. CoinGecko's 23 November 2026 update says paid plans include public commercial display with attribution; free/demo does not. Kraken requires prior permission for certain non-personal commercial uses of public market data.
- BINER's actual provider plan, exchange approvals, attribution implementation and executed data agreements remain BELUM DIKETAHUI. Market Reference remains visual-only; licensing and exact instrument/timeframe coverage are not accepted.

## QA and restore retry
- Main Biner CI run `52756784966` on current main completed successfully: `npm run source:pack`, dependency install, full local migration, `npm run check`, and `npm test`; 419/419 tests passed; production deploy job was skipped.
- Re-ran failed jobs for exact candidate PR #170 Biner CI `52916636429`, G0-537 `52916630320`, and production-snapshot restore `52916630321`. The latest rerun again failed before runner allocation: job `steps` are null and log retrieval returns 404 `BlobNotFound`. No candidate test, snapshot export, local restore or rollback test executed.
- GitHub's public status page lists Actions degraded performance and a 31 December run-start-delay incident marked resolved at 00:19 UTC. The successful main CI proves a runner was available for that run, but the exact candidate jobs still failed before allocation; the cause remains BELUM DIKETAHUI.

## Decision and change boundary
- **Gate 0 remains NO-GO.** Critical blockers: Owner=0 and Owner bindings absent; no active Admin/Global seed; production D1 migration 0028 and 100,000.00 cap; assignment/auth-generation schema absent; BATCH_QUOTA retirement migration not live; required Market Reference coverage/rights unproven; exact-head restore/rollback and live acceptance unverified; independent PR review absent.
- Public pages, auth pages, production Worker, D1 schema/data, bindings, secrets, balances, ledger, rounds, settlements and users were not changed. No migration, provisioning, deployment, or restore was performed.
- **Next exact task:** `G0-666-EXACT-HEAD-RESTORE-RUNNER-RECOVERY-AND-OWNER-CUSTODY-RECHECK-001`.