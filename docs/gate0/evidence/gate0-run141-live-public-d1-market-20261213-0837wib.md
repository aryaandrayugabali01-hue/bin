# Run 141 — live public baseline, production D1, and market source revalidation

- Captured: 2026-12-13T08:37:57.499+07:00 (Asia/Jakarta); route probe: 2026-12-13T08:37:01.965+07:00.
- Task: `G0-PUBLIC-HTTP-AND-APPROVED-SCREENSHOT-141`.
- Authority reopened from Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. `unzip -t` PASS; MANIFEST.json declares 64 files and all 64 file lengths/SHA-256 values verified. Root `README.md` is the active highest authority; `99_ARSIP_NON_AKTIF` is historical only.

## Identity and deployment

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `109877939349191b5951fd765bf57c581642762e`.
- Audit branch: `audit/gate0-v11`; latest pre-report evidence commit `ccdd78c434a91176a360bf4cf0e26bda326ae57b`. Branch remains audit-only and is not merged to main.
- Worker: `biner`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; traffic 100%.
- Domain: `https://biner.my.id` custom domain to Worker `biner`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: production identity/read-only inspection; no QA account mutation, DDL, DML, migration, export, restore, or production write.
- Zone settings: SSL `full`; Always Use HTTPS `off`; HSTS `enabled=false`. No setting changed.
- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap secret name is configured; secret values were not read.

## Live public route smoke

- Cloudflare Browser Run / Playwright used the same 390×844 CSS px, DPR 1, mobile/touch viewport as the stored v65 mobile reference.
- 38 source-derived URLs checked with GET: **37 HTTP 200, 1 HTTP 410, 0 request/navigation errors**.
- The single 410 is the deliberately retired invalid-format MOU route `/mou/00000000-0000-0000-0000-000000000000`. Current `src/index.js` main blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, lines 741–742, explicitly returns 410 `Halaman MOU telah dihentikan.`; this is expected, not a route regression.
- All 22 source-defined static assets returned HTTP 200.
- Against the Run 59 manifest (Worker v50), 24/38 response-body SHA-256 values match and 14 differ. Changed bodies are limited to app-shell aliases, legal-page aliases, `/mou/{uuid}`, and `/api/health`, `/api/config`, `/api/market`. All 22 static-asset hashes match. No exact cause is assigned to the changed dynamic HTML/API bodies without a full DOM/body diff.
- Route evidence: `docs/gate0/evidence/public/public-route-smoke-run141-20261213-0837wib.json`.

## Current public screenshots

Cloudflare Browser Run / Playwright captured seven mobile/touch screenshots at 390×844 CSS px, DPR 1, and one desktop screenshot at 1440×1000 CSS px, DPR 1. All eight navigations returned HTTP 200. JPEG quality 60, viewport capture (not full-page). Exact capture timestamp is in `public-screenshot-set-run141-20261213-0840wib.json`: 2026-12-13T08:37:57.499+07:00.

| Capture | Status | Bytes | SHA-256 |
|---|---:|---:|---|
| Home mobile | 200 | 42,294 | `351524ed931708dcb1e6d9576d18646c6b93256b702ef366899a95c176fd6fbe` |
| Member login | 200 | 28,941 | `4e2e1e2e197986213620facbe79b8cfb09281383140ee52f16961c1a5343d4b8` |
| Member register | 200 | 27,257 | `5ca3faf3b23d65174fe6abf43533e72d91443f7a591e0a4c7199ff0082a92986` |
| Admin login | 200 | 21,252 | `f9c37f5f8e111eeaf2a61873df6c46b6025f80a5f65c405058f863fbe982cc4f` |
| Owner login | 200 | 19,982 | `058b4cc40a425a6fbd93a4816cacc80e1e2e5a36407ee9fb3fba8d7b2ff73ee2` |
| Privacy | 200 | 45,080 | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` |
| Terms | 200 | 43,394 | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` |
| Home desktop | 200 | 90,471 | `1e60f421baa8e62e882fc757447f7f729bf3b8b5ea464e418daae3cecb93ad6c` |

- Screenshot index: `docs/gate0/evidence/public/public-screenshot-set-run141-20261213-0840wib.json`; image artifacts are stored alongside it in `docs/gate0/evidence/public/`.
- Library search in `/biner` found 98 image files, including `biner_mockup_public.png` (152,068 bytes, created 2026-12-10), which is a design mockup, not a production capture. The Library `GATE0_PUBLIC_BASELINE.md` and repository provenance record do not identify an approved historical release screenshot with capture metadata/approval.
- Therefore the current live public baseline is now captured and route-smoked, but historical approved-reference provenance and numeric pixel-diff/SSIM remain **BELUM DIKETAHUI**. Current screenshots are not treated as historical approval.
- The public landing/auth source blocks, `src/public-shell.js`, and `src/legal-pages.js` remain unchanged per Run 140 source comparison. No public/auth source was changed in Run 141.

