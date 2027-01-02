# G0-R701 — BOS authority correction and live QRIS/Dipay, Koin conversion and 12-symbol audit

**Timestamp:** 2027-01-02 04:43 WIB (Asia/Jakarta)  
**Mode:** Production read-only; no payment or mutation testing.  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.  
**ZIP integrity:** `unzip -t` PASS; manifest 64/64.

## 1. BOS authority applied

This run applies BOS's direct correction dated 2 January 2027:
- Top Up QRIS/Dipay is intended and active product scope.
- `INTERNAL_NOMINAL_PER_COIN_IDR=100`, 1 Koin = Rp100, is intended.
- The Market Reference catalogue is 12 symbols, not four: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD.
- Timeframes remain 1m, 5m, 15m, 30m and 1H.

These are not defects. Earlier audit labels saying otherwise are superseded for these exact scopes. The immutable ZIP remains unchanged; this direct amendment overrides only those exact conflicting clauses.

## 2. Live Worker provenance and source

Cloudflare read-only architecture/version inspection:
- Worker `biner`, version 95, 100% traffic.
- Version ID: `64964be0-4b03-451b-a4ab-f89bad948723`.
- Deployment ID: `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Deployment created: `2027-01-01T17:42:34.072586Z`.
- Version metadata source: API; deployed source commit annotation `f7d53334da560831c409a8425130416a13dce748`; PR #176.
- PR #176 remains open/draft/unmerged; its current head `0684f485e15d5a06905cedfd3873bc815e9b8f1b` is not the same as the deployed commit annotation.

Deployed version binding-name metadata lists ADMIN_USERNAME, ADMIN_PASSWORD, DB, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. It does not list DIPAY_API_KEY or DIPAY_SANDBOX_API_KEY. No secret values were read.

## 3. QRIS/Dipay implementation audit

The exact deployed source file `src/koin-topup.js` at commit `f7d53334da560831c409a8425130416a13dce748` was inspected:
- `DIPAY_BASE_URL = https://www.dipayuk.com/api`.
- Callback URL `https://biner.my.id/api/dipay/callback`.
- `IDR_PER_KOIN = 100`.
- `mode(env)` accepts sandbox/live and defaults to sandbox.
- `apiKey(env, sandbox)` requires `DIPAY_SANDBOX_API_KEY` in sandbox or `DIPAY_API_KEY` in live and returns `DIPAY_CREDENTIALS_MISSING` if absent.
- `createTopup` parses Koin cents and calculates Rupiah invoice amount using the approved nominal ratio. It also requires a valid `DIPAY_MIN_TOPUP_IDR`, idempotency key, fee configuration and QRIS type.
- Invoice response validation checks invoice ID/reference, amounts, provider totals/fees, trusted HTTPS QRIS image/payment URLs, expiry, pending status and sandbox flag.
- Callback/settlement validates paid status, sandbox flag, invoice/reference/amount/total match. Live credit uses a D1 batch with conditional order transition, Koin account credit, append-only `TOPUP_CREDIT` ledger entry, idempotency key and audit log.
- Sandbox settlement marks paid without crediting Koin, as expected for sandbox mode.

**Production blocker:** the source requires `koin_topup_orders`, but the current production D1 schema inventory has no such table. The Worker source checks schema capability and returns a schema-upgrade-required response when it is absent. The active payment feature is present by design, but production invoice creation/credit is not demonstrated operational end-to-end.

**Credential blocker:** the deployed Worker version binding list does not expose the Dipay sandbox/live API-key secret names. The required key and minimum configuration are not evidenced. Values were not read.

No payment request, invoice, provider callback, Top Up credit or ledger mutation was attempted.

## 4. Nominal Koin conversion

The deployed source exports `IDR_PER_KOIN = 100`. This agrees with the current BOS authority and is not a defect. The remaining acceptance work is to validate:
- invoice base amount from Koin decimal/cents;
- exact Dipay amount/reference/total/fee handling;
- no credit from provider fee or unique code;
- paid-only verification and duplicate callback behavior;
- atomic/idempotent account and ledger credit;
- sandbox vs live separation and reconciliation.

Production database still has no Top Up order table, so end-to-end reconciliation remains unverified.

## 5. Market catalogue and feed readiness

Exact deployed `src/config/catalog.js` has 12 rows:
1. XAGUSD
2. XAUUSD
3. AUDUSD
4. EURUSD
5. GBPUSD
6. NZDUSD
7. BCHUSD
8. BTCEUR
9. BTCUSD
10. DOGEUSD
11. ETHUSD
12. LTCUSD

It exports `INTERNAL_NOMINAL_PER_COIN_IDR = 100`. The 12-symbol catalogue and 100 nominal are correct product scope.

Feed acceptance remains open:
- all 12 rows report `feedStatus: UNVERIFIED`;
- all 12 rows have `is5mEnabled: false`;
- most Biquote mappings are marked CANDIDATE; BTCEUR is pending Kraken AssetPairs lookup;
- runtime quote, candle/OHLC, timestamp freshness, refresh, rate-limit, stale/disconnected/missing-data and reconnect acceptance is not yet evidenced for every required symbol/timeframe.
- Market Reference remains visual-only and must not determine round outcome, payout or Koin value.

## 6. Live D1 read-only evidence

Cloudflare D1:
- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied migration head: `0028_winrate_multiplier_contract.sql`.
- Current production table inventory: 24 application tables (plus Cloudflare `_cf_KV`).
- Production tables matching Top Up/Dipay/invoice names: none.
- `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`, `koin_admin_operations=0`.
- Users by role/status: 1 CLOSED Admin, 5 ACTIVE Member, 11 CLOSED Member.
- `owner_guard=0`; policy control row exists (not evidence of configured Winrate version).
- `koin_policy_batches` currently has only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guard.
- stake validation trigger still allows up to 10,000,000 cents (100,000 Koin).

Each query returned `rows_written=0`, `changed_db=false`; all statements were SELECT/PRAGMA. No DDL/DML/migration was run.

## 7. Gate 0 status and next work

**Gate 0 remains NO-GO.** This is not because Top Up, Rp100/Koin or the 12-symbol catalogue are present; these are approved. The real blockers are:
1. Owner custody/bootstrap and independent review of PR #183.
2. Production D1 schema parity and Top Up order schema.
3. Missing/undemonstrated Dipay key bindings and live/sandbox payment acceptance.
4. Reconciliation of invoice, fee, unique code, account balance, ledger and callback idempotency.
5. Runtime feed mapping/freshness/five-timeframe coverage for the approved 12-symbol catalogue.
6. Batch retirement guards, stake-cap parity and Winrate/policy migration parity.
7. Public baseline on the actual active deployment and verified D1 restore/Worker rollback.

**Production impact:** none. Worker, D1, routes, bindings, secrets, public/auth pages, user accounts, Koin balances, ledger, Top Up orders, rounds and settlements were not changed.
