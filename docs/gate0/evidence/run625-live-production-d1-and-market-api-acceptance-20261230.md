# Gate 0 Run 625 evidence — live D1 and Market Reference API acceptance

Timestamp: 2026-12-30T08:28:13+07:00 Asia/Jakarta
Task ID: G0-625-MARKET-REFERENCE-DIRECT-API-AND-UPSTREAM-ENTITLEMENT-ACCEPTANCE-001

## 1. Authority package and repository identity

- Library file: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original package name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- Archive: 65 ZIP entries; unzip integrity PASS.
- Embedded MANIFEST.json: 64 file entries; 64/64 SHA-256 and byte-size checks PASS; zero mismatches.
- Current main: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch before this evidence commit: audit/gate0-v11 at a1cec37a58cbdab37f3193614eeb887d62239719. PR #60 OPEN / DRAFT.
- Candidate PR #170 HEAD: 0acfa1cbdfa98558907480fbee969c6940d5558e; OPEN / DRAFT / UNMERGED; zero formal reviews.

## 2. Production Worker and D1 read-only snapshot

- Worker biner version 89; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1; 100% traffic.
- Worker metadata: compatibility date 2026-11-16; script ETag 5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6.
- D1 binding DB → biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; version production; 24 application tables; 446,464 bytes; applied migration head 0028.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. No secret values were read.
- Aggregate SELECT: active Admin 0; active Owner 0; active Member 4; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; Koin policy versions 0; Koin policy audit 0; Koin policy batches 0; legacy wallets 0; legacy ledger 0.
- Schema SELECT: admin_user_assignments absent; users.auth_epoch absent; sessions.auth_epoch absent; batch INSERT/UPDATE retirement triggers absent; assignment triggers absent. Koin policy pause=0; system pause=0.
- D1 query metadata: rows_read=392; rows_written=0; changed_db=false. No DDL/DML/migration/restore/provisioning.

## 3. Direct Biquote API probe

- Official docs: https://api.biquote.io/docs/ . The documentation page declares base URL https://biquote.io; the probe used that base URL.
- Added scripts/gate0-market-reference-probe.mjs and .github/workflows/gate0-market-reference-probe.yml on the existing audit branch. The workflow uses Node 22, public GET-only requests, no secrets and no Cloudflare credentials.
- GitHub Actions run 52654721346, workflow Gate0 market-reference read-only probe #1, job 162948282426: SUCCESS.
- Sanitized artifact ID 18199808403; artifact ZIP SHA-256 ae19cd7eb75c090d83e726a5d1b4b057641d122bd78d0895ee854484e6013d9e.
- Probe checked at 2026-12-30T01:28:13.120Z. 32 GET requests, all 32 HTTP 200, zero network errors.
- Catalogue and metadata: 6/6 HTTP 200; exact required symbols BTCUSDT, ETHUSDT, XAUUSD and EURUSD found. BTCUSDT and ETHUSDT are explicitly listed as BTC / USDT and ETH / USDT.
- Strict tick: 4/4 accepted. All responses matched requested symbol, included timestamp/source, marketState=open and stale=false; quoteAgeSeconds was 0–1.
- OHLC: 20/20 accepted across BTCUSDT, ETHUSDT, XAUUSD, EURUSD × 1m, 5m, 15m, 30m, 1h. Each response returned non-empty bars and UTC openTime. First bar was the current open bar.
- All four required symbol responses identify arwenprime.com as source. Price values were intentionally omitted from the artifact.

## 4. Current-main source reconciliation

- src/ui.js blob bb73f7d4692acde9a56854ede8ba950310c8e3b9: Member Koin Home/Arena/All Symbols at lines 5060–5114 show feed/chart placeholders and do not call a market API.
- src/ui.js line 5351: Member-user route allowlist excludes trade and legacy-trade. Older legacy trade prototype strings containing IDR/Rp and DATA CONTOH at lines 3996–4014 are not in the Member-user route allowlist and are reset to Home for Member users.
- src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735: GET /api/market at line 653 calls getLiveMarketSnapshot imported at line 3.
- src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43: generic feed uses Binance, Kraken and CoinGecko with PAXG/BTC/ETH/BNB/SOL/XRP and legacy intervals. It is not the exact Koin Market Reference contract.
- src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4: settlement consumes planned_outcome; outcome is chosen server-side from effective Admin Winrate. No market price is read by the Koin outcome path.

## 5. Provider rights and application gaps

- Biquote Terms of Use, last updated 2026-09-30: product use and display (including authenticated/paying users) is permitted only to the extent Biquote can grant rights; raw-feed redistribution is prohibited; third-party upstream terms may apply; data is indicative and no SLA is provided.
- All four required symbols report arwenprime.com as source. Arwen Prime legal terms, last updated 2026-10-16, say prices are derived from liquidity-provider quotes and describe OTC CFDs. No written upstream display grant covering BINER is evidenced. Rights remain BELUM DIKETAHUI.
- Provider documentation states allowStale=false returns 404 when a quote is more than five minutes old; 429 carries Retry-After; 503 carries Retry-After; SignalR has no sequence numbers and reconnect requires resubscription plus history gap-fill.
- The provider's strict five-minute threshold is documented, but BINER application-level stale threshold, retry/backoff, reconnect, loading/missing/stale/closed/disconnected/error/fallback states remain BELUM DIKETAHUI / not implemented in Koin Member.
- Market endpoint technical acceptance is PASS; provider rights and Koin UI integration remain NO-GO.

## 6. QA and release status

- Candidate PR #170 exact-head Biner CI run 52618328309: SUCCESS, 518/519, one intentional restore-only skip.
- Production-snapshot export/restore into isolated local D1 run 52618320744: SUCCESS, 519/519. No production restore.
- Owner/Admin/Global-50 QA on disposable local D1 run 52618320765: SUCCESS, 518/519, one intentional restore-only skip.
- Production deploy jobs were skipped. PR #170 remains Draft/unmerged with zero formal reviews.
- Audit branch Biner CI run 52654721267 / #5125 was IN_PROGRESS at evidence capture. No final result is claimed in this file.
- Official Cloudflare D1 Time Travel docs: https://developers.cloudflare.com/d1/reference/time-travel/ (last updated 2026-12-08); 7-day Free / 30-day Paid retention. Actual plan remains BELUM DIKETAHUI. A 20-day-old bookmark was returned in Run 622; no production restore occurred.

## 7. Decision and boundaries

- Gate 0 remains NO-GO because production Owner/auth/account-isolation and D1 parity remain incomplete, provider upstream rights are unproven, Koin Member market UI is not integrated, and protected release/production rollback acceptance remain open.
- No public/auth page, production Worker, production D1 schema/data, secret, binding, domain, traffic, user, balance, ledger, round, outcome, settlement or payment state changed.
- All production D1 statements were SELECT-only with rows_written=0 and changed_db=false.
- Audit-only script, workflow and evidence were committed only to audit/gate0-v11. No audit-only content was pushed to main or deployed.

Next exact task: G0-626-BIQUOTE-UPSTREAM-RIGHTS-AND-KOIN-MARKET-UI-ACCEPTANCE-001.
