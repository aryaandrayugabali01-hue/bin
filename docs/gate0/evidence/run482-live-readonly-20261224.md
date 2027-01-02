# Gate 0 Run 482 — live production read-only recheck

**Timestamp:** 2026-12-24T22:26:49.441+07:00 (Asia/Jakarta)  
**Mode:** Production read-only; QA evidence review only  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive check:** `unzip -t` PASS; archive CRC integrity PASS.

## 1. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Existing audit branch: `audit/gate0-v11`
- Audit branch HEAD before this evidence commit: `cbf4246f6d13fb8368f5bd6bc4795151daefe543`
- Production Worker: `biner`, version 89; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; traffic 100%.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cron: `* * * * *`; workers.dev hostname is enabled.
- Worker settings were read via GET only. Binding names present: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap binding names were present. Secret values were not read.

## 2. Production D1 — SELECT-only evidence

D1 Studio listed 24 application tables. The migration ledger contains 28 applied migrations and ends at `0028_winrate_multiplier_contract.sql`.

Aggregate facts:
- Users: 1 ACTIVE Admin, 11 ACTIVE Members; no Owner role row.
- `owner_guard`: 0 rows.
- `admin_user_assignments`: table absent.
- `users.auth_epoch` and `sessions.auth_epoch`: columns absent in live schema.
- `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0.
- `koin_policy_versions`: 0; `koin_policy_audit`: 0; `koin_policy_batches`: 0; `koin_admin_operations`: 0.
- `koin_policy_control`: one row, not paused. `system_control`: one row, not paused.
- The legacy wallet/deposit/withdrawal/exchange schema remains present; Koin accounts have not been provisioned.

Live trigger findings:
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. The approved maximum is 5,000,000 cents (50,000.00 Koin); migration 0032 is not live.
- `koin_round_probability_only` rejects non-PROBABILITY round inserts and batch identifiers.
- `koin_policy_config_only_winrate` restricts policy inserts to the approved probability-only shape.
- `koin_policy_batches_no_delete` exists, but INSERT/UPDATE retirement guards for the batch table are absent. Migration 0040 (and the full 0033/0040 batch-write retirement contract) is not live.
- Existing settlement triggers enforce immutable round snapshot, due-time transition, MENANG/KALAH outcome and the separate 85–95 profit component / 1.85x–1.95x total-return fields. No production Koin round or settlement rows exist to demonstrate runtime acceptance.

Every D1 operation in this run was SELECT-only. Tool metadata reported `rows_written=0`; no DDL, DML or migration was issued; `changed_db=false`.

## 3. Owner/auth and candidate QA

- Current Worker v89 settings expose only the Admin and Google secret names listed above. `OWNER_USERNAME`, `OWNER_PASSWORD` and `BINER_BOOTSTRAP_KEY` are absent.
- Production has no Owner, no owner_guard row, no auth_epoch columns and no Admin–Member assignment table.
- PR #170 remains Draft/open/unmerged at candidate HEAD `406af69609ba0d32a52e94439fcb9a07d5fc7442`.
- Exact-head Biner CI run `51587208446`: SUCCESS; full isolated local migration history and source/regression validation completed; deploy job SKIPPED.
- Exact-head restore run `51587199599`: SUCCESS; production snapshot export was read-only, verified at schema 0028, restored to isolated local D1, candidate migrations applied, integrity/foreign keys and candidate regression suite passed; deploy absent.
- PR evidence reports 477 passed, 0 failed. GitHub review submissions and inline review threads were re-read and both are empty. Formal independent human security review is still missing.
- PR #127 is confirmed merged on 2026-12-19T06:30:17Z, merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.
- PR #166 remains Draft and contains 12-symbol / QRIS-Dipay Top Up scope. It conflicts with the active four-symbol, closed-loop, Top Up-disabled authority and is not an eligible release candidate.

## 4. Public baseline

A fresh direct web retrieval of `https://biner.my.id/` returned an internal retrieval error and no HTTP status. This does not prove site downtime. Existing Run 478 Browser Rendering evidence remains the latest successful HTTP smoke evidence. Current screenshot capture and same-viewport comparison for 360/390/430/desktop remain incomplete. No WAF or public route setting was changed.

## 5. Market Reference licensing recheck

Official Twelve Data documentation currently states:
- Forex API v2 coverage includes EUR/USD and precious metals including XAU, with intraday candle intervals from one minute to one month.
- Historical data documentation explicitly lists 30-minute candles.
- Individual Basic/Grow/Pro/Ultra plans are for personal/internal use; display to app users or the public requires a business plan.
- Twelve Data support identifies Venture/Enterprise for external display and Enterprise+ for redistribution.

This is provider capability and licensing guidance only. BINER account entitlement, exact live responses for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, exchange-specific permissions, attribution, freshness thresholds, stale handling and fallback remain BELUM DIKETAHUI. No provider was selected; no key, secret or market code changed.

## 6. QA script baseline

Main `package.json` exposes `npm run check`, `npm test`, `npm run db:local`, and `npm run db:remote`. The production migration command was not run. Main CI run `51418185764` completed SUCCESS with deployment SKIPPED. The PR #170 exact-head CI and isolated restore are QA-only evidence, not production acceptance.

## 7. Decision and safety

**Gate 0 remains NO-GO.**

Critical blockers confirmed in this run:
1. Production D1 remains at 0028, with a 100,000.00 Koin stake ceiling and incomplete batch-table write retirement.
2. Production Owner/bootstrap, auth_epoch and Admin–Member assignment are absent.
3. Worker v89 remains 100% traffic and is not the current schema-aware candidate; rollback compatibility after approved schema changes must continue to use the retained schema-aware Worker, not v89.
4. Public baseline still lacks complete same-viewport 360/390/430/desktop captures and visual comparison.
5. Approved Market Reference feed, exact symbol mapping, freshness/error behavior and licensing entitlement are not proven.
6. PR #170 still lacks independent formal security review.
7. Full live Member/Admin acceptance remains unproven.

No public page, production Worker, production D1, binding, secret, user, balance, ledger, round, settlement or traffic was changed. No Owner or Koin provisioning was performed.

**Next exact work item:** continue Gate 0 public-baseline capture/visual comparison and deployed-source/API parity evidence; keep the production release decision NO-GO until the critical matrix is fully evidenced.

## 8. D1 backup and Time Travel capability recheck

- Cloudflare D1 database metadata GET confirms database version `production`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 application tables, file size 442,368 bytes, read replication disabled.
- Read-only GET to `/time_travel/bookmark` succeeded and returned a current bookmark. The bookmark value is intentionally not persisted in the repository or this report.
- Cloudflare's current D1 docs state Time Travel is always enabled for production-storage D1, with point-in-time restore retention of 7 days on Workers Free and 30 days on Workers Paid. The actual account plan/retention window is BELUM DIKETAHUI.
- No Time Travel restore was attempted because it overwrites the live database in place. The separate PR #170 restore rehearsal remains the safe isolated-local restore evidence.
- Current docs: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/d1/best-practices/import-export-data/.
