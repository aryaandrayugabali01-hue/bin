# Run 295 — Profile A/B, live Worker and D1 revalidation

**Timestamp:** 2026-12-18T14:27:08+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — verified against the materialized Library file before reading.  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main:** `f340abe74cdae8fe4284860327f52dbe3d03f382`  
**Audit branch before this report:** `audit/gate0-v11` at `0310b9beea5c98a940e1b7d686825f55fd5dff85`.

## 1. Work completed

### Profile ownership A/B regression is now source-verified and CI-passed

- Current main `src/index.js`, blob `703d651298f3c33f82819ee94c4afff0263de876`: `currentUser()` at lines 94–102 resolves the identity from the hashed HttpOnly session token, requires an unexpired session and ACTIVE user, and applies the Owner singleton guard. `PATCH /api/profile` at lines 765–767 binds the update and audit actor to `user.id` from that server-resolved session.
- Current main `tests/user-runtime.test.mjs`, blob `78eb5ac20d16f1c6f2f8b9133450ef00ef9e0032`: two synthetic A/B tests send a foreign `user_id` in the request body and assert the profile UPDATE and audit actor remain the authenticated session user.
- Exact main Actions run #1751, run ID `50242431769`, validation job `154957970978`: `npm run source:pack`, `npm run check && npm test`; tests 381 and 382 are respectively `profile update remains session-owned for member-A` and `member-B`. Final result: 382 passed, 0 failed, 0 skipped. Deploy job `154959046895` was SKIPPED.
- This closes the source-level profile A/B test gap recorded in Run 294. It does not prove live production A/B sessions; no production QA accounts were provisioned or used.

### Live Worker and Owner configuration recheck

- Cloudflare API confirms active Worker version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Read-only active bundle marker scan: `BATCH_QUOTA` absent; `MIN_WIN_PROFIT_PERCENT = 85` present; required 89% lower bound marker absent; canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD` markers absent. `distributionMode: 'PROBABILITY'` is present. String-marker scans are evidence indicators, not a substitute for source-map inspection.
- Worker secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner username/password/bootstrap-key secret binding is listed. The source references Owner configuration variables; their effective runtime configuration is therefore **BELUM DIKETAHUI**. No secret values were read.
- Active Worker remains older than current main; no Worker upload or deployment was performed.

### Production D1 read-only revalidation

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 tables.
- Applied migration count 28; latest `0028_winrate_multiplier_contract.sql`.
- Live `koin_rounds` schema allows legacy `.vxc` symbols only. Live triggers `koin_round_probability_only` and `koin_policy_config_only_winrate` reject BATCH_QUOTA. Live settlement trigger enforces win profit 85–95% and total multiplier 1.85x–1.95x.
- Aggregate rows: active Owner 0; `owner_guard` 0; active Admin 1; active Member 3; legacy wallets 18; Koin accounts, Koin ledger events, rounds, policy versions, batches and policy audit events all 0.
- Read-only D1 Time Travel bookmark endpoint returned a current bookmark. No restore was performed.
- Every D1 query in this run was SELECT-only: `rows_written=0`; `changed_db=false`.

### Restore workflow and release controls

- Current main workflow `.github/workflows/biner-gate0-production-restore.yml` is `workflow_dispatch` only. Its source exports production D1 to ephemeral runner storage, restores that export into isolated local D1, applies current-main local migrations, verifies the local clone, runs `npm run check` and `npm test`, then removes the snapshot files. It does not issue a production restore.
- No GitHub Actions workflow-dispatch connector action is available in this run. GitHub's documented dispatch API requires repository Actions:write permission; the connected GitHub tool only exposes GET for workflow resources. Workflow dispatch and repository secret availability therefore remain **BELUM DIKETAHUI**.
- Main branch metadata reports `protected=false` and required status checks disabled. No repository setting was changed.
- Local `git clone` was attempted but failed because this runtime could not resolve `github.com`; local tests were not run. The exact-main GitHub Actions result above is the test evidence for this run.

## 2. Gate 0 status after Run 295

| Area | Status | Evidence / remaining gap |
|---|---|---|
| Profile A/B ownership | **SOURCE TEST PASS** | Both synthetic session-owned profile tests passed in main CI. Live production A/B sessions remain untested. |
| Owner identity/configuration | **NO-GO** | Production Owner 0, guard 0; Owner secret bindings absent; identity/custody/reset authority and runtime bootstrap remain BELUM DIKETAHUI. |
| Outcome/BATCH_QUOTA | **NO-GO** | Active Worker and live D1 reject BATCH_QUOTA. |
| Payout contract | **NO-GO** | Active Worker and live D1 allow 85–95%; active ZIP requires 89–95%. |
| Market reference | **NO-GO** | Existing Run 294 mapping gaps remain; migration 0030 is not applied in production. |
| Restore rehearsal | **PARTIAL** | Current bookmark available and local-only workflow inspected; workflow not dispatched; GitHub Actions token availability remains BELUM DIKETAHUI. |
| Public baseline | **PARTIAL** | Existing 8/8 HTTP smoke evidence remains; approved baseline screenshot/visual acceptance is not fully closed. |

**Decision: Gate 0 remains NO-GO.** No implementation phase, schema change, migration, provisioning, balance, ledger, round, outcome, settlement or production deployment is authorized by this run.

## 3. Change statement

- Updated only Gate 0 documentation on `audit/gate0-v11`.
- No main source/test change in this run; profile regression tests already exist in main.
- Public pages: unchanged.
- Auth source: unchanged.
- Production Worker: unchanged.
- Production D1/schema/migrations: unchanged.
- Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged.
- `rows_written=0`; `changed_db=false`.

## 4. Next task

**G0-OWNER-DEPLOYED-SESSION-046:** compare the current-main Owner bootstrap/session regression suite with the active v89 deployment and configured bindings; isolate the missing Owner runtime prerequisites in QA, add only a non-production regression if an untested code path is found, then validate through CI. In parallel, obtain the existing GitHub workflow-dispatch capability or record the exact permission/tool blocker for the local-only restore verifier.