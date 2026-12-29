# Run 618 — live D1 parity, Market Reference and protected-release hardening

**Timestamp:** 2026-12-30T01:30:09+07:00 Asia/Jakarta  
**Mode:** GitHub non-production candidate branch + Cloudflare production read-only inspection.  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP SHA matched; internal manifest 64/64 entries verified, 0 mismatches. The package remains immutable. BOS's later amendments remain authoritative for their exact scopes: PROBABILITY only, BATCH_QUOTA retired, Global default 50.00%, stake 100.00–50,000.00 Koin, no Koin-to-IDR exchange, Top Up disabled, and winning profit component r=0.85–0.95 inclusive in 0.01 steps.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run: `audit/gate0-v11` at `3f5ca406760f1dd929f3a8745316613e8e6d243c`.
- Worker: `biner`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, version number 89, traffic 100%.
- Worker D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker secret metadata names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential binding name is present. Secret values were not read.
- Public domain remains `https://biner.my.id`; no public/auth source or deployment changed.

## Production D1 — SELECT/PRAGMA-only evidence

- D1 storage version: `production`; reported file size: 446,464 bytes.
- D1 list metadata reported `num_tables=0`; direct `sqlite_master` query returned 25 tables. Use the direct SQL result as the schema evidence and retain the metadata discrepancy as an API inconsistency.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11. No rows exist for migrations 0029–0033.
- Read-only counts: `owner_guard=0`, Owner users=0, `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`.
- `admin_user_assignments` table is absent; `users.auth_epoch` column is absent.
- Production `koin_rounds` CHECK still lists legacy `.vxc` symbols, not the four canonical visual references. Migration 0030 is not live.
- Production stake trigger `koin_round_validate_stake_bounds` enforces maximum 10,000,000 cents = 100,000.00 Koin. Migration 0032's 50,000.00 cap is not live.
- Trigger `koin_round_probability_only` rejects new round inserts outside PROBABILITY and rejects batch IDs/positions and pre-set payout fields. Trigger `koin_policy_config_only_winrate` requires GLOBAL PROBABILITY and no batch size; PER_USER cannot set distribution mode/batch size.
- `koin_policy_batches` remains in the schema. Only `koin_policy_batches_no_delete` was found; no batch-table no-insert/no-update trigger was found. Migration 0033 retirement guards are not live.
- Legacy `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, and `exchange_trades` tables remain present. Their production row counts were not queried in this run; no personal records were read.
- All D1 SQL in this run was SELECT-only. Every successful query returned `rows_written=0` and `changed_db=false`.

## Market Reference — current-main source verification

- `src/ui.js` lines 5068 and 5080–5114 render the approved BTC/USDT, ETH/USDT, XAU/USD and EUR/USD list, but values remain placeholders (— / “Market Reference belum tersedia”). The Koin UI does not load a live Koin chart.
- `src/index.js` lines 653–659 exposes generic `GET /api/market`, which serves the legacy `getLiveMarketSnapshot()` module. Koin's Member data loader does not call this endpoint.
- `src/market-data.js` uses Kraken, Binance and CoinGecko; ticker bases are PAXG, BTC, ETH, BNB, SOL and XRP plus USDT. Gold is represented through a PAXG proxy. Direct XAU/USD and EUR/USD mappings are absent.
- Legacy chart intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent. Ticker cache TTL is 5s with maximum stale fallback 60s; chart cache is 5s with 60s stale fallback. Request timeouts are 5s for ticker and 7s for chart. `updatedAt` is server fetch time, not a verified provider event timestamp.
- `src/koin-engine.js` accepts the four canonical symbols, sets `distributionMode='PROBABILITY'`, and samples outcome with server-side `secureRandomInt`. It does not import or consume `src/market-data.js`. Market/outcome source separation is confirmed at source level.
- The main source therefore has a canonical API-symbol contract that production D1 0028 cannot accept, while the Koin visual feed itself remains unavailable. Provider account entitlement, external display/redistribution rights and live per-symbol freshness remain BELUM DIKETAHUI.

## Candidate release hardening and CI

- PR #170 remains OPEN / DRAFT / unmerged.
- Candidate commit `0196b267925fd8f667cf8b420d77ff3f8facb297` changes only `.github/workflows/deploy.yml` and `tests/deploy-release-gate.test.mjs`.
- The deploy job now has `actions: read` and performs a production-environment protection check inside the protected deployment job before Cloudflare credentials, Worker deployment or D1 migration. It requires a non-empty `required_reviewers` rule and `prevent_self_review=true`.
- Prior exact-head run #5017: validate job PASS, 517 passed / 0 failed / 1 skipped; PR-only environment preflight failed HTTP 404; production deployment job SKIPPED.
- New exact-head run #5024 for commit `0196b267...` was IN_PROGRESS at evidence capture: local migration setup passed and `npm run check && npm test` was running; environment preflight still failed HTTP 404. No PASS is claimed for #5024 yet.
- PR #170 formal review count remains 0. No deployment was triggered.

## Backup / restore evidence

- D1 Time Travel bookmark is available: `000003c8-00000000-00005150-a5c0f6512ec466aaba99ea65f973e7f9`.
- Cloudflare subscription lookup returned HTTP 403 because the connected token lacks `billing:read`. Actual plan and retention window remain BELUM DIKETAHUI. Current Cloudflare documentation states 7-day retention on Workers Free and 30-day retention on Workers Paid; this does not identify the connected account's actual plan. No live production restore was run.
- Official references: https://developers.cloudflare.com/d1/reference/time-travel/ and https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments

## Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical blockers remain: production D1 schema parity (canonical symbols, 50,000 cap, Global seed and batch retirement guards); Owner credentials/guard/assignment/auth_epoch; Koin market feed and provider rights/freshness; GitHub production environment protection and independent formal review; actual Time Travel retention; live restore/rollback and live acceptance.

## Production boundary

No public/auth page, production Worker, D1 schema/data, binding, secret, domain, traffic, user, balance, ledger, round, outcome, settlement or payment state changed. All production D1 operations were read-only; `rows_written=0`, `changed_db=false`.


## Official Twelve Data rights recheck — 2026-12-30

- Individual plans are internal-use only; app/site customer display requires a business plan.
- Venture/Enterprise allow external display; Enterprise+ permits redistribution. Terms require explicit authorization for external display/redistribution and the business pricing page requires additional approval for non-US market data.
- No qualifying business plan, dataset add-on, exchange approval or written redistribution agreement is evidenced for BINER. No provider key or integration was added.
- Sources: https://twelvedata.com/pricing ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/terms ; https://twelvedata.com/pricing-business


## Owner bootstrap source contract recheck — 2026-12-30

- `src/index.js` uses `OWNER_USERNAME` + `OWNER_PASSWORD` for direct Owner login and requires `BINER_BOOTSTRAP_KEY` (64 hex characters / 256-bit) for first claim. Once an Owner exists, direct credentials are required for subsequent login/recovery.
- `scripts/check-owner-secrets.mjs` confirms the exact three secret names. Current Worker secret metadata has none of them; production Owner users=0 and `owner_guard=0`.
- Source-level Owner guard and isolated Wrangler/D1 integration tests exist, but do not establish production Owner custody. Production `auth_epoch` and `admin_user_assignments` are absent while PR #170 candidate source references them.
- No credential value was accessed or written.
