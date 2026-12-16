# BINER Gate 0 — Run 188 evidence

## Run 188 — live Cloudflare snapshot and Member-only deployment audit — 2026-12-15T00:36:46.563+07:00

## Authoritative package
- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`).
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: `testzip() = null`; 64 entries. README is under archive root folder `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; active decision/master/spec documents are under `00_PANDUAN/`. No `99_ARSIP_NON_AKTIF` content used.

## Repository and deployment identity
- Current `main`: `5f842acb635bfcfadb3ad4579ecd6707cc470eda` (Member phase-1 visual commit).
- Audit branch before this evidence update: `d1ad2a33283a8c9eb69eea7351892d20cc377e8e`.
- Worker: `biner`, active version **75** `6861f2a1-6607-40e0-b315-1f06d3030faa`, deployment `8de6d76d-06dc-463e-8b1c-faf5c343a43b`, 100% traffic. Deployment created `2026-12-14T17:32:11.800539Z`.
- GitHub Actions #980 pushed from `main` commit `5f842acb...`; validate and production deploy jobs succeeded. Deploy log records version 75 upload.
- Existing custom domain `biner.my.id` and `biner.premiumdigital-id.workers.dev` are enabled. Existing D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active Worker version 75 bindings list only secret names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner bootstrap credential/key name appears in deployed version metadata. Values were not read or recorded.

## Read-only production D1 snapshot
- Queries used only `SELECT` and `SELECT ... FROM pragma_table_info(...)`; no DDL/DML, migrations, or backup export executed by this run.
- Inventory: **19 tables, 23 indexes, 15 triggers**.
- Applied migrations: **22**; latest id/name `22 / 0022_dipay_qris_invoices.sql`; latest applied timestamp `2026-12-09 03:28:10`.
- Relevant tables include `users`, `sessions`, `auth_identities`, `owner_guard`, `auth_attempts`, `audit_logs`, `system_control`, `wallets`, `ledger`, `positions`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `idempotency_requests`, `user_notifications`.
- `wallets` schema has integer `available_units` and `locked_units`; `ledger` has integer `available_delta` and `locked_delta`. The unit scaling and authoritative balance derivation remain **BELUM DIKETAHUI**.
- Aggregate-only query of `wallets`: BTC=3, ETH=3, HT=3, IDR=3, TEST=3, USDT=3 rows. No Koin asset row. Classification of the three `TEST` rows is **BELUM DIKETAHUI**; they are not accepted as Koin fixtures or balances.
- Aggregate-only query of `ledger` returned zero rows. This does not establish intended ledger semantics or recovery behavior.
- D1 query metadata: `rows_written=0`, `changed_db=false`, database size `319488` bytes. All inspected D1 query batches reported no writes.

## Live API and source findings
- Browser Rendering `GET https://biner.my.id/`: HTTP 200, title `Biner | BINER`, final URL unchanged, content type `text/html; charset=utf-8`.
- Browser Rendering `GET https://biner.my.id/api/health`: HTTP 200; body reports `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`.
- Source `src/index.js` is identical between deployed commit `4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f` and current main `5f842acb...` (blob `7223896e...`). `/api/config` reports rounds disabled and both GLOBAL/PER_USER Winrate not configured. No Koin round/balance/settlement/Winrate API route exists in this source.
- Member UI functions in current `src/ui.js`: Home 4590, Arena 4604, active round 4638, log 4642, statistics 4648, Koin bag 4660, profile 4671, notifications 4686, help 4695. `refresh()` at 3836 loads only `/api/notifications` and `/api/auth/me`; Koin views remain local preview/empty states and confirm remains disabled.
- Market source `src/market-data.js` uses Binance/Kraken with CoinGecko fallback; required bases are PAXG/BTC/ETH/BNB/SOL/XRP, GOLD maps to PAXG, and EUR/USD is absent. Supported intervals omit 30m. Ticker TTL is 5s and max stale is 60s. This legacy market feed is not a Koin outcome source.

