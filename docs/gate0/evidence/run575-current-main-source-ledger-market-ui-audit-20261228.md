# Run 575 supplement — current-main Koin, ledger, UI and Market Reference source audit

**Timestamp:** 2026-12-28T09:37:59+07:00 Asia/Jakarta  
**Repository source examined:** main `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Production boundary:** Worker v89 / D1 migration 0028; source findings below are current-main evidence, not proof that v89 runs this source.

## 1. Koin engine and identity

Current-main `src/koin-engine.js`:
- `parseKoinCents()` line 18 uses integer-cent parsing and rounds any non-zero fraction beyond two decimals upward.
- `accountSummary()` line 146 reads materialized `koin_accounts.available_cents` and `reserved_cents`; it does not calculate the displayed balance by summing the ledger.
- `settleDueRounds()` line 163 settles due RUNNING records; `startRound()` line 217 validates the request, resolves the policy and stores the server-selected outcome and immutable snapshot.
- `memberHandler()` line 292 scopes member account/round/ledger reads and round creation to the authenticated session user passed by `handleKoinRequest()`.
- `insertPolicy()` line 343 supports GLOBAL/PER_USER, enable/disable, effective/expiry times, reason and idempotency. New policy mode is PROBABILITY; batch fields are rejected.
- `adminHandler()` line 409 implements manual Admin Koin provisioning, policy updates and Global pause. Current main's Admin Koin route guard accepts roles `admin` and `owner`; see the role-policy uncertainty below.
- The engine does not import `market-data.js`; market price/candle data is not an outcome input.
- `src/index.js` line 651 exposes the 100.00–50,000.00 Koin API range and Top Up DISABLED in app configuration.

## 2. Actual production D1 ledger triggers

Read-only `sqlite_master` and trigger inspection on `biner-db` confirms:
- `koin_admin_operation_validate` checks active target, actor/role, positive amount and reason. `koin_admin_operation_apply` creates the account if needed, credits available cents and appends a PROVISION ledger event.
- `koin_round_reserve_stake` moves available cents to reserved cents after accepted round insert and appends ROUND_RESERVED.
- `koin_round_validate_settlement` validates RUNNING → SETTLED, due time, planned MENANG/KALAH, reserved balance, immutable snapshot and the 85–95 profit / 1.85x–1.95x total-return contract.
- `koin_round_apply_settlement` releases reserved cents, credits the total payout only for MENANG, consumes the stake for KALAH, and appends one ROUND_SETTLED_WIN or ROUND_SETTLED_LOSS ledger event.
- `koin_ledger_no_update` / `koin_ledger_no_delete`, `koin_policy_versions_no_update` / `no_delete`, and `koin_policy_audit_no_update` / `no_delete` enforce append-only records.
- Idempotency is enforced by UNIQUE(user_id,idempotency_key) on rounds and ledger, and UNIQUE(actor_user_id,idempotency_key) on Admin operations. The settlement trigger only accepts the RUNNING → SETTLED transition.
- Production D1 currently has zero rows in accounts, ledger, rounds, policies, audit and batch tables. Trigger presence is schema evidence, not live settlement acceptance.

Production parity defects remain:
- `koin_round_validate_stake_bounds` still allows 100.00–100,000.00 Koin; approved maximum is 50,000.00.
- Production round CHECK still contains legacy `.vxc` symbols and BATCH_QUOTA compatibility values.
- `koin_policy_batches` has no production INSERT/UPDATE retirement trigger; migration 0033 is not applied. Current-main engine has no active BATCH_QUOTA execution path and new policy/round triggers reject it, but the archive table itself is not fully write-retired in production.
- Migration 0031 Global 50.00% seed and 0032 50,000 cap are not live; production remains at 0028.

## 3. Frontend route, state and test coverage

- Nine Member artboards are implemented as SPA page states in `src/ui.js`: home, arena, contracts, results, profit, sim-wallet, profile, messages and help. The 14 derived states are represented by drawer, symbol picker, one preview/confirm sheet, submit loading, active round, outcome, round detail, ledger detail, notification detail, profile subpages, logout confirmation, empty states and disabled Top Up placeholder.
- Relevant tests present on main: `member-koin-ui.test.mjs`, `koin-member-detail-ui.test.mjs`, `admin-winrate-slider.test.mjs`, `koin-admin-ui.test.mjs`, `koin-engine.test.mjs`, `koin-engine-d1.integration.test.mjs`, `koin-scheduled-recovery.test.mjs`, `gate0-koin-account-isolation.test.mjs`, `koin-batch-policy-retirement.test.mjs`, and `product-contract-reconciliation.test.mjs`.
- `koin-engine-d1.integration.test.mjs` contains a local SQLite/D1 integration test for policy, manual provisioning, reservation, settlement, retry, A/B account ownership and ledger reconciliation. `gate0-koin-account-isolation.test.mjs` separately uses a mocked DB for session-owned account, round and ledger reads.
- The current test `Official BINER v1.1 Member bottom navigation uses Home, Arena, Log, Profil order` conflicts with the latest BOS-required order Home, Log, Arena, Profil. Current markup is Home → Arena → Log → Profil.
- `memberNavTarget()` maps `koin-round-detail` to Log, `all-symbols` to Arena, and account/password/verification/settings subpages to Profil. These secondary/detail states can retain a parent tab highlight, contrary to the no-highlight rule.
- `memberKoinConfirmHtml()` displays effective Winrate/source separately but not the exact required disclosure sentence. The PRATINJAU handler can reuse stale `state.koinPreviewDirection` after Batal; Batal and direction selectors also remain enabled while `state.koinBusy` is true. These are source-level acceptance defects; no UI change was made.
- Current main's `adminView()` combines Global and Per User in one Winrate tab and uses a generic Audit tab; it does not expose the three mockups as three separate routes. Pause state, reason editing, effective/expiry scheduling and explicit disable-override controls are not fully exposed.
- `admin-winrate-slider.test.mjs` expects Global to remain unconfigured until Admin saves, which conflicts with BOS's approved initial Global Winrate default of 50.00%. This test must be reconciled with migration 0031 before acceptance.
- Viewport screenshot/interaction coverage at 360/390/430 and per-artboard coverage remains BELUM DIKETAHUI.

## 4. Market Reference source and integration

Current-main source:
- `src/index.js` imports `getLiveMarketSnapshot()` and exposes it through `marketData()`.
- `src/market-data.js` uses a Kraken → Binance → CoinGecko ticker fallback, with a 5-second ticker cache and up to 60 seconds of stale-cache service. Tests `market-fallback.test.mjs` and `user-market-resilience.test.mjs` cover fallback/stale/unavailable behavior.
- The snapshot provider set is PAXG/BTC/ETH/BNB/SOL/XRP/USDT, not the required BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- `getLiveTradeMarketData()` accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and intervals 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; it does not support EUR/USD, exact XAU/USD, or the required 30m interval.
- The authenticated Member `refresh()` fetches `/api/market` only when `state.user` is absent. Koin Member Home/Arena show canonical symbol labels but placeholder values; no live Koin Market Reference hook or required timeframe selector is wired.
- The Koin outcome engine does not import or read any market data. The visual-only/non-outcome rule is satisfied at current-main source level, but Member feed integration is not.

## 5. Provider rights — current official terms reviewed

- Kraken public market-data endpoints do not require an API key. Kraken's API guide says prior permission is required for certain non-personal commercial use of public endpoint data, including market data; permission status is BELUM DIKETAHUI. See https://docs-legacy.kraken.com/api/docs/guides/global-intro/ and https://support.kraken.com/articles/360000919986-public-endpoint-examples-you-can-try-them-directly-in-a-web-browser- .
- Binance API Market Data Terms v1.0, last updated 4 December 2026, place the datasets under CC BY-NC-SA 4.0 and require a separate written enterprise data licence for commercial utilization. Whether BINER's customer-facing non-cash game qualifies as commercial use, and whether a licence exists, are BELUM DIKETAHUI. See https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf .
- CoinGecko's current licensing article says paid self-serve plans include standard commercial rights for customer-facing display with prominent attribution; the free Demo API does not include commercial rights, and redistribution/syndication is excluded. Current source uses the public/keyless CoinGecko fallback and the Member placeholder has no attribution. Plan/permission evidence is BELUM DIKETAHUI. See https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses and https://www.coingecko.com/uk/api_terms .
- No provider licence, attribution approval or commercial-use permission was found in repository evidence or Worker secret-name metadata. No secret values were read.

## 6. Decision

Frontend route/state map remains PARTIAL; API and ledger source maps are materially more complete; Market Reference remains NO-GO because the authenticated Member feed is not integrated, symbols/timeframes differ, and provider rights are not evidenced. Overall Gate 0 remains NO-GO due production v89/D1 parity, Owner/auth readiness, remaining frontend/API acceptance, Market Reference rights/integration, and rollback/live acceptance. No code, public/auth page, Worker, D1, balance, ledger, round, settlement, user or secret was changed.
