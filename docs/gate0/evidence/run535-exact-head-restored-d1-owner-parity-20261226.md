# Run 535 — exact-head restored-D1 acceptance and production parity recheck

**Timestamp:** 2026-12-26T22:56:44+07:00 Asia/Jakarta  
**Task ID:** G0-535-EXACT-HEAD-RESTORE-OWNER-PARITY-001  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** SHA-256 recomputed from the materialized Library ZIP; exact match. The archive was reopened and its root README and Gate 0 templates were checked.

## 1. Source and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main` HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch before this run: `audit/gate0-v11` at `25bdafb44b2058b9bbdc1eb0efdf0aa7f1a39b84`.
- QA candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`, exact HEAD `0dd1d0dcc091e6d6730af32042b828de8c24107e`.
- PR #170 remains Draft/open and has no formal review submissions.
- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployment created `2026-12-15T04:30:16.168586Z`.
- Domain: `biner.my.id`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`.

## 2. Exact-candidate CI and restore result

- Biner CI #3786, run `51969589676`: **SUCCESS** on exact candidate HEAD `0dd1d0dcc091e6d6730af32042b828de8c24107e`. Source pack, dependency install, full local D1 migration, `npm run check`, and `npm test` completed; Worker deployment job was **SKIPPED**.
- Production snapshot restore #620, run `51969583050`: **SUCCESS** on the same exact candidate HEAD.
- Restore job steps all passed: checkout exact candidate and v89 history; dependency install; read-only production snapshot export; verification that the exported production snapshot is exactly migration 0028; restore into isolated local D1; apply candidate migrations locally; verify clone integrity, migration and Global policy; run exact candidate source/regression suite; remove temporary snapshot files.
- Restore suite: **489 passed, 0 failed, 0 skipped**.
- Production snapshot export was read-only. DDL/migrations were applied only to isolated local D1. No production deploy occurred.

## 3. Fresh production D1 read-only evidence

Every D1 query in this run was SELECT-only. D1 metadata reports `rows_written=0`; `changed_db=false`.

- Applied migration head remains `0028_winrate_multiplier_contract.sql`.
- Role/status aggregate: 1 Admin CLOSED, 11 User CLOSED; Owner guard rows: 0.
- `admin_user_assignments` table is absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, and `koin_policy_audit` each contain 0 rows.
- `koin_policy_control.is_paused=0`.
- The production round stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 Koin cap.
- Production has `koin_policy_config_only_winrate` and `koin_round_probability_only` guards, but no direct INSERT/UPDATE retirement triggers on `koin_policy_batches`; only its no-delete guard is present. Migration 0033 is not live.
- Main contains migrations 0031 (Global 50.00% seed), 0032 (50,000.00 Koin cap), and 0033 (retire direct batch writes); none is applied in production.

## 4. Gate 0 effect

The exact-candidate restored-D1 QA path is now evidenced PASS. This closes the previous Run 534 test-helper failure and confirms the current candidate can restore the 0028 production snapshot into isolated local D1, apply its migrations, and pass the full suite.

Gate 0 remains **NO-GO**. Critical blockers still include production Owner/assignment parity, all existing production user records being CLOSED with the cause **BELUM DIKETAHUI**, production stake cap and batch-write retirement not yet applied, incomplete approved Market Reference feed/entitlement evidence, incomplete public screenshot/pixel comparison coverage, and the missing independent security review. PR #170 remains Draft and unmerged.

## 5. Production boundary

During this run: public/auth pages **NO CHANGE**; production Worker/version/traffic **NO CHANGE**; production D1/schema/data **NO CHANGE**; balances, ledger, rounds, settlements, users and Owner records **NO CHANGE**; secrets/bindings **NO CHANGE**. No production DDL, DML, migration, provisioning, deployment or traffic shift was executed.

## 6. Next exact action

Continue the independent security/public/market acceptance work. Preserve the passing exact-head restore evidence. Resolve Owner/account-state provenance through authorized non-PII evidence and obtain a formal review from a reviewer identity independent of the PR author before any release decision.