## Member visual commit discrepancy
- Main commit `5f842acb...` changes `src/ui.js` plus tests and deploy workflow. Public view function bodies `publicLandingView()` and `authView()` are byte-identical to the v74 deployed source; `src/index.js`, `src/public-shell.js`, `src/legal-pages.js`, and all static asset maps are also identical. New CSS is scoped to `body.user-portal-active`.
- However, current main changes bottom navigation to `Home → Arena → Log → Profil`, and the tests were changed to assert that order. The authoritative ZIP Home mockup `09_MOCKUP_REFERENSI/01_Layar_Utama/01_Beranda_Gim.png` shows `Beranda → Log → Arena → Profil`. The Home label/order is therefore a documented acceptance mismatch. This run records it; no code correction is made before Gate 0 GO.

## Public screenshot evidence
- Captured v75 public landing at `2026-12-15T00:33:57.531+07:00`, viewport 390×844 CSS px, DPR 1, Chrome 152, JPEG quality 60, 18,044 decoded bytes.
- Screenshot (base64 text): `docs/gate0/evidence/public/home-v75-390x844-20261215.jpeg.base64`.
- Metadata: `docs/gate0/evidence/public/home-v75-390x844-20261215.json`.
- SHA-256 of decoded JPEG: `9af49f36f226adb8709935e7486aafe4cdecac44c9cd53f5e8abe6125606702c`. File was fetched back from GitHub and independently rehashed in this run; hash matched. The SHA-256 implementation also passed the standard `abc` test vector.
- Other public routes were not freshly rechecked in this run because Browser Rendering rate-limited subsequent calls; the old v65 38-route smoke evidence is historical/stale. Pixel/SSIM comparison was not run.

## QA and release blockers
- Main Actions #980: `npm run check` and `npm test` passed; 294/294 tests, 0 failures; production deployment succeeded to Worker v75.
- Production D1 backup/restore workflow #2 failed at `wrangler d1 export biner-db --remote` before snapshot creation, with Cloudflare authentication error code 10000. Restore, candidate migration, and acceptance steps were skipped. CLI log also reports membership-role lookup unavailable; exact token permission fix is **BELUM DIKETAHUI**. No production D1 write occurred.
- Current PR #62 Owner Guard candidate remains draft/open, head `20ffae0f7cafa7621c29cccd748098f1266bd6c7`, with no review records. It is not merged or deployed.
- Repository rulesets API returned an empty list; direct branch-protection endpoint was not readable through the current connector (403), so current branch-protection state is **BELUM DIKETAHUI**.

## Production change statement
- Worker changed from v74 to v75 due the owner-pushed main commit and its automatic deployment, not from the audit branch. This is a Member-only visual change; no public/auth function body or public shell/legal/asset source changed.
- D1 schema/data, balances, ledger, rounds, settlements, and users were not changed by this run. All inspected D1 statements were read-only with `rows_written=0` and `changed_db=false`.
- Gate 0 remains **NO-GO**.


## Live API and public-route addendum — 2026-12-15T00:40+07:00

- Live Browser Rendering `GET /api/config`: HTTP 200, `application/json`. Body confirms `mode=KOIN_PREVIEW`, `legacyFeatures=DISABLED`, `realExecution=false`, Koin Engine `NOT_CONFIGURED`, initial provisioning 0 / ADMIN_MANUAL, min/max per round 100/50,000, precision 2, durations 15/30/45/60/300 seconds, GLOBAL and PER_USER Winrate both `NOT_CONFIGURED`, rounds disabled.
- Live Browser Rendering `GET /api/market`: HTTP 200, `application/json`; current source Kraken, `isLive=true`, `stale=false`, updated `2026-12-14T17:40:14.821Z`. Returned symbols are PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT and USDT. No EUR/USD; PAXG is the legacy gold proxy.
- A fresh Browser Rendering navigation to `/privacy` was rate-limited by the Browser Rendering API (HTTP 429 / retry-after 10 seconds). This is a tooling rate limit, not an origin HTTP result. `/privacy` status remains BELUM DIKETAHUI for v75.
- Cloudflare D1 official Time Travel documentation: https://developers.cloudflare.com/d1/reference/time-travel/ . It documents restore up to 30 days on Workers Paid or 7 days on Workers Free; Time Travel does not currently clone/fork a database. A restore can be undone by restoring the previous bookmark. The current account plan, current database bookmark, and a safe isolated restore are not verified. The production export workflow still failed before snapshot creation with API auth code 10000.
- Pixel-diff attempt using the historical v65 and current v75 base64 screenshots did not complete because Browser Rendering image decoding returned an image-load event. Pixel/SSIM remains NOT RUN; both screenshot artifacts and decoded-byte hashes are retained.


