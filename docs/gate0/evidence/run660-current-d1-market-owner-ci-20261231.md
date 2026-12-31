# Run 660 — Current production parity, market and exact-head CI

- **Timestamp:** 2026-12-31T12:29:27.912+07:00 (Asia/Jakarta)
- **Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Package verification:** SHA-256 matched; `unzip -t` PASS; manifest reports 64 files (65 ZIP entries including manifest).
- **Authority handling:** README root and Master Plan reopened. BOS amendments dated 15 and 19 December remain controlling only for the exact superseded decisions: PROBABILITY only, 50.00% initial Global, 100.00–50,000.00 Koin stake, no cash conversion, and winning profit component 0.85–0.95.

## Identity refreshed

- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`
- Audit branch before this evidence commit: `audit/gate0-v11` at `f5697cf905ede061b04963c6891934325e3427a9`
- Current candidate PR #170: Draft/open, head `236ea6a7f18f19ed316f0f9bf9fb518754398a20`, base main, 198 commits ahead, zero formal reviews.
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic through deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id` attached to existing Worker.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production, 24 tables, 446,464 bytes.

## Exact-head CI and restore

- PR #170 Biner CI run #5492 / run ID `52901574570`, attempt 2: failure. Validation job `163778276818` returned an empty step list; its job-log download returned HTTP 404 `BlobNotFound`.
- G0-537 run #54 / run ID `52901571836`, attempt 2: failure; job `163778292394` returned no steps.
- Production snapshot restore run #1139 / run ID `52901571784`, attempt 2: failure; job `163778285695` returned no steps.
- These runs did not execute project tests or restore steps. They are NOT test failures and NOT restore failures; acceptance remains unverified.
- Main CI run #5320 / run ID `52756784966` on main `ebcc6e2`: validation PASS, 419 tests passed, 0 failed; full migration history applied to isolated local D1; production deploy skipped.
- GitHub Status currently reports Actions operational. Its 31 December runner-start-delay incident was marked resolved at 00:19 UTC. The candidate jobs above started at 04:29 UTC and failed at 04:31 UTC. The remaining repository/account runner cause is **BELUM DIKETAHUI**. Source: https://www.githubstatus.com/
- Main branch API still reports `protected=false`. PR #170 remains Draft and has no formal reviews. Candidate `deploy.yml` now declares `environment: production` and a required-reviewer preflight, but that candidate workflow has not executed; production environment protection state is **BELUM DIKETAHUI**.

## Production Worker and binding evidence

- Cloudflare version metadata confirms version number 89, exact version ID above, ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`, and 100% deployment.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. D1 binding `DB` points to the UUID above.
- Deployed source references `env.OWNER_USERNAME`, `env.OWNER_PASSWORD`, and `env.BINER_BOOTSTRAP_KEY`; none of those names is present in the production Worker binding list. Secret values were not read or printed.
- Deployed source still validates the maximum round stake as 100,000.00 Koin, contains legacy `.vxc` market symbols, and retains a legacy Admin batch-list read route. It contains no `BATCH_QUOTA` literal. This is not production parity with current main's 50,000.00 cap and retired batch-list response.

## Production D1 — SELECT only

- Applied migration maximum: `0028_winrate_multiplier_contract.sql`; migrations 0029–0033 present in current main are not applied to production.
- Actual `koin_round_validate_stake_bounds` trigger is `stake_cents < 10000 OR stake_cents > 10000000` (100,000.00 Koin maximum). Main migration 0032 changes the maximum to 5,000,000 cents (50,000.00 Koin).
- Production has `koin_policy_config_only_winrate` and `koin_round_probability_only`, but `koin_policy_batches` has only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards from main migration 0033 are absent. The table and policy/round compatibility columns still retain legacy BATCH_QUOTA checks/fields.
- Aggregate counts: Owner 0; active Admin 0; `owner_guard` 0; Koin accounts 0; Koin ledger 0; rounds 0; policy versions 0; policy audit 0; batch rows 0; legacy wallets 0; legacy ledger 0. Global control row exists and `is_paused=0`.
- Migration 0031's Global 50.00% seed selects an active Admin/Owner actor. With no active Admin or Owner, the seed cannot create the Global policy. Provisioning/Owner custody is therefore a prerequisite, not a migration-only fix.
- D1 metadata for every query: SQL SELECT only; `rows_written=0`; `changed_db=false`.

## Current main market-source evidence

- `src/market-data.js` (blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`) uses Kraken, Binance and CoinGecko 24-hour ticker APIs; cache TTL 5 seconds; maximum stale cache 60 seconds.
- It maps PAXG, BTC, ETH, BNB, SOL and XRP against USDT, plus a static USDT/USD row. It does not request XAU/USD or EUR/USD and has no candle/timeframe parameter or 1m/5m/15m/30m/1H history path.
- `tests/market-fallback.test.mjs` asserts the seven-market 24-hour ticker dataset, not the four required BINER references and five required timeframes.
- Twelve Data's official pricing page says individual plans are for personal/internal use only; data displayed to app/site users requires a business plan. No business entitlement or approved license is evidenced for BINER. Source: https://twelvedata.com/pricing
- Binance official docs expose public market-data endpoints and kline intervals, but the current implementation uses `/api/v3/ticker/24hr`, not klines. Sources: https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md and https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md

## Gate 0 decision delta

| Area | Result | Evidence / gap |
|---|---|---|
| Authority package | PASS | Exact SHA and ZIP CRC verified. |
| Baseline identity | PASS | Main, Worker v89, deployment, domain, D1 binding/UUID refreshed. |
| Public baseline | PASS | Run 655 acceptance remains current; no public source changed. |
| Production parity | NO-GO | Worker v89 and D1 0028 retain 100,000 cap and legacy market/API behavior; current main has 50,000 cap and later retirement migrations. |
| Owner/auth custody | NO-GO | No Owner, Admin, owner_guard row, or Owner secret bindings in production. |
| Market | NO-GO | Required pair/timeframe implementation and commercial data entitlement are not evidenced. |
| Candidate QA/restore | NO-GO | PR #170 exact-head jobs have no steps/logs; candidate tests and isolated restore did not execute. |
| Release protection/rollback | NO-GO | Main branch unprotected; PR #170 Draft/no reviews; environment protection and schema-aware rollback unverified. |

**GATE0_DECISION: NO-GO.**

## Change boundary

- Public pages/auth pages: unchanged.
- Production Worker, deployment, bindings, secrets, domain, traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements, users: unchanged.
- D1 query metadata: `rows_written=0`, `changed_db=false`.

## Next exact task

G0-661 — inspect the current PR #170 Owner secret preflight and production-environment reviewer gate against live bindings; continue exact-head CI/restore only when a runner executes steps; preserve the public baseline and do not migrate or provision production.


## Post-commit CI result (2026-12-31T12:29:57.206+07:00 Asia/Jakarta)

- Docs-only audit commit `065b322a3a73d28bc6ae1c5b60e4e9d1b10e4622` triggered Biner CI run #5511 / ID `52908876070`.
- Validation job `163801262423` completed failure with an empty step list; job-log retrieval returned HTTP 404 `BlobNotFound`. Deploy job `163801302467` was skipped.
- No checkout, npm check, test, migration or deploy step ran. This is another pre-execution runner failure, not a code/test failure. The exact runner/account cause remains **BELUM DIKETAHUI**.
- Production state remains unchanged; no D1 writes or Worker deployment.
