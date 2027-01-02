# Run 540 — final QA/restore result and production Gate 0 recheck

**Timestamp:** 2026-12-27T03:26:04+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Mode:** production read-only; existing QA D1 read-only; isolated snapshot restore workflows already completed; audit-branch documentation only.

## 1. Repository and release identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Production source: `main` at `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `e93f3b7a93e8323f99719befba848f7f755b8446`.
- QA candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Exact QA/restore trigger commit: `2aab281de9d853d784339e44111199808ba895e3`.
- PR #170 remains open, Draft, unmerged; current head is the trigger commit. Formal review submissions: 0; inline review threads: 0.

## 2. Exact-head CI, Owner QA and restore — final results

All three workflows triggered by commit `2aab281de9d853d784339e44111199808ba895e3` are now **SUCCESS**:

| Workflow | Run | Result | Evidence |
|---|---:|---|---|
| Biner CI | `51997122486` | SUCCESS; source pack, local migration history, `npm run check`, `npm test`; 491 tests, 490 passed, 0 failed, 1 skipped; Worker deploy SKIPPED | [Actions run](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51997122486) |
| G0-537 Owner/Admin/Global QA | `51997117942` | SUCCESS; 491 tests, 490 passed, 0 failed, 1 skipped; direct Owner credential, Owner singleton, Owner-created Admin, Admin login, role separation and Global 50.00% acceptance PASS | [Actions run](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51997117942) |
| Production-snapshot restore | `51997117956` | SUCCESS; production export read-only, exact 0028 snapshot verification, isolated local restore, candidate migrations, clone integrity and exact candidate regression; 491 passed, 0 failed, 0 skipped | [Actions run](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51997117956) |

The G0-537 QA log explicitly reports:
- `G0-537_QA_ACCEPTANCE_ALREADY_VERIFIED: PASS`.
- Direct Owner credential login without bootstrap key: PASS.
- Exactly one Owner and one `owner_guard`: PASS.
- Owner creates one Admin; managed Admin login: PASS.
- Owner/Admin portal and API separation: PASS.
- Global policy: 50.00% / 5000 bp / PROBABILITY / enabled; actor is Admin; matching `POLICY_ENABLED` audit: PASS.

The restore workflow used the production snapshot only as a read-only export. Candidate migrations and regression ran on isolated local D1. Temporary production snapshot files were removed from the ephemeral runner. No production D1 restore or migration was executed.

## 3. Production D1 read-only recheck

- D1: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; binding `DB`.
- Applied migration head: **0028** (`0028_winrate_multiplier_contract.sql`).
- Direct `sqlite_master` inventory: 24 application tables plus Cloudflare `_cf_KV`.
- User aggregate: 1 Admin CLOSED, 11 User CLOSED; Owner 0.
- `owner_guard` exists but has 0 rows.
- `admin_user_assignments` is absent. `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Counts: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`.
- `koin_policy_batches` remains as historical schema. Production triggers include the PROBABILITY-only policy/round checks, but no dedicated direct batch-table insert/update retirement guards were found.
- Production stake trigger still permits 10,000,000 cents = **100,000.00 Koin**, not the approved 50,000.00 cap.
- Both D1 Studio read-only query sets reported `rows_written=0`; no DDL/DML/migration was run.

## 4. Existing QA D1 read-only readback

- Existing database: `biner-qa-db`; UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`.
- 38 applied migrations through `0041_koin_topup_qris.sql`.
- One ACTIVE Owner, one ACTIVE Admin, one Owner guard.
- Global policy version 1: 5000 bp / 50.00%, PROBABILITY, enabled.
- One `POLICY_ENABLED` audit event attributed to Admin.
- `admin_user_assignments` currently has 0 rows; no Member was assigned during this Owner/Global rehearsal.
- Koin accounts, ledger rows and rounds remain 0.
- This run's QA D1 readback was SELECT-only; `rows_written=0`.

## 5. Public baseline and unresolved release blockers

- The previous Browser Rendering request returned HTTP 429 with Retry-After 16,346 seconds at 02:25 WIB. At this run's 03:26 WIB timestamp, that wait had not elapsed, so no retry was made.
- No new screenshot bytes or SHA-256 were produced. Same-viewport visual comparison remains open.
- Production Owner credentials/bindings are still absent; the all-CLOSED account state has no verified status-change provenance.
- Current production Worker v89 and D1 0028 do not match the QA candidate's Owner/auth-generation/assignment/cap/retired-batch behavior.
- Market Reference exact symbol/timeframe feed, freshness/error acceptance and external-display entitlement remain open.
- PR #170 has no independent formal security review. QA/restore success is not independent review or production release approval.

## 6. Change boundary

- Public/auth source: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Production users, balances, ledger, rounds and settlements: unchanged.
- Production secrets/bindings/domain: unchanged.
- Existing QA D1: read-only in this run; no QA rows changed.
- Audit branch: documentation only.
- **Gate 0 remains NO-GO.** No functional round, ledger, provisioning, schema/data migration or production deployment is authorized.

## 7. Next exact action

Complete independent security review of PR #170 and capture the public route screenshots/visual baseline once the server-provided Browser Rendering retry window expires. Continue resolving production Owner/account-state provenance, market-feed licensing/acceptance and production rollback parity without changing production.


## Run 540 follow-up — active Worker source versus configured settings

A fresh Cloudflare GET of Worker script settings and deployed script source confirmed:
- Configured secret names are `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or bootstrap-key secret binding is configured. Secret values were not read.
- The deployed v89 bundle does contain Owner login code that reads `env.OWNER_USERNAME` and `env.OWNER_PASSWORD`; source support therefore exists, but the corresponding production secret bindings are absent.
- The deployed source still defines `MAX_ROUND_STAKE_CENTS = 1e5 * 100` (100,000.00 Koin) and retains the `koin-topup-detail` route in its Member back-stack mapping.
- The deployed bundle contains no `auth_epoch` or `admin_user_assignments` markers.

This narrows the Owner blocker to unconfigured production secret bindings plus missing production auth-generation/assignment schema and Owner guard row. No setting or secret was changed. Evidence is the Cloudflare Worker settings/source GET performed in Run 540.


## Run 540 follow-up — market provider licensing

Current official Twelve Data documentation confirms that the required EUR/USD and XAU data plus 1m/5m/15m/30m/1h intervals are technically supported. However, user-facing app/site display requires a business plan and is subject to exchange licensing; non-US data requires additional approval and redistribution needs a separate agreement. The BINER account entitlement is still BELUM DIKETAHUI. Binance documents public Spot market-data endpoints relevant to BTC/USDT and ETH/USDT, but endpoint availability alone does not prove external-display rights. No provider credential or feed configuration was changed.

Sources checked 2026-12-27: https://twelvedata.com/pricing ; https://twelvedata.com/pricing-business ; https://twelvedata.com/terms ; https://support.twelvedata.com/en/articles/12520817-forex-api-v2 ; https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices ; https://developers.binance.com/en/docs/products/derivatives-trading-portfolio-margin-pro/general-info


## Run 540 follow-up — direct public-route retrieval

Direct web retrieval was attempted for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`. All five returned tool-level inaccessible/internal errors. These are not origin HTTP statuses and are not treated as evidence of site downtime or route failure. Browser Rendering's prior 16,346-second Retry-After window had not elapsed; no screenshot retry was made. Public route/status/screenshot matrix remains PARTIAL / NO-GO.
