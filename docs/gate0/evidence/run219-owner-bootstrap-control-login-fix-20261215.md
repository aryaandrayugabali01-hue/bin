# Run 219 — Owner control-login bootstrap boundary regression

**Captured:** 2026-12-15T21:55:31+07:00 (Asia/Jakarta).  
**Scope:** non-production PR branch only; local synthetic D1 regression; no production mutation.

## Finding

Static review of PR #102 found a conflict with the PR's own release contract: `POST /api/owner/login` called `ensureOwnerControlUser()`, which created a new Owner row and `owner_guard` when no Owner existed. This allowed configured Owner credentials to initialize the first Owner without the Member session + `BINER_BOOTSTRAP_KEY` path used by `POST /api/owner/bootstrap`.

The existing Wrangler/local-D1 integration test explicitly expected this path to create the first Owner (old scenario: “new Owner creation”, HTTP 200). That expectation contradicted the PR's stated first-time Member bootstrap boundary.

## Fix committed to PR #102 branch

Branch: `security/owner-guard-final-mainline-20261215`  
Current head: `1490a7173a26e735d28a3352238e9d585b4c4b46`

- `src/index.js`: `ensureOwnerControlUser()` now returns HTTP 409 / `OWNER_BOOTSTRAP_REQUIRED` when no singleton Owner exists; it no longer inserts a new Owner from the control-login path.
- Existing single active legacy Owner adoption remains available: login may bind the guard to exactly one existing active Owner.
- Existing duplicate-owner and inactive-owner rejection remains.
- Removed the now-unused email parameter from the helper/call site.
- `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`: replaced “new Owner creation” success expectation with “first-time Owner login requires Member bootstrap”, asserting 409, zero Owner rows, zero guard rows, zero sessions. Existing Member bootstrap integration scenario still verifies the approved first-time path.
- `tests/gate0-owner-guard-source.test.mjs`: added a source-level guard that the control-login helper contains `OWNER_BOOTSTRAP_REQUIRED` and no `INSERT INTO users`.

Commits:
- `05acff5facd10ffe7480ada7901254f573dd7026` source boundary fix.
- `41d306bda723aad774329ce5bb7ccdceb59cfea4` integration regression expectation.
- `72322f2df956a641997c030a9239b06739887346` initial static assertion.
- `3c620e37e6ec920f26a22affb1a9e5c014a2e2f2` remove obsolete helper parameter.
- `0b2cb813dd4af95435c990cf95afba4ae1b114f6` clarify integration test contract.
- `1490a7173a26e735d28a3352238e9d585b4c4b46` harden static assertion and formatting.

## Verification

- Latest PR head: `1490a7173a26e735d28a3352238e9d585b4c4b46`.
- Actions #1318 / run `49571111023`: PENDING at capture time; no pass claim.
- Previous intermediate run #1317 was cancelled by GitHub after the branch advanced; it is not counted as validation.
- Full local D1 integration and `npm run check` / `npm test` are expected from Actions #1318; result must be re-read before acceptance.
- PR #102 remains OPEN/unmerged; independent human review submissions 0, review threads 0, requested reviewers none.

## Safety declaration

Only the PR branch source/tests changed. Main branch, public routes, Worker v89, production D1, secrets, Owner accounts, sessions, balances, ledger, rounds and settlements were not changed. No production deploy, DDL, DML, migration, or provisioning was performed.

**Gate 0 remains NO-GO** pending exact-head CI success, independent human security review, production Owner readiness and the other Gate 0 decision-matrix items.


## Follow-up — avoid bootstrap deadlock when Owner credentials are configured

Reviewing the interaction between the new `OWNER_BOOTSTRAP_REQUIRED` guard and the bootstrap endpoint exposed a second contract issue: `POST /api/owner/bootstrap` previously returned `OWNER_LOGIN_SEPARATE` whenever both `OWNER_USERNAME` and `OWNER_PASSWORD` were configured. That would block the required Member-first bootstrap while also refusing Owner control login when no Owner existed.

The PR branch now removes only that “both Owner secrets configured” rejection. It retains the paired-secret validation, Member/Owner session-role enforcement, valid 256-bit `BINER_BOOTSTRAP_KEY` requirement, dual-key rate limit, singleton guard and atomic batch. Thus a Member can bootstrap the first Owner even when control-login credentials are already configured; subsequent `POST /api/owner/login` reuses the guard-bound Owner.

The isolated Wrangler/D1 integration test now configures all three synthetic secrets (`BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, `OWNER_PASSWORD`), verifies Member bootstrap succeeds, then verifies configured Owner control login succeeds against the same guard-bound identity. Expected Owner session count after bootstrap + control login + recovery is three. The separate empty-DB control-login test still expects 409 `OWNER_BOOTSTRAP_REQUIRED` and zero Owner/guard/session rows.

Latest PR head: `228ed0a3e8a33836d5377ebc9b6a30fddab69017`. Actions #1319 / run `49571589285` pending at capture; no validation pass is claimed yet. Previous #1318 was superseded by this follow-up and must not be used as acceptance evidence.

No production Worker, D1, secrets, Owner rows, sessions, public pages or user data changed. Evidence path remains `docs/gate0/evidence/run219-owner-bootstrap-control-login-fix-20261215.md`.
