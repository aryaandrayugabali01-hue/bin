# Run 567 — Owner/Admin QA, production identity, and Market Reference recheck

**Task ID:** `G0-567-OWNER-ADMIN-GLOBAL50-RESTORE-MARKET-RECHECK-001`  
**Timestamp:** 2026-12-28T02:29:21+07:00 (Asia/Jakarta)  
**Mode:** Read-only production inspection + isolated local QA evidence review. No production write.

## 1. Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Reopened and hash-verified in this run; ZIP integrity check passed. Root `README.md` and `00_PANDUAN/00_MASTER_PLAN.md` were reread. The 19 December BOS correction and 15 December amendment remain the higher-priority overrides for payout factor, PROBABILITY-only, retired BATCH_QUOTA, 50.00% Global default, 100.00–50,000.00 Koin stake and disabled Top Up.

## 2. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current-main baseline recorded by the existing audit and PR #166 base: `242fe22363af465aa926dbb27acfd1e89f68d711`. Current-main source blobs were re-read: `src/market-data.js` = `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/koin-engine.js` = `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- Existing audit branch: `audit/gate0-v11`.
- Existing QA branch / PR #170: `qa/gate0-owner-auth-clean-main-20261224-run468`; latest head after QA-only edits is `a73b425045ae9987c36cdb62842108285da48eb6`. PR #170 remains OPEN, DRAFT and unmerged; no formal review submission is present.
- Worker: `biner`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic (v89).
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 3. Worker binding and secret-name preflight

Cloudflare Worker settings were read without retrieving secret values. Present names/types:

- `ADMIN_USERNAME` — `secret_text`
- `ADMIN_PASSWORD` — `secret_text`
- `GOOGLE_CLIENT_ID` — `secret_text`
- `GOOGLE_CLIENT_SECRET` — `secret_text`
- `DB` — `d1`

No `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding exists. Secret values were not requested, returned or printed.

## 4. Production D1 — SELECT-only snapshot

- D1 backend version: `production`.
- Application tables: 24 (plus Cloudflare internal `_cf_KV`).
- Latest applied migration: ID 28, `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- Aggregate users: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED.
- `owner_guard` rows: 0.
- `admin_user_assignments`: absent. This table is not used by the active main Owner-managed provisioning source and is not treated as a standalone blocker.
- `users.auth_epoch`: absent; `sessions.auth_epoch`: absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`: 0 rows each.
- `koin_topup_orders`: absent.
- Every successful SQL statement was SELECT-only; D1 metadata reported `rows_written=0` and `changed_db=false`. No DDL, DML or migration was executed.

## 5. Owner/Admin/Global-50 isolated QA

Exact validated candidate head before the QA-only wording correction: `3de4d5b252b9f227e703e6895e5e7ec42cadd900`.

- G0-537 workflow run `52154097882`: SUCCESS. Full suite 494 total, 493 passed, 0 failed, 1 skipped. Dedicated acceptance output PASS:
  - direct Owner credential login without bootstrap key;
  - exactly one Owner guard row;
  - Owner creates one active Admin;
  - new Admin direct login and Owner/Admin role boundary;
  - first Admin creation produces enabled Global Winrate 50.00% in PROBABILITY mode;
  - immutable Global policy audit event is written by Admin, not Owner.
- Source review of `scripts/run-g0-537-qa-acceptance.mjs` confirms `remote:false`, `--local`, disposable local persistence, no Cloudflare API token, no remote D1 binding and local cleanup. The earlier readiness assertion message incorrectly said “remote QA D1”; this wording was corrected to “disposable local D1” in test-only commit `f5f78b4d46029a14d729fe0036a49db9b8878ba9`.
- Production-snapshot restore workflow `52154097991`: SUCCESS, 494/494 passed, 0 failed, 0 skipped. Production D1 was exported read-only, verified as exact migration 0028, restored into isolated local D1, candidate migrations were applied through `0040_retire_batch_quota_write_paths.sql`, and local integrity/foreign-key/policy checks passed. No production restore or Worker deployment occurred.
- Biner CI `52154102503`: SUCCESS, 493 passed, 0 failed, 1 skipped. Source pack, `npm run check` and `npm test` passed; deployment job was skipped.
- The QA-only wording correction and the existing restore trigger sentinel were committed after those successful runs. Latest branch head is now `a73b425045ae9987c36cdb62842108285da48eb6`. GitHub reports no workflow runs or commit statuses for this newer head; therefore the newer head is not claimed as revalidated. No runtime source, migration or deployment file changed in those two commits.

## 6. D1 Time Travel capability

Read-only bookmark retrieval succeeded for the current D1 state and for `2026-12-15T00:00:00Z`. This proves a retrievable historical point at least 13 days before the observation. Bookmark values are omitted. No restore request was sent. Exact account plan and maximum retention remain BELUM DIKETAHUI; current Cloudflare documentation states 7 days on Workers Free and 30 days on Workers Paid.

## 7. Market Reference source recheck

Current main remains on the legacy market module:

- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` uses Binance, Kraken and CoinGecko, with PAXG as the GOLD proxy; it does not provide the approved direct XAU/USD and EUR/USD pair mapping and does not include the required 30m interval.
- `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` has no market-data reference. Koin outcome isolation remains source-confirmed.
- Biquote is now a documented provider candidate with exact catalogue pages for all four approved pairs:
  - BTC/USDT → `BTCUSDT` (source shown as `aggr`);
  - ETH/USDT → `ETHUSDT` (source shown as `aggr`);
  - XAU/USD → `XAUUSD` (source shown as `ScoreCM.com`, OTC commodity);
  - EUR/USD → `EURUSD` (source shown as `ScoreCM.com`, Forex).
