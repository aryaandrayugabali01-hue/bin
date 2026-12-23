# BINER Gate 0 Progress Ledger

## Run 461 — 2026-12-24 04:35 WIB

| Task ID | Work performed | Files/refs | Commit / test | Result | Blocker | Next action |
|---|---|---|---|---|---|---|
| AUTH-ROLLBACK-002 | Added schema-aware D1 0028 compatibility mode to PR #161 candidate: Member-only legacy sessions; Admin/Owner and Koin APIs fail closed until required schema exists; password change revokes legacy sessions | PR #161 `src/index.js`; `tests/historic-worker-v89-rollback-compatibility.test.mjs` | Source commit `260fb7072410a95b99e4d920a2d89a601409a215`; test commit/head `9a2cae97e44734f157dcbc023ed8f8a1b84befb3`; CI `51443516340` | CI in progress at audit timestamp | Exact-head regression result not yet available | Read CI result; fix failures; rerun |
| G0-BASELINE-002 | Re-read authoritative ZIP; verified SHA and ZIP integrity; re-read main HEAD, Worker v89 metadata, D1 schema/trigger/counts | Library ZIP; GitHub main; Cloudflare Worker/D1 | ZIP SHA `37c951...`; main `242fe223...`; Worker v89 100%; D1 0028 | Verified | Public screenshot/HTTP baseline incomplete | Capture same-viewport public baseline |
| G0-BRANCH-HYGIENE-001 | Found existing audit branch descended from PR #169 / PR #166 instead of main; prepared clean main-based audit-only history | `audit/gate0-v11` | Current pre-reset head `9619939...`; parent `425fe225...`; new audit commit based on main | Corrected in this commit | PR #169 remains based on PR #166 | Keep PR #169 audit-only; do not merge |
| G0-MARKET-001 | Mapped current providers, assets, cache/stale thresholds and intervals | `src/market-data.js`, `src/ui.js`, `src/koin-engine.js` | Main blob SHAs recorded in GATE0_BASELINE | Partial | No XAU/USD or EUR/USD provider mapping; no 30m; Koin UI feed placeholder | Resolve provider mapping and freshness QA |
| G0-DB-001 | Read-only production schema/trigger and row-count audit | Cloudflare D1 `biner-db` | PRAGMA/SELECT; `rows_written=0` | Partial | Production migration 0028; cap/seed/retirement migrations not live | Complete migration parity and rollback plan after Gate0 GO |

## Next exact task

1. Verify PR #161 CI run `51443516340` on exact head `9a2cae97e44734f157dcbc023ed8f8a1b84befb3`.
2. If green, add QA evidence for D1 0028, 0035-only, and 0039-complete schema states.
3. Complete public HTTP/screenshot baseline and remaining Market Reference checks.
4. Re-evaluate Gate 0 decision matrix; keep NO-GO while any critical item remains unknown.


## Run 461 follow-up — 2026-12-24T04:52:00+07:00

- PR #161 current QA head: `266417682ec2e67043c8709f75d25ee29ee66521`.
- Exact-head validation run: `51446023869`, currently IN PROGRESS at this timestamp; source packing and isolated full D1 migration step have passed, regression test step is running.
- Earlier run `51443516340` on head `9a2cae97...` failed with 24 test failures. The first bridge implementation incorrectly treated schema-probe failures as D1 0028 and gated all privileged routes before normal auth/legacy-route checks.
- Follow-up fixes distinguish a failed/unknown schema probe from a confirmed old schema, preserve strict behavior for test doubles, narrow the legacy-schema gate to Admin/Owner login and Owner bootstrap, run the Koin schema gate only after Member authentication, and allow Owner login/bootstrap on auth_epoch schema before the assignment table while keeping Admin login and Owner Admin-management gated on assignment schema.
- Test fixture phone was normalized to `6281234567890`; the assignment-table count assertion now uses numeric conversion.
- These fixes are QA-only. No production Worker, D1, secret, user, balance, ledger, round, settlement, or public page was changed.
