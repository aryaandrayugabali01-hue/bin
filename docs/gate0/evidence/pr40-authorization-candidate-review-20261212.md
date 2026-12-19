# PR #40 current-main authorization candidate review — Gate 0

**Review time:** 2026-12-12T12:30:00+07:00 (Asia/Jakarta)  
**PR:** [#40 — Gate 0: rebase Owner bootstrap session fix onto current main](https://github.com/aryaandrayugabali01-hue/bin/pull/40)  
**Base:** `main` `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Head:** `fix/gate0-owner-bootstrap-session-main-current` `daddc68a97825d872f3eed6a74a0cb451fd888f6`  
**State:** OPEN, DRAFT, mergeable, not merged. Review is read-only; no PR approval, merge, push or deploy was performed.

## Current-main defects reproduced by source inspection

1. **Owner bootstrap session routing:** current main selects `biner_owner_session` for every `/api/owner/*` route at `src/index.js:1092`, then calls `requireUser` before dispatch. `POST /api/owner/bootstrap` is intended for a logged-in Member, whose cookie is `biner_session`; that Member cannot reach the handler. If the Owner cookie is used, the handler returns already-owner. The current-main bootstrap path is therefore unreachable for its intended caller.
2. **Admin wallet adjustment target role:** current main `POST /api/admin/wallet/adjust` accepts body `userId` and applies the wallet/ledger batch without first checking that the target user role is `user`. An Admin session is authenticated as the actor, but the target account class is not constrained in the current-main handler.

These are legacy authorization defects; the wallet adjustment endpoint is an economic-asset path and must not be reused for Koin.

## Candidate source changes

- Session selector uses `biner_session` only for the exact `/api/owner/bootstrap` route; other Owner paths continue to require `biner_owner_session`.
- Bootstrap explicitly requires a Member role, checks the configured key, and uses one D1 batch to reserve the singleton `owner_guard`, promote the active Member, write audit, and insert a hashed Owner session. It returns a separate HttpOnly/Secure/SameSite=Strict Owner cookie. The batch includes cleanup for a guard reservation if the promotion/session/audit path does not complete.
- Admin wallet adjustment first looks up the target role and rejects anything other than `user`; the atomic wallet UPDATE repeats `role='user'` to close the lookup-to-write race.
- Workflow adds local D1 migration, export to SQL, restore into isolated in-memory SQLite, required-table/migration-count checks and foreign-key validation before the normal source/test validation.

## Candidate regression coverage and CI

PR #40 adds or extends:
- `tests/owner-bootstrap-runtime.test.mjs`: Member session success, separate Owner cookie, wrong cookie, wrong role, missing/incorrect key, existing guard and atomic rollback.
- `tests/gate0-admin-wallet-target-role.test.mjs`: Admin/Owner target rejection, Member target success and role-change race.
- `tests/gate0-member-owner-isolation.test.mjs` and `tests/gate0-extended-ownership.test.mjs`: synthetic A/B wallet, ledger/history, position, notification, MOU, profile, foreign-ID and namespace-role isolation.
- `tests/gate0-mou-public-signing.test.mjs`: synthetic no-session public MOU success, single-use second attempt and invalid-input no-mutation.
- `tests/gate0-api-cors-preflight.test.mjs`: read-only production OPTIONS probe, asserting no cross-origin allow-origin header.
- Local D1 export/restore acceptance: 22 migrations, required legacy tables and zero foreign-key violations in isolated SQLite.

**GitHub Actions:** run #534, ID `48879634418`, head `daddc68a97825d872f3eed6a74a0cb451fd888f6`, completed SUCCESS. Validate job succeeded; production Worker deploy job was SKIPPED. The candidate test suite reports 396/396 passing.

## Remaining production gaps

- PR #40 remains draft/open/unmerged, so current production main and Worker v65 retain both authorization defects.
- Last inspected active Worker v65 secret-name inventory contains no `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding. Production D1 aggregate has zero `owner_guard` rows and no Owner account. The authorized Owner identity, credential issuer and authority to provision the bootstrap secret remain **BELUM DIKETAHUI**.
- Candidate A/B tests use synthetic legacy resources. They are not production account-isolation evidence and do not cover Koin tables/routes, which are absent.
- Local SQLite export/restore is not a Cloudflare D1 remote restore drill. Production D1 restore remains unperformed because Time Travel restore is in-place destructive and no separate BINER QA D1 exists.
- Candidate test pass is not a production release acceptance or authorization to merge/deploy.

## Decision

PR #40 is a useful, tested non-production remediation candidate. Retain it as the existing candidate; do not duplicate its code or tests. Gate 0 remains **NO-GO** until the production Owner authority/secret gap and all other critical Gate 0 items are resolved. No source, production Worker, D1, user, role, session, balance, ledger, round, settlement or secret was changed in this review.
