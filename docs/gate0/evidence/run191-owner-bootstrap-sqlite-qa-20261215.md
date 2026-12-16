# Run 191 — Owner bootstrap SQLite QA and live baseline refresh

Captured: 2026-12-15T02:22:30.374+07:00 (Asia/Jakarta) / 2026-12-14T19:22:30.374Z.

## Authoritative package
- Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Reopened and verified in this run: ZIP integrity PASS; 64/64 manifest file sizes and SHA-256 hashes PASS. Active README, Master Plan, final product decisions, 11 December revision, Admin Winrate specification and Gate 0/QA/change-control templates reviewed. `99_ARSIP_NON_AKTIF` excluded.

## Repository and deployment identity
- Repository: `aryaandrayugabali01-hue/bin`
- Current `main`: `38c5998dcdb11eb49f3b150d4f19836ef637239c`
- Audit branch at run start: `audit/gate0-v11` / `b8df7ba7982e6552075a9bb1a65173030679ec70`
- PR #60: open/draft; no review records. Exact audit-head Actions run #1053 / `49363558037` succeeded on `b8df7ba...`; validation steps including source pack, `npm run check`, and `npm test` succeeded; production deploy job was skipped. Test count was not exposed by job metadata.
- Worker: `biner`, active version 79; version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`; deployment ID `d730e6c5-9e88-417b-8e7e-4ebe62c88412`; traffic 100%; deployed `2026-12-14T18:08:22.110488Z`.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: production control-plane metadata and SQL SELECT-only; synthetic local SQLite QA. No production deployment or mutation.

## Fresh production D1 snapshot — SELECT only
- D1 metadata: production; size 319,488 bytes.
- Applied migrations: 22; latest `0022_dipay_qris_invoices.sql`, applied `2026-12-09 03:28:10`.
- User role/status aggregate: 1 ACTIVE Admin, 3 ACTIVE Member, 0 Owner.
- `owner_guard`: 0 rows; `sessions`: 3 rows.
- Legacy data counts: `wallets` 18; `ledger` 0; `positions` 0; `user_notifications` 0; `idempotency_requests` 0; `deposit_requests` 0; `withdrawal_requests` 0; `exchange_trades` 0.
- Live `sqlite_master` DDL for `users`, `sessions`, `owner_guard`, `audit_logs`, and `auth_attempts` was read and used as the schema fixture for local QA.
- Every successful D1 query returned `rows_written=0`, `changes=0`, `changed_db=false`, and `size_after=319488`.
- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.

## Source defect and candidate review
- Current main source blob `src/index.js`: `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- Main `currentUser()` resolves active session, expiry and user status but does not bind Owner sessions to `owner_guard`.
- Main route selector assigns `biner_owner_session` to every `/api/owner/*` request, including `POST /api/owner/bootstrap`; the handler then rejects an already-Owner account. Initial Member bootstrap is therefore unreachable through the Member cookie.
- Candidate PR #62: `fix/gate0-owner-guard-main-20261214`, head `20ffae0f7cafa7621c29cccd748098f1266bd6c7`, source blob `e3fde8d392bcbce417ca51ecd245308ac4b68f95`. It adds Owner-to-singleton guard validation, a Member-cookie exception only for bootstrap, guarded Owner-cookie use for other Owner routes, atomic promotion/session/audit/session-revocation batch, 256-bit key format validation, dual IP+Member rate limiting, and mutating-request Origin/Sec-Fetch-Site checks.
- PR #62 remains open/draft with zero review records. Actions #967 / `49335696229` succeeded on the exact candidate head; validation reported 303/303 tests passing and production deployment skipped. This is candidate CI evidence, not a production fix.

## Isolated SQLite QA
- Executed local harness: `python /mnt/data/biner_owner_bootstrap_sqlite_qa.py`.
- Result: **7/7 PASS**, zero failures. The harness uses synthetic users/sessions only, the DDL captured from production via SELECT-only, and the exact SQL patterns reviewed in PR #62.
- Cases: successful Member→Owner promotion and cookie rotation; losing Member in singleton race retains its Member session; audit failure rolls back guard/role/session/audit; mismatched Owner guard rejects the wrong account; guarded Owner session recovery; two independent SQLite connections racing concurrently yield exactly one Owner; dual IP+Member rate limit admits 8, blocks the 9th, prevents IP-rotation bypass, and resets after 900 seconds.
- Reproducible harness committed at `docs/gate0/evidence/owner-bootstrap-sqlite-qa.py` (commit `0afe5a865d244e4843346e817cc3ae44da872f5c`).
- Important limit: this is a local SQLite replica using the live production schema and candidate SQL. It is **not** a Wrangler local D1 binding test or an end-to-end Worker request test. PR #62 CI uses FakeD1. A real D1 local/QA run is still required.

Cloudflare documents that `D1Database.batch()` runs statements in order in one SQLite transaction and rolls back the entire batch if a statement fails: https://developers.cloudflare.com/d1/worker-api/d1-database/

## Decision and production impact
- Owner/auth readiness remains PARTIAL/NO-GO: candidate is not merged, reviewed, or deployed; production Owner/bootstrap secrets are absent; no Owner or guard row exists.
- Other critical Gate 0 blockers remain: Koin API/schema/ledger/outcome/Admin Winrate absent, market-reference mismatch, public visual baseline partial, A/B account isolation and native D1 restore/traffic rollback not fully verified.
- No public page, auth page, production Worker, D1 schema/data, balance, wallet, ledger, position, round, settlement, user, session, or secret was changed.
- Production SQL: `rows_written=0`; `changed_db=false`.
- Gate 0 remains **NO-GO**. Functional round/ledger/schema/provisioning phases remain blocked.


## CI repeatability wrapper added
- Added `tests/gate0-owner-bootstrap-sqlite.test.mjs` (commit `ea384984562f89509a7cd2842bf96bc88856890c`). It runs the committed Python harness with `python3`, parses its JSON report, and asserts all seven cases PASS, failed=0, production_rows_written=0, and production_changed_db=false.
- Local Node 22.16.0 + Python 3.13.5 smoke of the wrapper against the equivalent local harness: 1/1 Node test PASS. The audit-branch CI run for the new wrapper is pending at capture time.


## Final audit-branch CI result
- Latest audit branch head: `3dd41e9e4ceee09e1f6f68ce6b919a39d4f92bfa`.
- GitHub Actions run #1058 / `49373526260`: validation SUCCESS; exact log shows `npm run check && npm test`, the new subtest `Owner bootstrap SQL replica covers singleton, rollback, recovery and rate limits` passed as test 72, and full suite **318/318 PASS, 0 FAIL**.
- `Deploy existing BINER Worker` job was SKIPPED. No production deploy.
