# Run 520 — Admin A/B assignment and API contract recheck

**Timestamp:** 2026-12-26T10:22:04+07:00 Asia/Jakarta  
**Mode:** GitHub read-only source/CI review; Cloudflare control-plane GET; production D1 SELECT only; audit-branch documentation commit.  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** `unzip -t` PASS; no archive errors.

## 1. Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch before this commit: `audit/gate0-v11` at `8016fb9a84f9bbac03ba383235fc1a8bc244b5b9`.
- Worker: `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Current-main assignment gap

- Current-main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`: Admin list/status handlers at lines 934–939; no `admin_user_assignments` or `/claim` route.
- Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: no assignment reference or assigned-Admin detail helper.
- `migrations/0039_admin_user_assignments.sql` is absent from main.
- Existing current-main Member A/B isolation tests in `tests/koin-engine-d1.integration.test.mjs:202–204, 278–302` cover Member session ownership and reject cross-user data access. They do not establish Admin-to-Member assignment.

## 3. Candidate A/B implementation and tests

PR #170 remains Draft/open/unmerged at exact head `ec95c22a4cf877d4264618f121f0afe8a5cfc30d`.

Candidate files:
- `src/admin-member-assignment.js` blob `e4f017634ef3ab02636830cec68c31334ea61197`: exclusive claim, current Admin auth_epoch check and assignment lookup.
- `migrations/0039_admin_user_assignments.sql` blob `ceb71b2ae8fe001f963004f9e98388ff211d12a2`: exclusive active assignment, Admin/Member role validation, Owner-only release, immutable history, and Koin provisioning/Per User policy assignment guards.
- `src/index.js` blob `ae55a2932a2af4e99e5cb391451b5c9e8b09064f`: assigned/unassigned Admin Member list, explicit claim route and assignment-scoped Member status updates at lines 1130–1164.
- `src/koin-engine.js` blob `aeff9c20291c84456547e4188b7905d551a5d2b4`: assigned-Admin scoping for Koin overview/account/provisioning/Per User policy; single-query authorization plus account/ledger retrieval at lines 189–213.
- `tests/koin-engine-d1.integration.test.mjs` blob `9289860bce0f66a09a1a8b17088bec611dd7dc6f`: lines 144–159 assert Admin A claim succeeds while Admin B cross-claim/provision/Per User policy/account read return 404; Owner Koin access returns 403. Lines 250–257 assert Admin A overview sees only its assigned Members' rounds while Admin B sees zero. Lines 284–293 verify Per User policy visibility.
- `tests/admin-user-assignment.test.mjs` blob `60dccf796b50e7f05c84d30377821ee57454fae1`: five isolated tests at lines 23, 36, 46, 56 and 65 for exclusive claim, stale session, cross-Admin DB-trigger rejection, Owner-only release/history immutability and assigned detail reads.
- `tests/admin-user-assignment-source.test.mjs` blob `d97fd2b0552fddd16a08b030bc4cb5f7432174ec`: source-contract checks for list/claim, cross-Admin Koin scoping, status audit and Owner release.

**Test environment boundary:** the A/B behavior test uses `node:sqlite` `DatabaseSync(':memory:')` with a D1 adapter and synthetic QA identities. It executes the candidate Koin request router and full migration chain in isolated SQLite. It is not a production D1 request and has not been run against the restored local D1 clone. The separate restore workflow validates the production snapshot and candidate schema/migrations through 0040 but does not run the A/B behavior test against that restored clone.

## 4. Exact-head CI and restore

- Biner CI run `51851488482`: SUCCESS; validation job `160305266580` logged 484 tests, 484 pass, 0 fail. A/B assignment cases were included. Existing-Worker deploy job `160307978889`: SKIPPED.
- Production snapshot restore run `51851486321`: SUCCESS; job `160305152839` performed read-only production export, verified exact migration 0028, restored only into isolated local D1, applied candidate migrations through 0040 and passed schema/integrity/foreign-key/Global-policy verification. No production restore or overwrite occurred.
- PR #170 has zero formal review submissions and zero inline review threads. Candidate code is not merged or production-approved.

## 5. Fresh production D1 SELECT snapshot

D1 Studio/Cloudflare read-only checks confirmed:
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- `owner_guard` exists; `admin_user_assignments` is absent.
- `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Role aggregate: 1 ACTIVE Admin, 11 ACTIVE Members; no Owner.
- Koin accounts, Admin operations, ledger, rounds, policy versions, policy audit and policy batches: zero rows.
- Each D1 Studio step reports `rowsWritten=0`; Cloudflare query metadata reports `rows_written=0`, `changed_db=false`.

## 6. Gate 0 disposition

Admin A/B assignment behavior is partially evidenced in candidate QA only. Current main and production have no assignment schema or enforcement; the candidate remains unmerged and unreviewed. Full Worker-level Admin list/claim HTTP tests, A/B regression against the restored local D1 clone and complete request/response JSON schemas remain BELUM DIKETAHUI. Gate 0 remains **NO-GO**.

**Production boundary:** no public/auth page, Worker, D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic changed. No production DDL/DML, migration, restore, provisioning or deployment occurred.
