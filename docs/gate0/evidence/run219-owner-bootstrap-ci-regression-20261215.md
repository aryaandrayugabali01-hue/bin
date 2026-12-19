# Run 219 — Owner bootstrap CI regression and correction

**Captured:** 2026-12-15T22:07:31+07:00 (Asia/Jakarta).  
**Scope:** PR #102 branch and isolated local D1 CI only.

## Exact-head CI result

Actions #1319 / run `49571589285`, validation job `152638503309`, head `228ed0a3e8a33836d5377ebc9b6a30fddab69017`:

- Source packing: PASS.
- Full 30-migration history on isolated local D1: PASS.
- `npm run check`: PASS.
- `npm test`: **361 passed, 3 failed**; deploy job skipped.
- Failures:
  1. `tests/auth-runtime.test.mjs:296` — Owner role-session test expected 200 but got 409 because FakeD1 did not seed a guard-bound Owner.
  2. `tests/auth-runtime.test.mjs:332` — Owner isolation in Admin invitation test expected 200 but got 409 for the same missing Owner/guard fixture.
  3. `tests/owner-login-portal.test.mjs:8` — stale assertion expected `OWNER_LOGIN_SEPARATE`, removed to permit Member-first bootstrap when control credentials are configured.

These are test-fixture/expectation failures caused by the intentional bootstrap-boundary change, not migration failures.

## Corrections committed on PR #102 branch

Branch: `security/owner-guard-final-mainline-20261215`  
Latest head: `e5d20905b4afb343ba25251f740536b5328be3a2`

- `tests/auth-runtime.test.mjs`: both Owner role-isolation tests now seed one synthetic active Owner plus the matching singleton `owner_guard` row before testing Owner login. This tests the post-bootstrap login state, not first-Owner creation.
- `tests/owner-login-portal.test.mjs`: asserts separate Owner login UI, `OWNER_BOOTSTRAP_REQUIRED`, required bootstrap-key validation and absence of the obsolete `OWNER_LOGIN_SEPARATE` gate.
- Existing `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`: verifies Member bootstrap with bootstrap key + Owner credentials configured, subsequent Owner control login, and guarded recovery.
- Earlier integration scenario still verifies empty-DB Owner control login returns 409 `OWNER_BOOTSTRAP_REQUIRED` with zero Owner/guard/session rows.

Commits in this correction:
- `fa73ed083a7cca663c1eb9bf4f65209c629a9085` auth-runtime guard-bound Owner fixtures.
- `e5d20905b4afb343ba25251f740536b5328be3a2` Owner portal bootstrap contract assertions.

## Validation state

- Latest head `e5d20905b4afb343ba25251f740536b5328be3a2`.
- Actions #1320 not yet visible at capture; pending trigger/status check.
- Actions #1319 is failed and must not be counted as acceptance.
- PR #102 remains OPEN/unmerged, with no independent human review.

## Safety

Only PR branch test files changed in this correction. Main, public pages, Worker v89, production D1, secrets, Owner records, sessions, balances, ledger, rounds and settlements were not changed. No production deployment or DDL/DML/migration/provisioning occurred.


## Exact-head retest PASS — Actions #1320

- Latest PR head: `e5d20905b4afb343ba25251f740536b5328be3a2`.
- Actions #1320 / run `49572372514`, validation job `152641086623`: SUCCESS.
- Job log confirms source packing PASS; full 30-migration history on isolated local D1 PASS; `npm run check` PASS; `npm test`: **364 passed, 0 failed, 0 skipped**.
- New regression subtests PASS: first-time Owner bootstrap selects Member session; bootstrap batches guard/role/session/audit; empty-DB Owner control login cannot create the first Owner; real Wrangler + isolated D1 bootstrap/recovery; Owner portal enforces Member-first bootstrap boundary.
- Production Worker deploy job SKIPPED. PR #102 remains OPEN/unmerged; independent human review submissions 0, threads 0, requested reviewers none.
- PR body updated with Run 219 fix + CI evidence. The code fix is CI-passed but not yet independently reviewed or released.
