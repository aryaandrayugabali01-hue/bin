# BINER v1.1 — Direct BOS Authority Override (2 January 2027)

**Authority:** BOS direct instruction in the active project conversation, 2 January 2027.  
**Scope:** Correct and supersede only the exact earlier claims concerning (1) Top Up QRIS/Dipay, (2) the internal nominal Koin conversion, and (3) the Market Reference catalogue size and membership.  
**Precedence:** This direct instruction supersedes conflicting statements in `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md`, the January 1 README authority note, and audit conclusions in Runs G0-R697 through G0-R700 for these exact scopes. The 11 December reference ZIP remains immutable and continues to govern all non-conflicting scope. Do not modify the ZIP.

## 1. Active BOS decisions — authoritative

1. **Top Up QRIS/Dipay is an intended, active product feature.** It must not be classified as a defect merely because it exists in source or production configuration. Its readiness must be audited as a payment integration, including provider credentials and mode, invoice creation, callback verification, status reconciliation, idempotency, atomic Koin credit, ledger and audit records, expiry/error/retry handling, and UI/API behavior.
2. **`INTERNAL_NOMINAL_PER_COIN_IDR=100` is intentional.** The nominal conversion is **1 Koin = Rp100**. It must not be flagged as a defect or removed. Audit arithmetic, rounding, invoice amount matching, ledger credit, display consistency and reconciliation against this approved rate.
3. **The approved Market Reference catalogue contains 12 symbols, not four.** The 12-symbol requirement is:
   - XAGUSD
   - XAUUSD
   - AUDUSD
   - EURUSD
   - GBPUSD
   - NZDUSD
   - BCHUSD
   - BTCEUR
   - BTCUSD
   - DOGEUSD
   - ETHUSD
   - LTCUSD
4. The approved chart timeframes remain **1m, 5m, 15m, 30m and 1H**.
5. Market Reference remains a visual reference; it does not determine round outcomes or payout. Provider mapping, feed freshness, five-timeframe runtime coverage, stale/disconnected states, rights and licensing remain acceptance subjects.

## 2. Exact supersession

The following statements are superseded for the three scopes above and must not be repeated as current requirements:
- “Top Up disabled / Segera Hadir placeholder only / QRIS-Dipay disabled.”
- “No IDR/Rupiah value or exchange rate / no 1 Koin = Rp100.”
- “Exactly four Market Reference symbols” and any claim that the 12-symbol catalogue is itself a product defect.

This is a narrow override. The approved 15 December decisions and 19 December payout correction remain in force for all other matters: PROBABILITY only, BATCH_QUOTA retired, Global Winrate default 50.00%, stake 100.00–50,000.00 Koin, initial Member balance 0, manual Admin provisioning, separate Admin Winrate and payout component r=0.85–0.95 with total return 1.85x–1.95x. Other non-conflicting ZIP decisions remain active.

## 3. Production implementation evidence — separate from the product decision

Read-only verification in Run G0-R701:

- Active Worker: `biner`, version **95**, 100% traffic; Cloudflare version ID `64964be0-4b03-451b-a4ab-f89bad948723`; deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Deployed source annotation: commit `f7d53334da560831c409a8425130416a13dce748`, PR #176. PR #176 remains open/draft; its current PR head differs from the deployed source commit.
- The deployed source includes `src/koin-topup.js`, Dipay invoice/callback logic, `IDR_PER_KOIN = 100`, idempotency and conditional ledger-credit handling. This is aligned with the BOS product decision at source level.
- The deployed Worker version metadata exposes no `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY` secret bindings. The source requires one according to `DIPAY_MODE`; the required production/sandbox credential custody is therefore not evidenced in this version metadata. No secret values were read.
- Deployed source checks for `koin_topup_orders` and returns a schema-upgrade-required response if it is absent. Production D1 is at migration 0028 and its live SQLite table inventory contains no `koin_topup_orders` table. The current production payment path is therefore **not proven operational end-to-end**. This is a production integration/parity blocker, not a reason to disable Top Up or reverse the BOS decision.
- Deployed `src/config/catalog.js` contains the exact 12 symbols listed above and exports `INTERNAL_NOMINAL_PER_COIN_IDR = 100`. All 12 catalogue rows are marked `feedStatus: 'UNVERIFIED'`; all 12 have `is5mEnabled: false`; provider mappings are candidate or pending lookup. The 12-symbol catalogue and nominal rate are correct product scope. The unresolved issue is live feed/mapping/timeframe acceptance.
- No payment request, invoice, callback, Koin credit, user mutation or production D1 write was executed in this audit.

## 4. Gate 0 classification correction

Runs G0-R697, G0-R698, G0-R699 and G0-R700 contain historical statements that incorrectly labelled Top Up, the Rp100 nominal conversion, or the 12-symbol catalogue as contrary to BOS. Those classifications are superseded. Keep their raw evidence of the deployed code/schema as historical facts, but use this document to correct their policy classification.

Current real blockers remain:
- Production D1 migration parity (currently 0028) and missing Koin Top Up order schema.
- Missing/undemonstrated Dipay credential bindings and end-to-end invoice/callback/ledger reconciliation.
- Owner custody, Owner bootstrap and independent security review.
- Koin ledger/account/round/policy acceptance, migration guards and stake cap parity.
- 12-symbol live provider mapping, freshness, all five timeframe acceptance, stale/error handling and provider rights.
- Current deployed Worker vs main/release provenance, current public baseline and restore/rollback acceptance.

All production SQL in this run was SELECT/PRAGMA only. No production Worker, D1, binding, secret, public/auth page, user, balance, ledger, payment, round or settlement was changed.
