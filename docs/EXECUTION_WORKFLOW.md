# BINER Persistent Execution Workflow

**Status:** Active operating procedure  
**Product authority:** exact final ZIP verified on every execution  
**Release order:** Gate 0 first; implementation phases only after Gate 0 GO.

## 1. Authority and evidence

The only active product authority for this work is:

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Revision: 11 December 2026.

Every execution must reopen this exact file, verify its SHA-256, run ZIP integrity validation, and verify all 64 manifest file hashes. Inside the package, its root README is the highest authority. Then follow the documented Master Plan, Product Decisions, 11 December Revision Notes, Admin Winrate Specification, and detailed documents. `99_ARSIP_NON_AKTIF` is historical only.

Repository documents, source, migrations, mockups, PR descriptions, and test fixtures are implementation evidence or historical material. They do not amend the active ZIP. Conflicting values must be reported as mismatches, not converted into product rules.

## 2. Required start-of-run checks

Every execution must:

1. Reopen and verify the exact ZIP and manifest.
2. Recheck remote `main`, current audit/candidate branch, full commit SHAs, relevant PRs, and exact-head CI.
3. Recheck the deployed Worker version, deployment ID, traffic, domain, D1 binding/UUID, applied migration history, and relevant aggregate D1 state as required.
4. Record ISO timestamp and Asia/Jakarta time.
5. Resume at the first incomplete Gate 0 item from the progress ledger. Do not trust stale run summaries for current state.

Production inspection during Gate 0 is read-only. SQL must be SELECT-only and report `rows_written=0` and `changed_db=false`.

## 3. Gate 0 work order

Complete and evidence all ten areas:

1. Baseline identity: repo/branch/full SHA, Worker, domain, D1 binding/UUID, timestamp, execution mode.
2. Public baseline: all public routes, HTTP smoke status, source ownership, commit/deployment, comparable screenshots and hashes when available. Unknown status stays BELUM DIKETAHUI.
3. Frontend route map for all nine Member screens, navigation/drawer, data hooks, loading/error/empty states, CSS, controls, routes, tests.
4. Worker/API inventory: routes/methods, authentication/roles, Owner enforcement, schemas, validation, errors, rate limits, retry, CORS, consumers, ownership, idempotency and state transitions.
5. Actual DB/ledger map: applied migrations, user/account links, wallets, ledger, reservations, positions, Koin tables, balance source, scaling, atomicity, retries, double settlement, refresh/reconnect.
6. Outcome/Admin audit: Global/Per User, both distribution modes, precedence, schedules, pause, isolated batches, versions, snapshots, audit trail, server-side outcomes, payout, invariance, idempotent settlement and recovery.
7. Market Reference: providers, exact symbols/timeframes, mapping, freshness, stale behavior, refresh, missing/disconnected/rate-limit/error/fallback.
8. Auth/account isolation: provisioning, credentials, role checks, A/B ownership, resource-ID tampering, QA-only data, no PII disclosure.
9. QA/release: safe `npm run check`, `npm test`, available scripts, smoke tests, workflow, rollback, backup/restore, secret names only.
10. Decision matrix: every critical item must have source/deployment evidence. Any critical unknown means Gate 0 NO-GO.

## 4. Required Gate 0 artifacts

Persist and update these files on the existing audit branch, without deploying audit-only documentation:

- `docs/gate0/GATE0_BASELINE.md`
- `docs/gate0/PUBLIC_BASELINE.md`
- `docs/gate0/FRONTEND_ROUTE_MAP.md`
- `docs/gate0/API_INVENTORY.md`
- `docs/gate0/DATABASE_LEDGER_MAP.md`
- `docs/gate0/OUTCOME_ADMIN_AUDIT.md`
- `docs/gate0/MARKET_REFERENCE_AUDIT.md`
- `docs/gate0/AUTH_ISOLATION_AUDIT.md`
- `docs/gate0/QA_RELEASE_BASELINE.md`
- `docs/gate0/GATE0_DECISION.md`
- `docs/gate0/PROGRESS_LEDGER.md`

Use existing files and branch. Do not create duplicate branches or reports. Prefer existing `audit/gate0-v11`; use an existing current-main candidate branch for source/test fixes. Do not push audit-only reports to `main`.

## 5. Hourly execution loop

Each run must do concrete work: inspect source/schema/route/deployment evidence, reproduce a blocker in QA, implement a minimal non-production fix, add regression tests, run checks, update a report with evidence, or close a checklist item. Do not send status-only reports when independent work can proceed.

For Owner/bootstrap/security blockers, reproduce with synthetic local D1 data, patch the existing branch, add regression tests, and run CI. Production identity/custody unknowns remain unknown; do not assign an Owner or invent custodians.

## 6. Safety and release

- No production DDL/DML, remote migration, Owner/user provisioning, balance/ledger/round/settlement mutation, secret change, or Worker deploy during Gate 0.
- Public/auth pages remain frozen. Investigate shared-component diffs and prove impact.
- After Gate 0 GO, follow the ZIP work breakdown in order. Use local D1/QA, backup/restore verification, migration plan, rollback plan, and acceptance tests.
- Production release requires the ZIP change-control gates and explicit release authorization. A passing CI job is not production acceptance.
- Top Up remains disabled and inert.

## 7. Run report

Record: timestamp; ZIP name/SHA; repo branch/full SHA; Worker version/traffic; D1 binding/schema; work completed with file/line/test evidence; updated unknowns/risks; branch and commit; test outcomes; explicit production/public/data change statement; and next exact task.