## Production D1 read-only snapshot

All SQL below was SELECT-only. Every D1 query reported `rows_written=0` and `changed_db=false`. No balances or personal records were selected.

- D1 metadata reports 19 application tables; `sqlite_master` enumerates 18 product/application tables plus `d1_migrations` and internal `_cf_KV` (20 rows total including the internal table).
- `d1_migrations`: 22 applied rows; latest `0022_dipay_qris_invoices.sql`.
- Production project tables include `users`, `auth_identities`, `sessions`, `wallets`, `ledger`, `positions`, `idempotency_requests`, `owner_guard`, `system_control`, `user_notifications`, `audit_logs`, `deposit_requests`, `withdrawal_requests`, and legacy trading/admin tables.
- `wallets` schema stores materialized `available_units INTEGER` and `locked_units INTEGER`, keyed by `(user_id, asset)`. Existing asset row counts: BTC 3, ETH 3, HT 3, IDR 3, TEST 3, USDT 3 (18 wallet rows). Unit scaling/precision by legacy asset remains BELUM DIKETAHUI; no wallet amount values were read.
- `ledger` has 0 rows; `positions` 0; `idempotency_requests` 0; `user_notifications` 0; `audit_logs` 10; `sessions` 3.
- `users`: 4 rows, 1 active Admin and 3 active User; no Owner. `owner_guard`: 0 rows.
- No production table name matches Koin/coin/winrate/round/reservation. No Koin account, Koin ledger, round, policy, reservation, or immutable snapshot schema exists.
- Existing wallet rows are legacy asset/IDR state, not Koin provisioning. Ledger aggregate semantics cannot be reconciled because ledger is empty; authoritative legacy balance/recovery behavior remains partly BELUM DIKETAHUI.

## API and market source revalidation

- Current main `src/index.js` blob: `7223896e43dfb229afc0d0d1e7d84a41874dbd18` (761 lines). Existing routes cover health/config/market, auth, profile, notifications, Admin and Owner. No `/api/koin/*`, round, policy, or Koin ledger endpoint is present.
- `GET /api/config` reports `mode=KOIN_PREVIEW`, `legacyFeatures=DISABLED`, `realExecution=false`, `koin.engine=NOT_CONFIGURED`, `rounds.enabled=false`, and Global/Per User Winrate `NOT_CONFIGURED`.
- Current `src/market-data.js` blob: `d1aa55fa212f58a6cef5c6bc557ee7adeda3f2bd`. Legacy providers are Kraken/Binance/CoinGecko for ticker and Binance/Kraken for chart. Current chart symbols are PAXG/BTC/ETH/BNB/SOL/XRP with GOLD→PAXG proxy; required XAU/USD and EUR/USD are absent. Current intervals include 1m/5m/15m/1H but not 30m. Koin Member renderers do not consume a Koin-specific live visual adapter or provider freshness/error states. Market data remains separate from Koin outcome; no active production Koin outcome engine exists.

## CI and release evidence

- Main Actions #667, head `109877939349191b5951fd765bf57c581642762e`: validate PASS and existing Worker deploy PASS; 284/284 tests PASS.
- PR #50 Actions #668: validate PASS, 287/287; deploy skipped.
- PR #51 Owner-bootstrap candidate Actions #669: validate PASS, 294/294; deploy skipped. PR #51 remains unmerged; production Owner bootstrap remains blocked by current-main session-cookie ordering and missing bootstrap secret.
- Local `npm run check`/`npm test` were not run in this container because GitHub DNS resolution/clone is unavailable; CI evidence above is from the exact commits.
- D1 backup/restore drill and Worker production rollback rehearsal remain unproven.

## Impact and decision

- Public pages, auth pages, production Worker version/config, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets, DNS and zone settings: **UNCHANGED**.
- No production D1 writes; `rows_written=0`; `changed_db=false`.
- Gate 0 remains **NO-GO**: historical approved screenshot provenance is unknown; Owner bootstrap production preconditions are unresolved; HSTS/Always Use HTTPS are disabled; legacy financial wallets exist; Koin API/schema/outcome engine are absent; Market Reference symbols/timeframes are incomplete; backup/restore and rollback drills are not proven.
- Next independent task: `G0-D1-BACKUP-RESTORE-READINESS-142` — verify existing D1 backup/Time Travel/restore capabilities and document a non-destructive QA-only restore plan. Do not restore or write production data.
