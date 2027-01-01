# G0-R700 — Live Cloudflare, D1, market and public baseline reconciliation

**Timestamp:** 2027-01-02T04:30:20+07:00 (Asia/Jakarta; run start)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Current main:** `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`  
**Audit branch before evidence commit:** `b5d503a50d522bc755a8ed15561e37c5173d4fc8`  
**Mode:** production read-only + existing isolated QA; no production mutation.

## 1. Authority and branch

The exact ZIP was reopened from the existing Library attachment. SHA-256 and ZIP integrity passed. README root remains highest authority; the 15 and 19 December BOS amendments override only their stated product decisions.

The audit branch is an existing draft PR #60. Its base is `ebcc6e2c430c268e30fb44556391907f58cd8e6b`, two commits behind current main. The branch is not merged or deployed. Current main is used as the source-of-truth for product code/migrations; branch staleness is recorded.

## 2. Production Worker and secrets

Cloudflare API confirms Worker `biner` version 95 at 100% traffic. Deployment ID: `836d7011-5551-432f-9756-cbd4b7406a8e`; active version ID: `64964be0-4b03-451b-a4ab-f89bad948723`; source annotation: `f7d53334da560831c409a8425130416a13dce748`. This source is PR #176, still open and draft, not merged into main.

Production secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential or Dipay API key names are present. Secret values were not retrieved.

## 3. Production D1

Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028`. D1 Studio SQL catalog: 24 tables and 34 triggers. The D1 REST metadata field `num_tables=0` is inconsistent with the SQL catalog.

Read-only counts:
- users: 5 active Member, 11 closed Member, 1 closed Admin;
- Owner guard: 0;
- Koin accounts: 0;
- Koin ledger: 0;
- Koin rounds: 0;
- policy control: 1 row, `is_paused=0`;
- policy versions: 0;
- policy audit: 0;
- batch rows: 0.

Trigger evidence:
- stake bounds still allow 10,000,000 cents = 100,000.00 Koin;
- new-round trigger enforces PROBABILITY and rejects batch references;
- settlement trigger validates profit 85–95 and total multiplier 18,500–19,500 basis points with round-up arithmetic;
- batch table has a no-delete trigger only; no INSERT/UPDATE guard is present.

Main migration 0031 requires an active Admin/Owner actor before seeding Global 50.00%; production currently has none, so the seed would not be created. Migration 0032's 50,000.00 Koin cap is not applied. Migrations 0039/0040 are not in current main; they appear in PR #176.

## 4. Existing QA environment

Worker `biner-qa` version 3 is bound to separate D1 `biner-qa-db` (UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`). QA D1 is at migration 0041 and has 26 tables. It contains one active Owner, one active Admin, one owner_guard row, zero admin assignments, zero Koin accounts/ledger, one policy control/version/audit row, zero batch rows, and a Top Up orders table. QA Worker bindings include the separate D1, `BINER_BOOTSTRAP_KEY`, and `DIPAY_MODE=sandbox`. QA is isolated but not a clean contract-compliant acceptance baseline because migration 0041 enables Top Up.

## 5. Live Worker product drift

PR #176 source commit `f7d5333` adds `src/koin-topup.js`, Top Up routes, Dipay callback handling, `topUp.enabled=true`, `IDR_PER_KOIN=100`, a 12-symbol market catalogue, and migration 0041. The migration's 22 December note enabling Top Up is superseded by the latest direct BOS authority. Production D1 has no Top Up orders table and production secrets lack Dipay API credentials, so end-to-end Top Up is not proven; the code/UI route remains present in the live Worker.

The current main source does not expose active Top Up handling and retires the legacy Dipay callback. The live Worker v95 is therefore out of parity with current main and BOS product authority.

## 6. Market Reference

