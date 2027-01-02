# Run 510 — D1 production recheck, Cron regression fix and public retrieval retry

**Timestamp:** 2026-12-26T00:31:51+07:00 (Asia/Jakarta)  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Authority SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive integrity:** PASS; 65 entries. README.md at the package root is the highest authority; the 15/19 December BOS amendments remain controlling for their exact scopes.

## Repository and deployment identity

- Repository: aryaandrayugabali01-hue/bin.
- Main baseline: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch: audit/gate0-v11; exact test-fix commit: af2b795e77bb8921d6e2046bf5cca7a8f5a98592.
- Worker: biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- D1 binding: DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028.

## Production D1 read-only evidence

Queries used SELECT and PRAGMA only:

- Migration history ends at 0028.
- SQLite objects: 26 tables including internal tables, 34 triggers, 64 indexes; 24 application tables.
- Users: 12 total; 1 ACTIVE Admin, 11 ACTIVE Members; Owner 0; owner_guard 0.
- users has 14 columns and no auth_epoch; admin_user_assignments is absent.
- Legacy wallets: 18; legacy ledger: 0.
- koin_accounts, koin_admin_operations, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit and koin_policy_batches each contain 0 rows.
- koin_policy_control and system_control each contain one row and are not paused.
- The 11 relevant triggers inspected include koin_round_validate_stake_bounds, which still allows 10,000,000 cents (100,000.00 Koin). The 5,000,000-cent migration 0032 cap is not live.
- koin_policy_batches has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. New round inserts are restricted by koin_round_probability_only to PROBABILITY and null batch identifiers.
- koin_admin_operation_validate_user checks ACTIVE Member status but no production Admin–Member assignment table exists.
- D1 query metadata consistently reported rows_written=0, changed_db=false, changes=0.

No DDL, DML, migration, restore overwrite or production data mutation occurred.

## API and recovery source evidence

Audit-branch src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 confirms settlement is invoked by GET /api/koin/account, GET /api/koin/rounds, GET /api/koin/rounds/{uuid}, GET /api/koin/ledger and GET /api/admin/koin/overview. Member settlement is scoped to the authenticated session user; Admin overview settles due rounds globally. These GET handlers are not strictly read-only.

The Run509 file-backed SQLite integration test covers adapter reopen, transient pre-commit failure/retry, timeout after commit without duplicate settlement, and GET account settlement/idempotency. It is isolated QA only; production Koin tables contain no records.

## CI correction

- Prior audit HEAD 1146f4815bb19838980c34eab06870c7c82fc098 failed Biner CI #3289 with 427 passed / 1 failed. The failing test expected the old three-argument scheduled handler and ctx.waitUntil.
- Updated tests/koin-scheduled-recovery.test.mjs to assert the current two-argument scheduled handler, awaited settleDueRounds, catch/rethrow behavior and no waitUntil.
- Commit: af2b795e77bb8921d6e2046bf5cca7a8f5a98592.
- Exact-head Biner CI #3291 / run ID 51822914915: SUCCESS; npm run check && npm test; 428 passed / 0 failed; full migration history applied to isolated local D1; Worker deploy job SKIPPED.
- Snapshot Restore run #479 was SKIPPED for this test-only update; this run does not establish restore/rollback acceptance.

## Public baseline retry

Web retrieval for /, /privacy, /terms and /api/health returned internal retrieval errors. Cloudflare Browser Rendering content requests returned HTTP 429 from the Browser Rendering API, including one 22,922-second retry request. No origin HTTP status, screenshot bytes or screenshot hash was returned. This does not establish that biner.my.id is down. Existing Run478 route-status evidence remains; same-viewport screenshots and visual comparison are incomplete.

## Gate 0 decision

**GATE 0 NO-GO.** Critical blockers remain: production migration 0028 and 100,000.00-Koin stake trigger, no Owner/owner_guard or Admin assignment/auth_epoch, empty production Koin tables, incomplete public baseline, unverified Market Reference entitlement/feed, missing independent security review, and incomplete production restore/Worker rollback/live acceptance.

## Production safety

No public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, secret, binding, domain or traffic changed. All production database access was read-only.

## Addendum — Worker metadata, outcome source and isolated restore verification

Cloudflare read-only version lookup confirmed Worker biner v89 version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, created 2026-12-15T04:30:15.055542Z, ETag 5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6, handlers fetch/scheduled, compatibility date 2026-11-16 and D1 binding DB to the existing biner-db UUID. Secret binding names only were observed: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. No values were read.

PRAGMA table_info(sessions) confirmed the production sessions table has only token_hash, user_id, expires_at and created_at; auth_epoch is absent. admin_user_assignments is absent.

Source audit on the audit branch confirms server-side outcome selection and immutable policy snapshot at round creation, separate payout rule, stored planned_outcome, 85–95% profit component, integer ceiling arithmetic, and conditional RUNNING→SETTLED transition. This is candidate source, not deployed v89; production Koin tables remain empty.

PR #170 candidate head 0734662318b75f47d58800b142b5f516a66e8fc9 Snapshot Restore workflow #434 / 51755731361 completed SUCCESS: production D1 export read-only, exact migration 0028 verified, snapshot restored into isolated local D1, candidate migrations applied, integrity and Global policy checks passed, 483/483 tests passed, ephemeral snapshot removed. This is not a production restore or traffic rollback.

Biner CI #3293 on docs commit b91b41fa75c40b0ccd2a6a39de5c67a6eeb4b28f completed SUCCESS: npm run check && npm test; 428/428 passed; deployment skipped. PR #170 and PR #60 both returned zero submitted reviews, so independent security review remains missing.