- Official API docs expose `/api/{symbol}`, batched `/api/latest`, `/api/{symbol}/ohlc`, and SignalR `/hubs/tick`; OHLC supports 1m, 5m, 15m, 30m and 1h. Tick fields include `mid`, UTC `timestamp`, `source` and market state. `allowStale=false` returns 404 after a quote exceeds five minutes; closed markets can otherwise return the last quote with `marketState=closed`. Anonymous REST quota is 15,000 requests/minute/IP; 429 uses `Retry-After`, and 503 indicates feed/store unavailability.
- Current provider pages at search time show BTCUSDT and ETHUSDT quotes, but XAUUSD is “market closed — last price 3d ago” and EURUSD is “market closed — last price 2d ago”. The raw JSON endpoints could not be opened by the web reader, so exact tick timestamps and direct API response freshness remain BELUM DIKETAHUI.
- Biquote terms allow in-product display and caching, prohibit raw-feed redistribution or a competing data API, state there is no SLA, and warn that upstream source terms may also apply. Upstream rights for `aggr` and `ScoreCM.com` remain unverified.
- No Biquote integration or market UI change was made. Loading, stale, closed, missing, rate-limit, disconnect and fallback states remain unimplemented in the current Koin UI. Market Reference remains visual-only and cannot determine outcome, payout or Koin value.

References:
- https://api.biquote.io/docs/
- https://api.biquote.io/terms.html
- https://api.biquote.io/crypto/btcusdt
- https://api.biquote.io/crypto/ethusdt
- https://api.biquote.io/commodities/xauusd
- https://api.biquote.io/forex/eurusd
- https://developers.cloudflare.com/d1/reference/time-travel/
- https://developers.cloudflare.com/d1/platform/limits/

## 8. Decision

**Gate 0 remains NO-GO.** Local Owner/Admin/Global-50 acceptance and the isolated restore rehearsal passed on the prior exact candidate head, but production Owner credentials/guard and active Admin are absent; production D1 remains at migration 0028 with contract-parity gaps; the latest QA-only branch head has no new workflow status; Market Reference is not integrated and its live freshness/underlying-source rights are not accepted; public baseline and independent review remain incomplete.

No public route, production Worker, production D1, secret, binding, balance, ledger, round, settlement or production user was changed.

## 9. Next task

`G0-568-PUBLIC-ROUTE-STATUS-VIEWPORT-MATRIX-AND-VISUAL-BASELINE-CLOSEOUT-001`

Continue with source/route inventory and existing screenshot evidence while Browser Rendering remains within its recorded cooldown. Re-run the four-symbol live timestamp/stale-state probe only after that cooldown expires.
