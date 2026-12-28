# Run 587 — Run 586 exact-head CI and Owner/Admin release boundary

**Timestamp:** 2026-12-28T21:36:06.945+07:00 WIB  
**Task ID:** `G0-587-VERIFY-RUN586-EXACT-HEAD-CI-AND-OWNER-ADMIN-RELEASE-BOUNDARY-001`  
**Decision:** Gate 0 remains **NO-GO**.  
**Mode:** Production read-only + synthetic local-D1 QA.

## Authority and identity

- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity `unzip -t` PASS.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch head before this update: `5b72d3ba2286025b1ada2f375cce9d9c890ff29a`; Run 586 test correction commit: `a2196411f7b1f09de52bacffe0d2f87842dbbbcd`.
- The audit head is three documentation-only commits ahead of the test-correction commit; no runtime/test source changed in those commits.
- Worker: `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Deployed v89 source commit: `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Run 586 exact-head CI result

- Push run #4688 / `52304833312`: cancelled by branch concurrency.
- Pull-request run #4689 / `52304840515`: attempt 1 cancelled; attempt 2 rerun completed **SUCCESS** on the test-correction commit.
- `npm run check && npm test`: PASS.
- Test summary: **442 passed, 0 failed, 0 skipped**; duration 219,832 ms.
- Source packing, dependency installation and full local D1 migration history: PASS.
- Production deployment job: SKIPPED.
- Regression file: `tests/gate0-v89-owner-session-guard-api-parity.test.mjs`, blob `24d82cdcff8c1d0a2eed7d8ab4bc75e233fb2004`.
- The test pins v89 and current-main commits, applies only migration 0028 to an isolated Wrangler `--local` D1 clone, seeds a synthetic unguarded Owner session, and verifies v89 Owner access/cross-site-write behavior differs from current main. It asserts v89 Owner read HTTP 200 and cross-site write HTTP 404 versus current-main Owner read HTTP 401 and cross-site write HTTP 403 with `CROSS_ORIGIN_FORBIDDEN`.
- No production endpoint with settlement side effects was called.

## Owner/Admin authorization boundary

- Current-main `src/index.js` blob: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`. Its `requireKoinAdminUser()` accepts both Admin and Owner sessions.
- Candidate PR #170 `src/index.js` blob: `e584da7f6ae3bac650e90fda47b5b60d29b9c6b4`. It accepts Admin for Koin Admin operations and returns HTTP 403 `OWNER_ADMIN_OPERATIONS_FORBIDDEN` for Owner.
- Owner's separate Admin-account lifecycle is retained in the candidate: Owner can list/create/freeze/reactivate/disable managed Admin accounts. This does not grant Owner Koin policy/provisioning permission.
- Candidate PR #170 is OPEN / DRAFT / UNMERGED at `26a5e2d794c236d263461ad9bebb7f28ee4c2905`. Its exact-head CI #`52242255414` and isolated restore #`52242249464` are successful; formal review submissions remain **0**.
- Active Worker secret metadata contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap binding names are absent; no secret values were read.

## Production D1 read-only snapshot

Fresh SELECTs returned:

| Field | Value |
|---|---:|
| Applied migrations | 28 |
| Latest migration | `0028_winrate_multiplier_contract.sql` |
| Users total | 16 |
| Owner users | 0 |
| Active Admin users | 0 |
| owner_guard rows | 0 |
| Koin accounts | 0 |
| Koin ledger rows | 0 |
| Koin rounds | 0 |
| Enabled Global policy rows | 0 |
| admin_user_assignments table present | 0 |

All successful production queries reported `rows_written=0` and `changed_db=false`.

### Schema and source parity findings

- Production trigger `koin_round_validate_stake_bounds` still caps a new stake at 10,000,000 cents = **100,000.00 Koin**.
- Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` caps new stakes at 5,000,000 cents = **50,000.00 Koin**. Deployed v89 source blob `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` still uses 100,000.00 Koin.
- Migration `0032_koin_max_stake_50000.sql` exists on main (blob `af3bfd614b092669232414fd8494529bc5fd0e62`) but is not applied in production.
- Production `koin_policy_config_only_winrate` rejects new non-PROBABILITY Global policy inserts and rejects distribution/batch fields on Per User policy inserts. `koin_round_probability_only` rejects non-PROBABILITY round inserts and requires the 18,500–19,500 bp total-payout snapshot.
- The compatibility `koin_policy_batches` table remains. Production has only its no-delete trigger; migration `0033_retire_batch_policy_writes.sql` (blob `097ccc326ecb3ed96bf34c2af5071fc47ea4dac7`) adds insert/update retirement guards and is not applied.
- The production `koin_policy_versions.actor_role` constraint still permits `admin` and `owner`; application authorization is therefore material to enforcing Admin-only policy changes.

### Global 50.00% seed actor

- Current-main migration `0031_seed_global_winrate_50.sql` (blob `1b90497a6dbceb30b165dcfdbae07f0a4853d75d`) selects an active Admin **or Owner** as the seed actor.
- PR #170 candidate migration (blob `a0ed1a0f79921de10ca0b5b094ad61b9aa278f9b`) selects only an active Admin. Candidate test `global-winrate-seed-admin-only.test.mjs` (blob `c41430afee6cbea199a47a59d089499793d8fbfb`) verifies Owner-only/frozen-Admin states do not seed, and an active Admin receives the 50.00% PROBABILITY Global policy and audit event.
- Production currently has no active Admin. The candidate seed therefore requires the approved manual Admin provisioning step to occur before migration 0031 is applied, or a separately verified post-provision seed path. The release workflow's exact production ordering is **BELUM DIKETAHUI** and remains a critical acceptance blocker.

## Change boundary

Public pages, auth pages, production Worker, production D1 schema/data, balances, ledger, rounds, settlements, users, secrets, bindings, domain and traffic: **UNCHANGED**. All production D1 queries were SELECT-only.

## Decision and next task

Gate 0 remains **NO-GO** because production v89 lacks current-main Owner-session and unsafe-method guards, Owner credentials/Owner singleton and active Admin are absent, production D1 remains at 0028 with the 100,000.00 Koin stake cap, the Admin-before-0031 seed sequence is not proven, and independent PR #170 review plus remaining market/public/live/restore/rollback acceptance are outstanding.

**Next exact task:** `G0-588-OWNER-BOOTSTRAP-ADMIN-PROVISIONING-GLOBAL-SEED-ORDER-AND-RELEASE-REHEARSAL-001` — prove the Owner bootstrap, manual Admin creation, Global 50.00% seed and migration ordering on an isolated D1 0028 restore; verify the schema-aware Worker rollback target and preserve production read-only state.


## Exact audit-head CI addendum

- After Run 587 audit documentation was committed at `4d5750eeeed59e16aff628d5a0443ff7592f253e`, Biner CI run `52316796984` / #4695 completed **SUCCESS** on that exact HEAD.
- `npm run check` PASS; full isolated local D1 migration history PASS; `npm test` 442 PASS / 0 FAIL / 0 SKIP; production deploy SKIPPED.
- No runtime/test source changed in the documentation commit.
