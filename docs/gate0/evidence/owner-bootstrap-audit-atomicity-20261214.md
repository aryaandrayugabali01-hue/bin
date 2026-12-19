# Owner Bootstrap Audit Atomicity — 2026-12-14

**Timestamp:** 2026-12-14T22:35:00+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Production base:** `main` at `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`  
**Candidate:** PR #62, `fix/gate0-owner-guard-main-20261214`, latest candidate commit `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2`.

## Finding

Source review of the Owner bootstrap candidate found a failure window in the first-time promotion and recovery path:

1. A D1 batch promoted the Member to Owner, inserted `owner_guard`, inserted a new Owner session, and deleted the prior Member session.
2. Only after that batch committed, the handler called `audit()` to insert `OWNER_BOOTSTRAPPED` or `OWNER_SESSION_RECOVERED`.
3. If the audit insert failed, the outer Worker handler returned HTTP 500 before the response exposed the newly generated Owner cookie. The old Member session had already been deleted, while the only newly inserted Owner session had an undisclosed random token. In bootstrap-only mode, this could strand the newly promoted account.

This was a candidate-source failure path, not a production reproduction. No production request or D1 statement was made.

## Candidate remediation

- Added `auditStatement()` so the audit insert can participate in a caller's D1 batch while preserving the existing `audit()` helper for other routes.
- Moved the Owner bootstrap/recovery audit insert into the same D1 batch as guard/promotion/session issuance.
- Kept prior-session deletion after the audit insert and gated it on the immediately preceding successful statement.
- A D1 batch failure now rolls back the promotion, guard, Owner session, audit row and session rotation together.
- Added a synthetic FakeD1 failure injection and a regression test asserting HTTP 500 does not promote the Member, create the guard, consume the Member session, or strand the account.

## Source and test evidence

- Candidate `src/index.js` blob after remediation: `e5506957666f23345a0cc12f7902d7e143943b17`.
- Candidate `tests/auth-runtime.test.mjs` blob after regression: `c5bf4a9aca9b894d20703a4e818f108861a132fc`.
- Candidate latest commit: `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2`.
- GitHub Actions run #948 / `49323315573` was cancelled while validating the immediately preceding source commit `d3afa9de35ed48175dfb9653482bda31fb7293cb), after the test-expectation commit superseded it.
- Exact-head CI for `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2` was not yet listed at capture. No PASS is claimed.

## Boundary and decision

- This is source-level candidate review and synthetic test design, not an independent external security review.
- PR #62 remains draft/open/unmerged. Production `main` is unchanged.
- Public/auth pages: unchanged. Production Worker: unchanged. D1: unchanged. Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged.
- No production deployment, migration, provisioning, restore or traffic shift occurred.
- `rows_written=0`; `changed_db=false`.
- Gate 0 remains **NO-GO** pending exact-head CI, independent security review, live Cloudflare Worker/D1 evidence, public HTTP/screenshot baseline, and the remaining critical decision-matrix items.

## Exact-head CI follow-up

- The first candidate run on head `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2`, Actions #949 / `49323340409`, failed one existing source-contract test in `tests/audit-context.test.mjs` because it expected the old post-batch `audit()` call. The new audit-failure atomicity regression passed in that run.
- Updated `tests/audit-context.test.mjs` to assert that bootstrap and recovery use `auditStatement()` inside the D1 batch and that request context is retained.
- Latest candidate head is now `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a`; Actions #951 / `49323697570` is in progress. Exact-head result is not yet available.
- Production boundary remains unchanged; the candidate has not been merged or deployed.

## Final candidate CI result

- Exact latest candidate head `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a`, Actions #951 / `49323697570`: SUCCESS. `npm run source:pack` PASS; `npm run check` PASS; `npm test` 302/302 PASS, 0 failures, 0 skipped. Worker deployment job SKIPPED.
- PR #62 remains draft/open/unmerged. This is candidate CI, not independent security review or production D1 verification.

## D1 transaction semantics reference

Cloudflare's official D1 Worker API documentation states that `D1Database.batch()` runs statements in order in one SQLite transaction, commits them together, and applies none of the batch changes if a statement fails or the transaction cannot commit. The docs specifically recommend a batch for dependent multi-write operations. This supports the candidate fix's use of one batch for Owner guard/promotion/session/audit/session rotation.

Source: https://developers.cloudflare.com/d1/worker-api/d1-database/ (section `batch()`; last updated 2026-12-08).
