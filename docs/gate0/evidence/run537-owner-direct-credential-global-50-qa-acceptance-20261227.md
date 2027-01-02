# Gate 0 Run 537 — Owner direct credential and Global Winrate 50.00% QA acceptance

- Captured: 2026-12-26T17:36:04Z / 2026-12-27 00:36:04+07:00 Asia/Jakarta.
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match; ZIP integrity test passed.
- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Exact QA candidate HEAD after workflow-token correction: `b2401827adfd9554a2a48712c5b7a504f2a63ffd`.
- PR #170: open, Draft, unmerged; formal review submissions 0; requested reviewers 0.
- Production Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Production D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- QA D1: existing `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, 38 applied migrations; latest `0041_koin_topup_qris.sql`.
- Execution mode: GitHub CI + local Wrangler Worker bound only to the existing QA D1; production Worker and production D1 were not targeted for writes.

## 1. Workflow failure and correction

The first G0-537 workflow attempt (#4, run `51979897587`) passed source packing and the full source/regression suite, then failed before any QA write because the D1 read-only preflight returned HTTP 401. The workflow YAML contained a literal backslash before the GitHub Actions secret expression, so the runner passed an invalid token string.

The workflow environment expression was corrected and quoted. Commit: `b2401827adfd9554a2a48712c5b7a504f2a63ffd`. No secret value was read, printed, or changed.

## 2. Exact-head CI and QA acceptance

- G0-537 workflow #5 / run `51982902703`: **SUCCESS**.
- Job `160723268199`: **SUCCESS**.
- `npm run source:pack`: PASS.
- `npm run check`: PASS.
- `npm test`: 489 tests, 488 passed, 0 failed, 1 skipped.
- Direct Owner credential login without bootstrap key: PASS.
- Owner singleton and `owner_guard`: PASS; exactly one active Owner and one guard row.
- Owner-created Admin: PASS; exactly one active Admin.
- Managed Admin direct login: PASS.
- Role boundary: Owner denied Admin Koin controls (403); Admin denied Owner account-management API (401/403).
- Initial Global policy: **50.00% / 5000 basis points / PROBABILITY / enabled**.
- Policy actor: the created Admin; Owner was not recorded as the policy actor.
- Global policy audit: exactly one `POLICY_ENABLED` event with matching Admin actor and request ID.
- Deployment boundary: local Worker only; no production Worker deployment.

## 3. QA D1 state after acceptance

A read-only verification query against the existing QA database returned:

| Item | Count / value |
|---|---:|
| Applied migrations | 38 |
| Latest migration | `0041_koin_topup_qris.sql` |
| Users | 2 synthetic QA accounts |
| Active Owner | 1 |
| Active Admin | 1 |
| Owner guard rows | 1 |
| Global policy rows | 1 |
| Global policy audit rows | 1 |
| Koin accounts | 0 |
| Koin ledger | 0 |
| Koin rounds | 0 |

The QA test intentionally retained its synthetic Owner, Admin, Owner guard, Global policy and audit fixture for repeatable acceptance. No personal production records or credential values were read or logged.

## 4. Admin Winrate source mapping

- `src/index.js:1212-1213` inserts the initial 50.00% Global policy and Admin-attributed audit event in the Admin-creation batch.
- `src/koin-engine.js:536` exposes the stored Global target as `globalPolicy.targetWinrate`.
- `src/ui.js:4627-4628` formats the current/latest Global target to two decimals and displays it when the policy exists.
- The Admin Koin overview endpoint returned HTTP 200 in the QA flow. The QA script verified the persisted policy and audit rows; a browser-level DOM/screenshot assertion of the rendered 50.00% label was not performed in this run.

## 5. Production recheck and boundary

A current Cloudflare deployment read confirmed Worker v89 at 100% traffic. Production D1 read-only queries reconfirmed migration 0028, 12 existing users, zero Owner/Owner guard, zero Koin accounts/ledger/rounds, no Admin–Member assignment table, no `auth_epoch` columns, and missing BATCH_QUOTA retirement triggers.

Production D1 query metadata: `rows_written=0`, `changed_db=false`. No production DDL, DML, migration, provisioning, deployment, traffic shift, secret or binding change occurred.

Public/auth pages, production Worker, production D1, production balances, ledger, rounds, settlements, users, secrets, bindings and domain: **UNCHANGED**.

## 6. Gate 0 decision

**GATE 0 = NO-GO.** Run 537 closes the direct Owner credential + Admin creation + initial Global 50.00% acceptance in isolated QA only. It does not close production parity, production Owner credential configuration, unexplained CLOSED production accounts, independent security review, public screenshot/HTTP baseline, Market Reference entitlement/feed acceptance, schema-aware production rollback, or live acceptance.

## 7. Next exact task

`G0-538-OWNER-SESSION-RECOVERY-AND-GLOBAL-50-ADMIN-API-UI-READBACK-002`

Verify post-claim Owner credential/session recovery and Admin Global 50.00% API/UI readback on the existing isolated QA D1, with an explicit runtime assertion of `globalPolicy.targetWinrate === 50` and the policy list value `5000` basis points. Keep production NO-GO.
