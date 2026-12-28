# Run 592 — current production parity, market rights and restore rehearsal

**Task ID:** G0-592-BIQUOTE-UPSTREAM-DATA-RIGHTS-AND-EXACT-SYMBOL-MAPPING-REVALIDATION-001  
**Timestamp:** 2026-12-29T02:30:38+07:00 Asia/Jakarta  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package verification:** ZIP integrity PASS; manifest 64/64 files verified.

## Repository and production identity

- Existing repository `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch `audit/gate0-v11`; pre-run head `467754531bc786e36bd81279c7d9d9f65cbd1e42`; restore-trigger commit `09ce527fed6f7df55f9f10486eebd3068c8dddf2`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; latest migration 0028.
- Worker custom domain `biner.my.id` is attached and enabled. Secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; no values read and no Owner credential binding.

## Production D1

- Account status aggregate: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; Owner=0; active Admin=0.
- owner_guard=0; admin_user_assignments absent; auth_epoch absent from users and sessions.
- Koin accounts/admin operations/ledger/rounds/policy versions/policy audit/policy batches all have 0 rows. Both pause controls are unpaused; no effective Global policy exists.
- Actual koin_rounds table allows only historical .vxc symbols. Stake trigger remains 100.00–100,000.00 Koin. Table CHECK includes BATCH_QUOTA. Policy/round probability-only triggers exist, but batch INSERT/UPDATE retirement guards are absent.
- Production migration head 0028; migrations 0029–0033 on main are not live. Migration 0031's Global seed requires an active Admin/Owner actor; none exists.
- SELECT/schema metadata only; rows_written=0; changed_db=false.

## Current-main source

- `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: profit component 85–95 inclusive; total multiplier 18,500–19,500 bp; secure server-side selection; stake 100.00–50,000.00 Koin; no market data input to outcome.
- `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`: Koin data loader fetches policy/account/rounds/ledger only; home and Arena show unavailable-feed placeholders; disclosure is not the exact required sentence; Top Up remains disabled.
- `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`: legacy GET /api/market remains separate from Koin API.
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: legacy provider and symbols/timeframes, not the four-symbol Koin feed.

## Biquote rights and symbol mapping

- Biquote's public crypto catalogue lists BTCUSDT and ETHUSDT with BTC/USDT and ETH/USDT labels. This confirms catalogue entries, not live API availability or current per-symbol source. Docs examples still use BTCUSD/ETHUSD. XAUUSD/EURUSD appear in docs examples and active-symbol sample.
- API docs: https://api.biquote.io/docs/ ; terms: https://api.biquote.io/terms.html (last updated 30 September 2026); crypto catalogue: https://api.biquote.io/crypto.
- API docs state no key for read endpoints, open CORS, 15,000 requests/minute/IP, 429 Retry-After=60, 503 Retry-After, 404 unknown/no quote over seven days, and strict allowStale=false 404 when quote age exceeds five minutes. Tick freshness fields: UTC timestamp, marketState, stale, quoteAgeSeconds, lastQuoteAt. OHLC supports 1m/5m/15m/30m/1h. SignalR has no sequence numbers; reconnect requires re-subscribe and history gap-fill.
- Biquote terms permit in-product display/cache only to the extent Biquote can grant rights, prohibit raw-feed redistribution/sublicensing, state upstream terms may apply, and provide no SLA. Current docs sample /api/active shows ScoreCM.com for EURUSD/XAUUSD; another sample shows arwenprime.com. These are examples, not a fresh live per-symbol response. Symbol metadata source is separately described as MT5/MATRIKS.
- ScoreCM Terms §8.4 requires prior written consent for republishing/distributing/reproducing/disclosing content from its Electronic Systems: https://www.scorecm.com/en/company/legal-documents/terms-and-conditions. Current live source and BINER-specific permission are not established; ScoreCM applicability and rights remain BELUM DIKETAHUI per symbol.
- Direct API endpoints were inaccessible through the web reader; live quote availability/source not confirmed.

## CI and restore

- PR #170: OPEN/DRAFT/UNMERGED; candidate head `8ccf8b4d41fba21bc86197e6fb78c3286d29a887`; formal reviews 0. CI #4734: 498 passed, 0 failed, 1 skipped; deploy skipped.
- Audit-head CI #4771: 442 passed, 0 failed, 0 skipped; deploy skipped.
- Run 592 trigger commit `09ce527fed6f7df55f9f10486eebd3068c8dddf2` triggered restore #929 / `52369980986` and CI #4772 / `52369980811`. At capture, production export, isolated local restore/migrations and verifier had passed; source/regression suites were still running.

## Decision

**Gate 0 remains NO-GO.** Production parity, Owner/active Admin bootstrap, exact per-symbol upstream rights, Koin market integration/failure handling, exact disclosure, public baseline comparison, independent review and final restore/rollback acceptance remain open.

Production public pages, auth pages, Worker, D1, balances, ledger, rounds, settlements, users, secrets, bindings, domain and traffic were not changed.

## Final completion addendum — 2026-12-29

- Restore workflow #929 / run `52369980986` completed SUCCESS. Production export was read-only; snapshot restore and migrations through 0033 ran only on isolated local D1; integrity and foreign-key checks passed; canonical symbols, 50,000.00 Koin cap and BATCH_QUOTA write retirement passed; temporary snapshot files were removed.
- Restore verifier reported `GLOBAL_WINRATE_SEED_50: NO_ACTIVE_PRIVILEGED_ACTOR`, `GLOBAL_POLICY_STATE: NOT_CONFIGURED`, `GLOBAL_POLICY_ROWS: 0`, `ACTIVE_GLOBAL_POLICY_ROWS: 0`. This is the confirmed Owner/active Admin bootstrap blocker.
- Restore suite: 422 passed, 0 failed. Audit branch CI #4772 / run `52369980811`: source pack, `npm run check`, `npm test`; 442 passed, 0 failed, 0 skipped; deployment skipped.
- Production D1, Worker, balances, ledger, rounds, settlements, users, secrets, bindings, domain and public/auth pages remained unchanged.
