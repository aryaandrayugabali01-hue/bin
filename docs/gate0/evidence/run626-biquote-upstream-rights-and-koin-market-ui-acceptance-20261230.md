# Gate 0 Run 626 — Biquote upstream rights and Koin Market Reference UI acceptance

Timestamp: 2026-12-30T09:27:34+07:00 Asia/Jakarta
Task ID: G0-626-BIQUOTE-UPSTREAM-RIGHTS-AND-KOIN-MARKET-UI-ACCEPTANCE-001

## 1. Authority and repository identity

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive integrity: PASS; 65 ZIP entries.
- Embedded manifest: 64 file entries; 64/64 SHA-256 and byte-size checks PASS; zero mismatches.
- Root README was re-read as the package's highest authority. The 15 December PROBABILITY-only/BATCH_QUOTA-retired amendment and 19 December payout correction remain controlling for their exact scopes.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run: `audit/gate0-v11`, PR #60 HEAD `098c5ac46cf6110b2ca827cc20a4ea288db026a4`; PR #60 is OPEN / DRAFT.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production database reports 24 application tables and migration head 0028.

## 2. Fresh production D1 SELECT-only snapshot

Cloudflare API metadata and SQL were refreshed on this run.

- User aggregate: 1 CLOSED Admin, 4 ACTIVE Members, 11 CLOSED Members; no Owner role row.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: each 0 rows.
- `users.auth_epoch`: absent.
- `sessions.auth_epoch`: absent.
- `admin_user_assignments`: absent.
- `koin_policy_batches` trigger inventory: only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guard was found.
- `koin_policy_control.is_paused=0`.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- Cloudflare metadata: 24 application tables, 446,464 bytes, production version, APAC.
- All production SQL was SELECT-only. Every query reported `rows_written=0` and `changed_db=false`. No DDL, DML, migration, restore or provisioning was run.

## 3. Biquote public terms — refined rights assessment

Official Biquote Terms of Use, last updated 30 September 2026:
- Permit commercial and non-commercial product use, in-product display to authenticated and paying users, and caching/storing quotes and OHLC bars, subject to the terms and only to the extent Biquote can grant the rights.
- Prohibit reselling or redistributing the raw feed, including exposing quotes/OHLC through the consumer's own public API or offering bulk downloads.
- State that the data aggregates third-party sources and that use may also be subject to the original source terms; Biquote may change/remove sources or instruments.
- Free service has no SLA, no uptime guarantee, no advance change notice and no support obligation. A separate written agreement may be discussed.
- Attribution “Market data by biquote” is appreciated but is not a condition of use.

Official sources:
- https://api.biquote.io/terms.html
- https://api.biquote.io/docs/

**Assessment:** Biquote's own terms do provide a written in-product display permission, including authenticated users. This is stronger than the earlier “no display permission” characterization. However, the permission is expressly limited by rights Biquote can grant and by original-source terms. Therefore it does not establish upstream permission for the actual Arwen Prime-sourced quotes.

## 4. Upstream source review — Arwen Prime

Biquote's API documentation and the successful Run 625 probe identify `arwenprime.com` as the source for BTCUSDT, ETHUSDT, XAUUSD and EURUSD.

Arwen Prime's public Legal Documents page lists Terms & Conditions last updated 16 October 2026. The Terms describe Arwen Prime's execution-only CFD services and state that prices are derived from liquidity-provider quotes and may differ from other venues. The publicly posted legal documents reviewed do not contain an explicit grant permitting Biquote or BINER to redistribute/display those quotes to third-party application users.

Official source:
- https://arwenprime.com/en/legal/

This absence is not proof that no private licence or upstream agreement exists. No written upstream grant, data redistribution clause, or Biquote confirmation covering these four symbols for BINER was found in the public documents reviewed. Upstream permission remains **BELUM DIKETAHUI** and blocks release acceptance.

## 5. Biquote API technical contract

The current official API documentation confirms:
- Public read endpoints, no API key or signup; base URL `https://biquote.io`.
- Tick metadata includes UTC `timestamp`, `source`, `marketState`, `stale`, `quoteAgeSeconds`, and `lastQuoteAt`; use `mid` for FX/CFD sources.
- `allowStale=false` returns 404 when a quote is older than five minutes; a closed market can otherwise return a last-known quote with `marketState=closed`.
- Rate limit 15,000 requests/minute/IP; 429 includes `Retry-After` (60 seconds); 503 indicates market-data store outage and includes retry guidance.
- OHLC intervals include 1m, 5m, 15m, 30m and 1h. Bars have UTC `openTime`; the current open bar is marked `isOpen=true`.
- Backfilled OHLC bars may use bid/last-trade prices instead of mid and may differ by about half a spread. Missing replay history can leave gaps.
- SignalR updates have no sequence numbers; older updates may be dropped under load. After reconnect, resubscribe and fill gaps from the symbol history endpoint. Candle subscriptions do not survive reconnect.

