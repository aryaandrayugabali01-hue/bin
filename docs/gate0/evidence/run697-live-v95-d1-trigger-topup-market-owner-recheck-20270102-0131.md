# G0-R697 — Live Worker v95, D1, product-contract and QA recheck

**Timestamp:** 2027-01-02T01:31:44+07:00 (Asia/Jakarta)  
**Mode:** read-only production inspection; QA evidence only  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive check:** 65 entries; ZIP CRC test passed; root README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md` (SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`).

The direct BOS authority supplied in this run supersedes only the conflicting ZIP clauses: PROBABILITY only, BATCH_QUOTA retired, no IDR/Rupiah value or exchange rate, Top Up disabled, and winning profit component 0.85–0.95 inclusive in 0.01 steps. Candidate-branch documents dated 24 December 2026 and 1 January 2027 that reintroduce QRIS Top Up or Rp100/Koin are not applicable to this run.

## GitHub state

- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Existing audit branch: `audit/gate0-v11`; prior recorded head `1038d4f9463e7d859b25bb8ae251c26fc90ff823`; PR #60 remains draft.
- PR #176: open, draft, unmerged; head `f7d53334da560831c409a8425130416a13dce748`. Its candidate authority files explicitly require QRIS Top Up and state Rp100/Koin, which conflicts with the direct BOS authority in this run.
- PR #184: open, unmerged; head `d523e6d2d53c1c47d19e5317ee24d01454379148`; exact-head CI #53173998820 passed 420/420 and its deployment job was skipped.

## Active production Worker

Cloudflare inspection confirms Worker `biner` version **v95**, 100% traffic:
- Version ID: `64964be0-4b03-451b-a4ab-f89bad948723`
- Deployment ID: `836d7011-5551-432f-9756-cbd4b7406a8e`
- Created: `2027-01-01T17:42:29.229111Z`
- Deployment timestamp: `2027-01-01T17:42:34.072586Z`
- Cloudflare metadata source: `api`; it does not expose a Git commit SHA. Existing Run 684 evidence correlates this deployment to PR #176 head `f7d5333`.

Active version bindings (names/types only): `DB` D1, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner/bootstrap binding is present. The deployed source references `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`, but those names are not present in the active version binding metadata.

The deployed bundle contains:
- `src/index.js` importing `handleKoinTopupRequest` and `handleDipayTopupCallback`.
- `/api/koin/topups` routing to the Top Up handler and `/api/dipay/callback` routing to the Dipay callback handler.
- `/api/config` advertising `topUp.enabled: true`, provider `DIPAY_QRIS`.
- `src/koin-topup.js` with `IDR_PER_KOIN = 100` and QRIS/Dipay invoice and settlement logic.
- `src/ui.js` with a Member Log > Top Up tab, a Tambah Koin invoice form, QRIS detail and Top Up history.
- The missing production Top Up table causes a schema-upgrade response; this is not the required inert placeholder because the UI, API surface and enabled config remain present.

## Market Reference source audit

The deployed `src/config/catalog.js` contains 12 instruments:
`XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD`.

Every row is marked `feedStatus: UNVERIFIED`; provider symbol status is `CANDIDATE` or `PENDING_ASSET_PAIRS_LOOKUP`; every row has `is5mEnabled: false`. The same module exports `INTERNAL_NOMINAL_PER_COIN_IDR = 100`.

The deployed `src/member-market.js` defines the five chart intervals M1/M5/M15/M30/H1, but routes data through Biquote/Kraken candidates and performs FX-to-IDR/Koin display calculations. Five interval labels therefore exist, but the four approved symbols, verified provider mappings, 5-minute feed acceptance and visual-only/no-Koin-value rule are not proven.

## Production D1 read-only evidence

Database: `biner-db`; binding `DB`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

- Latest applied migration: `0028`.
- User aggregates: 1 Admin/CLOSED; 5 user/ACTIVE; 11 user/CLOSED; no Owner.
- `owner_guard` rows: 0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches`: all 0 rows.
- `koin_policy_control`: one row, `is_paused=0`.
- `koin_topup_orders` is absent.
- SELECT-only queries; no DDL/DML; `rows_written=0`; `changed_db=false`.

The 19 Koin triggers show:
- New Global policy and new round inserts are guarded to PROBABILITY only; the round guard rejects non-null batch identifiers.
- The legacy `koin_policy_batches` table has a no-delete trigger but no corresponding INSERT/UPDATE retirement guard.
- Stake-bound trigger remains 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin, not the required 100.00–50,000.00.
- Settlement trigger arithmetic enforces winning profit 85–95 and total multiplier 1.85x–1.95x; this matches the direct BOS 19 December correction.

## QA and restore

- Main CI #53107088704: `npm run check && npm test` passed 419/419; production deploy job skipped.
- PR #184 exact-head CI #53173998820: 420/420 passed; production deploy job skipped; PR remains open.
- PR #176 UI Boot and Mobile QA #53175000265: 598 passed, 6 failed; Chromium/browser steps skipped. Failures include boot-splash helper assertion, empty CSS rule hygiene, missing historic Worker commit object, public/auth frozen-block hash mismatch, missing boot-loader class, and public browser-chrome assertion.
- PR #176 Production Live Observation #53175000285 was cancelled.
- D1 export API completed, but the signed R2 download is inaccessible from the Cloudflare execution allowlist; container DNS resolution for the R2 host failed. Restore/import and rollback rehearsal remain unverified. Existing restore workflow #53174614083 failed at export with Cloudflare API permission error 10000.

## Gate 0 decision

**NO-GO.** Critical blockers remain: production Worker source is not aligned with the current BOS authority; Owner custody/bootstrap is absent; D1 is still at 0028 with no Owner or Koin data; stake cap is 100,000; batch table lacks INSERT/UPDATE retirement guards; market catalog/provider acceptance is incomplete; browser acceptance and restore/rollback are unverified.

No public page, production Worker, D1 row, binding, secret, user, balance, ledger, round, settlement or traffic setting was changed by this run.

## Next exact task

`G0-R698-OWNER-BOOTSTRAP-AND-PRODUCTION-ROLLBACK-PROVENANCE`: inspect the deployed Owner bootstrap path and existing rollback controls, prove the exact failure path with read-only evidence, and update the audit branch. Keep production unchanged.
