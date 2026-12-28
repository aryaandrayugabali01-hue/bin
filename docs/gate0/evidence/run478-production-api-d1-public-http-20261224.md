# Run 478 — Production API, D1 parity and public HTTP baseline

**Timestamp:** 2026-12-24T11:37:44.481Z (2026-12-24T18:37:44.481+07:00 Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive verification:** SHA-256 match; ZIP integrity PASS.  
**Repository:** `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch parent `622aeed6248d80d3c424ab284ec13c505ddcaf37`.

## Cloudflare identity

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; deployment created 2026-12-15T04:30:16.168586Z.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production.
- Zone `biner.my.id`: active, not paused; proxied AAAA `100::`.

## Public/auth HTTP smoke

Cloudflare Browser Rendering / Playwright observed:

| Route | Result | Content type |
|---|---:|---|
| `/` | 200 | text/html |
| `/index.html` | 200 | text/html |
| `/privacy` | 200 | text/html |
| `/privacy-policy` | 200 | text/html |
| `/terms` | 200 | text/html |
| `/terms-of-service` | 200 | text/html |
| `/admin` | 200 | text/html |
| `/owner` | 200 | text/html |
| `/admin/login` | 200 | text/html |
| `/owner/login` | 200 | text/html |
| `/favicon.svg` | 200 final → /brand/biner-favicon.webp | image/webp |
| `/manifest.webmanifest` | 200 | application/manifest+json |
| `/mou/{uuid}` | 410 | text/plain |
| `/not-found` | 404 | application/json |

- `GET /api/health`: 200; KOIN_PREVIEW, Koin engine READY, Admin Winrate NOT_CONFIGURED.
- `GET /api/config`: 200; deployed maximumPerRound=100000, rounds.enabled=false, Top Up DISABLED, initialProvisioning=0.
- `GET /api/market`: 200; Kraken, live=true, stale=false, updatedAt=2026-12-24T11:31:47.639Z. Response preview includes PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT and XRPUSDT; full list not captured.

## Screenshot boundary

- Homepage 390×844 full-page PNG captured and visually inspected; 448,401 bytes; SHA-256 `e42d0e0034f8c81c9c389fd2313a8eec89a545a085b19ad89fc04e7dda6f4446`. The binary was not persisted into the repository.
- Six screenshots were generated in memory: home 390×844, home 1440×900, privacy 390×844, terms 390×844, Admin login 390×844, Owner login 390×844. Their binary payloads were not persisted before rate limiting.
- Browser-rendering script endpoint then returned HTTP 429 with a 44,702-second retry window. No further browser-rendering request was attempted. Remaining screenshot hashes/assets are BELUM DIKETAHUI.
- Future comparison must use identical viewport, emulation, device scale factor and full-page mode. No before/after comparison is claimed.

## Production D1

- Migration head 0028; 24 application tables.
- 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner; owner_guard rows 0.
- admin_user_assignments absent; users.auth_epoch and sessions.auth_epoch absent.
- Koin accounts, ledger, rounds, policy versions, policy audit and batch rows all zero.
- Legacy wallets has 18 rows; legacy ledger, deposits, withdrawals and exchange trades each have zero rows. No wallet amounts or personal records were selected.
- D1 reads only: rows_written=0; changed_db=false.
- Stake trigger still permits 100,000.00 Koin; approved cap is 50,000.00, migration 0032 pending.
- Batch table has only no-delete guard; insert/update retirement triggers absent, migration 0033 pending.
- Policy/round triggers enforce PROBABILITY-only and 1.85x–1.95x total payout snapshot; canonical-symbol migration 0030 and Global 50% seed 0031 are pending.

## Decision

**Gate 0 NO-GO.** Public HTTP baseline is evidenced; screenshot binary persistence is partial. Production parity, Owner/auth isolation, canonical market contract/licensing, live Koin acceptance and rollback approval remain critical.

No public page, Worker, D1, balance, ledger, round, settlement, user, secret, domain, binding or traffic was changed.
