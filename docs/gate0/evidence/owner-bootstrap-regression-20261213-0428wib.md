# Owner bootstrap regression and candidate verification

**Audit timestamp:** 2026-12-13T04:28:32+07:00 (Asia/Jakarta)  
**Task:** `G0-OWNER-BOOTSTRAP-REGRESSION-126`  
**Mode:** Production read-only inspection + isolated GitHub CI evidence. No bootstrap request was sent to production.

## Authoritative package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Internal source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `unzip -t`: PASS.
- `MANIFEST.json`: 64/64 payload files match declared size and SHA-256; zero mismatches.
- Root README SHA-256: `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.

## Production identity revalidated

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Existing audit branch: `audit/gate0-v11`; pre-write head `e100e1b67a39f0e464b1c5cbaa6d3c9ebe36dc0e`.
- Worker: `biner`; active version 65, version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; traffic 100%.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Current Worker settings returned secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding was present; the settings response contained no plain-text `vars` entries. Secret values were not read.

## Current-main defect, source proof

Source blob: `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`.

1. `src/index.js:1097-1098` selects `biner_owner_session` for every `/api/owner/*` path, including `POST /api/owner/bootstrap`.
2. `src/index.js:239-256` resolves only the cookie name passed to `currentUser`; `requireUser` returns 401 `UNAUTHENTICATED` if that session is absent. A normal Member session is `biner_session`, so the first-owner bootstrap handler cannot be reached by the intended Member.
3. If the handler were reached, `src/index.js:1492-1503` performs owner_guard insertion, role promotion, and audit as separate writes, then returns JSON without issuing a distinct `biner_owner_session` cookie. An audit failure can leave a partially initialized Owner; the promoted Member session is not a valid Owner-cookie session.

This is a confirmed source-level bootstrap defect, not a production mutation test.

## PR #40 candidate review

- PR: [#40 — restore Owner bootstrap through Member session](https://github.com/aryaandrayugabali01-hue/bin/pull/40).
- State at capture: OPEN, DRAFT, unmerged; base `main` at `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`.
- Candidate source blob: `src/index.js` `75e7d52a2bc55284a074dbc3be079bbcd1cac11e`.
- The route selects `biner_session` only for exact `POST /api/owner/bootstrap` (`src/index.js:1100-1102)); the bypass of the normal Member role guard is restricted to that exact method/path. The handler rejects non-Member roles, validates the dedicated key, atomically claims owner_guard/promotes the Member/writes audit/creates a separate Owner session, and returns a strict Owner cookie (`src/index.js:1501-1542)).
- The candidate includes rollback cleanup for a failed promotion and can recover a guard already reserved for the same Member by the old partial bootstrap path.
- Runtime test file `tests/owner-bootstrap-runtime.test.mjs` (blob `076ba9d5771f5b06827b32b818bb3a0dfe928546`) contains seven focused cases: first Member success and separate Owner session, same-Member guard recovery, atomic rollback on audit/session failure, missing/wrong key fail-closed, Member-cookie requirement, Admin/second-owner rejection, and disabling bootstrap when dedicated Owner credentials are configured.
- Local-D1 integration test `tests/owner-bootstrap-local-d1.integration.test.mjs` (blob `8e3d3d50adc897b2df00ed6364e50aa3fa92f626`) uses an isolated local Worker/D1, synthetic identity/session and injected audit failure; it verifies rollback and successful retry. No production account was used.
- Exact PR-head Actions run #597 (`49023168432`) is SUCCESS. Validation job steps for local migrations, local D1 export/restore, foreign-key check, `npm run check && npm test` all passed. Log summary: 19 restored tables, 22 migrations, zero FK violations; 420 tests, 420 passed, zero failed. Production deploy job was SKIPPED.
- PR changed files include `.github/workflows/deploy.yml`, `src/index.js`, and tests. No `public/**`, `src/ui.js`, `src/public-shell.js`, or `src/legal-pages.js` file is changed; no public/auth page UI is changed. The API/session bootstrap route is the proven auth surface under correction. PR has no submitted review and remains draft/unmerged.

## Fresh production D1 SELECT-only snapshot

- 19 tables including `d1_migrations`; 22 applied migrations; latest `0022_dipay_qris_invoices.sql` at `2026-12-09 03:28:10`.
- Roles: 1 active Admin, 3 active Members, 0 Owner.
- `owner_guard`: 0 rows; sessions: 3.
- Legacy wallets: 18 rows across BTC/ETH/HT/IDR/TEST/USDT; aggregate available and locked units are zero.
- Legacy ledger, positions, deposits, withdrawals, exchange trades, and idempotency requests: zero rows. No Koin account/ledger/round/policy/batch tables exist in production.
- Every query was SELECT-only. D1 Studio metadata reports `rowsWritten=0`; `changed_db=false`.

## Gate 0 result

- Current-main Owner bootstrap: **NO-GO**.
- Candidate code and isolated CI: **PASS as candidate evidence only**.
- Production Owner readiness: **NO-GO**. The dedicated bootstrap key and Owner login credential bindings are absent, no Owner exists, and PR #40 is not merged/deployed. No production bootstrap or credential provisioning was attempted.
- Overall Gate 0 remains **NO-GO**. This run changed only audit-branch documentation/evidence; no production Worker, D1, balance, ledger, round, settlement, user, session, secret, public page, or auth page was changed.

**Next exact task:** `G0-KOIN-CANDIDATE-CURRENT-HEAD-127` — revalidate the exact current PR #38 head and its outcome/technical-recovery behavior against the final visual-only Market Reference, MENANG/KALAH, no-auto-refund and immutable-policy requirements. Keep all checks in isolated QA; no production migration or deployment.
