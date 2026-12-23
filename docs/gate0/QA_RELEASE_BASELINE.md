# QA and Release Baseline — Gate 0

## 1. Available scripts

From main `package.json`:
- `npm run source:pack`
- `npm run check` — Node syntax checks for `src/index.js`, `src/ui.js`, `src/koin-engine.js`
- `npm test` — `node --test tests/*.test.mjs`
- `npm run db:local` — local D1 migrations
- `npm run db:remote` — remote migration command; not used during Gate 0

## 2. CI baseline

| Run | Commit | Result | Deployment |
|---|---|---|---|
| Main `51418185764` | `242fe22363af465aa926dbb27acfd1e89f68d711` | Validate PASS | Deploy job SKIPPED |
| PR #161 `51432007697` | `8b7a19930fa8a328f340c29be2c8cef619e4a57d` | PASS on previous head | Deploy not accepted |
| PR #161 `51443516340` | `9a2cae97e44734f157dcbc023ed8f8a1b84befb3` | IN PROGRESS at audit timestamp | No deployment |

The exact test count for the current main run was not extracted from job logs in this audit. Do not infer a count from a previous run.

## 3. Restore and rollback

- Cloudflare Worker rollback changes Worker deployment, not D1 schema/data.
- v89 is not a safe rollback target after auth_epoch and assignment migrations because it lacks those protections.
- PR #161 now includes a D1 0028 fail-closed compatibility bridge in QA; exact-head CI is pending.
- PR #169 restore workflow is audit-only and based on PR #166 candidate branch. Its evidence must not be treated as a clean main-based release proof.
- Restore rehearsal must use isolated local/QA D1 and the approved migration chain; no production overwrite.
- A post-migration rollback-compatible Worker and migration-aware release sequence are not yet accepted.

## 4. Public/auth/member regression

- Public route source map exists; HTTP smoke tests and same-viewport screenshots are still missing.
- `src/ui.js` is shared by public, auth, Member, Admin, and Owner; any change needs public/auth regression evidence.
- Current main Member UI contains Koin screens and disabled Top Up placeholder; exact 9-screen/14-state/3-Admin-screen acceptance and 360/390/430/desktop viewport evidence remain open.
- Main Market Reference feed does not satisfy the four-symbol/30m requirement.

## 5. Release boundary

No production deployment, D1 migration, secret update, user provisioning, balance/ledger/round/settlement mutation, or public-page change was made in this run. Gate 0 remains NO-GO.


## Run 461 follow-up — 2026-12-24T04:52:00+07:00

- PR #161 current QA head: `266417682ec2e67043c8709f75d25ee29ee66521`.
- Exact-head validation run: `51446023869`, currently IN PROGRESS at this timestamp; source packing and isolated full D1 migration step have passed, regression test step is running.
- Earlier run `51443516340` on head `9a2cae97...` failed with 24 test failures. The first bridge implementation incorrectly treated schema-probe failures as D1 0028 and gated all privileged routes before normal auth/legacy-route checks.
- Follow-up fixes distinguish a failed/unknown schema probe from a confirmed old schema, preserve strict behavior for test doubles, narrow the legacy-schema gate to Admin/Owner login and Owner bootstrap, run the Koin schema gate only after Member authentication, and allow Owner login/bootstrap on auth_epoch schema before the assignment table while keeping Admin login and Owner Admin-management gated on assignment schema.
- Test fixture phone was normalized to `6281234567890`; the assignment-table count assertion now uses numeric conversion.
- These fixes are QA-only. No production Worker, D1, secret, user, balance, ledger, round, settlement, or public page was changed.
