# Run 615 — exact-head CI closeout and release blocker recheck

- Timestamp: 2026-12-29T22:41:00+07:00 (Asia/Jakarta)
- Task ID: `G0-615-EXACT-HEAD-CI-CLOSEOUT-AND-RELEASE-BLOCKER-RECHECK-001`
- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS; embedded manifest: 64/64 files and hashes PASS.
- Active product overrides applied: 15 Dec PROBABILITY-only / Top Up disabled; 19 Dec profit component r=0.85–0.95 in 0.01 steps; no IDR/Koin conversion.

## Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`; main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch `audit/gate0-v11`; PR #60 HEAD `bd4a4664268110c38191847a76f577e1e425bb51` at evidence capture; PR #60 remains OPEN/DRAFT and is an evidence branch, not a merge candidate.
- PR #127 is merged at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.
- Cloudflare Worker `biner`: active v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; Cron `* * * * *`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; database version `production`; 24 tables.

## Fresh production D1 read-only evidence

- Applied migration watermark: 28 rows; latest `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11). Migrations 0031, 0032 and 0033 remain unapplied.
- Aggregate counts: users=16; owner_guard=0; koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0.
- `koin_policy_control.is_paused=0`; `system_control.is_paused=0`. No Global 50.00% policy row exists.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; production INSERT and UPDATE retirement guards are absent. Main migration `0033_retire_batch_policy_writes.sql` creates those guards but is not live.
- Production stake trigger still reflects the 100,000.00 Koin maximum; the 50,000.00 cap from migration 0032 is not live.
- Production `owner_guard` table exists but has zero rows; `admin_user_assignments` and `auth_epoch` tables/columns are absent.
- D1 Studio queries were SELECT-only; all reported `rowsWritten=0`. No DDL/DML/migration was executed; `changed_db=false`.

## Owner custody and restore boundary

- Worker secret metadata names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap secret name is present; secret values were not read.
- D1 Time Travel bookmark endpoint returned a current bookmark (opaque value redacted); database version is `production`.
- Cloudflare account subscription lookup returned HTTP 403 requiring `billing:read`; actual plan and therefore 7-day vs 30-day retention remain BELUM DIKETAHUI. Official Cloudflare docs state 7 days on Workers Free and 30 days on Workers Paid. Restore was not executed because it overwrites the production database.
- No production restore, Worker deployment, secret write, binding change, Owner/Admin provisioning, balance/ledger/round/settlement mutation occurred.

## Exact-head QA evidence

- PR #60 audit branch HEAD `bd4a4664268110c38191847a76f577e1e425bb51`: Biner CI run `52553739884` SUCCESS; `npm run check && npm test`; 444/444 passed, 0 failed, 0 skipped. Production restore workflow was SKIPPED; Worker deployment was not run.
- PR #170 candidate HEAD `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`: Biner CI `52495459245` SUCCESS (515 passed, 0 failed, 1 skipped); isolated production-snapshot restore `52495449413` SUCCESS (516/516); G0-537 Owner/Admin/Global-50 QA `52495449377` SUCCESS. PR remains OPEN/DRAFT/UNMERGED with zero formal reviews and no requested reviewers.
- PR #166 candidate HEAD `30b013943ef4571da5c0bdf27e60e885161c107c`: push/PR CI runs `52553413828` and `52553428153` FAILED; 550 passed, 1 failed. The single failure was a syntax error in `tests/unified-candidate-restore-workflow.test.mjs`: an `await readFile(...)` occurred inside a non-async test callback.
- Test-only correction committed to PR #166 branch: `751a151698a41249cdaf70857fc587ecd49a476d`; callback declared `async`. New push/PR runs `52554961795` and `52554973184` were IN_PROGRESS at capture. No PASS is claimed for the corrected head yet.

## Current candidate scope conflict

PR #166 exact head contains:
- `src/koin-topup.js` with `IDR_PER_KOIN=100`, Dipay integration and `TOPUP_CREDIT` ledger writes.
- `migrations/0041_koin_topup_qris.sql` with IDR payment fields and Top Up ledger event.
- `src/ui.js` with QRIS Dipay Top Up UI.
- A 12-symbol catalog (`XAGUSD`, `XAUUSD`, `AUDUSD`, `EURUSD`, `GBPUSD`, `NZDUSD`, `BCHUSD`, `BTCEUR`, `BTCUSD`, `DOGEUSD`, `ETHUSD`, `LTCUSD`), six timeframes including H4, USD/IDR display FX, and 5m disabled for all 12 instruments.
- These conflict with the active no-IDR/no-payment/Top Up-disabled contract and the exact four-symbol/five-timeframe visual reference scope. A scope warning was posted on PR #166; keep it OPEN/DRAFT/NOT MERGED.

## Market provider evidence

- Biquote API docs: public read endpoints, batch latest quotes, SignalR stream, timestamp/source fields, 15,000 requests/minute/IP; 429 requires Retry-After. The docs do not prove BINER's upstream rights for each source.
- Biquote Terms (last updated 30 Sep 2026) permit product display only to the extent Biquote can grant upstream rights; raw-feed redistribution is prohibited; prices are indicative and service has no SLA. Direct live quote JSON was not retrievable through the web reader during this run, so per-symbol live timestamp/source/freshness remains BELUM DIKETAHUI.
- Candidate market code uses 5s cache, 5s fresh threshold, 60s visual-stale threshold and 7s request timeout, but this code is only on PR #166 and is not production-main evidence.

## Run 615 boundary and decision

- Code change this run: test-only correction in PR #166 branch; no runtime source change.
- Audit reports are updated on `audit/gate0-v11` only; no audit documentation is pushed to main.
- Public/auth pages: unchanged. Production Worker/D1/bindings/secrets/domain/traffic: unchanged. Users/balances/ledger/rounds/settlements: unchanged.
- Gate 0 remains **NO-GO**. Critical blockers: production migration parity (0028 vs 0031/0032/0033), Owner custody/guard, writable batch archive, market source rights and exact-symbol runtime evidence, Time Travel retention plan, live rollback/release acceptance, independent review and public/member viewport evidence.
- Next task: `G0-616-POSTFIX-CI-AND-OWNER-RESTORE-MARKET-ACCEPTANCE-RECHECK-001`.

## References

- [PR #60 — Gate 0 evidence branch](https://github.com/aryaandrayugabali01-hue/bin/pull/60)
- [PR #166 — Unified QA candidate](https://github.com/aryaandrayugabali01-hue/bin/pull/166)
- [PR #170 — Owner/Admin candidate](https://github.com/aryaandrayugabali01-hue/bin/pull/170)
- [PR #127 — merged product reconciliation](https://github.com/aryaandrayugabali01-hue/bin/pull/127)
- [Cloudflare D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)
- [Cloudflare D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Biquote API documentation](https://api.biquote.io/docs/)
- [Biquote Terms of Use](https://api.biquote.io/terms.html)
