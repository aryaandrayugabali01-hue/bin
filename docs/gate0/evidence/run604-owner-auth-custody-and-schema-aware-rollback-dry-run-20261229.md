# Run 604 — Owner auth custody and schema-aware rollback dry-run

**Timestamp:** 2026-12-29T15:26:05+07:00 Asia/Jakarta
**Task ID:** G0-604-OWNER-AUTH-CUSTODY-AND-SCHEMA-AWARE-ROLLBACK-DRY-RUN-001
**Decision:** GATE0_DECISION: NO-GO

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — PASS.
- `unzip -t`: PASS, 65 archive entries, no CRC errors; `MANIFEST.json`: 64/64 file hashes verified.
- Re-read root README, Master Plan, Product Decisions, 11 December revision notes, Admin Winrate specification, Gate 0 checklist, data/API contract and WBS. The 19 December BOS payout correction and 15 December PROBABILITY-only amendment remain later scoped overrides; archive remains immutable.

## Fresh identity and live production snapshot

- GitHub main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch pre-run HEAD: `1b700e76551c99013c24dcfc67f9c99bd8295bed`.
- PR #170 candidate: `qa/gate0-owner-auth-clean-main-20261224-run468`, head `53d836b6ba83bbe3d2448acc247f0fab680fc382`; PR remains OPEN / DRAFT / UNMERGED.
- Worker `biner`: version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`), 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Domain: `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Current Worker version history contains v89 as the active 100% version; the candidate PR #170 build is not published to Cloudflare.
- D1 Time Travel current bookmark is available. No Time Travel restore was executed.

## Owner authentication custody

- Cloudflare secret metadata only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Required Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were never read.
- Production D1: Owner=0, `owner_guard` rows=0, active Admin=0. The `owner_guard` table exists, but there is no singleton claim.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent.
- Candidate `scripts/check-owner-secrets.mjs` lists the three required Owner secret names and reads only binding name/type metadata; its D1 queries require `changed_db=false` and `rows_written=0`.
- Applying the candidate resolver to the live secret-name and D1 metadata yields `OWNER_AUTH_MODE_NOT_CONFIGURED`. Production Owner bootstrap/login cannot pass until the authorized Owner credential custody is configured and an Owner singleton is established.
- Candidate PR #170 has zero formal review submissions and no requested reviewers (`list_pull_request_reviews` returned an empty list).

## Read-only production D1 evidence

