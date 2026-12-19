# Run 318 — Owner/Admin session-role parity QA

- Timestamp: 2026-12-19T07:29:43+07:00 (Asia/Jakarta).
- Active product authority reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Archive: 65 ZIP members; CRC check PASS; MANIFEST.json contains 64 active file entries; all 64 paths, byte sizes, and SHA-256 values match. The 99_ARSIP_NON_AKTIF folder was not used as active instructions.

## Repository and candidate

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Existing audit branch before this evidence: `audit/gate0-v11`, head `9c5b034019538bf14652c48145062cb782585bc0`.
- Existing non-production candidate: `candidate/gate0-zip-contract-owner-20261219`.
- PR #126: OPEN, DRAFT, unmerged, mergeable at inspection; base is current main.
- Candidate source change: `src/index.js`, commit `3faf91602cb2b0864df40fc11b8fdb8ba6fc46e1`.
- Candidate integration-test change: `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`, commit/head `c577c2bc6d83ba0f8801081df416bcee86d651f2`.

## Candidate source finding and change

Before this run, `requireKoinAdminUser` accepted any non-null user returned from the `biner_admin_session` cookie before checking the role. The downstream `handleKoinRequest` already enforced `admin|owner` on every `/api/admin/koin/*` route, so the inspected path had a second-line role rejection; this was defense-in-depth and cookie-role clarity, not a proven privilege escalation.

The candidate helper now:
1. accepts `biner_admin_session` only when the resolved session role is `admin`;
2. accepts `biner_owner_session` only when the resolved session role is `owner`;
3. returns 403 `FORBIDDEN` when a valid session exists under the wrong role/cookie namespace;
4. returns 401 `UNAUTHENTICATED` when neither namespace resolves a valid session.

The downstream `handleKoinRequest` role gate remains in place. No public/auth UI, route structure, or production source was changed.

## Regression coverage added

The isolated Wrangler + local D1 Owner integration test now seeds a synthetic Admin identity/session in addition to synthetic Members and Owner bootstrap state. It checks:
- valid Admin token in Admin cookie reaches Admin Koin overview (200);
- valid Owner token in Owner cookie reaches Admin Koin overview (200);
- Admin token in Owner cookie is rejected (403);
- Owner token in Admin cookie is rejected (403);
- Member token in Owner cookie is rejected (403);
- existing Member token in Admin cookie rejection remains (403);
- ordinary Member cookie without Admin/Owner namespace remains unauthenticated (401).

All test identities and D1 rows are isolated local fixtures. No production user, session, or secret was used.

## Live production identity and read-only evidence

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Production D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 aggregate query: Owner 0; `owner_guard` 0; active Admin 1; active Member 4; sessions 4; Koin accounts, ledger, rounds, policy versions, batches, and policy audit all 0.
- D1 schema inventory: 24 application tables, 90 table/trigger/index definitions returned by `sqlite_master`; production migration history remains through `0028`.
- D1 query metadata: `rowsRead=19`, `rowsWritten=0`. No DDL/DML or migration was run.
- Cloudflare Worker secret metadata names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Owner identity, approver, primary/backup custodian, and recovery authority remain BELUM DIKETAHUI. No Owner provisioning or secret mutation was attempted.

## CI status at evidence capture

- GitHub Actions run `50418365147`, exact candidate head `c577c2bc6d83ba0f8801081df416bcee86d651f2`.
- `validate` job was IN_PROGRESS; dependency installation was running. No final `npm run check` / `npm test` result is claimed here.
- No deployment job was started by this audit. The PR remains draft and unmerged.

## Decision

**Gate 0 remains NO-GO.** Candidate source role mapping is now explicit and regression coverage is expanded, but production Worker v89 is still older source, has no Owner secret bindings, and has no Owner/owner_guard record. Live role parity cannot be certified until the approved Owner custody/secret setup exists and the Worker release gates are met. Public HTTP/screenshot baseline, payout/BATCH_QUOTA reconciliation, live A/B Koin isolation, and D1/Worker restore-rollback rehearsal also remain open.

## Change boundary

Only the existing non-production candidate branch received source/test changes. The audit branch received this evidence. Production Worker, traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets, domain, and public/auth pages were unchanged.


## Run 318 closeout — CI and public baseline (2026-12-19)

- Exact candidate head `c577c2bc6d83ba0f8801081df416bcee86d651f2`, Actions run `50418365147`: completed SUCCESS.
- `npm run check && npm test`: command exited successfully; 413 tests passed, 0 failed, 0 skipped.
- Full migration history applied only to isolated local D1 before tests; restore/migration regression remained local-only.
- `validate` job: SUCCESS. Existing Worker deployment job: SKIPPED. PR #126 remains DRAFT/OPEN/UNMERGED.
- Fresh v89 public smoke: 40 routes, 39 HTTP 200, one synthetic MOU route HTTP 410. Screenshot set captured for all 12 HTML/query routes at 390×844, DPR 1, JPEG q60, HeadlessChrome 159; files and SHA-256 metadata are in `docs/gate0/evidence/public/run318-v89/`.
- Side-by-side root capture against v65 at the same viewport shows no material visible layout change. Browser engines differ (Chrome 152 vs HeadlessChrome 159), so pixel-diff/SSIM remains not run.
- Production remains unchanged; D1 SELECT metadata rowsWritten=0. Gate 0 remains NO-GO because production Owner custody/secret setup, Worker source parity, payout/BATCH_QUOTA trigger contract, live Koin isolation, and restore/rollback rehearsal remain unresolved.
