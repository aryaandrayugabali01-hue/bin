# Run 521 — Restored local D1 Admin A/B HTTP contract regression

**Timestamp:** 2026-12-26T11:37:05+07:00 Asia/Jakarta  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** PASS (`unzip -t`)

## Baseline identity recheck

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- QA candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Candidate head after Run 521 corrections: `6650170a20dcec942aa71a7fb107f7e556dafb33`.
- Worker: `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1: binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production migration history ends at `0028_winrate_multiplier_contract.sql`.

## Concrete QA work

Added `tests/admin-assignment-restored-d1-http.integration.test.mjs` to the existing PR #170 QA branch. It is enabled only when `CI=true` and `BINER_RESTORED_D1_INTEGRATION=1`, so ordinary CI does not mutate or depend on the restored snapshot.

The test runs the actual Worker through `wrangler dev --local` against the same local D1 state created by the restore workflow. Before inserting synthetic QA identities, it verifies:
- The restored clone is non-empty, preserving users from the read-only production snapshot.
- Candidate migrations 0031, 0032, 0033, 0035, 0039 and 0040 are present.

HTTP assertions cover:
- Anonymous Admin list → 401.
- Member session accessing Admin list → 403.
- Admin A list, claim and status response schemas.
- Admin A claim succeeds; repeating the same claim is idempotent.
- Admin B cannot claim, list or change the status of Admin A's assigned Member.
- Client-supplied foreign `user_id` query/body values do not redirect list or status ownership.
- Invalid status → 400; unassigned Member status mutation → 404.
- Freeze/reactivate increments `auth_epoch` and revokes Member sessions.
- Exactly one assignment row and one assignment audit record are created in the local QA clone.

Synthetic identities and any resulting assignment/audit rows remain confined to the ephemeral local clone, which the workflow cleanup removes.

## Workflow correction discovered during this run

First attempt: restore workflow run `51897466512` (run #509) exported production D1 read-only, verified migration 0028, and successfully applied candidate migrations through 0040 into isolated local D1. It then failed at the local export command because Wrangler 4.45.0 `d1 export` rejects `--persist-to` (`Unknown arguments: persist-to, persistTo`). The HTTP regression and verifier steps were skipped. No production mutation occurred.

Correction:
- Use Wrangler's default local `.wrangler/state` consistently for snapshot import, `npm run db:local`, local export and `wrangler dev --local`.
- Run the new HTTP regression only in the restore workflow against that same local state.
- Remove `.wrangler/state` and both SQL snapshot files in the workflow's `always()` cleanup.

The candidate workflow and trigger were corrected and pushed to the same existing QA branch. No new repository, Worker, D1 or domain was created.

## Exact-head workflow status

At the last check:
- Corrected restore workflow run `51897644405` (run #510): IN_PROGRESS.
- Biner CI run `51897648121` (run #3430): IN_PROGRESS.
- Earlier Biner CI run `51897472207` was cancelled after the workflow/test correction commit; no PASS is claimed for it.
- PR #170 remains Draft/open/unmerged; formal review submissions remain zero.

The corrected exact-head restore/HTTP test result is therefore **PENDING**. No QA acceptance is claimed until both exact-head workflows complete successfully and the Admin A/B HTTP test is visible as passed in the restore job logs.

## Production D1 read-only evidence

Fresh Cloudflare D1 SELECT checks reconfirmed:
- `d1_migrations` latest row is `0028_winrate_multiplier_contract.sql`.
- `admin_user_assignments` is absent from the production table catalog.
- `users` role aggregate: 1 ACTIVE Admin and 11 ACTIVE Member; no Owner role is present in the aggregate.
- Koin schema tables exist, but this run did not perform any writes or migrations.
- Query metadata: `rows_written=0`, `changed_db=false`, `changes=0`.

## Gate 0 disposition

**NO-GO remains.** This run adds a candidate QA test and corrects the isolated restore workflow. It does not close production Owner/bootstrap, Admin assignment, migration parity, public screenshot/visual baseline, Market Reference entitlement/freshness, independent security review or rollback acceptance.

**Production boundary:** no public/auth page, Worker, D1 production, secret, binding, domain, traffic, user, balance, ledger, round or settlement was changed. Production SQL was SELECT-only.


## Fresh production D1 parity query — 2026-12-26T11:37+07:00 Asia/Jakarta

Cloudflare D1 API SELECT-only recheck against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` confirmed:
- `users.auth_epoch` absent; `sessions.auth_epoch` absent; `admin_user_assignments` absent; `owner_guard` has 0 rows.
- Roles: 0 Owner, 1 ACTIVE Admin, 11 ACTIVE Members.
- Koin accounts 0; Admin operations 0; ledger 0; rounds 0; policy versions 0; policy audit 0; policy batches 0.
- Live stake trigger still permits `stake_cents <= 10000000`, i.e. 100,000.00 Koin, not the approved 50,000.00 cap.
- Only batch-related trigger found is `koin_policy_batches_no_delete`; live INSERT/UPDATE retirement guards are absent.
- Every query returned `rows_written=0`, `changed_db=false`, `changes=0`.

This independently confirms the production migration-0028 and product-parity blockers. No DDL, DML, migration or production mutation was executed.