- Latest applied migration: `0028_winrate_multiplier_contract.sql` (ID 28, applied `2026-12-15 04:30:11`).
- Owner=0; owner_guard=0; active Admin=0; Koin accounts=0; Admin Koin operations=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0.
- The production stake trigger still permits 10,000,000 cents = 100,000.00 Koin. The only `koin_policy_batches` trigger found is `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- D1 `users`/`sessions` definitions lack `auth_epoch`; no `admin_user_assignments` table exists.
- Direct Cloudflare D1 Query API metadata for all three SELECT statements: `rows_written=0`, `changed_db=false`. No DDL, DML, migration, provisioning or production data mutation.

## Exact-head QA and rollback dry-run

- PR #170 exact-head Biner CI run `52442047686`: SUCCESS; production deploy job SKIPPED.
- Isolated production-snapshot restore run `52442043939`: SUCCESS. It verified exact production baseline 0028, restored only to ephemeral local D1, applied the candidate migration history through `0040_retire_batch_quota_write_paths.sql`, ran integrity/foreign-key checks, and removed temporary snapshot files.
- Restore verifier output: `BACKUP_RESTORE_VERIFIED: PASS`; `RESTORED_LOCAL_MIGRATION_HISTORY: PASS`; `RESTORED_LOCAL_INTEGRITY_CHECK: PASS`; `RESTORED_LOCAL_FOREIGN_KEYS: PASS`; `CANONICAL_KOIN_SYMBOL_SCHEMA: PASS`; `KOIN_MAX_STAKE_50000: PASS`; `BATCH_POLICY_RETIREMENT: PASS`.
- The restored production snapshot has no active Admin actor: `GLOBAL_WINRATE_SEED_50: NO_ACTIVE_ADMIN_ACTOR`, `GLOBAL_POLICY_STATE: NOT_CONFIGURED`, Global policy rows=0, active Admin actor count=0, Koin accounts/ledger/rounds=0. This is expected for the unprovisioned production snapshot and remains a release blocker.
- G0-537 direct Owner/Admin/Global-50 QA run `52442043940`: SUCCESS on disposable local D1. Output confirms direct Owner credential login, singleton owner_guard, Owner-created Admin, Admin role boundary, Admin-attributed Global 50.00% PROBABILITY policy and audit. QA fixtures were removed at exit.
- Restore regression suite: 501 passed, 0 failed, 0 skipped. It includes the exact-v89 negative rollback test, candidate schema-state bridge test, and `schema-aware Worker retained before migration 0035/0039 is a safe rollback build after migrations` test. The retained candidate Worker was run against the same isolated D1 clone before migration, then restarted unchanged after 0035/0039/0040; Member session continuity, Owner/Admin login, first Admin creation, Global 50.00% policy/audit, assignment and auth_epoch revocation passed.
- Audit branch CI run `52473090701`: SUCCESS. Its deployment job was SKIPPED.

## Remaining release gap

- Candidate `.github/workflows/deploy.yml` validates Gate 0/backup/rollback evidence, then deploys Worker before D1 migrations. It still has no explicit post-deploy smoke-test step and no executable rollback/pin step for the retained schema-aware Worker version. `tests/package-lifecycle-hygiene.test.mjs` currently asserts ordering only.
- The local schema-aware rollback rehearsal is PASS, but no schema-aware candidate version has been published/retained in Cloudflare production version history. Worker v89 is not a safe rollback target after auth_epoch/assignment migrations.
- PR #170 remains Draft/unmerged and has no independent formal security review. Production Owner credentials and Owner singleton remain absent.

## Change boundary

- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, secrets, bindings and domain: unchanged.
- Production inspection was read-only; all direct D1 SELECT metadata reported `rows_written=0` and `changed_db=false`.

## Next exact task

`G0-605-RELEASE-WORKFLOW-SCHEMA-AWARE-ROLLBACK-PIN-AND-POST-DEPLOY-SMOKE-ACCEPTANCE-001` — add and test an explicit retained-version pin/rollback path plus post-deploy smoke checks on the existing QA candidate branch; keep production deployment and D1 writes disabled until Gate 0 GO and authorized release change control.

## Evidence links

- [PR #170](https://github.com/aryaandrayugabali01-hue/bin/pull/170)
- [Audit branch PR #60](https://github.com/aryaandrayugabali01-hue/bin/pull/60)
- [Owner preflight source](https://github.com/aryaandrayugabali01-hue/bin/blob/qa/gate0-owner-auth-clean-main-20261224-run468/scripts/check-owner-secrets.mjs#L5-L173)
- [Release workflow](https://github.com/aryaandrayugabali01-hue/bin/blob/qa/gate0-owner-auth-clean-main-20261224-run468/.github/workflows/deploy.yml#L103-L145)
- [Schema-aware rollback test](https://github.com/aryaandrayugabali01-hue/bin/blob/qa/gate0-owner-auth-clean-main-20261224-run468/tests/historic-worker-v89-rollback-compatibility.test.mjs#L580-L820)
- [Rollback workflow assertions](https://github.com/aryaandrayugabali01-hue/bin/blob/qa/gate0-owner-auth-clean-main-20261224-run468/tests/package-lifecycle-hygiene.test.mjs#L32-L39)
- [Candidate CI #52442047686](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52442047686)
- [Isolated restore #52442043939](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52442043939)
- [Owner/Admin QA #52442043940](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52442043940)
- [Audit CI #52473090701](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52473090701)