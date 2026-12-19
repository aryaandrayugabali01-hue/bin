# BINER Gate 0 — Run 340 Evidence

**Timestamp:** 2026-12-19T20:26:15+07:00 (Asia/Jakarta)  
**Mode:** read-only production inspection + non-production PR implementation/CI. No production writes or deployment.

## 1. Authority and repository identity

- Library package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match; ZIP CRC PASS.
- Root README and the required master/product/Admin Winrate documents were reopened. Later BOS amendments remain limited to their stated scope.
- Repository: `aryaandrayugabali01-hue/bin`.
- Current main HEAD: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; exact-head push CI run #2146 succeeded.
- Existing audit branch before this evidence: `audit/gate0-v11` at `343dba6c7ca848ccfaeed97dfe3ef0177b0a2174`.
- PR #133 candidate branch: `security/owner-csrf-main-sync-20261219`; new candidate HEAD: `ef23a2b88f0d2c0613bb6295e6e436a62d2333ed`.

## 2. Production identity and read-only D1 recheck

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production applied migration head remains 0028. Migrations 0029–0034 are not live.
- Role counts: 1 ACTIVE Admin, 4 ACTIVE Members, 0 Owner; `owner_guard` rows = 0.
- Koin production counts: accounts 0, Admin operations 0, ledger rows 0, rounds 0, policy versions 0, policy audit rows 0.
- D1 checks were SELECT-only. D1 Studio metadata reports `rows_written=0`; `changed_db=false`.

## 3. New actionable security finding and implementation

The latest PR #133 review identified a P2 race: an Admin request could pass `currentUser()`, then complete a Koin write after Owner freeze had committed because the handler trusted the earlier user snapshot.

Implemented on the existing PR #133 branch, commit `ef23a2b88f0d2c0613bb6295e6e436a62d2333ed`:

- `src/koin-engine.js`: added a shared SQL predicate requiring the actor's current ID, role, ACTIVE status and matching captured `auth_epoch`. Owner writes additionally require the singleton `owner_guard` to match the sole Owner.
- Applied the predicate inside the same protected SQL statement/transaction for Global/Per User policy creation, Global pause/resume, and manual Admin provisioning.
- Policy/pause audit inserts are conditional on the guarded primary write succeeding. A stale session returns HTTP 401 / `SESSION_GENERATION_CHANGED`.
- `tests/koin-engine-d1.integration.test.mjs`: added a local SQLite D1 regression that freezes an Admin after a session snapshot has been captured, then attempts policy, pause and provisioning writes. It asserts all three are rejected and policy/audit, pause state, Admin operations, ledger and account balances remain unchanged.

## 4. Exact-head CI

- GitHub Actions PR run #2161, run ID `50493487001`, exact head `ef23a2b88f0d2c0613bb6295e6e436a62d2333ed`.
- Source packing: PASS.
- Dependency installation: PASS.
- Full migration history on isolated local D1: PASS.
- `npm run check && npm test`: IN PROGRESS at evidence capture time. No overall CI success is claimed yet.
- Production deployment job is not part of the pull-request validation workflow.

## 5. Gate 0 status and change boundary

**Gate 0 remains NO-GO.** Production Owner identity/bootstrap is not ready; D1 is still at migration 0028; the 50,000 Koin cap, Global seed, batch-table write retirement and auth epoch are not live. Public baseline completeness, exact market mapping/redistribution rights, production restore verification, Worker rollback rehearsal and live acceptance remain open.

No public page, auth page, production Worker, production D1 schema/data, balance, ledger, round, settlement, user, session, secret, domain or traffic was changed. Only the existing PR #133 candidate branch and this audit-branch evidence were updated.

## 6. Progress ledger

