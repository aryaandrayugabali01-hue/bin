# Run G0-R684 — Authority, source and production parity recheck

**Timestamp:** 2027-01-01T13:25:31+07:00 (Asia/Jakarta)  
**Mode:** GitHub audit-branch documentation + read-only production inspection.  
**Decision:** GATE 0 NO-GO.

## 1. Immutable work package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP CRC: PASS; 65 archive entries including the manifest.
- Manifest: 64/64 file hashes and byte lengths verified.
- Root README, Master Plan, product decision and Admin Winrate specification were reopened. The ZIP was not modified.

The current run's explicit BOS authority is the 19 December override supplied with this execution: profit component 0.85–0.95 inclusive, PROBABILITY only, no Koin/Rupiah conversion, Top Up disabled, four visual-only symbols and five chart timeframes. The immutable 11 December ZIP remains unchanged; only the exact amended decisions are superseded.

## 2. GitHub identity and authority drift

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`.
- Existing audit branch before this run: `audit/gate0-v11` at `35f02777d1a9b0ae59d73540a6870e07af4634bd`.
- The current `main` README and `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` still state the conflicting 1 January scope: QRIS Dipay Top Up mandatory, 12 symbols and Rp100/Koin. This conflicts with the explicit 19 December authority supplied for this run. It is recorded as authority drift; no production or main-branch change was made.
- PR #180 is Draft/open/unmerged, head `a39693cb711a4a07596bf30cf0d8075fc48dc5d4`, based on the current main SHA; exact-head CI #53085463879 succeeded. It is a documentation/test reconciliation candidate only.
- PR #183 is Draft/open/unmerged, head `13ee9a7a5a5c1bf776de0a07531c76b80fe3cf07`, based on the current main SHA; exact-head CI #53089804661 succeeded with 422/422 tests. It contains the Owner-only Admin provisioning candidate.

## 3. Cloudflare production identity

- Worker: `biner`, active version number 89.
- Active version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Latest deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, traffic 100%.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`.
- Worker compatibility date: `2026-11-16`.
- Worker settings expose secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential or bootstrap secret name was present. Secret values were not read.

## 4. Actual production D1 evidence

- 24 tables.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Role/status aggregates: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0.
- `owner_guard` rows=0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit` rows=0.
- Production `koin_rounds.symbol` constraint still permits only legacy `.vxc` symbols. Migration 0030, which adds the four canonical visual references, is not applied.
- Production stake trigger still allows up to 10,000,000 cents (100,000.00 Koin). Migration 0032's 5,000,000-cent (50,000.00 Koin) cap is not applied.
- `koin_policy_config_only_winrate` exists and blocks BATCH_QUOTA policy configuration. `koin_policy_batches_no_delete` exists, but no production INSERT/UPDATE retirement triggers exist; migration 0033 is not applied.
- Migration 0031's Global 50.00% seed is not applied. Its actor selection requires an active Admin or Owner; current production has neither, so Owner/Admin custody must be established in QA and the seed preconditions tested before any release plan.
- The D1 queries were SELECT-only. Every query reported `rows_written=0`; `changed_db=false`.

## 5. Current-main source findings

- `src/index.js` central retirement guard blocks legacy `/api/dipay/callback`, `POST /api/dipay/invoices` and invoice status requests. `GET /api/config` reports `topUp: DISABLED`. This matches the current 19 December Top Up-disabled authority.
- `src/ui.js` Member Arena lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; Member Log exposes a disabled “Segera Hadir” Top Up placeholder. No Member Top Up API action is present.
- The confirmation sheet currently says “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” It does not contain the exact required disclosure with effective Winrate and GLOBAL/PER USER source.
- `src/market-data.js` is a separate 24-hour ticker for PAXG/BTC/ETH/BNB/SOL/XRP via Kraken, Binance and CoinGecko. It does not provide the four approved Koin references or 1m/5m/15m/30m/1H candles. The Member Arena still renders unavailable quote/chart placeholders. `src/koin-engine.js` does not import the market-data module, preserving outcome separation at source level.
- Current main `src/index.js` still permits Admin direct-secret login to create an Admin through `ensureControlUser()`. PR #183 blocks this and requires an existing managed Admin; its exact-head CI passed, but it is not merged.
- The main-branch test contract and authority docs still contain 1 January 12-symbol/Top Up/Rp100 assertions while the Member UI and current run authority require four symbols/disabled Top Up/no conversion. This is a source/documentation/test reconciliation blocker.

## 6. CI and release controls

- Current main CI #53066308875: SUCCESS. Workflow packed source, installed dependencies, applied the full migration history to isolated local D1, ran `npm run check` and `npm test`; 419/419 tests passed. Production deploy job was skipped.
- PR #183 CI #53089804661: SUCCESS, 422/422 tests; PR remains Draft/unmerged.
- PR #180 CI #53085463879: SUCCESS; PR remains Draft/unmerged.
- GitHub branch metadata reports `main` as unprotected.
- No production backup/restore rehearsal or Worker rollback verification was performed in this run.

## 7. Public baseline limitation

Source routes include `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg` and static assets. The MOU UUID route returns 410 in source; unknown routes return 404.

The public browser open returned an internal error. A read-only fetch attempt from the connected Cloudflare execution environment returned 403 for every tested path, so those 403 responses are not treated as origin HTTP results. Public HTTP status, screenshots, screenshot SHA-256 and same-viewport visual comparison remain BELUM DIKETAHUI. Public pages were not changed.

## 8. Change statement and next task

- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/data: unchanged.
- Bindings/secrets: unchanged; values not read.
- Users, balances, ledger, rounds and settlements: unchanged.
- Audit-only documentation is stored on `audit/gate0-v11`; no production deployment was triggered.

**Next exact task:** finish the isolated Owner/Admin custody regression and migration 0030/0031/0032/0033 QA against a synthetic migration-0028 schema; then capture the public baseline through a supported browser path and complete restore/rollback evidence. Keep Gate 0 NO-GO until every critical item is evidenced.
