# BINER Gate 0 — Run 336 Evidence

Timestamp: 2026-12-19T16:24:29+07:00 (Asia/Jakarta)

## Authoritative package

- Library file: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original filename: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- ZIP integrity: PASS.
- Internal manifest: 64/64 file hashes verified.
- The 15 December PROBABILITY-only amendment and direct 19 December payout correction remain active. Profit component 0.85–0.95 inclusive in 0.01 steps; Admin Winrate is a separate 0–100% outcome-distribution setting. No sampling distribution or factor-lock timing is asserted.

## Repository and candidate

- Repository: aryaandrayugabali01-hue/bin.
- Current main: 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5 (verified through GitHub branch API).
- Auth/security PR: #133, branch security/owner-csrf-main-sync-20261219, latest head f19e46144e30ba2534390da56961a46a697ecd06.
- PR #133 remains OPEN and UNMERGED.
- Latest exact-head CI run: #50470936313, queued at evidence capture. No result is claimed for the new head.
- Previous head b9727f93d18ed4c63d050b08ce92c53c6adb73a1 passed CI #2144 / 50468299860 with 424/424 tests, but that result does not certify the newer Run 336 head.
- Codex review receipt on the older b9727f93d1 head said no major issues. A fresh @codex security review was requested against the new head in PR comment #7864657585; latest-head review receipt is pending.

## Concrete security finding fixed on PR #133

The Owner Admin creation handler previously inserted the Admin account and wrote ADMIN_CREATED in separate D1 operations. If the immutable audit insert failed after the account insert, the endpoint could return an error while leaving an unaudited Admin account. A retry would then see the username as already used.

The latest candidate changes the account insert and conditional immutable audit insert to one env.DB.batch:
- INSERT ... ON CONFLICT(email) DO NOTHING handles a concurrent duplicate username.
- auditStatement(..., requirePreviousChange=true) only inserts the audit event when the account insert changed one row.
- A non-insert returns ADMIN_ID_EXISTS (409).
- A missing audit result throws so the D1 batch rolls back rather than returning success with a missing audit event.

Regression coverage added:
- Static source assertion for the atomic batch and conditional audit statement.
- Real Wrangler/local-D1 integration test installs a synthetic BEFORE INSERT ON audit_logs failure for ADMIN_CREATED, calls the Owner endpoint, and asserts that neither the Admin row nor audit row remains.
- After removing the synthetic trigger, successful Admin creation must produce exactly one ADMIN_CREATED audit row.

The new source and tests are committed on PR #133. CI for the latest head is queued; execution outcome remains pending.

## Live Cloudflare identity and D1 read-only evidence

- Worker: biner.
- Active version: v89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b.
- Active deployment: f5623454-2c7c-451e-a0c2-fb59e28edff1, created 2026-12-15T04:30:16.168586Z, 100% traffic.
- Custom domain: biner.my.id.
- D1 binding: DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- D1 version: production; 24 tables; applied migration head 0028_winrate_multiplier_contract.sql.
- Live D1 has no auth_epoch column on users or sessions; candidate migration 0034_auth_session_generation.sql is not live.
- Live Owner count: 0; owner_guard count: 0.
- Live Koin accounts, Koin ledger, Koin rounds and Koin policy versions: 0 rows each.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names and TWELVE_DATA_API_KEY are absent. Secret values were not read.
- D1 reads were SELECT-only. API query metadata: rows_written=0, changed_db=false.

## Release workflow inspection

Main .github/workflows/deploy.yml confirms production deployment is only eligible through workflow_dispatch on main and requires all three explicit inputs:
- release_authorized=YES
- approve_d1_migrations=YES
- approve_worker_deploy=YES

It additionally verifies the exact current Gate 0 audit commit, GATE0_DECISION: GO, backup/restore evidence and Worker rollback evidence before applying remote D1 migrations or deploying the Worker. Normal push/PR validation does not deploy production.

## Gate 0 decision

GATE0_DECISION: NO-GO.

Critical blockers still include:
- Production D1 remains at migration 0028; the 50.00% Global seed, 50,000 Koin cap, BATCH_QUOTA write-retirement and auth_epoch migrations are not live.
- Production Owner and owner_guard are absent; Owner credential/bootstrap bindings are absent.
- Worker v89 source differs from current main and does not contain the candidate auth/Owner hardening or the approved disabled-only Top Up UI.
- Public baseline has HTTP 200 evidence for /, /privacy, /terms, but complete route/asset coverage, remaining viewports and approved same-version pixel/SSIM comparison are incomplete.
- Market provider entitlement, exact symbol/timeframe rights, freshness and fallback acceptance remain BELUM DIKETAHUI.
- Production D1 restore and Worker traffic rollback rehearsal remain unverified.
- Live Member/Owner Koin acceptance remains unverified.

## Change boundary

No public/auth pages, production Worker, production D1, balances, ledger, rounds, settlements, users, sessions, secrets, domain or traffic were changed. No migration, DDL, DML, provisioning, restore, rollback or deployment was executed.


## Official Cloudflare recovery contract checked 2026-12-19

- D1 Time Travel docs last updated 2026-12-08: production-backend D1 supports point-in-time recovery, with documented retention of 7 days on Workers Free and 30 days on Workers Paid. The actual account plan/retention entitlement remains BELUM DIKETAHUI.
- Cloudflare explicitly describes D1 Time Travel restore as destructive and in-place, overwriting the database and cancelling in-flight queries. A current bookmark is capability evidence, not restore acceptance.
- Workers Rollbacks docs last updated 2026-11-19: rollback creates a new deployment with the selected Worker version at 100% traffic; connected resources such as D1 are not rolled back. Worker rollback and D1 recovery therefore require separate rehearsals and compatibility checks.
- Sources: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.


## Current D1 Time Travel bookmark rechecked 2026-12-19

Cloudflare D1 Time Travel bookmark API returned the current bookmark:
00000390-00000000-00005146-9655c01aef0ec9dd85bddd93bfb3c784

This confirms a current bookmark is retrievable for the production D1. It does not prove a production restore, the account's retention entitlement, or a completed rollback rehearsal. No restore endpoint was called.


## Worker rollback target chronology checked 2026-12-19

- Active v89 deployment routes 100% to version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, created 2026-12-15T04:30:16.168586Z.
- Previous v88 version e24e7101-f494-4947-844a-e8c5a5b2721d was created 2026-12-15T03:48:03.657513Z, before D1 migration 0028 was applied at 2026-12-15 04:30:11.
- v88 exists in version history but post-0028 schema compatibility is not proven. No Worker rollback was executed.


## Run 336 continuation — PR #133 latest-head CI result — 2026-12-19T16:24+07:00

- Latest exact PR #133 head: f19e46144e30ba2534390da56961a46a697ecd06.
- GitHub Actions run #50470936313 completed SUCCESS; validation job 155731695360 completed SUCCESS.
- Full 34-migration history applied to isolated local D1 only; no remote D1 target was used.
- npm run check PASS.
- npm test PASS: 425/425 tests, 0 failed, 0 skipped.
- Real Wrangler/local-D1 Owner bootstrap integration test passed, including the new synthetic ADMIN_CREATED audit failure rollback assertion and successful single-audit assertion.
- Production Worker deploy job SKIPPED.
- This is CI evidence for the current PR head only. PR #133 remains OPEN/UNMERGED pending a fresh Codex review of this exact head and production Owner/auth_epoch parity.
- The previous Codex no-major-issues receipt reviewed older commit b9727f93d1, not f19e46144e30.
