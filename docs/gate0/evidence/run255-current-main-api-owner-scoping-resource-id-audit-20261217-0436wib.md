# Run 255 — Current-main API owner scoping and resource-ID tampering trace

**Timestamp:** 2026-12-17T04:36:36+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN255-CURRENT-MAIN-API-OWNER-SCOPING-AND-RESOURCE-ID-TAMPERING-TRACE`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Current main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Audit branch before this update:** `22a324596e9c85143080b353102df27cf01763b8`  
**Active package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Source evidence on current main

Files were fetched directly from the current `main` ref:

- `src/index.js`, blob `10ba2752bc426e1678fba64361c849df13e9471e`.
- `src/koin-engine.js`, blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`.
- `tests/koin-engine.test.mjs`, blob `c960690b375eb61b1928d817b29ac9bee36fa165`.
- `tests/auth-runtime.test.mjs`, blob `2442792c3239724df2d9ae1d707551aa2ba17322`.

### Session-derived Member identity

- `src/index.js:82–95`: `currentUser()` reads the session cookie, hashes it, joins `sessions.user_id` to `users.id`, and checks session expiry plus active user status.
- `src/index.js:96–100`: `requireUser()` rejects missing/expired sessions.
- `src/index.js:593–596`: API routing chooses the cookie namespace by route, resolves the user from that session, and passes the resolved server-side user object to `handleKoinRequest`.
- `src/koin-engine.js:517–528`: Member Koin routes require role `user`; Admin Koin routes require role `admin` or `owner`.
- Search of both active source files found no Member Koin request-body or query parameter that overrides the authenticated `user.id`. The only matched body user-like fields were control-login `body.username`. Admin policy/provisioning routes intentionally accept a target user ID under an Admin/Owner session and require separate authorization review.

### Member data ownership and resource-ID checks

- `src/koin-engine.js:217–281`: round creation, idempotency lookup, reservation and returned round use the authenticated `user.id`.
- `src/koin-engine.js:284–290`: policy resolver is called with `user.id`.
- `src/koin-engine.js:293–303`: account and round statistics query by `user.id`.
- `src/koin-engine.js:306–314`: round creation/list uses the authenticated user; list SQL filters `user_id=?`.
- `src/koin-engine.js:316–321`: round detail SQL filters both `id=?` and `user_id=?`; unknown or foreign IDs return `ROUND_NOT_FOUND`.
- `src/koin-engine.js:323–328`: ledger query filters `user_id=?`.
- `src/index.js:599–604`: profile update writes only the authenticated `user.id`.
- `src/index.js:607–618`: password lookup/update and session revocation are scoped to the authenticated `user.id`.
- `src/index.js:620–646`: notification list, unread count, mark-all-read, and single-notification lookup/update all include the authenticated `user.id`.

### Existing direct-ID regression

- `tests/koin-engine.test.mjs:213–223` contains `Member round detail lookup is isolated by authenticated user ownership`.
- The synthetic test calls the handler as `member-B` with a round ID, expects HTTP 404 / `ROUND_NOT_FOUND`, and asserts SQL `WHERE id=? AND user_id=?` receives the requested ID plus `member-B`.
- This is concrete evidence for round-detail isolation. Equivalent explicit cross-account runtime tests for every account, ledger, notification, profile and statistics route were not all found in the current-main test file; source scoping is present, but full A/B acceptance remains **PARTIAL**.

## 2. Current-main Owner authorization defects and candidate remediation

- `src/index.js:82–95` resolves sessions but does not join/check `owner_guard` when the resolved user has role `owner`.
- `src/index.js:665–666` applies role-only authorization to Admin/Owner routes. It does not independently prove that an Owner session matches the singleton guard.
- `src/index.js:651–662` current-main bootstrap accepts a supplied key of at least 32 characters, then inserts the guard, promotes the Member, and writes audit as separate D1 operations rather than one atomic batch. It does not require `OWNER_USERNAME` and `OWNER_PASSWORD` before consuming the Member session.
- Candidate PR #102 adds exact Owner/guard session binding, fail-closed Owner credential configuration, format validation, and atomic guard/role/session/audit bootstrap. The PR remains unmerged and has no independent human review; it is not production remediation.
- Run 254 added a Node CSPRNG key generator and regression test to PR #102, but did not assign a production Owner or provision secrets.

**Owner authorization decision: NO-GO** until candidate remediation is independently reviewed, merged through change control, and verified on the intended Worker version with a designated Owner identity and custodian process.

## 3. Current scope result

| Surface | Evidence | Status |
|---|---|---|
| Member session identity | Cookie hash → sessions.user_id → users.id | PASS for observed path |
| Member Koin account/statistics | Queries use authenticated user.id | PASS at source level |
| Member round list/detail | user_id predicate; direct-ID test returns 404 | PARTIAL PASS |
| Member Koin ledger | Query uses authenticated user.id | PASS at source level |
| Profile/password | Reads/writes use authenticated user.id | PASS at source level |
| Notifications | Reads/updates use authenticated user.id | PASS at source level |
| Admin/Owner route role | Role checks present; Koin Admin accepts admin/owner | PARTIAL; full role matrix review pending |
| Owner singleton/session binding | Absent on current main | NO-GO |
| Owner bootstrap atomicity | Separate writes on current main | NO-GO |
| Full A/B tests across all resource families | Round-detail test found; equivalent tests not all evidenced | PARTIAL |

## 4. Production boundary and next task

No source file was changed on `main`; this run was read-only inspection. No public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, or secret was changed.

**Next exact task:** `G0-RUN256-ADMIN-WINRATE-TARGET-SCOPE-PAUSE-AND-POLICY-SNAPSHOT-TRACE`. Inspect Admin target-user validation, Global/Per User precedence, pause enforcement, policy snapshot immutability, and current-main distribution constraints against the active ZIP. Keep Gate 0 NO-GO until all critical behavior is evidenced.
