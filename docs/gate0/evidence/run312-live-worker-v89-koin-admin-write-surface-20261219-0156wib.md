# Gate 0 Run 312 — live Worker v89, Koin write surface, and contract reconciliation

**Timestamp:** 2026-12-19T01:56:23+07:00 (2026-12-18T18:56:23Z)  
**Mode:** production metadata inspection + D1 SELECT-only + audit-branch documentation  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package integrity:** SHA-256 exact match; 65 ZIP entries; CRC check passed; logical package-root README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md` (548 lines). The non-active `99_ARSIP_NON_AKTIF/` folder was not used.

## 1. Baseline identity

| Resource | Verified value |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Production branch / HEAD | `main` / `a50563416a4ae7a969aeba8c26a7555a7058b4a5` |
| Audit branch before this run | `audit/gate0-v11` / `0598f46c7f750522075c0d683f594254ba76ab1c` |
| Candidate branch | `candidate/gate0-zip-contract-owner-20261219` / `7e7751f7ac9e41be4660331aab0a42514903ec99` |
| Worker | `biner` |
| Active Worker version | `89` / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic to v89 |
| Worker version created | 2026-12-15T04:30:15Z |
| Custom domain | `biner.my.id`, Cloudflare custom-domain configuration present |
| D1 binding | `DB` → `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Applied D1 migrations | 28, latest `0028_winrate_multiplier_contract.sql` |

The active Worker version metadata does not carry a Git commit annotation. The raw deployed `index.js` module SHA-256 is `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`; the source-map SHA-256 is `148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742`. Earlier source-map comparison evidence in the audit branch mapped v89 to source commit `2b416884...`; v89 is not the current `main` HEAD.

## 2. Production D1 — SELECT-only snapshot

Current schema contains 24 application tables, including all eight Koin tables, `owner_guard`, `users`, `sessions`, legacy `wallets`, and legacy `ledger`.

| Table / aggregate | Rows |
|---|---:|
| `users` | 5 (1 active Admin, 4 active Member) |
| Owner-role users | 0 |
| `owner_guard` | 0 |
| `sessions` | 4 |
| `wallets` (legacy) | 18 |
| `ledger` (legacy) | 0 |
| `koin_accounts` | 0 |
| `koin_ledger` | 0 |
| `koin_rounds` | 0 |
| `koin_policy_versions` | 0 |
| `koin_policy_audit` | 0 |
| `koin_policy_batches` | 0 |
| `koin_admin_operations` | 0 |
| `koin_policy_control` | 1 |
| `idempotency_requests` | 0 |

The singleton `koin_policy_control` row has `is_paused=0`. No Global policy version exists, so `/api/config` currently reports preview / rounds disabled. However, the production Admin policy and provisioning write endpoints described below are present and callable by an authenticated Admin; an Admin could create the missing policy and provision accounts. The current state is therefore **not equivalent to a permanently disabled Koin backend**.

All production database reads in this run were SELECT-only. `rows_written=0`; `changed_db=false`. No migration, DDL, DML, provisioning, balance, ledger, round, policy, or session mutation was performed.

## 3. Active Worker v89 — actual Koin and Owner behavior

### 3.1 Koin API write surface is deployed

The active v89 bundle contains these Member routes:

- `GET /api/koin/policy`
- `GET /api/koin/account`
- `POST /api/koin/rounds`
- `GET /api/koin/rounds`
- `GET /api/koin/ledger`

It also contains these Admin routes:

- `GET /api/admin/koin/overview`
- `GET /api/admin/koin/policies`
- `POST /api/admin/koin/policies/global`
- `POST /api/admin/koin/policies/per-user`
- `POST /api/admin/koin/pause`
- `POST /api/admin/koin/accounts/{userId}/provision`
- `GET /api/admin/koin/audit`
- `GET /api/admin/koin/batches`

The deployed Admin UI has an enabled Global Winrate form and a provisioning submit handler. No POST request was sent during this audit. Member account/round/ledger GET handlers and Admin overview call `settleDueRounds`, which can update due rounds; these GET routes are not strictly read-only at the application layer.

**Gate 0 risk:** production v89 already contains a live Koin write surface. Current D1 has no Koin account, ledger, round, or policy rows, but an authenticated Admin can create a Global policy and provision accounts. This conflicts with the Gate 0 no-activation boundary and must remain a critical NO-GO item.

### 3.2 Owner enforcement in the deployed version

- The active v89 `currentUser` query checks session expiry and active user status but does **not** join/check `owner_guard` or enforce exactly one Owner.
- v89 `ensureControlUser` can create a control user for the requested role, including Owner, when matching Owner secrets are configured.
- v89 `/api/owner/bootstrap` requires `BINER_BOOTSTRAP_KEY`; the route performs guard insert, guard read, role update, and audit as separate D1 statements, not one atomic batch.
- Worker settings expose secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. Owner secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Production has 0 Owner users and 0 `owner_guard` rows. No Owner identity, custodian, approver, or recovery authority is established.
- D1 has no trigger referencing `owner_guard`; current enforcement depends on Worker code.

Current `main` has an owner guard predicate in `currentUser`, but its `ensureOwnerControlUser` still has an auto-create path when Owner secrets are supplied. Candidate PR #126 changes Owner login to require an existing, matching singleton guard and adds concurrent-bootstrap regression coverage. Candidate code is not deployed.

