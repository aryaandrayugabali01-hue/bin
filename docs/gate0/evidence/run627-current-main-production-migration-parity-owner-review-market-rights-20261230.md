# Gate 0 Run 627 — production parity, Owner/review, migration and Market Reference recheck

Timestamp: 2026-12-30T10:27:08+07:00 Asia/Jakarta  
Task ID: G0-627-CURRENT-PRODUCTION-PARITY-OWNER-REVIEW-AND-MARKET-RIGHTS-RECHECK-001

## Authority package
- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- Archive: 65 entries; root README present; 64/64 manifest files passed byte-size and SHA-256 verification.
- The 11 December ZIP remains immutable. BOS amendments dated 15 and 19 December remain authoritative for PROBABILITY-only/BATCH_QUOTA-retired and payout r=0.85–0.95 respectively.

## GitHub
- Repository is private; default branch main.
- Main HEAD: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch HEAD before this run: 32fb89bfe153f8d2bb1305ccd97671f4364da660.
- PR #60 is OPEN/DRAFT, base main, 1,663 commits and 303 changed files. It remains an evidence container; no wholesale merge.
- PR #170 is OPEN/DRAFT/unmerged at exact HEAD 0acfa1cbdfa98558907480fbee969c6940d5558e. Formal reviews: 0; requested reviewers: none.
- Linked secondary GitHub identity indrabli00-bot has repository collaborator permission none.
- Main branch metadata reports protected=false. Direct branch-protection read returned 403. Production Environment reviewer rules were not available from the connected read endpoint; environment protection is BELUM DIKETAHUI.

## Cloudflare
- Worker biner active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100% traffic.
- Custom domain biner.my.id.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Cron schedule * * * * *.

## Production D1 — SELECT only
- 24 application tables; latest applied migration 0028_winrate_multiplier_contract.sql (2026-12-15 04:30:11).
- User aggregate: Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11; Owner role=0; owner_guard=0.
- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit, koin_policy_batches, koin_admin_operations each have 0 rows. koin_policy_control=1; system_control=1; wallets=0.
- users.auth_epoch, sessions.auth_epoch and admin_user_assignments are absent.
- koin_round_probability_only rejects non-PROBABILITY round inserts and batch IDs. koin_round_validate_settlement enforces stored planned outcome and r=85–95 / total multiplier 18,500–19,500 bp.
- koin_round_validate_stake_bounds still permits 10,000,000 cents = 100,000.00 Koin; approved cap is 5,000,000 cents = 50,000.00 Koin.
- koin_policy_batches has only a no-delete trigger; INSERT/UPDATE retirement guards are absent.
- koin_admin_operation_validate_user checks an ACTIVE user target but has no Admin–Member assignment check.
- Main migrations 0029–0033 are present but not live. 0029 is a no-op/fail-closed slot; 0030 rebuilds canonical symbol contract; 0031 seeds Global 50 only with an eligible actor; 0032 applies the 50,000 cap; 0033 adds batch policy/batch write guards.
- Candidate PR #170 additionally contains 0035 auth_epoch, 0039 Admin–Member assignments and 0040 complete BATCH_QUOTA write retirement. Its 0031 version requires an ACTIVE Admin. Production has no ACTIVE Admin, so seed cannot be created until Owner custody and manual Admin provisioning have occurred.
- Every production SQL statement was SELECT-only; rows_written=0 and changed_db=false.

## QA and release
- Audit branch CI 52663849447 on 32fb89bfe153f8d2bb1305ccd97671f4364da660: SUCCESS, 444/444 pass, 0 fail, 0 skipped; production deploy job SKIPPED.
- PR #170 exact-head Biner CI 52618328309: SUCCESS.
- Isolated production-snapshot restore 52618320744: SUCCESS, 519 total, 518 pass, 0 fail, 1 skipped.
- G0-537 Owner/Admin/Global-50 QA 52618320765: SUCCESS, 519 total, 518 pass, 0 fail, 1 skipped; acceptance marker PASS. Direct Owner login, Owner guard singleton, manual Admin creation, Admin role boundary and Global 50.00% PROBABILITY policy/audit passed on disposable local D1.
- These are QA results, not production acceptance. PR #170 remains Draft and has no independent review.

## Market Reference
- Official Biquote Terms, last updated 30 September 2026, permit in-product display to authenticated users and caching only to the extent Biquote can grant rights; original-source terms may also apply. Raw-feed redistribution/public API exposure is prohibited; free service has no SLA.
- Official Arwen Prime Terms, last updated 16 October 2026, state prices derive from liquidity-provider quotes. No explicit downstream display/redistribution grant for BINER or Biquote appears in the public legal documents reviewed. Private licence status remains BELUM DIKETAHUI.
- Latest probe 52663483818: 34/34 GET requests HTTP 200; 4/4 strict ticks; 20/20 OHLC combinations; 2/2 legal pages; zero network errors. All four instruments identify arwenprime.com as source.
- Current-main Koin UI still shows Market Reference placeholders; Koin loader does not call the legacy market endpoint. Koin-specific stale/closed/disconnect/retry/fallback UI acceptance remains NO-GO. Source-level outcome isolation remains PASS.

## Decision
GATE 0 remains NO-GO. Critical blockers: production migration 0028; 100,000 Koin cap; incomplete batch write retirement; absent Owner/active Admin/auth_epoch/assignment; no independent PR #170 review; upstream market rights unknown; Koin market failure-state UI not accepted; production Environment protection/live release and rollback acceptance unverified.

No public/auth source, Worker, D1 schema/data, secret, binding, domain, traffic, user, balance, ledger, round, outcome or settlement changed. No migration, DDL, DML, provisioning, restore or deployment was performed.

Next exact task: G0-628-MIGRATION-CHAIN-OWNER-BOOTSTRAP-ORDER-AND-RELEASE-PROTECTION-ACCEPTANCE-001.

### Run 627 CI addendum — documentation-only audit head

- Audit branch head after Run 627 evidence commits: `c03912d5dd85a0acdf7ab1040ad8076f9c7d5217`.
- Biner CI run `52671616576` was observed `IN_PROGRESS` on that exact head; validation job was running. No PASS or test count is claimed for this newest head yet.
- The prior runtime-identical audit head `32fb89bfe153f8d2bb1305ccd97671f4364da660` passed run `52663849447` with 444/444 tests, 0 failures, 0 skipped; production deployment was SKIPPED.
- No runtime source, migration, public/auth file, Worker or production D1 change was included in the Run 627 evidence commits.

### Run 627 final CI correction

- The audit Biner CI run `52671616576` on intermediate docs-only HEAD `c03912d5dd85a0acdf7ab1040ad8076f9c7d5217` completed with conclusion `CANCELLED` after subsequent documentation commits.
- Final Run 627 audit HEAD is `563c27791160bffb0d22f50f49689cc705dd7b63`. No workflow run was returned for that final docs-only HEAD. Therefore no exact-head CI PASS is claimed for the final documentation commit.
- The preceding runtime-identical audit HEAD `32fb89bfe153f8d2bb1305ccd97671f4364da660` remains covered by successful CI `52663849447` (444/444 PASS; deploy SKIPPED). All Run 627 changes are documentation-only.
