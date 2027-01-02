# G0-R715 — exact ZIP, PR CI, live Worker/D1 and Market Reference recheck

**Checked at:** 2027-01-02T16:32:59.779+07:00 (Asia/Jakarta)  
**Mode:** GitHub/Cloudflare read-only; audit-branch documentation write only.

## Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Size: 7,873,015 bytes.
- `unzip -t`: PASS.
- Root README and the required 00_PANDUAN documents reopened. Manifest: 64 entries, 64 byte-length/SHA-256 matches, zero missing or mismatched files.
- Manifest artboards: 9 Member main + 14 Member states + 3 Admin Winrate = 26.

## GitHub candidate and CI evidence

- Main remains `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; PR #127 is merged.
- PR #176 remains Draft/open/unmerged at `ab64edd4a1dd74fbb324be38129eb543f55e02be`.
  - Biner CI run [#53242072447](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072447): SUCCESS. Exact-head log runs `npm run check && npm test`; TAP summary 603 tests, 602 pass, 0 fail, 1 skipped.
  - UI Boot QA run [#53242072442](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072442): SUCCESS. `npm run check` and `npm test` step completed; TAP plan `1..600`. Playwright 393x852: root HTTP 200, splash hidden, logo `nx-boot-breathe`, old spinner absent, 0 page errors, 0 failed requests. `/api/auth/me` returned 401 without a session; `/api/market` returned 200. This is loader/root smoke, not authenticated Member/Admin acceptance.
  - Live Observation run [#53242072485](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072485): SUCCESS as a probe workflow. Custom-domain routes were Cloudflare 403 challenge; workers.dev root/health were 200 and readiness was 503 NOT_READY. The live response still advertised Top Up enabled with DIPAY_QRIS.
  - The CI's `isolated-restore-rollback-rehearsal.mjs` explicitly creates a **synthetic local D1 0028 snapshot**, restores it to local D1, and applies migrations through 0041. Its PASS is not a production backup/restore rehearsal.
- PR #176's changed source includes `src/koin-topup.js` with Dipay endpoints/callback and `IDR_PER_KOIN = 100`; migration `0041_koin_topup_qris.sql` enables QRIS Top Up and rebinds ledger triggers. These conflict with the active 19-Dec BOS authority and disabled Top Up contract. PR #176 must remain unmerged as-is despite green CI.
- PR #186 remains Draft/open/unmerged at `bc30161458f47dd7c093280d782a127234460756`. CI [#53235613205](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53235613205) is SUCCESS: 422/422 pass, 0 fail, 0 skip; deployment skipped. Its fail-closed retired-BATCH_QUOTA policy fix remains a candidate, not production evidence.

## Fresh Cloudflare production snapshot

- Worker `biner`: latest deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, version `64964be0-4b03-451b-a4ab-f89bad948723`, traffic 100%, created `2027-01-01T17:42:34.072586Z`.
- Binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding name was present. No secret values were read.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: applied migration head `0028_winrate_multiplier_contract.sql`; 24 application-visible tables and 34 triggers. Owner=0, active Admin=0, owner_guard rows=0; Admin assignment and auth_epoch tables absent. Koin account, ledger, round, policy-version, policy-audit and legacy batch rows all 0.
- Read-only stake trigger still permits `100.00–100,000.00` Koin, not the approved `100.00–50,000.00` range.
- D1 queries were SELECT-only; `rowsWritten=0`. No production data changed.

## Market Reference source check

- Main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` uses Kraken → Binance → CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT, 24-hour ticker data only, 5-second cache and 60-second stale fallback. It does not provide the four approved pairs × five timeframes.
- Main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; source contains no market-price/provider dependency, supporting outcome separation.
- Exact provider rights and a compliant live feed for the required pair/timeframe matrix remain BELUM DIKETAHUI.

## Gate 0 decision

**GATE 0: NO-GO.** Critical blockers remain Owner custody and role assignment, production D1 schema/cap parity, Top Up disabled parity, required Market Reference coverage/rights, complete accepted public baseline, production snapshot restore/Worker rollback proof, and authenticated Member/Admin live acceptance. The successful PR CI and synthetic local restore do not close these production gates.

## Change statement and next task

- This run changed only audit documentation on `audit/gate0-v11`.
- Public/auth pages, production Worker, production D1, bindings/secrets, balances, ledger, rounds, settlements and users: **unchanged**.
- Next exact Gate 0 task: continue the Market Reference rights/coverage audit against the four approved pairs and five timeframes, then update the decision matrix with source/provider evidence. Production restore remains gated by the existing explicit export authorization workflow.