These facts support an implementation design but do not prove that the Koin UI implements loading, missing, closed, stale, disconnect, retry, fallback or reconnect states. The app-level stale threshold and display behavior remain **BELUM DIKETAHUI**. The provider's documented strict tick threshold is five minutes.

## 6. Current-main source and test acceptance

Current-main source blobs:
- `src/ui.js`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- `src/market-data.js`: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`.

Findings:
- `memberKoinHomeView()` renders the four approved symbols with “Feed visual belum tersedia”.
- `memberKoinArenaView()` renders “Market Reference belum tersedia” and a chart placeholder.
- `loadMemberKoinData()` fetches only Koin policy, account, rounds and optional Koin ledger; it does not request `/api/market`.
- The generic `GET /api/market` route is a legacy market-data endpoint backed by the legacy module. The Koin UI does not consume it.
- `src/market-data.js` still maps legacy crypto/PAXG proxy symbols and intervals; it does not provide exact direct XAU/USD and EUR/USD mappings or the required 30m interval.
- `src/koin-engine.js` does not import or consume `src/market-data.js`; outcome remains server-side policy/randomness and independent of market price.
- `tests/member-koin-ui.test.mjs` explicitly asserts Koin screens do not call production APIs and that the Market Reference placeholder is present. This is a current-state guard, not live-feed acceptance.
- `tests/market-fallback.test.mjs` and `tests/user-market-resilience.test.mjs` cover the legacy generic market endpoint only; they do not establish Koin-specific freshness/reconnect UI acceptance.

## 7. Run 625 provider probe and current CI recheck

- Existing read-only probe script: `scripts/gate0-market-reference-probe.mjs`.
- Workflow: `.github/workflows/gate0-market-reference-probe.yml`.
- GitHub Actions run `52654721346`: SUCCESS; 32/32 GET requests HTTP 200; 4/4 strict ticks accepted; 20/20 OHLC accepted; zero network errors.
- All four required symbols' probe metadata reported `arwenprime.com` as source. Price values were omitted from the sanitized artifact.
- Artifact ID `18199808403`; sanitized artifact SHA-256 `ae19cd7eb75c090d83e726a5d1b4b057641d122bd78d0895ee854484e6013d9e`.
- Latest audit-branch Biner CI `52655342905`: SUCCESS on HEAD `098c5ac46cf6110b2ca827cc20a4ea288db026a4`.
- Restore workflow `52655342895`: SKIPPED for the documentation-only run; no new restore acceptance is claimed.
- PR #60 remains OPEN / DRAFT. No production deployment was run.

## 8. Acceptance matrix

| Area | Run 626 status | Evidence / remaining gap |
|---|---|---|
| Authority ZIP | PASS | SHA and manifest verified. |
| Worker/D1 identity | PASS | Worker v89/100%, D1 UUID and migration 0028 refreshed. |
| Biquote in-product display terms | PARTIAL | Explicit permission exists, but is limited by upstream rights. |
| Arwen Prime upstream display rights | NO-GO | No public written grant or upstream permission evidence for BINER. |
| Biquote endpoint coverage | PASS (Run 625) | 4/4 strict ticks and 20/20 OHLC, all HTTP 200. |
| Koin UI market integration | NO-GO | Four-symbol and chart placeholders remain; no Koin feed request. |
| Koin loading/stale/closed/error/reconnect/fallback UI | NO-GO | Not implemented or acceptance-tested. |
| Market/outcome isolation | PASS (source-level) | Koin outcome source does not consume market data. |
| Production Owner/auth/schema parity | NO-GO | Owner/guard=0; auth_epoch and assignment schema absent; D1 remains 0028. |
| Release/restore | NO-GO | PR #60 Draft; restore workflow skipped this run; independent review and protected production release remain open. |

## 9. Decision and boundaries

**Gate 0 remains NO-GO** for functional rounds, ledger/schema/data changes, provisioning and production release.

No public/auth page, production Worker, D1 schema/data, secret, binding, domain, traffic, user, balance, ledger, round, outcome, settlement or payment state changed. All production SQL was SELECT-only with `rows_written=0` and `changed_db=false`. This run updated only Gate 0 evidence on `audit/gate0-v11`; nothing was pushed to main or deployed.

Next exact task: `G0-627-MARKET-REFERENCE-UPSTREAM-RIGHTS-AND-FAILURE-STATE-ACCEPTANCE-001`.

## 10. Run 626 provider-terms snapshot automation addendum

- Enhanced the audit-only `scripts/gate0-market-reference-probe.mjs` to GET and SHA-256 hash the public Biquote Terms and Arwen Prime Legal Documents pages. The artifact stores only response status, byte length, content hash and boolean clause checks; it does not store quote prices or full legal-page text.
- Audit script commits: `47da77127711f7d83ae33586aa50bcbbbe990f4a`, `32e97398076a79fe1d5cbab82040e63725a660df`, and final matcher correction `7fdd2e8b43e1762d6e0b222b2f16078f134c4ee6`.
- Final terms-probe workflow run `52663483818`: SUCCESS on exact HEAD `7fdd2e8b43e1762d6e0b222b2f16078f134c4ee6`; 34 GET requests (32 market API + 2 public legal pages), 4/4 strict ticks, 20/20 OHLC, 2/2 legal pages HTTP 200, zero network errors.
- Biquote terms snapshot SHA-256: `f52ca14432d36bd7d201840310203258bcadbac7f56137c2279ebb48fd0784ea`. Automated checks: product use=true; authenticated display=true; limited by rights Biquote can grant=true; original source terms may apply=true; raw feed redistribution prohibited=true; no free-service SLA=true; source/instrument may change without notice=true.
- Arwen Prime legal-page snapshot SHA-256: `25dc4eb1bb71e561ca34675ca79d5aa541adee365d86fe2b98ec8c1aee51ee3e`. Automated checks: prices derived from liquidity-provider quotes=true; explicit external market-data display grant found=false. This false flag means no such clause was found in the public page; it does not prove no private licence exists.
- Sanitized artifact ID `18205260246`, SHA-256 `9a6b6969dd2024da255e4e438ffed8989678eb67fe4f601c3dd1a3dc527355d4`, expiry 2027-01-06T02:31:37Z.
- Exact-head Biner CI run `52663483664` was IN_PROGRESS when this addendum was prepared; no final CI PASS is claimed for that run.
- The provider rights conclusion remains unchanged: Biquote's product-display permission is partial because upstream rights are expressly carved out; Arwen Prime public legal docs do not provide an explicit downstream grant; upstream rights remain BELUM DIKETAHUI.

### Run 626 final CI status correction — 2026-12-30T09:32:40+07:00 Asia/Jakarta

- The intermediate Biner CI run `52663483664` on `7fdd2e8` was cancelled when later documentation commits advanced the audit branch.
- Current PR #60 HEAD is `83bd952f9a0523a27d0737e9399e8eaccef59bb9`, still OPEN/DRAFT.
- Exact-HEAD Biner CI run `52663618801` is IN_PROGRESS; dependency installation is the active step. No final PASS is claimed.
- Market terms/API probe run `52663483818` is complete SUCCESS and remains valid for its script HEAD `7fdd2e8`.
- Next run must resume by checking exact-HEAD CI `52663618801` and then the market probe's sanitized artifact; no production change is authorized.

### Run 626 final branch/CI snapshot — 2026-12-30T09:33:00+07:00 Asia/Jakarta

- After the prior correction, audit-branch documentation was committed through `8a2ea847e6dd86fcb1da294d4f03d116437d203d`; PR #60 HEAD matches this commit and remains OPEN/DRAFT against `main`.
- Biner CI run `52663700324` is PENDING/QUEUED for exact HEAD `8a2ea847e6dd86fcb1da294d4f03d116437d203d`. No final PASS is claimed for this exact head.
- Market provider terms/API probe `52663483818` remains SUCCESS on script HEAD `7fdd2e8b43e1762d6e0b222b2f16078f134c4ee6`, with 34 GET requests, 4/4 strict ticks, 20/20 OHLC, both terms pages HTTP 200 and zero network errors.
- The next scheduled run must recheck the newest exact-head CI and continue the provider-rights/failure-state work. No production change was made.

## Run 626 fresh Worker/D1 identity addendum — 2026-12-30T09:33:30+07:00 Asia/Jakarta

- Cloudflare Worker version endpoint confirms `biner` version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployed deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` remains at 100% traffic.
- Worker settings binding-name inventory (names only; secret values were not read): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; migration head `0028_winrate_multiplier_contract.sql`.
- Current role aggregate: Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11. Owner role row=0; `owner_guard`=0.
- Koin account, ledger, rounds, policy versions, policy audit and policy batches each have zero rows. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` are absent. `koin_policy_batches` has only a no-delete trigger; no INSERT/UPDATE retirement guard found. Global policy control is not paused.
- Every D1 statement was SELECT-only; each query reports `rows_written=0` and `changed_db=false`. No production data or configuration changed.
