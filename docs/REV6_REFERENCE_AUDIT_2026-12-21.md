# BINER Revision 6 — Reference and Source Audit

**Audit date:** 2026-12-21 (WIB)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Branch inspected:** `main`  
**Main HEAD observed:** `ecb380da49182cdf749b28ec846e5fab3eb993b9`  
**Reference:** `BINER_Member_v1.1_ACUAN_FINAL_REVISI_6_2026-12-20.zip`  
**Gate 0 decision:** **NO-GO**

## 1. ZIP verification and execution

| Check | Result |
|---|---|
| Archive size | 8,996,262 bytes |
| SHA-256 | `123e345331f9036aac7d33f11abc0925cc2bf99008f61abb936264b99dac5533` |
| ZIP integrity check | PASS |
| Entries | 82 total: 81 package files + `MANIFEST_TERKINI.json` |
| Current manifest | 81/81 files match |
| Preserved 11 December baseline | 64/64 files match |
| Included RBAC/assignment logic tests | 19 passed, 0 failed; seven subtests passed |

The ZIP stored at `docs/BINER_Member_v1.1_ACUAN_FINAL_REVISI_6_2026-12-20.zip` is byte-identical to the uploaded archive. Its Git blob SHA is `07c03dec892d14055d2424a0afeb771dbcbe8eab`.

The ZIP is a specification, acceptance, mockup and test-reference package, not an application project or deployable binary. “Running the ZIP” therefore means validating the archive and running the included Python logic tests. The test module states that it models policy logic only and does not exercise the live Worker or D1. Its pass result is not evidence of production RBAC or assignment enforcement.

## 2. Current authority to apply

Revision 6's active authority is the package root `README.md` and `00_ACUAN_TERKINI/`; the 11 December source folder is preserved byte-for-byte and superseded only within explicitly amended scope. The current rules include:

- User, Admin and Owner have separate permissions; no role inheritance.
- `/api/admin/*` is Admin-only. `/api/owner/*` is Owner-only.
- Admin alone changes Global/Per User Winrate and provisions Koin. Owner alone controls Global Pause/Resume.
- Owner has exactly HOME, TRANSAKSI, KELOLA ADMIN and KONTROL SISTEM, with a closed permission allowlist.
- Admin cannot inspect/manage another Admin's account, session, role, password or private audit.
- Each User has at most one active Admin. First claim must be atomic. All list/detail/search/aggregate/export/read/write operations are scoped to that assigned Admin. Cross-Admin access is denied without revealing User information. When an Admin is disabled/deleted, their Users return to UNASSIGNED; no transfer/reassignment route is permitted.
- The Market Symbol Master is exactly 12 symbols: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD and LTCUSD. Catalog/provider mapping is immutable from application controls.
- Koin remains closed-loop, non-cash and non-transferable. Initial Member balance is 0; manual Admin provisioning only; Top Up, payment, QRIS and invoice are disabled.
- The backend-only nominal constant 100 is exclusively for reference-price normalization; it does not make Koin redeemable or give it cash value. No Rupiah/IDR equivalent is shown to Members.
- 15s/30s/45s/60s use PROBABILITY. Exactly 5m uses gated Hybrid resolution: source-consistent P0/P1, freshness/validity/stability, immutable pip/spread settings, market direction only at 2.00 pips or above; below threshold Probability is allowed only if all gates pass. Feed failure/staleness/source change produces `RECONCILIATION_PENDING`, not a fallback outcome/refund.

## 3. Main-source discrepancies

### 3.1 Role isolation and Koin operations

**Observed source:** `src/index.js` (`c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`) and `src/koin-engine.js` (`07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`).

- `requireKoinAdminUser()` tries an Admin session and then accepts a valid Owner session.
- `handleKoinRequest()` allows both `admin` and `owner` roles for `/api/admin/koin/*`.
- Winrate, provisioning and Koin pause endpoint are grouped within the Admin Koin namespace. Under Revision 6, Winrate/provisioning are Admin-only, while global pause/resume is Owner-only.
- Migration `0031_seed_global_winrate_50.sql` selects an active Admin **or Owner** as policy actor (Owner is the fallback if no Admin exists); this also conflicts with the Admin-only Winrate authority and needs correction before the seed is applied.
- This is a direct authorization mismatch. A hidden button or UI-only restriction cannot correct it.

### 3.2 Exclusive Admin-to-User assignment