## Additional public route check — 2026-12-15T00:42+07:00

- Browser Rendering navigation to `https://biner.my.id/terms` returned HTTP 200, title `Syarat dan Ketentuan | BINER`, final URL unchanged, and `text/html; charset=utf-8` (HTML 19,794 characters).
- This is one additional fresh v75 route result. `/privacy` remains unverified after a prior Browser Rendering API 429; other aliases, manifest, favicon, auth shell routes, and the complete asset list remain to be checked.


## Additional public route check — privacy (2026-12-15T00:44+07:00)

- Browser Rendering navigation to `https://biner.my.id/privacy` returned HTTP 200, title `Kebijakan Privasi | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML 19,368 characters.


## Additional public route check — privacy-policy alias (2026-12-15T00:45+07:00)

- Browser Rendering navigation to `https://biner.my.id/privacy-policy` returned HTTP 200, title `Kebijakan Privasi | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML 19,368 characters.


## Additional public route check — terms-of-service alias (2026-12-15T00:46+07:00)

- Browser Rendering navigation to `https://biner.my.id/terms-of-service` returned HTTP 200, title `Syarat dan Ketentuan | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML 19,794 characters.


## Additional public route check — index.html (2026-12-15T00:47+07:00)

- Browser Rendering navigation to `https://biner.my.id/index.html` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML 22,621 characters.


## Additional public asset check — PWA manifest (2026-12-15T00:48+07:00)

- Browser Rendering navigation to `/manifest.webmanifest` returned HTTP 200, content type `application/manifest+json`. Manifest declares `name=Biner`, `short_name=BINER`, `start_url=/`, `display=standalone`, background/theme `#0a1020`, and icon `/brand/biner-favicon.webp` (96×96 WebP).


## Additional public asset check — manifest icon (2026-12-15T00:49+07:00)

- Manifest icon `/brand/biner-favicon.webp` returned HTTP 200 with content type `image/webp`; browser-rendered image document body length 446 characters.


## Additional auth-shell route check — admin/login (2026-12-15T00:50+07:00)

- Browser Rendering navigation to `/admin/login` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML 22,612 characters. No credentials were entered.


## Additional auth-shell route check — owner/login (2026-12-15T00:51+07:00)

- Browser Rendering navigation to `/owner/login` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML 22,626 characters. No credentials were entered.


## Additional auth-shell route check — admin path (2026-12-15T00:52+07:00)

- Browser Rendering navigation to `/admin` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML 22,632 characters. No login attempt or credentials were used.
- A subsequent `/owner` navigation was rate-limited at the Browser Rendering API layer (HTTP 429); origin status remains BELUM DIKETAHUI for that path.


## Additional auth-shell route check — owner path (2026-12-15T00:53+07:00)

- Browser Rendering navigation to `/owner` returned HTTP 200, title `Owner Login | Biner`, final URL unchanged, `text/html; charset=utf-8`, HTML 22,618 characters. No credentials were entered.


## Additional public asset check — favicon alias (2026-12-15T00:54+07:00)

- Browser Rendering navigation to `/favicon.svg` completed with HTTP 200 and final URL `/brand/biner-favicon.webp`, content type `image/webp`; this is an alias/redirect to the manifest icon.


## Additional brand asset check — official BINER logo (2026-12-15T00:55+07:00)

- Browser Rendering navigation to `/brand/biner-logo-dark.webp` returned HTTP 200 with content type `image/webp`. The static brand asset map also contains dark/light and wide logo variants.
