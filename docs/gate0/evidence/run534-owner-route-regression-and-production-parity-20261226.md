# Run 534 — Owner route regression and production parity refresh

**Timestamp:** 2026-12-26T22:33:25+07:00 Asia/Jakarta  
**Task ID:** G0-534-EXTERNAL-API-CONTRACTS-AND-ROUTE-LEVEL-OWNER-ASSIGNMENT-REGRESSION-001  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** `unzip -t` passed; package hash exactly matches pinned authority.

## 1. Source and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Current main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711` (2026-12-23 19:23:58Z).
- Existing Gate 0 audit branch before this run: `audit/gate0-v11` at `dc6da665c8d538a2090f6a9be7cc549ee3017e5f`.
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployment created `2026-12-15T04:30:16.168586Z`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production Worker setting confirms binding `DB` points to this UUID. Secret names only were inspected; values were not retrieved.
- Current D1 applied migration head: `0028_winrate_multiplier_contract.sql`; migrations 0029–0033 remain unapplied in production.

## 2. Read-only D1 evidence

All statements were SELECT or PRAGMA. Each D1 Studio query reported `rows_written=0`.

- 24 application tables are present.
- Koin accounts, Admin Koin operations, Koin ledger, rounds, policy versions, policy audit and Owner guard rows: all zero.
- `users` role/status aggregate, rechecked twice in this run: 1 Admin CLOSED, 11 User CLOSED; no Owner identity was returned.
- `users` and `sessions` do not contain `auth_epoch`.
- `admin_user_assignments` table is absent.
- `koin_accounts` stores `available_cents` and `reserved_cents` as INTEGER.
- `koin_ledger` stores integer-cent deltas and post-event balances with unique idempotency keys; update/delete immutability triggers are present.
- `koin_rounds` stores integer-cent stake/payout fields and policy snapshot columns. Its production stake trigger still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- `koin_round_probability_only` blocks non-PROBABILITY round inserts; `koin_policy_config_only_winrate` blocks Global policy inserts not using PROBABILITY. The table CHECK constraints still mention historical BATCH_QUOTA values.
- `koin_policy_batches` is empty and has only a no-delete trigger. It has no production no-insert/no-update retirement trigger. Main migration `0033_retire_batch_policy_writes.sql` adds those missing triggers; it is not live.
- `koin_policy_control` and `system_control` each report `is_paused=0`; no Global policy version or policy audit row exists.

## 3. Owner/Admin route regression candidate

The previous exact-head Biner CI run #3734 (`51962270530`) failed 3 tests in `tests/role-isolation.test.mjs`. Logs showed the mutation requests were rejected by the source CSRF guard as `CROSS_ORIGIN_FORBIDDEN` before the role checks ran. The synthetic helper did not send same-origin `Origin` and `Sec-Fetch-Site` headers, while `src/index.js` lines 745–761 intentionally requires same-origin metadata for cookie-authenticated mutations.

A test-only correction was committed to the existing PR #170 QA branch:
- Branch: `qa/gate0-owner-auth-clean-main-20261224-run468`
- Commit: `b86409a6ef404c3c6703d40c1329f8121997e0ef`
- File: `tests/role-isolation.test.mjs`
- Change: the shared protected-route test helper now sends `Origin: url.origin` and `Sec-Fetch-Site: same-origin` for its synthetic requests. No Worker runtime or auth implementation was changed.

Exact-head Biner CI #3749 (`51968690424`) is running on the corrected commit. Source pack, dependency install and full isolated local D1 migration have passed; the source/regression test step was still in progress at the timestamp above. **No PASS is claimed yet.** The prior failing run is not treated as acceptance evidence.

## 4. Current blockers

- PR #170 remains Draft/open with zero formal reviews; the PR author cannot provide the required independent review.
- Production Owner and `owner_guard` are absent; Owner secret binding names, `auth_epoch`, and Admin–Member assignment schema are absent in production.
- Production D1 remains at migration 0028 with 100,000.00 Koin maximum; migration 0032's 50,000.00 cap and migration 0033's direct batch-write retirement are not live.
- Current production user aggregate shows all 12 existing user records CLOSED; exact cause is **BELUM DIKETAHUI**.
- Public HTTP route matrix remains recorded, but complete fresh screenshot/viewport/SSIM coverage remains partial because previous capture attempts were blocked by Cloudflare edge 403 and Browser Rendering 429 quota.
- Market Reference live feed acceptance, independent review, restore/rollback release approval and controlled production transaction acceptance remain open.

## 5. Production boundary

During this run: public/auth pages **NO CHANGE**; production Worker/version/traffic **NO CHANGE**; production D1/schema/data **NO CHANGE**; balances, ledger, rounds, settlements, users and Owner records **NO CHANGE**; secrets and bindings **NO CHANGE**. No DDL, DML, migration, provisioning, deployment or traffic shift was executed.

## 6. Next exact action

Poll exact-head Biner CI #3749 on commit `b86409a6ef404c3c6703d40c1329f8121997e0ef`. If it passes, obtain an exact-head restored-D1 HTTP regression run for the same candidate. Keep Gate 0 NO-GO until the independent security review, Owner/assignment production parity, 50,000 cap, batch-write retirement, public baseline, Market Reference, restore/rollback and live acceptance evidence are complete.


## 7. Non-PII account-status audit follow-up

- The current production aggregate was rechecked: all 12 user rows are `CLOSED` (1 Admin, 11 User); Owner guard remains 0.
- Aggregate `audit_logs` review found 11 `USER_REGISTERED` events, 6 `GOOGLE_LOGIN` events, 3 `USER_LOGOUT` events, 1 `USER_LOGIN`, 1 `PROFILE_UPDATED`, and 1 historical `ADMIN_LOGIN`. No account-status/close/disable audit event was present in the aggregate.
- Current main registration source inserts users without an explicit status and the D1 schema default is `ACTIVE`; Owner/Admin disable paths write audit actions, but none are present in the current aggregate. Therefore the transition to all-CLOSED is **BELUM DIKETAHUI** and cannot be attributed from the available audit data. No personal record or metadata_json was read.


## 8. Active Worker v89 source-parity probe

Cloudflare read-only Get Worker Script Content for the exact active version (89) returned a 2,570,868-character multipart payload. Content-marker checks found:

- Profit component constants 85 and 95 are present; obsolete `0.89` literal is absent.
- Runtime `BATCH_QUOTA` string is absent.
- `auth_epoch` and `admin_user_assignments` are absent.
- Deployed `MAX_ROUND_STAKE_CENTS` is `1e5 * 100`, i.e. 100,000.00 Koin, not the approved 50,000.00 cap in current main.
- The deployed source calls `randomWinProfitPercent()` while settling a winning round. The 19 December product clarification leaves factor sampling distribution and factor-lock timing unspecified; this observed settlement-time behavior is source/deployment fact, not an approved timing decision.

This confirms payout-range parity but exposes stake-cap and auth/assignment parity gaps. Source content was inspected read-only; no secret values were retrieved.


## 9. Owner secret-name and user-status trigger check

Cloudflare Worker settings expose secret binding names `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`; no `OWNER_USERNAME`, `OWNER_PASSWORD` or `BOOTSTRAP_KEY` binding name was present. No secret values were read. D1 `users` has default status `ACTIVE` and no user-table triggers; all 12 existing records currently read `CLOSED`. Aggregate audit logs contain no status/close/disable event. The reason remains BELUM DIKETAHUI.