Biquote official docs retrieved 2027-01-02 document BTCUSD, ETHUSD, XAUUSD and EURUSD, with OHLC intervals 1m, 5m, 15m, 30m and 1h. They do not document BTCUSDT/ETHUSDT, so exact BTC/USDT and ETH/USDT mapping is unverified. PR #176 catalogue uses BTCUSD/ETHUSD and has `is5mEnabled=false` for all entries. Runtime acceptance of the required 20 combinations is incomplete.

Biquote terms say quotes are indicative, sourced from third parties, may be delayed/interrupted/incomplete/wrong, and the free service has no SLA. It remains visual-only; never an outcome or payout source. Sources: https://api.biquote.io/docs/ and https://api.biquote.io/terms.html.

## 7. Public baseline

Run #53195327289 artifact `run699-public-route-baseline.zip`, SHA-256 `958a1dc107e3c830b2482e29581adc8b1f6e842402f262a7689e580c95e5d1bc`: 28 route checks, 26 matching expected status, two hero assets 404; 17 screenshot attempts were 403 challenge pages.

Run #53195924504 artifact `run700-public-baseline.zip`, SHA-256 `7eef4ca4d2d11a23d28804544a7d1260211c599ad28af859b06376a0578ff400`: all 48 capture attempts failed at Browser Rendering API authentication (401 error 10000), so it did not test the origin.

Direct Cloudflare Browser Rendering content returned HTTP 200 for root and privacy; both meta descriptions still describe wallet/trading. Valid root screenshots captured with matching baseline viewport/device settings:
- [Mobile 390×844, deviceScaleFactor 2](screenshots/run700-root-mobile-390x844.png), PNG 780×1688, 751001 bytes, SHA-256 `33d9a4d7559c0b0a0c19e01b6af383697a737763541c333357ae2c7f5dff3966`.
- [Desktop 1365×900, deviceScaleFactor 1](screenshots/run700-root-desktop-1365x900.png), PNG 1365×900, 577675 bytes, SHA-256 `f167fe8ea087d03ce18214b9c7931e8c49901eb6454fae5f2192360fd1a8d2fb`.

Both screenshot files were re-fetched from GitHub and verified as complete PNGs. A truncated 1440×900 attempt was removed. Terms/auth screenshots remain incomplete; privacy mobile screenshot is captured in the addendum.

## 8. CI and restore

- Current main commit `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`: Biner CI #53107088704 passed 419/419; deploy skipped.
- Audit branch commits: Biner CI #53203449573 and #53203445247 each passed 440/440, including local D1 migration; deploy skipped.
- PR #183: 422/422 PASS, open/unmerged, no independent review.
- PR #184: 420/420 PASS, open/unmerged.
- PR #176: exact-head CI #53175005618 failed with 599 passed, 5 failed, 1 skipped; UI Boot QA #53175005506 failed with 598 passed, 6 failed, 1 skipped. Failures include public/auth frozen-source fingerprint drift, empty CSS rules, and boot-splash/browser-chrome assertions. PR #176 remains draft/open despite its source being live in v95.

Restore workflow #53203221532 failed at D1 export with Cloudflare API token authentication error 10000. Direct Cloudflare connector export completed read-only at bookmark `000003e6-00000002-00005153-d7e304b92767bc07bab53d411598f2a3`; container DNS blocked signed export download, so local restore is not verified.

## 9. Production boundary

No production Worker deployment, D1 write/migration, secret/binding change, Owner/Admin provisioning, balance/ledger/round/settlement mutation, or public/auth source change occurred. SQL was SELECT-only. Export was read-only. Changes in this run are audit-branch evidence and screenshots only.

## 10. Decision

**GATE 0 NO-GO.** Owner, production parity, Global policy seed, 50,000 cap, batch write retirement, live Top Up/IDR drift, exact market mapping, complete public baseline, local restore, PR #176 CI and independent PR #183 review remain unresolved.

Next exact task: **G0-R701 — Owner bootstrap/security QA against existing biner-qa, plus completion of legal/auth public screenshot baseline.**

