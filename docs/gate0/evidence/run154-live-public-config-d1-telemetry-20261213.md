# Gate 0 Run 154 — live public/config, telemetry and D1 revalidation

- Timestamp: 2026-12-13T13:36:11Z / 2026-12-13T20:36:11+07:00 (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: PASS; manifest entries 64/64, payload sizes and SHA-256 values 64/64 PASS.
- Repository: `aryaandrayugabali01-hue/bin`; main `109877939349191b5951fd765bf57c581642762e`; audit branch pre-run head `876bc7646bcdb6f165ca36df0b4504622851103b`.
- Main commit CI/deploy run `49041397913`: validation SUCCESS and existing Worker deployment SUCCESS. No main commit was created in this run.

## Production Worker and D1 identity

- Worker `biner`; active version 71, version ID `86341029-5724-49d2-8f1d-5a91d4e4109b`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; 100% traffic.
- Cloudflare architecture read at `2026-12-13T13:36:26.611Z`: custom domain `biner.my.id` enabled; previews disabled; Worker logs/traces enabled.
- Worker settings: compatibility date `2026-11-16`, flag `nodejs_compat`. Binding names only: `DB`, `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding names. No secret values read.
- D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 catalog: 18 application tables, 22 applied migrations (max ID 22), 15 triggers; no Koin, round, reservation, policy, batch or outcome schema objects.
- Fresh SELECT-only counts: users=4; active Owners=0; owner_guard=0; wallets=18; ledger=0; sessions=3; positions=0; deposit_requests=0; withdrawal_requests=0; exchange_trades=0.
- Direct D1 Query API metadata: `rows_written=0`, `changed_db=false`, `changes=0`, `rows_read=52`. No DDL/DML/migration was run.

## Live public/runtime probes

- Browser Rendering `GET /`: HTTP 200, title `Biner | BINER`, viewport 390x844 CSS px. Response CSP is present. HTML meta description still says “BINER digital asset wallet and trading platform”; this is a recorded legacy-copy mismatch, not an instruction to edit the frozen public page.
- Browser Rendering `GET /favicon.svg`: source response 301 to `/brand/biner-favicon.webp`; final response 200, `image/webp`. Redirect target and final status were captured.
- Browser Rendering `GET /api/config`: HTTP 200, JSON reports `mode=KOIN_PREVIEW`, `legacyFeatures=DISABLED`, `realExecution=false`, `koin.engine=NOT_CONFIGURED`, `initialProvisioning=0`, `rounds.enabled=false`, and Global/Per User Winrate both `NOT_CONFIGURED`.
- Browser Rendering request for `/terms-of-service` was rate-limited by the Browser Rendering API (HTTP 429); this is not the target route's HTTP status. Direct container curl could not resolve `biner.my.id` (DNS error 6), and the general web reader reports the domain inaccessible. No origin status is inferred from those tool failures.
- Existing Run 141 fixed-viewport screenshots and 38-URL smoke evidence remain the current screenshot baseline. This run did not capture a new screenshot. Historical approved-release screenshot provenance and same-viewport pixel-diff/SSIM remain BELUM DIKETAHUI.

## API traffic and external-consumer boundary

- Cloudflare Workers Observability telemetry was queried in dry mode for `2026-12-12T13:35:00Z` through `2026-12-13T13:35:00Z`, filtered to Worker `biner` and `url.path` prefix `/api/`. The query grouped only path, method and status; it did not return raw IPs, cookies, user agents, referrers or request bodies.
- Observed known routes: `GET /api/auth/me` 27x 401 and 2x 200; `GET /api/market` 25x 200; `GET /api/notifications` 15x 200; `GET /api/config` 7x 200; `GET /api/health` 7x 200; `GET /api/auth/google/start` 1x 302.
- Unmatched probes included `GET /api/completion` 3x 401 and `GET /api/chatbot` 2x 401; source search in current `src/index.js`, `src/ui.js`, and `src/market-data.js` found no matching route/callsite. Other generic API path probes also returned 401. A single `GET /api/owner/activity` returned 410; `GET /api/owner/audit` returned 401.
- Source: main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `routeApi` begins line 440; health/config handlers lines 462–466; session `requireUser` gate is line 577, before route dispatch; unmatched authenticated API paths reach 404 at line 713. `/favicon.svg` redirect is source-defined at line 721.
- External HTTP/server-to-server consumers outside the repository remain **BELUM DIKETAHUI**. Telemetry narrows observed requests but cannot establish a complete consumer inventory or prove zero external consumers.

## Candidate PR and validation state

- PR #51 exact head `248841a585acf613ea67a2dbb2373bde907dc18a`: OPEN, unmerged, undeployed. Actions `49092701854` SUCCESS; `npm run check` PASS; `npm test` 313/313 PASS; isolated local-D1 integration jobs PASS; production deploy SKIPPED. Seven inline threads resolved and general code review clean. Explicit security-review state remains `status=null`; this is not security approval.
- PR #52 exact head `3977e4da9b74f7df130db63fcef82d0e39fea67b`: OPEN, unmerged, undeployed. Actions `49103700947` SUCCESS; `npm test` 284/284 PASS; local v70 rollback rehearsal `49103700952` SUCCESS; four inline threads resolved and general code review clean. This rehearsal is local only, not production traffic rollback or D1-native restore.
- No candidate PR was merged or deployed.

## Gate 0 decision and change boundary

- Gate 0 remains **NO-GO**. Critical blockers: production Owner/guard/secret readiness absent; Koin schema/API/ledger/reservation/round/outcome/Winrate absent; complete Member runtime and responsive acceptance incomplete; external API consumers unknown; exact Market Reference contract incomplete; D1-native restore and production traffic rollback not rehearsed; historical public approval/pixel comparison incomplete.
- This run changed only Gate 0 documentation on `audit/gate0-v11`. No public/auth source, main, production Worker/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets or deployment changed.
- All production D1 statements were SELECT-only with exact metadata `rows_written=0`, `changed_db=false`.

**Next exact task:** `G0-PUBLIC-LEGAL-ASSET-SMOKE-155` — complete current v71 live checks for `/privacy`, `/terms`, `/terms-of-service`, manifest and representative static assets after Browser Rendering rate limits clear; retain fixed 390x844 and 1440x1000 screenshot/hash evidence. Keep PR #51 explicit security review pending until a real scoped result appears.

## Run 154 follow-up — legal page live probe

- At `2026-12-13T13:40:58Z`, Browser Rendering `GET /terms` returned HTTP 200, title `Syarat dan Ketentuan | BINER`, viewport 390x844 CSS px, HTML length 19,794 characters.
- A subsequent direct Browser Rendering request for `/privacy` was rate-limited (429 at the Browser Rendering API; no origin status inferred). The 24-hour telemetry aggregation independently observed `GET /privacy` 7x 200, `GET /terms-of-service` 4x 200, and `GET /privacy-policy` 4x 200. These are observed traffic statuses, not a dedicated per-route smoke test.
- Public baseline remains PARTIAL because the approved historical screenshot provenance and numeric same-viewport pixel comparison remain unknown.

## Run 154 follow-up — Market Reference source audit

- Current main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: legacy chart providers Binance -> Kraken; ticker providers Kraken -> Binance -> CoinGecko. Legacy symbol set is PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD maps to PAXG proxy. EUR/USD is absent. Legacy chart intervals are 1m/5m/15m/1H/4H/1D/1W/1M; 30m is absent.
- Ticker cache TTL 5s, max stale 60s; chart cache 5s, stale fallback 60s; ticker timeout 5s, chart/order-book timeout 7s. Ticker `updatedAt` is Worker fetch time, not exchange event time. Kraken USD pairs are normalized into a USDT quote label in the shared mapper, which is a legacy quote-label mismatch.
- Current Koin Member UI source `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`: home shows BTC/USDT, ETH/USDT and XAU/USD as unavailable; reference picker lists all four required symbols including EUR/USD but labels prices unavailable; Arena timeframe chips are static 1m/5m/15m/30m/1H and chart remains a placeholder. No Koin Member market API call was found.
- Public `GET /api/market` is observed 25x HTTP 200 in the 24h telemetry window and returns legacy SANDBOX market data; it is not connected to Koin Member and is not an outcome source. Required symbol/provider/freshness integration remains NO-GO.

## Run 154 follow-up — Member navigation ownership

- Current main `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`: `globalMenu()` lines 3491–3495 defines nine Member drawer routes; `memberNavigate()` lines 4329–4339 maps `trade` to `arena`; `memberNavTarget()` lines 4348–4353 defines four primary active targets and returns no active target for secondary pages.
- Authenticated Member `render()` line 4490 replaces legacy IDR/fixture views with Koin-specific views. Legacy fixture functions remain in the source bundle but are not selected for the authenticated user-role view map.
- This is source-level route ownership evidence only. Derived-state browser acceptance, Admin Winrate screen behavior and responsive tests remain incomplete.
