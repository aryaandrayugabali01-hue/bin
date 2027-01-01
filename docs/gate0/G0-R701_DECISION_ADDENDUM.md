# Gate 0 Decision Addendum — G0-R701

**Timestamp:** 2 January 2027, 04:43 WIB (Asia/Jakarta)  
**Applies to:** `audit/gate0-v11`  
**Status:** **NO-GO**  
**Supersession:** This addendum is the controlling correction for the exact BOS-authority classifications in Runs G0-R697 through G0-R700. Read it together with `BOS_AUTHORITY_OVERRIDE_2027-01-02.md`. The 11 December ZIP remains immutable and governs all non-conflicting product and execution requirements.

## Effective BOS decisions

The current direct BOS decision is:
- Top Up QRIS/Dipay is intended and required product functionality.
- `INTERNAL_NOMINAL_PER_COIN_IDR=100`; 1 Koin = Rp100 is intentional.
- The market catalogue is exactly the approved 12 symbols listed in the authority overlay, not four.
- Chart intervals remain 1m, 5m, 15m, 30m and 1H.

**Do not classify the existence of the Top Up/Dipay source, the nominal Rp100 conversion, or the 12-symbol catalogue as a defect.** The contrary authority wording currently present in `main/docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` and earlier Run 697–700 conclusions is superseded for these exact scopes by the direct BOS instruction in the active conversation. No main or production file was changed in this audit.

## Current Gate 0 decision

Gate 0 remains NO-GO because critical implementation/release evidence is incomplete:

1. **Top Up runtime readiness:** deployed Worker v95 source commit `f7d53334da560831c409a8425130416a13dce748` contains Dipay invoice/callback paths and the approved conversion. The deployed version binding metadata does not expose `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`; production D1 is migration 0028 and has no `koin_topup_orders` table. Therefore live invoice creation, callback settlement, atomic ledger credit and reconciliation have not been proven operational.
2. **Market runtime readiness:** the deployed v95 catalog contains the exact approved 12 symbols, but all are marked `feedStatus=UNVERIFIED`; every entry has `is5mEnabled=false`; mappings are candidate/pending. All 12 × 5 timeframe runtime acceptance is incomplete.
3. **Owner and role custody:** production has Owner=0 and owner_guard=0; only one CLOSED Admin is present. PR #183 is open, unmerged, and has no submitted independent review.
4. **Database and game parity:** production migration head is 0028. The stake trigger still allows 100,000.00 Koin instead of the approved 50,000.00 limit; BATCH_QUOTA retirement INSERT/UPDATE guards are missing; Koin accounts, ledger, rounds, policy versions and policy audit are empty. Migrations/seed and auth-assignment parity are not live.
5. **Public baseline and release provenance:** active Worker v95 is deployed from PR #176 source while PR #176 is open/draft/unmerged; current public/auth baseline, the previous 404/403 capture issues, and the approved release chain require complete current evidence.
6. **Backup and rollback:** D1 export/bookmark availability is not successful restore verification. D1 restore and Worker rollback rehearsal are not yet proven.

## Run G0-R701 evidence

- Worker v95 / 100%: version ID `64964be0-4b03-451b-a4ab-f89bad948723`; deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Production D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028.
- D1 user counts: 1 CLOSED Admin, 5 ACTIVE Member, 11 CLOSED Member; Owner guard 0.
- D1 counts: Koin accounts 0, ledger 0, rounds 0, policy versions 0, policy audit 0, policy batches 0, Admin Koin operations 0.
- D1 table inventory has no `koin_topup_orders`.
- Exact deployed catalog: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD.
- Exact deployed source has `IDR_PER_KOIN=100`; this is approved.
- No Top Up payment, callback, credit or other mutation was executed.

All production D1 SQL in this run was SELECT/PRAGMA-only: `rows_written=0`, `changed_db=false`. No Worker deployment, D1 migration/write, secret/binding change, user provisioning, Koin mutation, round, settlement, public/auth page change or live payment test occurred.

## Next exact execution

`G0-R702-TOPUP-MIGRATION-AND-DIPAY-CREDENTIAL-PREFLIGHT`

- Verify the existing migration 0041 contents and dependencies on a clean isolated D1 replay of the current source lineage; do not apply to production.
- Validate Dipay sandbox/live configuration and secret *presence names/status* without reading values or initiating a payment.
- Add/execute isolated tests for invoice idempotency, callback HMAC, paid-state verification, amount/ref/fee/unique-code matching, duplicate callback and atomic `TOPUP_CREDIT`.
- Continue separate Owner/security, 12-symbol × 5-timeframe, public baseline, restore and rollback items.
