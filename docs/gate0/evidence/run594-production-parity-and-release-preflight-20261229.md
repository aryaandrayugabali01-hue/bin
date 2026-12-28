# Run 594 — production parity and release preflight audit

**Task ID:** G0-594-PRODUCTION-PARITY-AND-RELEASE-PREFLIGHT-AUDIT-001  
**Timestamp:** 2026-12-29T04:27:52+07:00 Asia/Jakarta (2026-12-28T21:27:52.411Z UTC)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authority and repository identity

- The exact Library ZIP was reopened. `sha256sum` matched the approved hash; `unzip -t` passed; `MANIFEST.json` verified all 64/64 file hashes.
- Root `README.md` and the four authority documents under `00_PANDUAN/` were read. The later BOS amendments remain controlling for their exact scopes: PROBABILITY only, BATCH_QUOTA retired, initial Global 50.00%, 100.00–50,000.00 Koin, no cash value/exchange rate, Top Up disabled, and profit component r=0.85–0.95 inclusive at 0.01 steps.
- Repository: `aryaandrayugabali01-hue/bin`; current main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `9c9ee8a46bb9040cc749c6066700d85847e3fa27`.
- PR #170 candidate HEAD: `cff01d05321112c6669fe0df48776d34207cf23a`. PR #170 remains OPEN/DRAFT/UNMERGED with 0 submitted reviews and 0 inline review comments. PR #60 remains OPEN/DRAFT/UNMERGED with 0 submitted reviews.

## 2. Live Worker and D1 identity

- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Worker compatibility date `2026-11-16`; `nodejs_compat`; binding `DB` → `biner-db`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- Worker version history lists v89 and historical v88; the current deployment list routes 100% to v89. No schema-aware candidate Worker has been deployed to production.
- Domain remains `https://biner.my.id`.

## 3. Fresh production D1 read-only evidence

Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

