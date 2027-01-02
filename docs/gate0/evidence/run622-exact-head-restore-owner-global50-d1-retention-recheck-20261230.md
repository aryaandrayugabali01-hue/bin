# Run 622 — exact-head restore, Owner/Admin/Global-50 QA, production D1 and retention recheck

**Timestamp:** 2026-12-30T05:27:19+07:00 (Asia/Jakarta)  
**Task:** `G0-622-EXACT-HEAD-RESTORE-OWNER-ADMIN-GLOBAL50-CI-CLOSEOUT-AND-PROTECTED-RELEASE-ENTITLEMENT-001`  
**Mode:** GitHub read-only inspection; Cloudflare control-plane metadata; production D1 SELECT-only; candidate QA on isolated local D1; audit-branch documentation only.

## 1. Authoritative package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive integrity: `unzip -t` PASS; 65 archive entries (64 package files plus `MANIFEST.json`).
- Embedded manifest: 64/64 file size and SHA-256 checks PASS; 0 missing, 0 size mismatch, 0 hash mismatch.
- Re-read root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, and `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`.
- The ZIP's 0.89–0.95 profit range and BATCH_QUOTA passages are superseded only within those exact scopes by BOS's 19 Dec and 15 Dec amendments: profit component 0.85–0.95 inclusive, step 0.01; PROBABILITY only; Koin has no Rupiah conversion.

## 2. GitHub identity and candidate state

- Repository: `aryaandrayugabali01-hue/bin` (private).
- Current `main` HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; exact-head push CI run `51418185764` SUCCESS.
- Existing audit branch before this run: `audit/gate0-v11`, HEAD `567925b4826b7401591b2cac604214c8b5778d22`.
- Audit branch CI on that HEAD: run `52618875291` SUCCESS.
- PR #170 candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; actual branch/PR HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e`, base `main` at `242fe22363af465aa926dbb27acfd1e89f68d711`.
- PR #170 remains OPEN / DRAFT / UNMERGED. Formal review list is empty; requested reviewers are empty. Its description still contains an older Run 521 candidate SHA, so current PR metadata/ref and exact-head workflow runs are authoritative for this check.

## 3. Deployed production identity

- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Deployment timestamp: `2026-12-15T04:30:16.168586Z`.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 application tables.
- Worker secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME` or `OWNER_PASSWORD` binding name is present. Secret values were not requested or read.

## 4. Exact-head CI and isolated restore results

All three workflows below completed on exact candidate HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e`:

| Workflow | Run | Result | Test result | Deployment |
|---|---:|---|---|---|
| Biner CI | `52618328309` | SUCCESS | 518 passed / 519 total; 0 failed; 1 skipped | SKIPPED |
| Production snapshot restore | `52618320744` | SUCCESS | 519 passed / 519 total; 0 failed; 0 skipped | Not run |
| Owner/Admin/Global-50 QA | `52618320765` | SUCCESS | 518 passed / 519 total; 0 failed; 1 skipped | Not run |

- The single skipped test in the generic CI and Owner/Admin QA is `Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone`; it is intentionally enabled by the snapshot-restore workflow. The same test ran and passed in restore run `52618320744`.
- Restore steps all passed: read-only production D1 export, 0028 snapshot verification, restore to isolated local D1, candidate migration application, restored-clone integrity/migration/Global-policy verifier, exact-candidate regression suite, and temporary snapshot cleanup.
- The Owner/Admin/Global-50 workflow ran `scripts/run-g0-537-qa-acceptance.mjs` and emitted `G0-537-OWNER-DIRECT-CREDENTIAL-AND-GLOBAL-50-DEFAULT-QA-ACCEPTANCE: PASS` against isolated local D1.
- This proves candidate QA only. It does not create a production Owner, activate an Admin, apply migrations, or authorize release.

## 5. Fresh production D1 SELECT-only snapshot

- Applied migration history: 28 rows; latest is `0028_winrate_multiplier_contract.sql` (applied 2026-12-15 04:30:11).
- User aggregate: 16 total; `admin/CLOSED=1`, `user/ACTIVE=4`, `user/CLOSED=11`; Owner count 0.
- `owner_guard` rows 0.
- `users.auth_epoch` and `sessions.auth_epoch` are absent from the live table definitions; `admin_user_assignments` is absent.
- Koin rows: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- Legacy rows: `wallets=0`, `ledger=0`, `deposit_requests=0`, `withdrawal_requests=0`, `exchange_trades=0`, `user_notifications=0`.
- Live trigger `koin_round_validate_stake_bounds` still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap.
- `koin_policy_batches_no_delete` is present, but no `BEFORE INSERT` or `BEFORE UPDATE` retirement trigger exists on `koin_policy_batches`. Separate `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers constrain newly inserted policy/round records to PROBABILITY, but migration 0033 batch-table retirement guards are not live.
- Current direct `wallets` count is 0. An older Run 462 note recorded 18 legacy wallet rows; that historical count is not reproduced by this current snapshot and the intervening cause is **BELUM DIKETAHUI**.
- Every production D1 statement in this run was SELECT-only. Cloudflare query metadata: `rows_written=0`, `changed_db=false`; no production DDL/DML/migration or restore was run.

## 6. D1 Time Travel retention evidence

- Cloudflare Time Travel bookmark GET succeeded for timestamps 8, 15 and 20 days before the current snapshot; the 20-day probe at `2026-12-09T22:27:00Z` returned a valid bookmark.
- Cloudflare's current D1 documentation states 7-day retention on Workers Free and 30-day retention on Workers Paid. The observed 20-day bookmark proves at least 20 days of available history and is consistent with the 30-day window; the account billing plan itself was not directly read.
- No production Time Travel restore was attempted. The successful restore rehearsal above exported the production snapshot read-only and restored it into isolated local D1.

## 7. Gate 0 decision

**Overall: NO-GO.**

Closed this run:
- Exact candidate CI and production-snapshot-to-local restore completed successfully.
- Owner direct-credential and Admin/Global-50 QA acceptance completed successfully on isolated local D1.
- Current production D1 migration head, schema, trigger set, non-PII row counts, Worker version/traffic, and secret binding names were rechecked.
- D1 Time Travel history is demonstrably available for at least 20 days.

Remaining critical blockers:
1. Production Owner credential bindings absent; Owner and `owner_guard` rows are 0; no active Admin exists to satisfy migration 0031 seed dependency.
2. Production remains at migration 0028 with 100,000.00 Koin stake cap, missing auth_epoch/Admin–Member assignment schema, and incomplete BATCH_QUOTA table write guards.
3. PR #170 is Draft/unmerged with no formal review; protected production Environment required-reviewer/self-review configuration and private-repository plan entitlement remain unverified. The GitHub connector does not expose the repository Environment endpoint in this run; candidate deploy job was skipped.
4. Market provider rights and complete four-symbol/five-timeframe freshness/fallback acceptance remain unresolved.
5. Live post-deploy, public/auth regression and release rollback acceptance have not been executed.

**Production change statement:** public/auth pages, production Worker, D1 schema/data, secrets, bindings, domain, traffic, users, balances, ledger, rounds, outcomes and settlements were unchanged. No deployment occurred. Only audit-branch evidence/documentation is being updated.

**Next exact task:** `G0-623-OWNER-CREDENTIAL-CUSTODY-AND-PRIVATE-REPO-REVIEWER-PROTECTION-RESOLUTION-001`.
