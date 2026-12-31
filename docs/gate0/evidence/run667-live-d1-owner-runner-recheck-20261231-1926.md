# Run 667 — live D1 schema, Owner custody and exact-head runner retry

**Timestamp:** 2026-12-31T19:26:17+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP CRC PASS; exact SHA-256 PASS.

## Repository and deployed identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch: `audit/gate0-v11`; GitHub compare currently reports 1,986 commits ahead and 0 behind main. Keep this branch audit-only; do not merge it.
- PR #170: open, Draft, candidate HEAD `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; 199 commits ahead and 0 behind main in the exact candidate comparison. Formal review submissions returned 0.
- Cloudflare Worker `biner`: active v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; custom domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; database version `production`; 24 tables; latest applied migration 0028.

## Production D1 — read-only evidence

Cloudflare D1 API metadata and SELECT-only queries returned:

- Users by role/status: Admin/CLOSED = 1; user/ACTIVE = 5; user/CLOSED = 11. No Owner row; active Admin count = 0.
- `owner_guard` = 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches` = 0 rows each.
- `admin_user_assignments`, `auth_epoch`, and `koin_topup_orders` are absent.
- `system_control.is_paused=0`; `koin_policy_control.is_paused=0`.
- `koin_round_validate_stake_bounds` still permits up to 10,000,000 cents = 100,000.00 Koin, not the approved 50,000.00 cap.
- Existing `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject non-PROBABILITY policy/round inserts. `koin_policy_batches_no_delete` only blocks DELETE; it does not block INSERT/UPDATE. Candidate migration 0040 adds the remaining archive write guards but is not live.
- Existing settlement trigger checks winning profit component 85–95 and total multiplier 18,500–19,500 basis points, consistent with the 19 December correction. This trigger evidence does not prove the complete server-side outcome lifecycle is live.

Every D1 query was SELECT-only. Cloudflare metadata for each query showed `rows_written=0` and `changed_db=false`.

## Owner bootstrap and first-Admin seed — candidate source evidence

PR #170 candidate source contains:

- `scripts/check-owner-secrets.mjs`: checks Owner secret binding names/types and Owner singleton state; it does not need secret values for the preflight decision.
- `src/index.js` around the Owner Admin creation block (approximately lines 1115–1130): a single `DB.batch` contains Admin creation, Admin audit, idempotent Global 50.00% PROBABILITY seed, and policy audit.
- `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` around lines 1450–1641: tests first Owner claim, migration 0031 applied without an active Admin, failed first-Admin audit rollback, successful first Admin provisioning, Global 50.00% seed/audit, duplicate rejection, and no duplicate Global policy after a second Admin.
- These are source/test artifacts only; the current exact-head CI/Owner QA rerun did not execute, so no new PASS is claimed.

Live Worker secret metadata names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read or changed.

## Exact-head QA retry

GitHub accepted rerun requests for the failed jobs in:

- [Biner CI #52916636429](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52916636429), new validation job `163985570355`.
- [G0-537 #52916630320](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52916630320), new job `163985583560`.
- [Production snapshot restore #52916630321](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52916630321), new job `163985581018`.

All three reruns completed with failure before steps. Step retrieval returned an empty array; job-log retrieval returned no content. Therefore candidate tests, Owner acceptance, snapshot export, isolated restore and rollback rehearsal did not run. Biner CI deployment job remained SKIPPED.

Main push CI #52756784966 was independently rechecked: SUCCESS; validate job ran the full local D1 migration and source/regression tests, with 419/419 passed, 0 failed, 0 skipped. Deployment job SKIPPED. This does not substitute for PR #170 exact-head acceptance.

GitHub Status recorded the Actions runner start-delay incident as resolved at 2026-12-31 00:19 UTC. The subsequent BINER reruns still failed before steps; the repository/account-specific cause remains BELUM DIKETAHUI. Official incident: https://www.githubstatus.com/?today=.

## Backup and restore boundary

D1 Time Travel returned a current bookmark and a bookmark for `2026-12-08T17:00:00Z`. This proves bookmark availability only. Cloudflare documents the restore endpoint as destructive/in-place; no restore was called against production. Retention tier and successful restored-clone integrity remain BELUM DIKETAHUI. Official docs:

- https://developers.cloudflare.com/d1/reference/time-travel/
- https://developers.cloudflare.com/api/d1/time-travel/methods/restore/

## Decision and production boundary

**GATE 0: NO-GO.** Owner custody, active Admin, production migration parity, 50,000 Koin stake cap, complete BATCH_QUOTA retirement, exact-head QA, restore/rollback, market entitlement/coverage, and live acceptance remain unresolved.

No production Worker deployment, D1 migration/write, secret/binding change, user provisioning, balance/ledger/round/settlement mutation, or public/auth page change occurred. No restore was invoked.


## Run 667 addendum — Market Reference source and provider terms (2026-12-31)

- Main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`: 5-second cache, 60-second max stale, legacy PAXG/BTC/ETH/BNB/SOL/XRP base list and 24-hour ticker values from Kraken/Binance/CoinGecko.
- Main `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34`: Member home around line 4994 displays BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as static placeholders; authenticated Member refresh around line 4034 skips market fetch when `state.user` exists; Member page allowlist around line 5277 excludes legacy trade pages.
- Main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81`: GET `/api/market` around line 578 returns the legacy ticker snapshot.
- Main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: no market/price/ticker/quote references in the 556-line source file.
- Provider rights rechecked against official terms: Twelve Data requires an eligible business tier/add-on or written agreement for external display; Binance Public Data datasets are CC BY-NC-SA 4.0 and commercial dataset use requires written enterprise licensing; CoinGecko prohibits API use for or to promote gambling and BINER's contractual classification is unresolved; Kraken requires prior permission for certain non-personal commercial market-data use. Actual BINER entitlements remain BELUM DIKETAHUI.
- Sources: https://twelvedata.com/terms ; https://twelvedata.com/pricing-business ; https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf ; https://www.coingecko.com/en/api_terms ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/.
- Result: Market Reference FAIL / BELUM DIKETAHUI. The feed is not wired into authenticated Member UI; no market data source code or production resources were changed.
