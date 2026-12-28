# Run 492 — production D1, source, market, public HTTP and QA recheck

**Run window:** 2026-12-25 08:22–08:26 WIB (Asia/Jakarta)  
**Latest live browser response:** 2026-12-25T08:25:52+07:00  
**Mode:** Cloudflare control-plane GET, production D1 SELECT-only, GitHub read-only inspection, Browser Rendering GET-equivalent content retrieval, audit-branch documentation. No production write.

## 1. Authority and repository identity

- Library artifact: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `unzip -t`: PASS; 65 archive entries.
- Repository: `aryaandrayugabali01-hue/bin`
- Current `main` HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `0b3942f6b3628c187258822f5c3ed6ec1f95561c`
- GitHub compare `main` → audit branch: 432 commits ahead, 0 behind.
- The authoritative 15/19 December BOS amendments remain controlling for the exact product decisions they supersede.

## 2. Cloudflare Worker and D1 identity

- Worker: `biner`, active version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Latest active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version 89 receives **100%** traffic.
- Custom domain: `biner.my.id`; workers.dev remains enabled; scheduled handler remains configured.
- D1 binding: `DB` → `biner-db`; database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Version metadata binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Secret values were not accessed. No Owner bootstrap binding appears in this version metadata.
- Worker version metadata did not expose a `workers/commit_sha` annotation; exact deployed artifact-to-Git-commit identity remains BELUM DIKETAHUI from this response.

## 3. Production D1 — SELECT-only evidence

All SQL statements in this run were SELECT or read-only metadata queries. Every returned D1 query meta object reported `rows_written=0` and `changed_db=false`.

### Migration and table inventory

- `d1_migrations` high-water mark: ID **28**, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- 24 application tables plus Cloudflare internal `_cf_KV`.
- `0031` Global seed and `0032` 50,000 Koin cap are not present in the applied migration history.

### Aggregate row counts only; no personal records returned

| Table / category | Count |
|---|---:|
| users | 12 |
| active Admin | 1 |
| active Member | 11 |
| Owner | 0 |
| sessions | 11 |
| owner_guard | 0 |
| admin_user_assignments | table absent |
| users.auth_epoch / sessions.auth_epoch | columns absent |
| koin_accounts | 0 |
| koin_ledger | 0 |
| koin_rounds | 0 |
| koin_policy_versions | 0 |
| koin_policy_audit | 0 |
| koin_policy_batches | 0 |
| legacy wallets | 18 |
| legacy ledger | 0 |
| deposit_requests / withdrawal_requests / exchange_trades | 0 each |
| idempotency_requests | 0 |
| invite_codes | 8 |
| auth_identities | 5 |
| auth_attempts | 2 |
| audit_logs | 23 |

Both `koin_policy_control` and `system_control` currently report `is_paused=0`. No Global policy seed exists because the production policy-version table is empty.

### Live schema and trigger findings

- `koin_rounds.symbol` CHECK still permits the six legacy values `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`; it does not match the four current-main request symbols.
- `koin_rounds` retains `distribution_mode='BATCH_QUOTA'`, `batch_id`, and `batch_position` schema fields. `koin_policy_versions` retains `BATCH_QUOTA` and `batch_size` in its table CHECK.
- Trigger `koin_round_probability_only` rejects new rounds unless mode is `PROBABILITY`, batch references are null, and payout fields are server-settlement-only.
- Trigger `koin_policy_config_only_winrate` rejects GLOBAL policy inserts unless mode is `PROBABILITY` and batch size is null; PER_USER policy inserts must have no mode or batch size.
- `koin_policy_batches` has a no-delete trigger, but the inspected trigger inventory contains no insert/update guard on that archive table. Its current row count is zero.
- Trigger `koin_round_validate_stake_bounds` permits 10,000–10,000,000 cents: **100.00–100,000.00 Koin**, not the approved 50,000.00 production cap.
- `koin_rounds` retains `payout_factor_bp` (85–95) but the probability-only trigger rejects a non-null value. Settlement validation uses `win_profit_percent` 85–95 and total multiplier 18,500–19,500 basis points.
- Ledger update/delete and policy-version update/delete are blocked by immutable triggers. Round reservation and settlement triggers write the corresponding account/ledger deltas.
- These are schema/trigger observations only. No production round or ledger rows exist, so runtime settlement and recovery acceptance remain unproven.

## 4. Current-main source versus production schema

Source blobs fetched from current `main`:

- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`
- `src/market-data.js`: `d6913319fcdf4268022f8ef6cee02b157f24fc43`

Current-main `src/koin-engine.js` evidence:

- `resolvePolicy` resolves GLOBAL/PER_USER precedence and expiration, honors the global pause, and fixes distribution mode to `PROBABILITY` (lines 104–145).
- `validateRoundInput` accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; it validates 15/30/45/60/300-second durations and 100.00–50,000.00 Koin stake (lines 196–215).
- Outcome distribution uses server-side secure random against effective Winrate basis points (line 260); this is separate from the server-selected winning-profit component.
- Winning-profit range is 85–95 inclusive, one-point steps; total multiplier is 18,500–19,500 basis points including stake (lines 186–194).
- New rounds persist a PROBABILITY policy snapshot and are inserted only while the global pause control is clear (lines 241–280).
- Production D1 remains at migration 0028, with legacy symbol CHECK and 100,000 Koin maximum. Therefore current-main request/schema parity is not established; the deployed v89 source commit is not exposed by the current version metadata.

## 5. Market Reference source and licensing

Current-main `src/market-data.js` uses Kraken → Binance → CoinGecko fallback. The live ticker cache is 5 seconds; maximum stale fallback is 60 seconds. The displayed `updatedAt` is generated from the local fetch time, not an upstream event timestamp.

The current-main market base set is PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT/USD. XAU/GOLD is mapped to a PAXG proxy. EUR/USD is absent. Chart intervals include 1m, 5m, 15m, 1h, 4h, 1d, 1w and 1M; 30m is absent. This does not meet the approved Market Reference set BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m/5m/15m/30m/1H.

Fresh official provider terms checked 2026-12-25:

- [Twelve Data individual pricing](https://twelvedata.com/pricing) limits individual plans to personal/internal use; customer-facing display requires a business plan.
- [Twelve Data business pricing](https://twelvedata.com/pricing-business) states external display requires Venture/Enterprise/Enterprise+ and is subject to exchange licensing; redistribution requires a separate agreement. [Plan-use guide](https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data) distinguishes external use from internal use and redistribution.
- [Binance API Market Data Terms](https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf) are version 1.0, last updated 2026-12-04; commercial utilization requires a separate written enterprise data licence.
- [CoinGecko API pricing](https://www.coingecko.com/en/api/pricing) and [data licence page](https://www.coingecko.com/en/api/enterprise/data-license) allow paid-plan public display with attribution; redistribution/resale requires a separately scoped custom licence. The free Demo tier does not establish commercial rights.

BINER's actual provider account tier, exchange permissions, attribution approval and executed licence documents remain BELUM DIKETAHUI. Market Reference remains visual-only and is not an outcome input.

## 6. Public HTTP recheck

Cloudflare Browser Rendering content retrieval:

| URL | HTTP | Title / result |
|---|---:|---|
| `/` | 200 | `Biner | BINER`, 570,802-byte HTML |
| `/privacy` | 200 | `Kebijakan Privasi | BINER`, 19,368-byte HTML |
| `/terms` | 200 | `Syarat dan Ketentuan | BINER`, 19,794-byte HTML |
| `/owner/login` | 200 | Generic `Biner | BINER` shell, password input present |
| `/admin/login` | BELUM DIKETAHUI | Browser Rendering API returned 429 / rate limit; this is not an origin status |

The root HTML still contains the public meta description “BINER digital asset wallet and trading platform”. This is recorded as frozen baseline content; no public/auth source was changed. Existing Run491 root mobile screenshot remains 390×844, SHA-256 `b9dd073a30adb5021e914f08b20a0bb8974ae6870377d2701d9946b267aaf805`. No new screenshot or same-viewport pixel/SSIM comparison was produced in this run. Public baseline remains PARTIAL / NO-GO.

## 7. CI and review recheck

- Audit branch pre-run commit `0b3942f6b3628c187258822f5c3ed6ec1f95561c`.
- Biner CI run `51694714437` completed SUCCESS; validate job passed; workflow executed `npm run check && npm test`; output: **426 tests, 426 passed, 0 failed**.
- Full D1 migration history was applied only to the isolated local database and passed.
- Production Snapshot Restore run `51694714420`: SKIPPED.
- Deploy existing BINER Worker job: SKIPPED.
- PR #170 formal review submissions: 0; inline review threads: 0. Independent security review remains outstanding.

## 8. Run result and next action

- Gate 0 identity snapshot: refreshed.
- Public baseline: improved with fresh root/privacy/terms/Owner-login HTTP evidence; still incomplete.
- Production D1: exact current schema/trigger and aggregate row counts rechecked read-only.
- Market Reference: current-main provider/symbol/timeframe mismatch and licensing evidence refreshed.
- QA: latest audit-head CI pass reverified; restore and deploy remain skipped.
- Overall Gate 0: **NO-GO**.

No public pages, auth pages, production Worker, D1, balances, ledger, rounds, settlements, users, secrets, bindings, domain or traffic were changed. All D1 queries reported `rows_written=0` and `changed_db=false`.

**Next exact task:** `G0-493-PUBLIC-BASELINE-MATRIX-001` — complete remaining public route smoke/status coverage and fixed-viewport screenshot/hash matrix (360, 390, 430 and 1440 widths), then run same-viewport pixel/SSIM comparison. If Browser Rendering is rate-limited, continue independent Gate 0 review/rollback evidence without changing production.
