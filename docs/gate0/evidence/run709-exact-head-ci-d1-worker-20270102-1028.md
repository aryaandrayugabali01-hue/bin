# G0-R709 — exact-head CI, D1 and Worker refresh

**Timestamp:** 2027-01-02T10:28:05+07:00 (Asia/Jakarta)  
**Task ID:** G0-R709-EXACT-HEAD-CI-D1-WORKER-RECHECK-001  
**Mode:** GitHub/Cloudflare metadata and D1 read-only inspection; candidate-only test edits on existing PR branch.

## Authority
- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `unzip -t`: PASS.
- `MANIFEST.json`: 64/64 file byte-length and SHA-256 entries verified.
- Root README and priority documents were reopened. BOS amendments 15-Dec and 19-Dec remain authoritative over only the exact amended decisions.

## GitHub
- Repository: `aryaandrayugabali01-hue/bin`; default branch `main`.
- Main baseline: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- PR #186: Draft/open/unmerged, head `bc30161458f47dd7c093280d782a127234460756`.
  - Exact-head Biner CI run `53235613205`: SUCCESS.
  - Validate job `164858778053`: full isolated D1 migration history PASS; `npm run check && npm test` PASS; 422/422 tests passed, 0 failed, 0 skipped.
  - Deployment job skipped. No production deploy.
- PR #176: Draft/open/unmerged, latest head after test-only correction `ab64edd4a1dd74fbb324be38129eb543f55e02be`.
  - Earlier run `53229272370` had two failed workflow assertions. Inspection proved the tests used over-escaped regular expressions; the workflow itself contained manual `workflow_dispatch`, `confirm_export=YES`, and `ALLOW_PRODUCTION_D1_EXPORT=true` checks.
  - Corrected the assertions in `tests/production-backup-restore-workflow.test.mjs` and `tests/unified-candidate-restore-workflow.test.mjs`.
  - Commits: `9e2bf67dcc5150b813904f624444cb452557d1a4`, then `ab64edd4a1dd74fbb324be38129eb543f55e02be`.
  - New exact-head Biner CI `53242072447` and UI Boot QA `53242072442` were in progress; Production Live Observation `53242072485` was pending/no jobs at capture. No new PASS is claimed.
  - PR #176 remains incompatible with the current 19-Dec product authority: candidate contains Top Up/Dipay and migration 0041; it must remain unmerged pending full product-contract reconciliation.

## Cloudflare production
- Authenticated Cloudflare account: `67d2069a9ae076d3ce63a9aca629ea8b`.
- Worker `biner`: latest deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, 100% to version `64964be0-4b03-451b-a4ab-f89bad948723`, version number 95.
- Active version annotation maps to PR #176 commit `f7d53334da560831c409a8425130416a13dce748`.
- Worker secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap names are absent. Secret values were not read.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production version, 24 application tables.
- D1 Studio `sqlite_master`: 26 total SQLite tables including two internal/system tables; 34 triggers.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- Owner=0; owner_guard=0; active Admin=0; Koin account/ledger/round/policy-version/policy-audit/batch rows=0.
- Source schema still has legacy deposit/exchange/withdrawal/wallet structures, six legacy `.vxc` round symbols, BATCH_QUOTA in policy/round constraints, and only a no-delete trigger on `koin_policy_batches`.
- Stake trigger maximum is 10,000,000 cents = 100,000.00 Koin, not 50,000.00.
- D1 metadata: `num_tables=24`; no migration, DDL, DML or restore executed.

## Boundary and decision
- All production D1 statements were SELECT-only; latest query metadata `rows_written=0`.
- No production Worker, D1, traffic, bindings, secrets, public/auth pages, users, balances, ledger, rounds, settlements or provisioning changed.
- Gate 0 remains **NO-GO**. Open critical items: Owner custody/re-authentication, production schema/product parity, public visual comparison, market provider/runtime rights and coverage, actual production D1 restore/isolated verification, Worker rollback rehearsal, live acceptance, and required branch protection/review evidence.
- Next exact task: poll PR #176 runs `53242072447` and `53242072442`; fix only remaining actual test failures. Continue Owner, market, public baseline, and restore/rollback evidence independently. Keep PR #176 Draft/unmerged until product contract is reconciled.
