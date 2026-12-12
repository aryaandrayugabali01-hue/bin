# Member API Session Role Bypass — Synthetic Reproduction and Candidate Fix

**Task ID:** G0-AUTH-ISOLATION-055  
**Captured:** 2026-12-12T17:29:36+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Production main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Candidate PR:** #40, branch `fix/gate0-owner-bootstrap-session-main-current`.

## 1. Confirmed current-main defect

Current `src/index.js` selects `biner_session` for generic API paths, calls `requireUser()`, and `requireUser()` only verifies an active session/user. It does not restrict the returned role. Admin/Owner routes have their own role gate, but generic Member routes such as `GET /api/wallet` did not require `role='user'`.

A valid Admin or Owner session token copied into the generic `biner_session` cookie therefore passed `requireUser()` and reached the Member wallet handler. This is distinct from the normal Admin/Owner cookie: the test deliberately puts the control token under the Member cookie name to exercise the route boundary.

## 2. Synthetic reproduction

Added `tests/gate0-user-session-role-guard.test.mjs` to PR #40 with an isolated fake D1 and synthetic identities/tokens only.

- Admin token in `biner_session` → `GET /api/wallet` returned **HTTP 200**, expected **403 FORBIDDEN**.
- CI #567 / run ID `48964615720` reproduced the defect: 415 tests, 414 passed, 1 failed at the new assertion (`200 !== 403`).
- The same test confirms a valid Member token reads only `member-a` wallet rows and the separate Admin/Owner cookie names alone do not authenticate a Member API.
- CI #567 source check passed; isolated local D1 applied all 22 existing migrations; export/restore to isolated SQLite completed with 19 tables and no foreign-key violations. The job failed only because the new regression correctly reproduced the role bypass.

## 3. Minimal candidate correction

Candidate commit `da17d319dc19b5aac3b2475535e663769ab9f2f1` on PR #40 adds a shared guard immediately after session resolution:

- If the selected session cookie is `biner_session`, require role `user` for every generic Member API.
- The sole exception is exact `POST /api/owner/bootstrap`, which intentionally uses the Member session in PR #40 and independently rejects every role except `user` inside its handler.
- Admin and Owner namespace requests continue to use their separate cookies and existing namespace-specific role gates.
- Public routes and login endpoints are resolved before this shared authenticated-route guard.

The new regression test remains on the PR #40 candidate branch. CI for the correction commit was not yet returned at evidence capture; no passing result is claimed.

## 4. Scope and safety

- Candidate PR #40 remains OPEN/draft/unmerged/undeployed.
- The correction changes API role enforcement only; it does not change public/auth page rendering.
- No production Worker, D1 schema/data, wallet, ledger, round, settlement, user, session, secret, or deployment was changed.
- No production identity or personal record was read. All reproduction identities are synthetic.
- This is a proven Gate 0 auth blocker. Gate 0 remains **NO-GO** until the correction passes CI and remaining production Owner/Koin isolation requirements are evidenced.


## 5. Candidate validation result

- Corrected candidate commit: `da17d319dc19b5aac3b2475535e663769ab9f2f1`.
- GitHub Actions Biner CI **#568 / run ID `48964679103` SUCCESS**. `npm run check` PASS; `npm test` **415/415 PASS**, including the new Admin/Owner token-in-`biner_session` rejection test and valid Member wallet-scope test.
- Existing 22 migrations applied to isolated local D1; export restored into isolated SQLite with 19 tables and 0 foreign-key violations.
- Production deploy job was **SKIPPED**. PR #40 remains OPEN/draft/unmerged; no production source, Worker, D1, user, session or secret changed.
