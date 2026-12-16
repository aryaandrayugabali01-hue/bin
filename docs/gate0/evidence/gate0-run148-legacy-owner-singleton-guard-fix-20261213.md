# Gate 0 Run 148 — Legacy Owner singleton-guard hardening

- Timestamp UTC: 2026-12-13T07:27:47.366Z
- Timestamp Asia/Jakarta: 2026-12-13T14:27:47+07:00
- Authoritative package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Manifest: 64/64 files SHA-256 and byte lengths verified; ZIP contains 65 entries including MANIFEST.json.
- Main: `109877939349191b5951fd765bf57c581642762e`
- Worker: `biner`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic.
- Domain: `biner.my.id`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Fresh production read-only facts

- Worker settings binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding name was present. Values were not read.
- D1 application inventory: 19 application tables plus `d1_migrations`; Cloudflare internal `_cf_KV` also appears in catalog.
- Applied migrations: 22; latest `0022_dipay_qris_invoices.sql`.
- Owner count: 0; `owner_guard` count: 0.
- No Koin-specific, round, policy, batch, reservation, or outcome table exists. The only table matching the broad `%ledger%` name check is the legacy `ledger` table.
- D1 SELECT-only query metadata: `rows_written=0`; `changed_db=false` (no DML/DDL issued).

## P2 finding and implementation

Codex's latest review of PR #51 head `6368102e352ae2b95e9a205746b0de64e0cc1574` identified a second-Owner path: a prior `controlLogin` could create a role=owner user without a corresponding `owner_guard` row; a Member with the bootstrap key could then create another Owner if dedicated Owner credentials were removed.

Candidate fix committed to existing PR branch `fix/gate0-owner-bootstrap-main-20261213-current`:

- Commit: `63dce1a15a47377b7f229ca6c453ea72f9314a38`.
- New `owner_guard` insert uses `INSERT ... SELECT ... WHERE NOT EXISTS (SELECT 1 FROM users WHERE role='owner')` inside the existing D1 batch.
- The role-promotion statement independently checks that no Owner row exists before promotion, in the same batch.
- If promotion does not occur and a legacy Owner row exists without `owner_guard`, the endpoint returns `409 OWNER_ALREADY_INITIALIZED`.
- Added runtime regression `bootstrap rejects a Member when a legacy Owner exists without a singleton guard`.
- Added local-D1 integration scenario that seeds a synthetic legacy Owner without a guard, verifies no second Owner/guard/session/audit mutation, removes the synthetic row, then continues the normal bootstrap/recovery integration.
- No production data is used by these tests.

## Verification state at capture

- Previous exact-head CI on parent `6368102...`: Actions `49077069082`, check PASS, tests 305/305 PASS, local-D1 integration PASS, deployment SKIPPED.
- New exact-head CI for `63dce1a...`: Actions run `49081794046`, validation job IN_PROGRESS at capture. Result must be refreshed before acceptance.
- Fresh Codex security review requested in PR comment `7668175910`, exact commit `63dce1a...`; result pending.
- PR #51 remains open, unmerged, undeployed. No merge or deploy was attempted.

## Change boundary and decision

- Changes are limited to three files on the existing PR branch: `src/index.js`, `tests/owner-bootstrap-runtime.test.mjs`, and `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs`.
- Audit evidence is stored separately on `audit/gate0-v11`.
- Public/auth source, main, production Worker, traffic, D1, balances, ledger, rounds, settlements, users, sessions, and secrets were not changed.
- **Gate 0 remains NO-GO.** Production Owner readiness is not established, and Koin schema/API/ledger/outcome, market parity, backup/restore verification, and remaining public/member acceptance are still open.
