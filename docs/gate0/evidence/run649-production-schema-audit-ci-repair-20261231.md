# Run 649 — production schema, Worker binding, audit CI repair and evidence deduplication

- Timestamp: 2026-12-31T03:28:39+07:00 (2026-12-30T20:28:39Z), Asia/Jakarta.
- Authority: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC and 64/64 manifest entries verified.
- Repository: `aryaandrayugabali01-hue/bin`; main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch `audit/gate0-v11` at parent `c1bf642919f61f5b8cc535cdef46e6486dbd6e62` before this commit.
- PR #170 candidate head: `98128360dd1ee4eb9acb31876a3b71f74031f6f8`; 189 commits ahead, 4 behind main, 61 changed files; Draft, not mergeable, 0 formal reviews. Mainline delta includes source/UI/market and public-asset changes, so candidate still needs conflict-aware reconciliation.
- GitHub branch-protection API returned HTTP 403 in the current connection. Current protection state is not freshly verifiable; previous branch metadata observation remains historical evidence only.

## Worker and binding baseline

- Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Active custom domain `biner.my.id`; workers.dev `biner.premiumdigital-id.workers.dev`; cron `* * * * *`.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Deployed secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

## Production D1 read-only evidence

- `d1_migrations` contains migrations 0001–0028; latest is `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11. Migrations 0029 onward are not applied.
- Role aggregates: Owner 0; Admin 1 CLOSED; User 5 ACTIVE and 11 CLOSED. `owner_guard` rows 0.
- `admin_user_assignments` table absent. `auth_epoch` absent from both `users` and `sessions`.
- Koin production rows: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_admin_operations=0`. Available/reserved Koin totals are zero.
- Legacy tables still exist but are empty: `wallets=0`, `ledger=0`, `deposit_requests=0`, `withdrawal_requests=0`, `exchange_trades=0`, `idempotency_requests=0`, `user_notifications=0`.
- `koin_rounds` schema still checks legacy `.vxc` symbols and its distribution-mode CHECK includes `BATCH_QUOTA`; trigger `koin_round_probability_only` rejects non-PROBABILITY/batch inserts. `koin_policy_config_only_winrate` also rejects BATCH_QUOTA policy inserts.
- Production stake trigger remains 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. Required maximum is 50,000.00 Koin.
- Balance source is materialized `koin_accounts.available_cents/reserved_cents`; `koin_ledger` stores deltas and after-balances. No production Koin accounts or ledger events currently exist.
- Every D1 query was SELECT/PRAGMA only; all returned `rows_written=0`, `changed_db=false`.

## Audit CI root cause and QA-only repair

- Audit branch CI run `52826128948`, job `163524013658`, failed 9 tests.
- Root causes: 19 byte-identical screenshot aliases; market test expected a removed `TRADE_INTERVALS` block; scheduled recovery tests omitted the Worker `waitUntil` context and the catch path swallowed Cron-visible failures; three Trade UI assertions used stale source delimiters/expressions.
- QA-only changes in this commit:
  - scheduled recovery logs then rethrows errors through the `waitUntil` promise so Cron failure remains observable;
  - scheduled recovery tests provide and await the execution-context promise;
  - market contract test inspects the actual 24-hour ticker source and absence of XAU/USD, EUR/USD and required timeframe feed;
  - Trade UI regression test is synchronized to the current main test contract;
  - 19 duplicate screenshot files are removed; the Run557 manifest retains 48 capture entries and 36 unique canonical screenshot artifacts; run526/run557/run575 references are updated.
- Exact-head CI #52834404563 completed SUCCESS: npm run check and npm test passed 440/440, full migration history passed on isolated local D1, and the existing Worker deploy job was SKIPPED. No production deployment occurred.

## Market Reference

- Deployed `GET /api/market` currently returns Kraken 24-hour tickers for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT.
- Source `src/market-data.js` has Kraken/Binance/CoinGecko 24-hour ticker fallbacks; no XAU/USD, EUR/USD or required 1m/5m/15m/30m/1H series. `src/koin-engine.js` has no market-price dependency.
- Commercial entitlement for the current feed is BELUM DIKETAHUI. Feed acceptance remains NO-GO.

## Production mutation statement

No production Worker, D1, secret, binding, domain, traffic, user, balance, ledger, round, settlement, public page or auth page was changed. No production migration or DML was executed. Gate 0 remains NO-GO.


## Exact-head CI result

- Audit commit: `4e9a4454893a85827a6883e4040a3c471bcf7dfa`.
- Workflow: [#52834404563](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52834404563), validation job `163551970575` — SUCCESS.
- `npm run check && npm test`: 440/440 PASS, 0 failures, 0 skipped.
- Full migration history on isolated local D1: PASS.
- Existing Worker deploy job: SKIPPED.