- Direct sqlite_master inventory: 24 application tables.
- `d1_migrations`: latest applied row id 28, `0028_winrate_multiplier_contract.sql`. Migrations 0031/0032/0033 and candidate 0035/0039/0040 are not live.
- Aggregate account state: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; Owner=0; active Admin=0.
- Owner guard rows=0; `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- Koin accounts=0; Admin operations=0; ledger=0; rounds=0; policy versions=0; policy audit=0; policy batches=0.
- `koin_rounds` still constrains symbols to the historical `.vxc` set and still permits the legacy `BATCH_QUOTA` table-check value.
- The production stake trigger still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum.
- `koin_policy_batches` has a no-delete trigger only. The INSERT and UPDATE retirement triggers are absent. The policy/round triggers reject new non-PROBABILITY policy/round creation, but the batch table itself is not fully retired at the production schema level.
- D1 Time Travel current bookmark was retrieved read-only: `000003bd-00000000-0000514f-e827674888a53e8bc7fb4f76510fa29f`. No restore was invoked.
- D1 Studio reads returned `rows_written=0` for table inventory, migration history, schema/trigger inspection, account aggregates and auth/batch schema checks. No DML, DDL or migration was run.

## 4. Release-sequence and rollback preflight

- Current main `.github/workflows/deploy.yml` lines 131–134 applies pending production D1 migrations before deploying Worker biner.
- PR #170 candidate `.github/workflows/deploy.yml` lines 136–141 reverses this order: deploy the schema-aware Worker first, then apply D1 migrations. Its comment explicitly addresses the v89/new-schema incompatibility.
- Both workflows require manual release authorization, D1 migration approval, Worker deployment approval, exact current audit-branch commit containing `GATE0_DECISION: GO`, backup/restore evidence, Worker rollback evidence, and a change reference.
- Candidate `tests/historic-worker-v89-rollback-compatibility.test.mjs` lines 196–288 proves the historical v89 source accepts stale Admin sessions, exposes cross-Admin/unassigned Member records and accepts a copied Member session in the Owner cookie namespace after the new auth/assignment schema. Lines 580 onward test a retained schema-aware Worker as the compatible rollback build.
- Therefore v89 is not an acceptable rollback target after migrations 0035/0039. A schema-aware Worker must be retained and validated before those migrations. No production rollback or traffic change was attempted.
- Exact PR #170 candidate checks remain green:
  - Biner CI #4782 / `52380239333`: SUCCESS; 498 passed, 0 failed, 1 expected skip; deployment SKIPPED.
  - Production snapshot restore #936 / `52380228862`: SUCCESS; read-only production export; isolated local restore; migrations through 0040; integrity/FK and restored-clone checks; 499 passed, 0 failed, 0 skipped; cleanup PASS.
  - Owner/Admin/Global-50 QA #33 / `52380228891`: SUCCESS on disposable local D1; direct Owner credential, singleton guard, manual Admin provisioning, role boundary and Global 50.00% PROBABILITY policy/audit PASS.
- PR #170 still has no independent formal review. These results are QA evidence, not production approval.

## 5. Time Travel and retention

- D1 reports storage version `production` and a current bookmark. Cloudflare's official Time Travel documentation, updated 8 December 2026, states retention is 7 days on Workers Free and 30 days on Workers Paid; restoring is an in-place destructive operation. The official limits page was updated 23 December 2026.
- Account subscription lookup was not available in this run; the account plan and exact retention duration remain **BELUM DIKETAHUI**. A current bookmark does not prove a restore rehearsal or retention entitlement.
- Sources: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/d1/platform/limits/.

## 6. Gate 0 disposition

| Area | Status | Evidence / blocker |
|---|---|---|
| 1. Baseline identity | PASS | Current main, audit branch, Worker v89/100%, domain, D1 binding/UUID and read-only mode verified. |
| 2. Public baseline | PASS (retained) | Run 575/582 accepted 48/48 captures, 28/28 HTTP checks and 24/24 exact visual pairs; no new canonical screenshot was needed for this preflight. |
| 3. Frontend route map | PARTIAL | Nine primary artboards and Admin screens are mapped, but all 14 derived states, loading/error/empty coverage and viewport acceptance are not fully closed. |
| 4. API inventory | PARTIAL | Session ownership and core endpoints are mapped; full external-consumer, retry/recovery and Koin Market Reference API acceptance remains incomplete. |
| 5. DB/ledger | NO-GO | Production migration 0028, old symbols, 100,000.00 cap, absent assignment/auth_epoch and incomplete batch-table retirement remain. |
| 6. Outcome/Admin | NO-GO | Candidate QA passes, but production Owner/active Admin, Global policy, Koin account and live settlement acceptance are absent. |
| 7. Market Reference | NO-GO | Koin feed integration and upstream display-rights/source proof remain incomplete. |
| 8. Auth/isolation | NO-GO | Owner secrets/identity/guard and active Admin are absent in production; PR #170 has no independent review. |
| 9. QA/release/rollback | PARTIAL / NO-GO | Exact candidate CI and isolated restore pass; production rollback evidence, plan entitlement and independent review are incomplete. |
| 10. Production parity/change control | NO-GO | Worker v89 and D1 0028 do not match the candidate contract; release workflow candidate is unmerged. |

**Overall decision: GATE 0 NO-GO.** No functional round, ledger, schema, account-provisioning or production release phase is authorized.

## 7. Production impact

- Approved public pages: unchanged.
- Auth pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Balances, ledger, rounds, settlements and users: unchanged.
- Secrets, bindings, domain and traffic: unchanged.
- All production D1 queries were read-only; `rows_written=0`.

## 8. Next exact task

`G0-595-FRONTEND-ARTBOARD-STATE-AND-API-RECOVERY-MAP-CLOSEOUT-001` — close the remaining 9-artboard/14-state route and state matrix, then map loading/error/empty and recovery behavior to exact source/tests/API paths. Preserve the current NO-GO boundary while independently reviewed Owner/auth and schema-aware rollback evidence remains outstanding.
