# Run 527 — Public route smoke and production parity

**Timestamp:** 2026-12-26T16:31:19.359+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** PASS (`unzip -t`; no errors)

## 1. Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch at run start: `audit/gate0-v11`, HEAD `7d4a5f9ef80d05770e0e737bfbb0cbe2f76d8b60`.
- Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Domain: `https://biner.my.id`.
- Worker binding: `DB` → `biner-db`, D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker secret names observed only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Secret values were not read.
- Mode: production read-only inspection; audit-branch documentation only.

## 2. Fresh public route HTTP smoke

Capture method: Cloudflare Browser Run custom Playwright script; direct production URL navigation; `page.goto` with `waitUntil: domcontentloaded`; record response status, final URL and page title.

| Route | HTTP | Final URL / result |
|---|---:|---|
| `/` | 200 | Same URL; `Biner | BINER` |
| `/index.html` | 200 | Same URL |
| `/admin` | 200 | Same URL |
| `/owner` | 200 | Same URL |
| `/admin/login` | 200 | Same URL; hydrated selector check later confirmed title `Admin Login | Biner` and one password input |
| `/owner/login` | 200 | Same URL; route HTTP status only in this batch |
| `/privacy` | 200 | Same URL; `Kebijakan Privasi | BINER` |
| `/privacy-policy` | 200 | Same URL; `Kebijakan Privasi | BINER` |
| `/terms` | 200 | Same URL; `Syarat dan Ketentuan | BINER` |
| `/terms-of-service` | 200 | Same URL; `Syarat dan Ketentuan | BINER` |
| `/favicon.svg` | 200 | Redirects to `/brand/biner-favicon.webp` |
| `/manifest.webmanifest` | 200 | Same URL |
| `/robots.txt` | 200 | Same URL |
| `/sitemap.xml` | 404 | No sitemap response |
| `/mou/00000000-0000-0000-0000-000000000000` | 410 | Retired route |
| `/api/health` | 200 | Public health endpoint |
| `/api/config` | 200 | Public config endpoint |
| `/api/market` | 200 | Public market endpoint |

The 404 sitemap and 410 retired MOU route are recorded baseline behavior, not regressions inferred from this run. Query-auth states `/?auth=login` and `/?auth=register` were not exercised in this batch. Existing Run 465 evidence for the 22 source-declared static assets remains historical; this run did not re-fetch each asset.

A fresh Admin Login selector check succeeded after hydration: title `Admin Login | Biner`, one password input. The PNG response was returned by Browser Run but no screenshot artifact was persisted to GitHub in this run. A subsequent screenshot retry was rate-limited by Browser Run (HTTP 429); this is a control-plane limit, not an origin response. Route HTTP checks above completed successfully.

## 3. Fresh production D1 read-only audit

D1 Studio listed 24 application tables. SELECT/PRAGMA evidence:

- Applied migration head: `0028_winrate_multiplier_contract.sql` (migration ID 28, applied 2026-12-15 04:30:11).
- Users: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner.
- `owner_guard`: 0 rows.
- `admin_user_assignments`: table absent.
- `users.auth_epoch`: column absent.
- `sessions.auth_epoch`: column absent.
- Legacy `wallets`: 18 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`: 0 rows each.
- `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: 0 rows each.
- Global policy-control singleton: `is_paused=0`; no policy version exists.
- Production `koin_round_validate_stake_bounds` trigger still allows 10,000,000 cents = 100,000.00 Koin, not the approved 50,000.00 cap.
- Production has `koin_policy_batches_no_delete` only; INSERT/UPDATE retirement guards are absent.
- The `koin_round_probability_only` trigger rejects non-PROBABILITY/new batch references and validates payout snapshot shape; it does not replace the missing batch-table INSERT/UPDATE guards.

All production D1 queries were SELECT/PRAGMA only. D1 Studio metadata reported `rowsWritten=0`; no DDL, DML or migration was run.

## 4. Fresh CI and PR state

- Audit branch exact HEAD `7d4a5f9ef80d05770e0e737bfbb0cbe2f76d8b60`: Biner CI run `51926453447` / #3624 SUCCESS. `npm run check` and `npm test` completed; TAP reported 435 passed, 0 failed, 0 skipped. Local full migration chain passed. Production deploy job SKIPPED.
- Audit branch restore workflow run `51926453439` / #567 SKIPPED; no restore PASS is claimed for this run.
- PR #170 current head: `fc1fbe9a7cf9e47363e4160ae809b07e2fced973`; Draft/open/unmerged; formal review submissions 0; inline review threads 0.
- PR #170 CI run `51903312911` / #3471 SUCCESS: 484 passed, 0 failed, 1 skipped; deploy job SKIPPED.
- PR #170 isolated production-snapshot restore run `51903304765` / #518 SUCCESS: 485 passed, 0 failed, 0 skipped. It exported production D1 read-only, verified the 0028 snapshot, restored/applied candidate migrations in ephemeral local D1, and removed snapshot files from the runner. This is candidate QA evidence, not production migration or independent security approval.

## 5. Decision and production boundary

**Gate 0 remains NO-GO.** Public HTTP route coverage improved for the 18 routes above, but query-auth states, fresh screenshot persistence for this run, complete route/viewport matrix and remaining visual comparison are still open. Production Owner/assignment/auth_epoch parity, migration 0031–0033 parity, 50,000 Koin cap, batch write retirement, independent security review, Market Reference acceptance and production rollback/live acceptance remain unresolved.

