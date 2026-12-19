# Run 339 — current main, live D1, Owner/auth and market parity
**Timestamp:** 2026-12-19T19:22:50+07:00 (Asia/Jakarta)  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** SHA-256 matched; ZIP CRC test passed. Active package README and relevant authority documents were reopened. The later 15/19 December BOS amendments remain authoritative only for their stated scope.

## 1. Repository and deployment identity
- Repository: `aryaandrayugabali01-hue/bin`.
- Current main HEAD: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5` (GitHub commit timestamp 2026-12-19T09:07:00Z).
- Existing audit branch: `audit/gate0-v11`, prior HEAD `d40438593c424e207c4eb9aa5a5df79c283aa2e5` (Run 338). This run appends evidence to that existing branch; no new infrastructure or main-branch change.
- Cloudflare Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production database, 24 tables, 438,272 bytes.

## 2. Production D1 — SELECT/PRAGMA only
- Applied migration history is exactly 0001–0028 (28 rows in `d1_migrations`). Current-main migrations 0029–0033 are not live. PR #133 migration 0034 is candidate-only.
- Aggregate user roles: 1 ACTIVE Admin, 4 ACTIVE Members, 0 Owner. `owner_guard` row count: 0.
- Koin row counts: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`.
- Live `users` and `sessions` schemas do not contain `auth_epoch`.
- Live trigger `koin_round_validate_stake_bounds` permits up to 10,000,000 cents (100,000.00 Koin). Approved new-round cap is 5,000,000 cents (50,000.00 Koin); migration 0032 is not live.
- Live `koin_round_probability_only` rejects non-PROBABILITY round inserts and non-null batch references. Settlement trigger enforces profit component 85–95 and total multiplier 18,500–19,500 bp including stake.
- Live `koin_policy_batches` has a no-delete trigger only; INSERT/UPDATE retirement guards from migration 0033 are absent.
- Global Winrate seed migration 0031 is not live; no policy version exists in production.
- D1 Time Travel bookmark GET succeeded. No restore was attempted; restore and Worker rollback rehearsal remain unverified.
- Every production SQL request in this run was SELECT or PRAGMA. D1 metadata: `rows_written=0`, `changed_db=false`.

## 3. Live Worker bindings and Owner readiness
Cloudflare Worker settings returned binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. No values were read. No `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`, or `TWELVE_DATA_API_KEY` binding name is present.

PR #133 is OPEN/UNMERGED at head `56e146e797cb518d01d3069f8b0b8d98b1415fb8`, synchronized to current main (46 ahead, 0 behind). It adds migration 0034 auth-generation binding, role-bound session validation, Owner bootstrap/session safeguards and Admin state/audit atomicity. Exact-head GitHub Actions run #2160 / `50481030140` passed source pack, `npm run check`, isolated full D1 migrations and 428/428 tests; production deployment was SKIPPED. Seven inline review threads are resolved. The general code review reports no major issues, but an explicit security review is still pending; a fresh request was posted as PR comment `7867030769`.

The candidate bootstrap handler requires either paired Owner credentials or `BINER_BOOTSTRAP_KEY`. None of those binding names is configured on live v89. With Owner=0 and `owner_guard=0`, production Owner initialization/session acceptance is not ready. No production secret, user, session or role was changed.

## 4. Outcome and payout separation
- Current main `src/koin-engine.js` uses profit bounds 85–95 and total multiplier bounds 18,500–19,500 bp. The outcome distribution is a separate server-side Winrate comparison; the market price is not an outcome input.
- Current main `randomWinProfitPercent()` uses `secureRandomInt(11)` on the winning settlement path. This is a source implementation observation, not a product-level sampling requirement. The 19 December product clarification leaves sampling distribution and factor-lock timing BELUM DIKETAHUI.
- Production D1 validates the 85–95 profit component and 1.85x–1.95x total return, but it still allows 100,000 Koin stake and lacks the batch-table INSERT/UPDATE retirement guards.

## 5. Market Reference audit
Current main `src/market-data.js` blob SHA: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Chart source: Binance primary, Kraken fallback. Ticker fallback: Kraken → Binance → CoinGecko. These are public endpoints; source code does not call Twelve Data.
- Chart bases include BTC and ETH plus PAXG/GOLD proxy and other crypto symbols. GOLD maps to PAXG; this is not exact XAU/USD. EUR/USD is absent.
- Supported chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is absent.
- Chart cache TTL 5s, stale fallback up to 60s, request timeout 7s. Ticker cache TTL 5s, stale fallback up to 60s, request timeout 5s. Returned `updatedAt` is local fetch time, not a provider event timestamp.
- External display/redistribution rights, attribution compliance and exact venue/region entitlements for the providers remain BELUM DIKETAHUI. Current live Worker settings show no Twelve Data key binding; this does not establish third-party display rights.

## 6. Gate 0 decision
**NO-GO.** Critical blockers remain: production Worker v89/source parity, D1 migration parity (0029–0033), 50,000 Koin cap, batch-table write retirement, Global seed, Owner identity/bootstrap binding and auth_epoch parity, exact required market symbols/timeframes/provider rights, complete public route and viewport comparison, and verified D1 restore/Worker rollback/live acceptance.

## 7. Change boundary
No public page, auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, role, secret, domain or traffic was changed. Only read-only Cloudflare/GitHub inspection and audit-branch documentation were performed.
