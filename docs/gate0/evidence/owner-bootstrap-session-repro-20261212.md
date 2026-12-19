# Owner bootstrap session-routing defect — reproduction and candidate verification

- Task: `G0-AUTH-OWNER-BOOTSTRAP-QA-066`
- Timestamp: 2026-12-12T21:45:20+07:00 (Asia/Jakarta)
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Current main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- Audit branch before this evidence: `1d2f2cb33200c2caf1077f6d047752d41d3912d6`.

## 1. Confirmed current-main defect

Current main `src/index.js:1092–1093` chooses the session cookie using:

- `path.startsWith('/api/owner/') ? 'biner_owner_session' : ...`
- This applies to `POST /api/owner/bootstrap` as well as ordinary Owner-only routes.
- The bootstrap handler at `src/index.js:1492–1508` is designed to promote an authenticated non-Owner User using `BINER_BOOTSTRAP_KEY`, but the route requires an Owner session before the handler executes.
- A normal registered User only has `biner_session`; therefore the bootstrap handler cannot receive that User request.

## 2. Synthetic QA reproduction on current main

Diagnostic test-only PR #43 was based directly on current main:
- Branch: `test/gate0-owner-bootstrap-qa`
- Commit: `bb29fed84c95dd1b9d4a58cce2a4838e85d13c7b`
- CI run #574 / `48986920999`: FAIL, as expected for defect reproduction.
- Missing-key case: actual HTTP 401, expected 403 `INVALID_BOOTSTRAP_KEY`.
- Configured-key case: actual HTTP 401, expected successful first-user bootstrap.
- The 401 occurs before the bootstrap-key validation/owner_guard code; this proves the session-selection defect, not a bad synthetic key.
- PR #43 was closed as superseded by PR #40; failure evidence remains in CI history.

## 3. Candidate fix on existing repository branch

PR #40: [fix(auth): restore Owner bootstrap through Member session](https://github.com/aryaandrayugabali01-hue/bin/pull/40)

- Branch: `fix/gate0-owner-bootstrap-session-main-current`
- Candidate head: `dc72300ad274eb5380e17bd519423a365cfdc423`
- Exact `POST /api/owner/bootstrap` selects `biner_session`; other `/api/owner/*` routes continue to require `biner_owner_session`.
- Only an active `user` role can bootstrap; Admin/Owner roles are rejected.
- Bootstrap uses one D1 batch for singleton `owner_guard`, User-to-Owner promotion, audit insertion, Owner session creation and guard cleanup on failed promotion.
- Success issues a separate `biner_owner_session` cookie with Secure/HttpOnly/SameSite=Strict.
- The candidate also preserves role separation and adds Admin wallet-target role enforcement.
- PR #40 is draft/open/unmerged. It contains 17 files and 30 commits from the existing Gate 0 candidate branch; it is not approved for production release.

## 4. Synthetic QA and local D1 verification

Three runtime tests were added to `tests/auth-runtime.test.mjs` on the candidate branch:
1. Missing `BINER_BOOTSTRAP_KEY` fails closed with 403 and does not create `owner_guard` or promote the QA User.
2. With a synthetic key, the first QA User is promoted, an audit event and separate Owner session are created, and a second claimant receives 409 `OWNER_ALREADY_INITIALIZED`.
3. Missing `OWNER_USERNAME` / `OWNER_PASSWORD` returns 503 `CONTROL_LOGIN_NOT_CONFIGURED`.

Final candidate CI:
- Run #576 / `48987155970`: SUCCESS.
- `npm run check`: PASS.
- `npm test`: 418/418 PASS.
- `npm run db:local`: PASS; existing migrations applied only to isolated local D1.
- Local D1 export restored into isolated SQLite: 19 tables, 22 migrations, 0 foreign-key violations.
- Production deploy job: SKIPPED.
- An initial candidate run failed only because the FakeD1 test did not record the literal SQL audit action; the test mock was corrected without weakening assertions, and final run #576 passed.

## 5. Production readiness remains blocked

Fresh Worker settings and D1 aggregate-only SELECT from Run 65 remain authoritative:
- No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` secret binding is present.
- Active Owner accounts: 0; active Admin: 1; active User: 3; total users: 4.
- `owner_guard` row count: 0.
- No production user was promoted and no secret was added.
- Candidate code fix proves the route can work in isolated QA when the bootstrap key is supplied. It does not configure production credentials or create a production Owner.

## 6. Safety and decision

- PR #40 remains draft/unmerged; no deployment.
- Production Worker v65, D1 schema/data, user roles, sessions, balances, ledger, rounds, settlements, secrets and zone settings unchanged.
- Production D1 queries remain SELECT-only; `rows_written=0`; `changed_db=false`.
- Gate 0 remains NO-GO because current main still contains the defect and production Owner credentials/bootstrap key are absent.
- Next exact task: `G0-AUTH-ROLE-ISOLATION-067` — run synthetic A/B tests across User/Admin/Owner sessions and resource IDs for balance, rounds, logs, ledger, stats, notifications and profile on a candidate branch; verify server-side owner enforcement and record all unimplemented Koin resources as BELUM DIKETAHUI.