- **Task ID:** `BINER-G0-R340-AUTH-FENCE`
- **Files changed on PR branch:** `src/koin-engine.js`; `tests/koin-engine-d1.integration.test.mjs`.
- **Commit:** `ef23a2b88f0d2c0613bb6295e6e436a62d2333ed`.
- **Validation:** GitHub Actions #2161; source pack and isolated D1 migration pass; full check/test pending.
- **Blocker:** exact-head CI completion and explicit security review of the new head are pending.
- **Next exact task:** recheck Actions run #2161; fix any failed check, then obtain an explicit security review against `ef23a2b88f0d2c0613bb6295e6e436a62d2333ed`. Continue the independent Owner bootstrap/binding, public baseline, market rights/mapping and restore/rollback evidence work. Keep Gate 0 NO-GO until all critical evidence is complete.


## Additional Run 340 recheck — Worker secret names and production auth schema

- Worker secret names/types only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap and Twelve Data binding names are absent. Secret values were not accessed.
- Read-only `PRAGMA table_info(users)` and `PRAGMA table_info(sessions)` show no `auth_epoch` column in production. D1 migration head remains 0028; Owner and `owner_guard` remain 0/0.
- Read-only query metadata: `rows_written=0`. No production mutation.


## Run 340 CI follow-up

- Exact-head CI #2161 failed 427/428: the test fixture called the Admin policy API before migration 0034 created `auth_epoch`. Error: `no such column: actor.auth_epoch`.
- Corrected the isolated test sequence on PR branch commit `d6c01ab80c9b4b7925509c5d33050e2b12814f88`; migration-0030 historical-round fixture is inserted directly in isolated QA D1, and the Admin API is exercised after migration 0034.
- Exact-head CI #2162 / `50494024419` is queued. The P2 review thread remains open. No CI pass claimed.


## Run 340 final exact-head validation

- Candidate head advanced to `d6c01ab80c9b4b7925509c5d33050e2b12814f88`.
- Actions #2162 / `50494024419` SUCCESS: full isolated D1 migrations PASS, `npm run check` PASS, `npm test` 428/428 PASS (0 failures, 0 skipped), production deploy SKIPPED.
- The P2 review thread `PRRT_kwDOWLwST87GfPnK` is resolved. Explicit security review requested on exact head in PR comment `7868145940`; no formal security receipt yet.
- PR #133 remains OPEN/UNMERGED. Production Worker/D1 and all user/account data remain unchanged.


## Run 340 production Worker source provenance — resolved

- GitHub Actions deployment run #1232 (`49463356231`) checked out `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, applied only production D1 migration 0028, then deployed Worker version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Cloudflare active Worker v89 has the same version ID and creation timestamp `2026-12-15T04:30:15.055542Z`.
- Current main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5` is 40 commits ahead, 0 behind. Exact source identity is now evidenced; production parity with later main commits remains open.


## Run 340 payout-range authority check

- Current main `src/koin-engine.js` sets profit component 85–95 inclusive and total multiplier 18500–19500 bp; this matches the 19 December correction.
- Current source uses `secureRandomInt(11)`, but the product amendment explicitly leaves sampling distribution and factor-lock timing BELUM DIKETAHUI. No uniformity rule is inferred.
- PR #135 `d0ac615765829a8c743bd573e3f7dda4c0b795a0` renames the misleading test title only; no payout logic change. CI pending.


## Run 340 final restore rehearsal result

- Workflow #12 / `50494742301` SUCCESS. Production D1 snapshot exported read-only (53,243 bytes; SHA-256 `858a8ee3ccc54ecbfbddbd353aef895f5fbcdd96636f01f999c5e21537e9fd43`).
- Restored into isolated local D1; migrations 0029–0033, integrity, foreign keys, canonical symbol schema, 50,000 stake cap, batch policy retirement and Global 50% seed all PASS.
- Restored clone counts: 1 Global/active Global policy, 5 users, 1 active privileged actor, 0 Koin accounts, 0 ledger, 0 rounds.
- `npm run check` PASS; `npm test` 422/422 PASS; ephemeral SQL files deleted.
- This is a non-destructive current-snapshot restore rehearsal only; point-in-time backup restoration and production Worker rollback remain unverified. No production D1 writes or deploy.
