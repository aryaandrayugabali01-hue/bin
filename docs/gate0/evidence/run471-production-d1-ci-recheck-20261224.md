# Gate 0 Run 471 — production D1 and candidate QA recheck

**Timestamp:** 2026-12-24T15:27:52+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — verified from Library in this run. Root README and master plan reopened. The 19 December BOS overrides remain controlling for their exact scope.

## 1. Repository and deployed identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this evidence commit: `audit/gate0-v11`, `eee4fcfdbd4347fd5c23d31e53bb2ffbd9c15168` (PR #60, Draft).
- Production Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Cloudflare architecture re-read at 2026-12-24T08:27:52.663Z. Deployed source commit parity remains BELUM DIKETAHUI.
- Existing domain: `https://biner.my.id`.
- Existing D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Fresh production D1 read-only evidence

Three Cloudflare D1 API queries were run against the existing production database. All were SELECT-only.

- Migration ledger contains exactly 28 entries, `0001_initial.sql` through `0028_winrate_multiplier_contract.sql`; no later migration is applied.
- Role/status aggregate: 1 ACTIVE Admin and 11 ACTIVE Members; no Owner row.
- Counts: `owner_guard` 0; `koin_accounts` 0; `koin_admin_operations` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_audit` 0; `koin_policy_batches` 0.
- `admin_user_assignments` table is absent. `users.auth_epoch` and `sessions.auth_epoch` are absent.
- The live DDL still contains `koin_policy_batches`; `koin_policy_versions.distribution_mode` and `koin_rounds.distribution_mode` still permit `BATCH_QUOTA`, and round batch columns remain. This is production migration-0028 schema, not evidence that the retired mode is active in current main source.
- The live Koin account table stores available/reserved integer cents. No production Koin account or ledger rows exist.
- Query metadata: `rows_written=0`, `changed_db=false` on every successful query.

## 3. Clean-main Owner/auth/assignment QA candidate

PR #170 remains Draft, open and unmerged. Its current QA head is `ac0578cf36d11941dfa71f3c0e3b91313ff0016f`, based on current main. The source candidate tested immediately before the restore-trigger commit is `052530bc658c8eec0f74c70e2dbb408b568032ad`.

- CI run #2899, ID `51527018719`: SUCCESS; `npm run source:pack`, dependency install, full local D1 migration history, `npm run check`, and `npm test` all passed; 476/476 tests, 0 failed, 0 skipped. Worker deployment was SKIPPED.
- Current-head CI run #2903, ID `51530445599`, on `ac0578c`: SUCCESS; 476/476 tests, 0 failed, 0 skipped. Worker deployment was SKIPPED.
- Current-head production snapshot restore run #278, ID `51530436078`, on `ac0578c`: SUCCESS. Production D1 export was read-only; snapshot SHA-256 `b803ad82b529062ee645fd6877a2a107135797433e449538099e0e732ecf75b5`. The exported snapshot was verified as migration 0028 with integrity and foreign-key checks passing, no auth_epoch, no assignment table, no Top Up orders, 0 Owner, 0 owner_guard, and 12 users.
- Restore and candidate migrations ran only in isolated local D1. Restored clone migration history, integrity, foreign keys, canonical Koin symbol schema, Global Winrate 50.00% seed, and exactly one active Global policy all passed. The candidate regression suite also passed 476/476. Temporary snapshot files were removed by the workflow.
- These results close the exact-head CI and current-head isolated restore rehearsal for this QA candidate only. They do not establish production parity, production Owner provisioning, live assignment, independent review, or release approval. Historical Worker v89 is not an accepted rollback target after auth_epoch/assignment migrations.

## 4. Public HTTP retry

A fresh DNS and HTTP retry was made from the available execution environment. DNS resolution failed; curl returned exit 6 / HTTP 000 for `/`, `/privacy`, `/terms`, `/login`, `/robots.txt`, `/sitemap.xml`, `/api/health`, `/api/config`, and `/api/market`. This is an execution-environment retrieval limitation, not evidence that the production site is down. Runtime HTTP status, browser capture, and same-viewport comparison remain BELUM DIKETAHUI.

## 5. Decision and safety

**Gate 0 remains NO-GO.** Critical blockers remain production migration parity (0028 vs the required candidate chain), Owner bootstrap and assignment, public runtime baseline, approved Market Reference feed/freshness/licensing evidence, complete UI acceptance, independent security review, and release/live acceptance.

No public page, production Worker, production D1, balance, ledger, round, settlement, user, secret, or account was changed. No production migration, provisioning, deployment, or traffic shift occurred in this run.

**Next exact Gate 0 action:** continue item 3 by verifying the current-main frontend route/state map against all nine Member artboards, fourteen derived states, and three Admin Winrate screens; record source paths and any unproven states without starting functional changes.