## 4. Product-contract mismatches confirmed in code and migrations

The authoritative ZIP separates outcome probability from payout. `effective_winrate_bp` determines MENANG/KALAH. The ZIP payout rule is `N = M × r`, `H = M + N`, with server-selected `r = 0.89–0.95` in 0.01 steps. Therefore the total return including stake is 1.89x–1.95x. The 85–95 values in the current source are **not Winrate**; they are stored as `win_profit_percent` payout values. They are nevertheless outside the active ZIP range.

Confirmed mismatches:

1. v89, current `main/src/koin-engine.js`, and candidate source use `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, `MIN_TOTAL_MULTIPLIER_BP=18500`, `MAX_TOTAL_MULTIPLIER_BP=19500`. The active ZIP requires `r=0.89–0.95` and total 1.89x–1.95x.
2. v89 has no `BATCH_QUOTA` string. Its Admin policy handler rejects `distributionMode`, `mode`, and `batchSize`, then forces `PROBABILITY`. Migrations 0028 and 0030 contain triggers that reject batch policy/round writes.
3. Production D1 is still at migration 0028. Main has migrations 0029 and 0030 pending; 0030 adds canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, and `EUR/USD` symbols, but it retains the old payout bounds and PROBABILITY-only trigger. v89 still accepts only legacy `.vxc` round symbols.
4. Production D1 stake trigger allows 100.00–100,000.00 Koin; v89 uses the same maximum. Current main and candidate API code use 100.00–50,000.00 Koin. The active ZIP does not specify a numeric minimum/maximum, so these bounds are **not authorized by the package** and remain BELUM DIKETAHUI.
5. Candidate-only migration `0031_seed_global_winrate_50.sql` inserts a 50% Global policy; the active ZIP does not specify an initial numeric Global value.
6. Candidate-only migration `0032_koin_max_stake_50000.sql` sets a 50,000 Koin maximum; the active ZIP does not specify that bound.
7. Candidate-only migration `0033_retire_batch_policy_writes.sql` explicitly disables BATCH_QUOTA, contradicting the active ZIP requirement to support PROBABILITY and BATCH_QUOTA with isolated Global/Per User batches.

No candidate migration was applied to production.

## 5. GitHub and CI

| Item | Current result |
|---|---|
| Current main | `a50563416a4ae7a969aeba8c26a7555a7058b4a5` |
| Main CI run #1925 | validation SUCCESS; Worker deployment SKIPPED |
| Candidate PR #126 | draft/open, mergeable, 48 ahead / 0 behind current main |
| Candidate head | `7e7751f7ac9e41be4660331aab0a42514903ec99` |
| Candidate CI run #1984 | 412/412 tests pass; isolated local D1 migration history and source checks pass; deployment SKIPPED |
| PR #102 | open, non-mergeable, 82 ahead / 15 behind current main, no requested reviewers |

Candidate PR #126 is not ready to merge despite passing CI: its migrations 0031–0033 and payout/batch code still contradict the active ZIP. Passing automated tests does not establish Gate 0 GO or product acceptance.

Current `.github/workflows/deploy.yml` on main does not auto-deploy on every push. Production deployment is manual `workflow_dispatch` and requires explicit release authorization, D1 migration approval, Worker deployment approval, Gate 0 GO, backup/restore evidence, and Worker rollback evidence. No deployment was triggered.

## 6. Public baseline and release evidence

Cloudflare custom-domain configuration for `biner.my.id` is present. Existing audit evidence `public-visual-compare-run298-20261218.md` records the prior route smoke result (41 routes: 38 expected 200, 2 expected 404, 1 expected 410; 22/22 static assets 200) and a matched 390×844 root visual comparison. Current web-open attempts for `/`, `/privacy`, `/terms`, and `/api/health` did not return an HTTP response in this run; their current HTTP status remains BELUM DIKETAHUI. No new screenshot or screenshot hash was produced.

D1 restore rehearsal and Worker rollback rehearsal remain unverified. Cloudflare documentation distinguishes Worker versions/deployments from D1 state: a Worker rollback does not roll back database state. See Cloudflare Workers Versions & Deployments (last updated 2026-11-28) and D1 Migrations (last updated 2026-12-08):
- https://developers.cloudflare.com/workers/versions-and-deployments/
- https://developers.cloudflare.com/d1/reference/migrations/

## 7. Run 312 disposition

**Gate 0 remains NO-GO.** Critical blockers include the deployed production Koin write surface, Owner guard mismatch between v89 and current source, absent Owner secrets/identity, payout range mismatch, unsupported BATCH_QUOTA, unapproved stake bounds, pending canonical-symbol migration, incomplete public HTTP/screenshot baseline, and unverified restore/rollback rehearsals.

**Changes made in this run:** audit-branch documentation only.  
**Production/public impact:** no public/auth source changes; no main-branch changes; no Worker deployment or traffic change; no D1 write/migration; no balance, ledger, round, settlement, user, session, or secret change.  
**Next exact task:** `G0-RUN313-OWNER-BOOTSTRAP-AND-KOIN-WRITE-SURFACE-QA` — exercise the candidate Owner bootstrap and per-route guard with synthetic local D1 accounts; verify first-claim Member session routing, concurrent claim behavior, existing Owner session revocation when guard mismatches, and Admin Koin write-surface gating. Keep all tests local/QA and do not deploy.