## Additional privacy-page screenshot

The privacy page mobile screenshot is stored at `screenshots/run700-privacy-mobile-390x844.png`: CSS viewport 390×844, deviceScaleFactor 2, PNG 780×1688, 709274 bytes, SHA-256 `126b69fe421cd179794ad61f04554a4a7b5f3096b0316f27f9932570d570a545`. The file was re-fetched from the audit branch and verified as a complete PNG with IEND. Terms and auth screenshots remain pending.

## Additional terms-page screenshot

The terms page mobile screenshot is stored at `screenshots/run700-terms-mobile-390x844.png`: CSS viewport 390×844, deviceScaleFactor 2, PNG 780×1688, 699620 bytes, SHA-256 `15ca2127852bb67208acdbdcfcb01e3f9d2d9b36772e58010536e2bfa1ef3ba4`. The file was re-fetched from the audit branch and verified as a complete PNG with IEND. Member/Admin/Owner auth screenshots remain pending.

## Additional auth-route screenshots

The following mobile captures were generated through connected Cloudflare Browser Rendering at CSS viewport 390×844, deviceScaleFactor 2, PNG 780×1688:
- Admin login: SHA-256 `b0c29c54b1a38ab191090daae7b358d21b7a0eac663c92e14c7359572a1ecc80`, 67756 bytes.
- Owner login: SHA-256 `d8ebeb7a37553d94e06e873cafe3847eec9e0936021e2dc2ed0fc64aa4f230be`, 67814 bytes.
- Member login: SHA-256 `89c2c6eaf950e40f83ecbe66809eaf80f548aac00411fb22916179bdc9505eb1`, 365077 bytes.
- Member register: SHA-256 `820cc9752326aa92cf5d18c7a3dc9231ef9d773883e37dbd1c207a5abd2d319d`, 68040 bytes.

## Owner preflight clarification

Main `scripts/check-owner-secrets.mjs` requires OWNER_USERNAME + OWNER_PASSWORD after first Owner claim; BINER_BOOTSTRAP_KEY is first-claim-only. Production has none of these secret names and no Owner row, so Owner auth mode is not configured. Existing QA has one Owner and one matching guard but only BINER_BOOTSTRAP_KEY, so QA re-auth mode is OWNER_REAUTH_CREDENTIALS_REQUIRED. Main CI #53107088704 ran the Wrangler Owner bootstrap integration test successfully with synthetic credentials and isolated local D1 (419/419 total); this is not live Owner acceptance. Main src/index.js still contains legacy Admin direct-credential auto-provision; PR #183's Owner-managed fix is open/unmerged and has no independent review.

## Additional Market Reference source audit — PR #176

The deployed candidate's src/config/catalog.js lines 9–77 defines 12 candidate instruments with USD/IDR or EUR/IDR FX reference pairs; BTC and ETH are BTCUSD/ETHUSD, not BTC/USDT and ETH/USDT; every is5mEnabled flag is false; line 89 declares INTERNAL_NOMINAL_PER_COIN_IDR=100. In src/member-market.js, line 62 defines ceilKoinAmount; lines 228–239 fetch Frankfurter USD/IDR and EUR/IDR; lines 284–287 and 313–316 produce bid_koin/ask_koin/price_koin; line 362 requires conversion_status=AVAILABLE; line 469 converts OHLC candle values into Koin. This directly violates the BOS no-IDR/no-exchange-rate and visual-only rules.

The market QA script requires price_koin for visual_quote_data_ready, tests 12 symbols and M15 only, and its workflow is limited to the old QA branch with continue-on-error=true. It does not prove the required four instruments × five timeframes. Biquote's official docs show BTCUSD/ETHUSD/XAUUSD/EURUSD and 1m/5m/15m/30m/1h, not BTCUSDT/ETHUSDT. Raw API runtime checks through web.open were inaccessible; runtime acceptance remains BELUM DIKETAHUI.
