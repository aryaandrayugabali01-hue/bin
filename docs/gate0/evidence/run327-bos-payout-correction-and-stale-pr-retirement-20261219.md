## Post-checkpoint update — Member Top Up route and CI

- PR #127 now removes the dormant `koin-topup-detail` route, `memberKoinTopUpDetailView` and log-detail click handler. The Member Log retains only the disabled “Top Up Segera Hadir” placeholder; no Top Up detail route, payment API or ledger mutation remains. Updated `tests/member-koin-ui.test.mjs` and the product-contract regression test.
- This is limited to the authenticated Member Koin route/view map in `src/ui.js`; public/auth render paths, Worker API and migrations are unchanged.
- Audit branch exact-head CI #50432870654 SUCCESS; full local D1 migration and validation/regression tests passed; deploy skipped.
- PR #127 exact-head CI #50433180284 remained IN_PROGRESS after local D1 migration completed; validation step was still running.
# Run 327 — BOS payout correction and stale-contract PR retirement

**Task ID:** G0-RUN327-PAYOUT-CORRECTION-AND-STALE-PR-RETIREMENT  
**Timestamp:** 2026-12-19T09:29:14+07:00 (Asia/Jakarta)  
**Mode:** production read-only; repository audit-branch/documentation writes only.

## Authoritative package

- Library file reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: PASS.
- `MANIFEST.json`: 64 entries; 64/64 files present with matching SHA-256 and byte lengths.
- Root README and active priority documents were reopened and scanned. The 11 December ZIP still says 0.89–0.95; that one payout value is superseded by the explicit BOS correction below.

## Current product authority correction

BOS explicitly corrected the old 0.89–0.95 winning-profit component to **0.85–0.95 inclusive**, step 0.01. The total return including original stake is therefore **1.85x–1.95x**.

For stake M: N=M×r; H=M+N; r∈{0.85,0.86,…,0.95}. This is the profit component, not Winrate. Admin Global/Per User Winrate remains a separate 0.00%–100.00% server-side MENANG/KALAH distribution setting. Admin does not configure the multiplier.

The approved 15 December amendment remains active for its separate decisions:
- BATCH_QUOTA retired; PROBABILITY only.
- New-round stake limit 100.00–50,000.00 Koin.
- Initial Global Winrate 50.00% where no Global policy exists.
- Koin is closed-loop/non-cash; manual Admin provisioning only; Top Up disabled.

The previous Run 323–326 assertions that the 11 December ZIP overrides the 15 December approved amendment and that 0.89–0.95/BATCH_QUOTA must be restored are superseded. The ZIP remains immutable; later BOS amendments override only their stated scope.

## Source and test audit

- Main HEAD at start: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- `src/koin-engine.js` already uses `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, `MIN_TOTAL_MULTIPLIER_BP=18500`, `MAX_TOTAL_MULTIPLIER_BP=19500`.
- `tests/koin-engine.test.mjs` covers the 85–95 profit component and 1.85x–1.95x total.
- Active Member Koin views in `src/ui.js` display total 1.85x–1.95x, do not contain Rp/IDR/DATA CONTOH, and keep Top Up as disabled “Segera Hadir”. Existing Member UI tests cover this active view map. Legacy prototype functions remain in source but are overridden by authenticated Member Koin views and are not the active Member render path.
- The repository README had stale 100,000 Koin max and 1 Koin=Rp100 asset-price conversion. Package description still called BINER a digital-asset wallet/trading app. The Global default note incorrectly attributed the 50% seed to migration 0029 instead of 0031. These were corrected on PR #127's non-production branch.
- Active execution docs previously said not to reopen/hash the ZIP each run. They now require reopening the exact Library file and recomputing SHA-256 every execution.

## Stale PRs retired

Closed as superseded, with explicit reason in each PR body:
- PR #126: attempted to restore 0.89–0.95 and BATCH_QUOTA; Owner security work is separate from the stale product contract.
- PR #104: validation-only assertions for 0.89 minimum and BATCH_QUOTA.
- PR #81: old Koin engine candidate with 0.89–0.95/BATCH_QUOTA.
- PR #38: old Koin candidate with 0.89–0.95 and Rp100/Koin conversion.

PR #102 remains open for Owner/auth security work; its product-contract history must not be treated as current authority. PR #127 is an open draft documentation/test reconciliation PR; exact-head CI run `50432616629` was IN_PROGRESS when this evidence was recorded.

## Current production snapshot

- Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployed 2026-12-15T04:30:16Z.
- Domain: `https://biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 applied migration head: 0028. Migrations 0029–0033 in current main are not applied.
- Read-only counts: users 5; owner_guard 0; Koin accounts, Admin operations, ledger, rounds, policy versions and policy audit all 0.
- Production D1 trigger schema still enforces the old 100,000 cap and 85–95 payout floor, and rejects BATCH_QUOTA. Current main migrations 0031/0032/0033 contain the later 50% seed, 50,000 cap and batch-retirement rules, but are not live.
- D1 Studio SELECT metadata: `rows_written=0`; `changed_db=false`.

## Gate 0 decision

**NO-GO.** Current main product logic is aligned with the latest 15/19 December rules, but production Worker v89/D1 migration 0028 are older and have no Koin operational rows. Owner/owner_guard readiness, deployed-source provenance, exact production API parity, public baseline, market provider evidence, D1 restore, Worker rollback and end-to-end A/B acceptance remain incomplete.

No public/auth pages, production Worker, production D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets, domain or traffic were changed. No migration, DDL, DML, provisioning, settlement or deployment was performed.

**Next exact task:** G0-RUN328-EXACT-HEAD-CI-CLOSEOUT-AND-AUDIT-MATRIX-RECONCILIATION — obtain the result of PR #127 CI run 50432616629, fix only evidence-backed test failures, then continue deployed Worker v89/Owner and recovery/rollback acceptance.


## Scheduled execution prompt reconciliation

The existing recurring automation “BINER v1.1 → Eksekusi Sampai Selesai” was updated at 2026-12-19T02:51:21Z. A highest-priority BOS override now records the 15 December approved amendment and the 19 December payout correction; the original 0.89–0.95 line was corrected to 0.85–0.95 profit / 1.85x–1.95x total; PROBABILITY only and BATCH_QUOTA retired are explicit in both the top override and the original product/phase sections. It also records the 50.00% Global default, 50,000 cap, non-cash boundary and stale PR retirements so the next hourly execution cannot restore those obsolete decisions.