- No assignment table or equivalent atomic-claim/release mechanism was found in the inspected runtime files or the 33 numbered migrations.
- `GET /api/admin/users` returns the broad users list without an assignment predicate.
- User status update looks up a target User by ID without verifying the acting Admin owns that assignment.
- Assignment-scoped isolation across detail, search, aggregates, exports, Koin Winrate Per User, reset password, provisioning and other operations therefore remains **not implemented/not evidenced** in current main.

### 3.3 Owner console and permissions

- `src/ui.js` exposes three Owner tabs: Ringkasan, Kelola Admin and Kontrol Sistem. Revision 6 requires exactly four: HOME, TRANSAKSI, KELOLA ADMIN, KONTROL SISTEM.
- Current Owner view loads system, Admin accounts and audit only. Approved deposit/withdrawal read-only monitoring and wallet-versus-ledger reconciliation are absent from that view.
- Current Owner delete handler blocks deleting the last active Admin (`LAST_ACTIVE_ADMIN`), while Revision 6 explicitly grants this permission.
- Owner's permission to manage Admin accounts must remain separate from Admin operational control of Users.

### 3.4 Market Symbol Master and Hybrid 5m

- `validateRoundInput()` accepts four new symbols only: `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`. The new product registry requires 12 canonical symbols.
- The current migration `0030_koin_canonical_market_reference_symbols.sql` is also based on the four-symbol set plus historical symbols.
- 300-second rounds are accepted, but `startRound()` applies the Probability outcome expression unconditionally. No same-source P0/P1 resolver, 2.00-pip threshold, per-symbol pip/spread lock, freshness/source-stability gate or `RECONCILIATION_PENDING` state was found.
- The currently inspected market module does not prove the required Biquote coverage for 11 instruments, Kraken Spot's exact XBT/EUR mapping for BTCEUR, Frankfurter FX normalization, or per-symbol live-feed acceptance.
- Migration 0031 selects an active Admin or Owner as the initial Global Winrate actor, with Owner as fallback; this conflicts with the Revision 6 Admin-only Winrate boundary.
- Market provider availability, native symbols, Bid/Ask/Mid, pip sizes, spread limits and production freshness remain **BELUM DIKETAHUI** until runtime evidence is collected.

## 4. What passed and what did not

**Passed:**
- ZIP byte integrity and archive extraction.
- Manifest integrity: 81/81 current files and 64/64 preserved baseline files.
- Included local logic-model test suite: 19 test cases and seven subtests passed.

**Not proven:**
- Live Worker/D1 RBAC, atomic assignment under concurrent requests, session revocation, route-level cross-Admin denial, Owner transaction proof access, wallet reconciliation, provider connectivity or Hybrid 5m settlement.
- Member/Admin/Owner authenticated browser acceptance and Nexus Owner visual parity.
- Current production Worker version/traffic, D1 migration head, Owner singleton/guard state and provider secret availability. The 19 December production snapshot in older documents is historical and was not independently re-read in this audit.

## 5. Scope and production safety

This audit inspected GitHub source and documentation read-only and ran the included package tests locally. It did not write to D1, mutate balances/ledger/rounds, run remote migrations, change Worker settings, deploy code, shift production traffic or modify the public website. No code/runtime file was changed by this documentation audit.

## 6. Required implementation sequence

1. Enforce strict role isolation at route and service boundaries; remove Owner fallback from Admin Koin sessions. Move Global Pause/Resume to explicit Owner authorization while retaining Admin-only Winrate and provisioning.
2. Implement D1-backed exclusive Admin-to-User assignment with atomic claims, assignment-scoped query/service guards and release-on-disable/delete. Add concurrency and cross-Admin negative integration tests.
3. Complete Owner's four-menu console, approved transaction monitoring and wallet reconciliation; align last-Admin deletion with the explicit Owner allowlist.
4. Implement the immutable 12-symbol registry and the specified Biquote/Kraken/Frankfurter adapters; collect per-symbol source and freshness evidence.
5. Implement Hybrid 5m P0/P1 resolution and `RECONCILIATION_PENDING` recovery behavior. Test 15s/30s/45s/60s Probability separately from 5m Hybrid.
6. Run full local D1 migration/integration suite, security tests and browser acceptance for all three roles. Only after Gate 0 evidence is complete may controlled production change approval be requested.

**Decision: GATE 0 NO-GO.** The reference package passed local integrity/tests, but the current main implementation has critical authorization, assignment, Owner-console and market-resolution gaps.
