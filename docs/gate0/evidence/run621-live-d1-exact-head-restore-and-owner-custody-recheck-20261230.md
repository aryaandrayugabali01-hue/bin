# Run 621 — exact-head restore, production D1, Owner custody and release-entitlement recheck

**Timestamp:** 2026-12-30T04:29:27+07:00 (Asia/Jakarta)  
**Task:** `G0-621-PR170-EXACT-HEAD-RESTORE-AND-OWNER-CUSTODY-PROTECTED-RELEASE-ACCEPTANCE-001`  
**Mode:** production control-plane metadata + SELECT-only D1; non-production GitHub QA branch and isolated local D1.

## 1. Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive entries: 65 (64 package files + `MANIFEST.json`).
- Embedded manifest: 64 entries; independent size/SHA check: 64/64 pass, 0 missing, 0 size failures, 0 SHA failures.
- Root authority read: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`, including sections 3.4–3.6 and Stage 0 acceptance.
- The README still contains the superseded 0.89–0.95 payout range and BATCH_QUOTA text. BOS's 19 Dec amendment remains controlling for those exact decisions: profit component 0.85–0.95 inclusive, step 0.01; PROBABILITY only; no Koin cash conversion.
- Main source `src/koin-engine.js` and `tests/koin-engine.test.mjs` already assert 85–95 profit percent and 18,500–19,500 total multiplier basis points. This matches the BOS correction; no code change was made to payout logic.

## 2. Repository and exact candidate

- Repository: `aryaandrayugabali01-hue/bin` (private).
- Main HEAD rechecked from current execution checkpoint: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; prior Run 620 audit commit: `459d0040605e37fc39218d79c7b8d07367249d28`.
- PR #170 candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Run 621 QA trigger commit/current exact candidate: `0acfa1cbdfa98558907480fbee969c6940d5558e`. It changes only `docs/gate0/evidence/run468-restore-rehearsal.trigger`; no runtime source, public asset, auth route or Worker config was changed by this Run 621 trigger commit.
- PR #170 remains OPEN / DRAFT / UNMERGED. Formal review submissions: 0. Requested reviewers: 0.

## 3. Current production identity and D1 evidence

- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, database version `production`, 24 application tables, size 446,464 bytes.
- Applied migration head: `0028_winrate_multiplier_contract.sql`.
- Current D1 Time Travel bookmark exists: `000003ca-00000000-00005150-c48c934c9d2616bef1cb18fe735c2159`.
- Subscription/plan metadata could not be read in this non-interactive run because the Cloudflare billing lookup required additional user input. Actual plan and retention remain **BELUM DIKETAHUI**.

### Read-only D1 results

- Users total: 16; aggregate roles/status: Admin/CLOSED=1, user/ACTIVE=4, user/CLOSED=11, Owner=0.
- `owner_guard`=0.
- `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- `admin_user_assignments` table absent.
- `koin_accounts`=0; `koin_admin_operations`=0; `koin_ledger`=0; `koin_rounds`=0; `koin_policy_versions`=0; `koin_policy_audit`=0; `koin_policy_batches`=0.
- `koin_policy_batches` exists but only `koin_policy_batches_no_delete` is installed. No INSERT/UPDATE retirement trigger is present on production.
- Live `koin_round_validate_stake_bounds` trigger accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin). Migration 0032's 5,000,000-cent cap is not live.
- Production `koin_rounds` schema remains the pre-0030 symbol contract; canonical symbol migration 0030 is not applied.
- Worker settings metadata exposes secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential binding names. Secret values were not read.
- D1 metadata for each SQL request: `rows_written=0`, `changed_db=false`. No production DML, DDL, migration, restore, provisioning or settlement was performed.

## 4. Candidate Owner/Admin design inspection

- PR #170 candidate `src/index.js` accepts direct Owner credentials only from `OWNER_USERNAME` and `OWNER_PASSWORD`; it no longer creates Admin identities from legacy `ADMIN_USERNAME` / `ADMIN_PASSWORD` bindings.
- Admin identities are created through authenticated Owner management; Owner cannot use Koin Admin operations.
- Candidate migration 0031 selects an ACTIVE Admin as the actor. If no active Admin exists at migration time, the seed query does not insert the Global policy. Candidate Owner Admin creation includes idempotent 50.00% PROBABILITY Global policy and audit inserts after the Admin row is created.
- Candidate migration 0035 adds auth_epoch to users/sessions; 0039 adds exclusive Admin–Member assignment. Neither is live in production.
- The candidate touches shared `src/index.js` and `src/ui.js` for auth/session/Owner/Admin/assignment behavior. The Run 621 trigger commit itself touches only the QA restore sentinel. No direct public static asset path is in the PR changed-file set; public/auth regression and visual baseline remain required before merge/release.

## 5. Exact-head CI and restore rehearsal

- Prior exact-head Biner CI on `ba0141482fb8b42e1a501bfb15b8d528480dd940`, run `52597953484`: SUCCESS, 518 passed / 519 total, 0 failed, 1 skipped; deploy skipped.
- Run 621 exact candidate `0acfa1cbdfa98558907480fbee969c6940d5558e`:
  - Biner CI `52618328309`: IN_PROGRESS. Source pack, dependency install and full local migration history PASS; `npm run check && npm test` in progress.
  - Production snapshot restore `52618320744`: IN_PROGRESS. Read-only production export PASS; snapshot verified as D1 0028 PASS; restore and candidate migrations on isolated local D1 PASS; restored-clone integrity/migration/Global-policy verifier PASS; exact candidate source/regression suite in progress; cleanup pending.
  - Owner/Admin/Global-50 QA `52618320765`: IN_PROGRESS. Dependency install and source pack PASS; source/regression checks in progress; direct Owner credential and Admin/Global-50 acceptance pending.
- No final test counts or PASS are claimed for the three Run 621 workflows until they complete.

## 6. Protected release entitlement

- PR #170 candidate deploy workflow sets `environment: production` and runs a fail-closed check for a required reviewer plus `prevent_self_review=true` before Cloudflare credentials or production actions.
- Prior environment API preflight returned HTTP 404; this run found no formal PR reviews or requested reviewers.
- GitHub's current documentation says required-reviewer deployment protection is available only for public repositories on Free, Pro and Team plans. The repository is private. Actual GitHub plan is not visible in the available account metadata; entitlement remains **BELUM DIKETAHUI**. See https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments and https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments.
- A protected production Environment with independent reviewer and no self-review has not been proven.

## 7. Gate 0 decision

**GATE0_DECISION: NO-GO**

Critical blockers remain:
1. Owner secret bindings/custody absent; Owner singleton and guard absent.
2. Production schema is still migration 0028; auth_epoch, Admin–Member assignment, canonical market symbols, 50,000 stake cap and complete BATCH_QUOTA write guards are not live.
3. Exact-head restore source/regression suite and direct Owner/Admin/Global-50 QA are still running at this checkpoint.
4. Protected production Environment reviewer configuration and GitHub plan entitlement are unverified.
5. Actual D1 Time Travel retention/plan is unverified.
6. Market provider rights and complete four-symbol/timeframe acceptance remain unverified.
7. Public baseline is retained from Run 575/582; no new browser screenshot was captured in Run 621.

**Production change statement:** public pages, auth pages, Worker, D1 schema/data, secrets, bindings, traffic, balances, ledger, rounds, settlements and users were not changed. Production D1 queries were SELECT-only.

**Next exact task:** `G0-622-EXACT-HEAD-RESTORE-OWNER-ADMIN-GLOBAL50-CI-CLOSEOUT-AND-PROTECTED-RELEASE-ENTITLEMENT-001`.
