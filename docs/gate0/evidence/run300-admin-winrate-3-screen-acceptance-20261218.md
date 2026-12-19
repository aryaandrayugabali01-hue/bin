# Run 300 — Admin Winrate 3-screen acceptance audit

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Authoritative mockups and contract
- Mockups: 09_MOCKUP_REFERENSI/03_Admin_Winrate/24_Admin_Winrate_Global.png, 25_Admin_Winrate_Per_User.png, and 26_Admin_Winrate_Audit_Log.png.
- Final spec: 00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md. It requires Global/Per User scope resolution, PROBABILITY and BATCH_QUOTA, isolated per-scope batches, effective time/expiry, active/disabled state, mandatory reason, versioned policy, server-side audit, pause, and separate target/actual winrate.
- Global artboard requires target slider, distribution mode selector, batch size, effective-from/until, active status, global pause, projection preview, and recent policy audit.
- Per User artboard requires member search/selection, override active toggle, target, Global reference, inherited mode/batch/schedule, reason and explicit save.
- Audit Log artboard requires policy scope, target before/after, actor, reason, version and timestamp in a dedicated policy history.

## Current main UI findings
- src/ui.js blob d2b5a7cd2c54ac2da15aa976127bb141fbfbf693: adminView() begins at line 4608; bottom navigation is dashboard/users/winrate/audit-log at line 4652; one combined winratePanel begins at line 4678; it renders as one Winrate panel and a generic Audit Log panel at lines 4692–4693.
- The Winrate panel contains Global and Per User sliders in the same view, auto-saves on slider release, and uses fixed hidden reason strings. There is no Global/Per User sub-screen, explicit Per User save action, member search, override enable/disable control, distribution mode selector, batch-size field, effective-from/until input, Global pause control, projection preview, or separate policy-audit view.
- The generic Audit Log calls /api/admin/audit and renders only time, actor, action and entity. It does not call the Koin policy audit endpoint and does not display scope, target, before/after, reason, effective time or policy version.
- Current UI text advertises a 1.85x–1.95x total multiplier including stake. The active ZIP defines a 0.89–0.95 profit factor, hence a 1.89x–1.95x total prize.

## Current main API and engine findings
- src/koin-engine.js blob a7f05d48dc95c113fa9651cf179af580cceb95d2: policy writes reject distributionMode/mode/batchSize at lines 338–341 and set mode=PROBABILITY/batchSize=null at lines 353–354.
- Backend supports effectiveAt/expiresAt/reason/enabled in insertPolicy; Global pause endpoint exists at lines 433–450; Koin policy audit GET exists at lines 504–508; batch listing GET exists at lines 510–512. The UI does not call the Koin pause or Koin audit endpoints; no batch creation/allocation endpoint is present.
- Current tests: tests/admin-winrate-slider.test.mjs blob 9ab7e1392f2201b4ff4c9a985d0e137e7edbdea0 contains six slider-focused tests (lines 13, 27, 39, 49, 54, 71); tests/koin-admin-ui.test.mjs blob 38fc0365e739dce4b263eb5a3bc1b78229adb928 contains three UI tests (lines 16, 29, 41). Neither verifies three distinct admin artboards, pause UI, schedule/expiry inputs, batch allocation or detailed policy audit display.
- tests/koin-engine.test.mjs blob c960690b375eb61b1928d817b29ac9bee36fa165 explicitly asserts at line 275 that BINER v1.1 retires BATCH_QUOTA and supports PROBABILITY only. This directly contradicts the active 11-Dec ZIP.

## Member non-cash boundary cross-check
- Current Member Koin screens are separately implemented and tests/member-koin-ui.test.mjs checks that those screens do not render IDR/Rp/deposit/withdrawal and that Top Up remains a disabled placeholder.
- Legacy deposit/withdraw view functions remain in src/ui.js (lines 4541, 4563 and related lines), but the authenticated Member page allowlist at render() line 5294 excludes those legacy routes. tests/legacy-decommission.test.mjs verifies legacy financial APIs return 410 LEGACY_FEATURE_DISABLED before D1 access. Treat this as protected legacy residue, not as an active Member payment flow.

## Acceptance decision
- Admin Winrate 3-screen acceptance: NO-GO. The current implementation is one combined Winrate panel plus a generic audit panel, not the three specified screens, and the current UI/API/tests explicitly retire BATCH_QUOTA and use the wrong payout range.
- Green CI (389/389) does not establish active-ZIP conformance because the tests assert the retired contract.
- No code, migration, Worker, D1, user, policy, balance, ledger or production resource was changed. This was source/mockup/test inspection only.