During this run:
- Public/auth source: NO CHANGE.
- Production Worker/deployment/traffic: NO CHANGE.
- Production D1 schema/data: NO CHANGE.
- Balances, ledger, rounds, settlements and users: NO CHANGE.
- Secrets, bindings and domain: NO CHANGE.

## Run 527 follow-up — auth-state and Owner/Admin login render (2026-12-26T16:33:11.686+07:00 Asia/Jakarta)

A fresh Browser Run Playwright render check covered the public auth query states and the two privileged login routes without submitting any credentials or forms:

| Route | HTTP | Rendered state |
|---|---:|---|
| `/?auth=login` | 200 | Login form rendered; identifier text input and password input present |
| `/?auth=register` | 200 | Registration form rendered; email, password, display-name and telephone inputs present |
| `/owner/login` | 200 | `Owner Login | Biner`; username and password inputs present |
| `/admin/login` | 200 | `Admin Login | Biner`; username and password inputs present |

No form was submitted. These are render/route checks only and do not establish a valid Owner credential, successful Owner bootstrap, or role enforcement after login. Production D1 still has zero Owner users, zero `owner_guard` rows, no assignment table, and no `auth_epoch` columns. Public/auth source remains unchanged.

## Run 527 follow-up — screenshot comparison artifact and correction (2026-12-26T16:45:20.349+07:00 Asia/Jakarta)

- Gate 0 Public Screenshot Comparison workflow run #8 (`51929519655`) completed SUCCESS on audit commit `3551b024a20a5b1b70fd1b768766b1d923238659` and uploaded artifact `gate0-public-screenshot-comparison-8` (artifact ID `17904392747`, SHA-256 digest `dc6a86cddd89a3f23d8dccbb69dc8fd4c36dd628cf46c2d32c68e212fd2fa8b2`).
- `/admin/login` 1440×900: global SSIM 0.812664; local SSIM 8×8 0.946654; normalized RGB MAE 0.008194; exact-pixel ratio 0.769656; **REVIEW**. Outer-left/right regions SSIM 0.999869; differences concentrate in login card, brand/title, form controls and footer.
- `/terms` 1440×900: global/local SSIM 1.000000; MAE 0; exact-pixel ratio 1.000000; **PASS**.
- Source review: `src/ui.js` line 927 applies `.auth` animation `nx-auth-arrive` for 0.62s; `src/public-shell.js` contains the keyframes and reduced-motion rule. The auth font stack names Inter but no `@font-face`/Inter import was found. The visual difference may be renderer/font-rasterization or capture timing; this is a hypothesis, not a proven root cause. Public/auth source was not changed.
- Screenshot capture correction: the attempted Run527 PNG payloads were truncated by Browser Run response serialization (PNG IDAT declared 4096 bytes while returned files were only 3286–3289 bytes). Those incomplete artifacts were removed and are not accepted as evidence. The screenshot comparison script was restored to the validated Run523 PNG inputs; workflow #8 then passed. Browser Run now reports a 51,672-second rate-limit wait for new captures. The new Playwright CI baseline workflow is running separately with reduced-motion and font/image readiness.

## Run 527 follow-up — public baseline capture and Market Reference audit (2026-12-26T16:51:07.945+07:00 Asia/Jakarta)

Public Baseline Capture workflow #5 (run 51929817243) failed only at the browser screenshot stage: GitHub Actions Chromium received Cloudflare edge HTTP 403 for every browser-rendered route. Independent HTTP route checks passed 21/21. Screenshot summary: 17 targets attempted, 17 edge-blocked, 0 accepted site screenshots; root comparisons 0 compared / 2 blocked. Artifact gate0-public-baseline-5 ID 17905655214, SHA-256 digest 2378c7478c7ad3da8fb6406f7b0dffb0f303dedb06f1857a96284c457c8669eb.

Market Reference source audit:
- src/ui.js:5060–5075 Member Home renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as — with “Feed visual belum tersedia”; src/ui.js:5079–5090 Arena renders the same four symbols with “Market Reference belum tersedia”. No Member fetch hook calls the public market API.
- src/market-data.js:180–188 legacy snapshot bases are PAXG, BTC, ETH, BNB, SOL and XRP. src/market-data.js:196–215 maps them to USDT pairs; PAXG is a proxy, not XAU/USD. EUR/USD is absent. Ticker TTL 5 seconds, stale ceiling 60 seconds, provider timeout 5 seconds; providers Kraken → Binance → CoinGecko (src/market-data.js:299–330). Chart feed uses Binance → Kraken and 7-second request timeout; supported intervals omit 30m.
- src/index.js:129 wraps getLiveMarketSnapshot; src/index.js:598 marks /api/market?symbol=... and ?rates as retired legacy routes; src/index.js:653–658 public GET /api/market returns the legacy snapshot or HTTP 200 with marketAvailable=false when providers fail. It is not wired to Member Koin UI.
- src/koin-engine.js has no market-data import/reference. Outcome is secureRandomInt(10000) < effectiveWinrateBp; market prices do not determine outcome.
- Market Reference remains NO-GO: approved four-symbol feed, required 30m timeframe, per-symbol freshness and stale behavior, missing/disconnect/rate-limit UX and acceptance are not implemented in Member UI.

Browser Run capture endpoint separately reports a 51,672-second rate-limit wait. Earlier Run527 PNG attempts were truncated and removed; they are not accepted evidence. No production resources changed.
