# Run 539 — exact-head CI, production D1, Worker and public baseline recheck

**Timestamp:** 2026-12-27T02:25:38+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Mode:** production GET/SELECT only; isolated QA restore workflow; audit-branch documentation only.

## 1. Repository and candidate identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Production source branch: `main`, HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this update: `audit/gate0-v11`, HEAD `fbe2a034964e20fe209699e9a08c260c703b49d7`.
- QA candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Candidate HEAD before restore trigger: `f4684c51c2853168cba4f46e47193d8c2bb63d4e`.
- Restore-trigger commit: `2aab281de9d853d784339e44111199808ba895e3`.

## 2. Exact-head CI result

- Biner CI run **#51991701052** completed **SUCCESS** on candidate HEAD `f4684c51c2853168cba4f46e47193d8c2bb63d4e`.
- Validation job completed successfully and executed `npm run check && npm test`.
- Test summary: **491 tests, 490 passed, 0 failed, 1 skipped**.
- Full local D1 migration-history application passed.
- Existing Worker deployment job was **SKIPPED**. No production Worker upload or traffic change occurred.
- CI result: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51991701052

## 3. Current production Worker and D1

- Worker: `biner`, active version **v89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**.
- D1 binding: `DB`; database `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only migration history contains 28 applied rows and ends at `0028_winrate_multiplier_contract.sql`.
- `sqlite_master` SELECT enumerated 24 application tables plus Cloudflare `_cf_KV`. The D1 list metadata reported `num_tables=0`, inconsistent with the live `sqlite_master` result; schema inventory is therefore based on the direct SELECT result.
- Non-PII user aggregate: `admin/CLOSED=1`, `user/CLOSED=11`; no Owner role is present in the aggregate.
- `owner_guard`: 0 rows. `admin_user_assignments`: table absent. `users.auth_epoch` and `sessions.auth_epoch`: absent.
- `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`.
- Legacy `koin_policy_batches` table remains present with batch-size/quota columns. Active round insert guard requires `PROBABILITY` and null batch references, but direct batch-table retirement guards are not present in the observed production trigger inventory.
- Production `koin_round_validate_stake_bounds` still permits `10,000,000` cents = **100,000.00 Koin**; the approved maximum is 50,000.00 Koin.
- Each D1 query was SELECT-only and returned `rows_written=0`, `changed_db=false`.

## 4. Exact-head restore rehearsal started

- Updated the existing QA branch restore-trigger file, not runtime source.
- Restore workflow **#51997117956** is **IN_PROGRESS** on trigger commit `2aab281de9d853d784339e44111199808ba895e3`.
- Job `160768468386`: checkout completed; Node setup in progress; snapshot export, exact-0028 verification, local restore, candidate migrations, restored-clone verification and regression suite have not yet reported results.
- Workflow is designed to export production D1 read-only, restore only to isolated local D1, apply migrations only locally, run exact-head checks, and remove temporary snapshot files.
- No PASS is claimed until the workflow completes successfully.
- Restore run: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51997117956

## 5. Public baseline retrieval attempt

- Web retrieval of `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login` returned tool-level inaccessible/internal errors; these are not origin HTTP statuses.
- Cloudflare Browser Rendering `/content` returned HTTP **429**, Ray ID `a7027bc9ecf6ccf8-SJC`, with a server-provided wait of **16,346 seconds**. Do not retry before that interval expires.
- No current screenshot or screenshot SHA-256 was produced. Public route runtime status and same-viewport visual comparison remain BELUM DIKETAHUI/PARTIAL.

## 6. Change boundary

- Public/auth source: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Production users, balances, ledger, rounds and settlements: unchanged.
- Production secrets/bindings/domain: unchanged.
- QA branch: one existing restore-trigger document updated to start the isolated restore workflow.
- Audit branch: evidence/report documentation only.
- Production D1 write metadata: `rows_written=0`, `changed_db=false`.

## 7. Decision and next action

**Gate 0 remains NO-GO.** The exact-head CI success is QA evidence only. Production D1 remains 0028 with the 100,000 Koin cap, missing Owner/auth-generation/assignment parity, no Global policy, and no Koin account/ledger/round records. Public screenshot acceptance and independent security review remain open.

Next exact task: poll restore workflow #51997117956 and inspect the exact-head restored-D1 job logs; then record the result without changing production. Continue public baseline only when Browser Rendering quota permits or another verified capture path is available.


## 8. Supplemental 24-hour Worker route telemetry and restore progress

- Cloudflare Workers Observability dry query ID: `biner-g0-539-public-routes-only`; run ID `bys9v4jffwvi1mbe6xzxmbwi`; window 2026-12-25T19:29:11Z–2026-12-26T19:29:11Z; filter `$workers.scriptName=biner`.
- Observed Worker route/status aggregates: `/` 69×200; `/index.html` 7×200; `/privacy` 8×200; `/privacy-policy` 6×200; `/terms` 19×200; `/terms-of-service` 7×200; `/admin` 4×200; `/owner` 4×200; `/admin/login` 22×200; `/owner/login` 7×200; `/manifest.webmanifest` 26×200; `/favicon.svg` 4×301; `/api/health` 4×200; `/api/config` 4×200; `/api/market` 46×200.
- Observed 404s: `/favicon.ico` 46; `/robots.txt` 13; `/sitemap.xml` 5. These are observed traffic results, not inferred route requirements. A sample of status-0 `/favicon.ico` events had Worker outcome `canceled` and HeadlessChrome user agent; status 0 is not treated as an origin HTTP status.
- This is real 24-hour Worker telemetry, not a synthetic smoke test, screenshot, or same-viewport visual comparison. It partially improves runtime route evidence but does not close PUBLIC_BASELINE.
- Restore workflow #51997117956 has advanced: production D1 read-only export PASS; exact migration-0028 snapshot verification PASS; isolated local restore and candidate migrations PASS; restored-clone integrity/foreign-key/migration/Global policy verifier PASS. Exact candidate source/regression suite is still IN_PROGRESS; overall workflow has no final conclusion yet.


## 9. Existing QA D1 preflight and workflow poll

- Existing QA database: `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`; read-only migration count 38, latest `0041_koin_topup_qris.sql`.
- Non-PII QA aggregate: one ACTIVE Owner, one ACTIVE Admin, one `owner_guard` row, one Global policy at 5000 bp / PROBABILITY, one Global policy audit row. `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`.
- QA D1 queries were SELECT-only and returned `rows_written=0`, `changed_db=false`; no QA record was mutated by this readback.
- Push trigger also started G0-537 QA workflow #51997117942 and Biner CI #51997122486 on trigger commit `2aab281de9d853d784339e44111199808ba895e3`. At poll: QA source/regression checks IN_PROGRESS, remote QA rehearsal step PENDING; Biner CI migration step PASS and source/regression step IN_PROGRESS; production-snapshot restore workflow #51997117956 has passed export/0028 verification/local restore/migrations/clone verification and is still running the exact candidate suite.
- All three workflow outcomes remain pending; no new PASS is claimed.
