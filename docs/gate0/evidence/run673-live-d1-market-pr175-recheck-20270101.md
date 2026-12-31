# Run 673 — live D1, Worker, Market Reference and PR #175 recheck

**Task ID:** `G0-673-LIVE-D1-MARKET-PR175-RECHECK-001`  
**Timestamp:** 2027-01-01T01:31:17+07:00 (Asia/Jakarta)  
**Mode:** production metadata + SELECT/PRAGMA only; isolated Node policy test. No production writes.

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP extracted successfully; embedded manifest verified **64/64** file byte-length and SHA-256 entries.
- Root README remains the package authority. BOS's 19 December correction supersedes only the ZIP's old profit range: r=0.85–0.95 inclusive, step 0.01; total return 1.85x–1.95x including stake. PROBABILITY only; BATCH_QUOTA retired; Koin remains non-cash with no IDR conversion; Top Up disabled.

## Repository and branch identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`
- Existing audit branch pre-run HEAD: `927d17cf9a46af642b8552f00ec5d9297676b4f7`
- Compare `main...audit/gate0-v11`: 2,069 commits ahead, 0 behind. Keep audit-only; do not merge this aggregate branch.
- PR #127 is merged and contains the current product reconciliation. PR #170 remains Draft at `6e71ff09bbf31cba2a3dacb3bb543d03a45d0573`. PR #175 remains Draft at `b09962dce1d34280b48cc515e50d8fed7310fb2a`.

## Cloudflare production identity

- Account: existing Primary account; no new resource.
- Worker: `biner`, version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100%** traffic, created 2026-12-15T04:30:16.168586Z.
- Custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Production D1 read-only findings

- `d1_migrations` latest row: ID 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11. Migrations 0031/0032 and later candidate migrations are not live.
- `sqlite_master` returned 26 table entries, including internal `_cf_KV` and `sqlite_sequence`; 24 are application tables.
- User aggregate only: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No Owner row; `owner_guard`=0.
- Koin rows: `koin_accounts`=0, `koin_ledger`=0, `koin_rounds`=0, `koin_policy_versions`=0, `koin_policy_audit`=0, `koin_policy_batches`=0, `koin_admin_operations`=0.
- `admin_user_assignments` is absent. Prior Run 671 schema evidence remains applicable: `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Existing policy INSERT trigger rejects new non-PROBABILITY Global rows and Per User batch fields. Round INSERT trigger rejects new BATCH_QUOTA rounds and client payout fields. Legacy `koin_policy_batches` has only a no-delete trigger; INSERT/UPDATE retirement guards are absent.
- Live stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum. Settlement trigger retains the approved 85–95 profit and 18,500–19,500 total multiplier bounds.
- All D1 statements were SELECT/PRAGMA only. Every result reported `rows_written=0`, `changes=0`, `changed_db=false`.

## PROBABILITY-only resolver defect and candidate

- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` does not validate the selected Global row's `distribution_mode` or `batch_size` before returning a synthetic `distributionMode: 'PROBABILITY'`.
- Current main test blob `2ea4090bf5839392f106525d2eec8a2e2099552f` used a historical GLOBAL BATCH_QUOTA row in the valid fallback/override fixture.
- PR #175 adds a fail-closed check: accept only `distribution_mode='PROBABILITY'` with `batch_size IS NULL`; otherwise return `GLOBAL_POLICY_MODE_RETIRED`. It also tests legacy BATCH_QUOTA and PROBABILITY with non-null batch_size.
- Local Node v22.16.0 source-level harness: **5/5 PASS** — legacy BATCH_QUOTA rejected; non-null batch_size rejected; valid Global accepted; valid Per User override retained; GLOBAL pause blocks Per User. This is a focused synthetic harness, not full repository CI.
- Exact PR #175 Biner CI run `53009304401` (run 5693) still failed before runner assignment after two accepted rerun requests. Latest validate job `164163254107` had no steps and no logs URL; log retrieval returned 404 `BlobNotFound`. Deploy job was skipped. No exact-head test suite ran; no CI PASS is claimed.

## Market Reference source and rights

- Main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` uses Kraken, Binance and CoinGecko fallback providers for PAXG/BTC/ETH/BNB/SOL/XRP 24-hour ticker data. Cache TTL is 5 seconds; maximum stale cache is 60 seconds. No approved timeframe feed exists in this module.
- Main `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as placeholders. Authenticated Member refresh skips the `/api/market` fetch. Required four-symbol/five-timeframe feed and loading/stale/disconnect states are not accepted.
- Official terms reviewed:
  - Twelve Data: https://twelvedata.com/terms and https://twelvedata.com/pricing-business — external display depends on qualifying tier/add-on or written agreement and exchange licensing.
  - Kraken API guidance: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ — prior permission is required for certain non-personal commercial uses of public market data.
  - Binance Public Data terms: https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md — commercial use requires a separate written enterprise licence.
  - CoinGecko API terms: https://www.coingecko.com/en/api_terms — API use for or to promote gambling is prohibited; BINER's classification under that clause is BELUM DIKETAHUI.
- No provider entitlement, exchange permission or written licence evidence was found in the repository context. Market Reference remains a critical NO-GO item.

## Public and release evidence

- Accepted Run 655 public baseline remains the latest accepted baseline; this run did not capture new screenshots. Direct web-reader access to `https://biner.my.id` was unavailable and the container DNS probe failed, so no new HTTP status is inferred.
- Main CI's previously recorded 419/419 PASS remains historical evidence only; it was not rerun in this turn.
- No production Worker, D1, binding, secret, public/auth page, user, balance, ledger, round, settlement, or traffic changed.

## Next exact task

`G0-674-OWNER-ASSIGNMENT-AND-RESTORE-WORKFLOW-SOURCE-REVIEW-001` — inspect current PR #170 Owner/auth-generation/Admin-assignment and restore workflow against main; continue isolated local QA while exact-head runner dispatch remains unavailable. Retry PR #175 exact-head CI only when a runner is actually assigned.
