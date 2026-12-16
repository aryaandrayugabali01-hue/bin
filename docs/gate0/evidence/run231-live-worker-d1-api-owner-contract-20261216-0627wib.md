# Run 231 — live Worker, D1, API and Owner contract recheck

**Captured:** 2026-12-16T06:27:18+07:00 (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Package and repository identity

- Archive SHA-256 matched the declared value; `unzip -t` passed.
- `MANIFEST.json`: 64/64 files verified by byte count and SHA-256; no mismatch.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- `audit/gate0-v11` pre-run HEAD: `98c35a7bebb4b97bc5dd699b37e83fde8f24985f`.
- No application, migration, public-page, auth-page or deployment source was changed in this run.

## 2. Active Worker and deployment

- Worker: `biner`; active version number 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version traffic 100%.
- Version creation: `2026-12-15T04:30:15.055542Z`; source `wrangler`; handlers `fetch` and `scheduled`; compatibility date `2026-11-16`, flag `nodejs_compat`.
- Existing D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Version metadata exposes secret *names* `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; it does not expose `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. No secret values were read.
- The deployed `index.js` part is 1,204,895 bytes; SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`. Cloudflare version/build lookup returned no build record or Git commit SHA. Exact source-to-deployment commit remains **BELUM DIKETAHUI**.
- Deployed bundle markers: `currentUser` does not bind Owner identity to `owner_guard`; no `Origin` or `Sec-Fetch-Site` check; no `OWNER_BOOTSTRAP_REQUIRED`; contains `OWNER_LOGIN_SEPARATE`; no `BATCH_QUOTA`.

## 3. Owner bootstrap and CSRF evidence

- Deployed `currentUser` query checks session token hash, expiry and active user status only. It does not require a matching `owner_guard` row or exactly one Owner.
- Route dispatch selects `biner_owner_session` for every `/api/owner/*` route, including `POST /api/owner/bootstrap`. The bootstrap route then either rejects when Owner username/password secrets are configured or requires `BINER_BOOTSTRAP_KEY`, which is absent from deployed version metadata.
- Production bootstrap uses separate guard insert, guard read, role update and audit statements; it is not the atomic Owner/session/audit batch in candidate PR #102.
- Current production D1 aggregates: Owner users 0; `owner_guard` rows 0. This confirms no first Owner has been provisioned.
- PR #102 candidate head `14c772aa33959a35041bf8ea3dbd751465d10284` adds guard-bound Owner session resolution, same-origin/Fetch Metadata checks, bootstrap from a Member session, and atomic bootstrap/session/audit handling. It is not merged, has no submitted review, and its deployment job is SKIPPED.

## 4. Production D1 snapshot — SELECT only

- Database version: `production`; 24 application tables; region APAC.
- Applied migration head: 28, latest `0028_winrate_multiplier_contract.sql`. Main contains migrations 0029 and 0030, neither is applied to production.
- Row counts: users 4 (Admin 1, Member 3, Owner 0); sessions 3; `owner_guard` 0; legacy `wallets` 18; legacy `ledger` 0.
- Koin rows: `koin_accounts` 0; `koin_admin_operations` 0; `koin_ledger` 0; `koin_policy_versions` 0; `koin_policy_audit` 0; `koin_policy_batches` 0; `koin_rounds` 0. `koin_policy_control` has one singleton row with `is_paused=0`, but no effective Global policy exists.
- `koin_accounts.available_cents/reserved_cents` are the materialized balance source used by `accountSummary`; reserve/settlement triggers update these columns and append immutable ledger events. With no accounts, rounds or ledger rows, production end-to-end reconciliation is not proven.
- Table CHECK constraints contain BATCH_QUOTA fields, but active triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject it.
- Production `koin_rounds.symbol` CHECK permits only legacy `.vxc` symbols. Current main `validateRoundInput` accepts only `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`. Migration 0030 would add those symbols but is not applied.
- Active triggers constrain win profit to 85–95% and total return to 1.85x–1.95x. The authoritative ZIP requires 0.89–0.95 profit and 1.89x–1.95x total return.
- Stake trigger and source enforce 100–100,000 Koin; the active ZIP does not establish those hard bounds (it documents presets only).
- Migration 0029 seeds Global Winrate 50%, but that initial value is not specified in the 11 December authoritative ZIP. It is unapplied and must not be treated as an active product decision.
- Current D1 Time Travel bookmark read: `0000037a-00000000-00005142-7dfac9e1208e58b9178167f6ed4e1552`. No export or restore was run.

All database statements in this run were SELECT-only. `rows_written=0`; `changed_db=false`.

## 5. Current source and API map

- Main `src/index.js` blob: `10ba2752bc426e1678fba64361c849df13e9471e`; `src/koin-engine.js` blob: `a7f05d48dc95c113fa9651cf179af580cceb95d2`.
- Member Koin routes: `GET /api/koin/policy`, `GET /api/koin/account`, `POST/GET /api/koin/rounds`, `GET /api/koin/rounds/:id`, `GET /api/koin/ledger`. Account summary includes round totals/statistics; no separate `/api/koin/stats` route was found.
- Admin Koin routes: `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`, `POST /api/admin/koin/accounts/:id/provision`, `GET /api/admin/koin/accounts/:id`, `GET /api/admin/koin/audit`, `GET /api/admin/koin/batches`.
- Member queries bind `user.id` from the authenticated session; round detail additionally binds both round ID and `user.id`. Candidate PR #102 adds a real Wrangler/local-D1 A/B isolation test; it is not deployed.
- Current `resolvePolicy` hardcodes `PROBABILITY`; `insertPolicy` rejects `distributionMode`, `mode`, and `batchSize`; no batch allocator/order/remainder logic exists in the current source.
- Prior Run 219 recorded `/api/health` and `/api/config` as HTTP 200 with `KOIN_PREVIEW`, rounds disabled and Top Up disabled. This run could not revalidate those URLs: the web opener could not access them and the Cloudflare execution environment is restricted to Cloudflare API requests. Current live response is therefore **BELUM DIKETAHUI**; Run 219 remains the last-known HTTP observation.

## 6. CI and release controls

- Main commit `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, Actions run #1293: local full migration validation, `npm run check`, and `npm test` passed; 347 tests, 347 pass, 0 fail, 0 TODO. This main suite still asserts the non-authoritative BATCH_QUOTA-retired and 1.85x–1.95x contracts, so green CI is not active-ZIP acceptance.
- PR #102 exact head `14c772aa33959a35041bf8ea3dbd751465d10284`, Actions run #1328: full local migration validation and `npm run check && npm test` passed; 368 tests, 365 pass, 0 fail, 3 TODO. TODOs: BATCH_QUOTA isolation/order/remainder; payout 0.89–0.95 / total 1.89x–1.95x; stake-bound reconciliation. Owner bootstrap and A/B local-D1 integration subtests passed. Deploy job SKIPPED; review list empty.
- Main `.github/workflows/deploy.yml` runs validation on push/PR. Production deploy is limited to manual `workflow_dispatch` on `main`, with three explicit YES inputs plus exact audit HEAD containing `GATE0_DECISION: GO`, backup/restore PASS evidence and Worker rollback PASS evidence.
- Main `biner-gate0-production-restore.yml` still allows manual production export without an explicit boolean confirmation. PR #102 adds a preflight confirmation; candidate is unmerged. No production export or restore occurred.
- GitHub branch-protection API returned 403; repository rulesets API returned an empty list. Main branch protection therefore remains **BELUM DIKETAHUI**; do not infer it from the rulesets response.
- D1 Time Travel restore is destructive and overwrites the database in place; no restore rehearsal was run. Cloudflare docs: https://developers.cloudflare.com/d1/reference/time-travel/ (updated 8 Dec 2026).

## 7. Gate 0 decision

**NO-GO.** Critical blockers remain: Owner bootstrap/session/CSRF protection is not active in production; no Owner exists; BATCH_QUOTA is blocked by source and triggers; payout factor differs from the ZIP; canonical symbols fail the currently applied D1 CHECK; no Global policy or Koin account is present; source-to-deployment commit is unknown; restore/rollback acceptance and complete public visual comparison remain incomplete.

No public page, production Worker, production D1, balance, ledger, round, settlement, user, secret or deployment was changed.

 
## Run 231 follow-up — audit branch persistence

- Audit branch HEAD at first verification (before the follow-up appendix): `a27b4d260577faeaec7db3df49a4767a2a00d14a`. The follow-up appendix was committed as `151bf5e24ddfe2c9e1c9744992ea7a6dce215020`.
- Compare `main...audit/gate0-v11`: `diverged`, 2,926 commits ahead and 33 behind; 300 changed paths, all under `docs/`, with no non-doc paths.
- PR #60 is OPEN/DRAFT, base `main` at `38c5998dcdb11eb49f3b150d4f19836ef637239c`, `mergeable=false`, `mergeable_state=dirty`. Current audit HEAD has no pull_request/push workflow run or combined status.
- The existing branch was retained; no rebase, merge, main update, CI dispatch, deployment or runtime change was attempted.

 
### Final Run 231 branch verification

- Final pre-verification HEAD: `1415cf8f06962beb451cf114bc301cb56c9d0a4a`; PR #60 head matches. PR remains OPEN/DRAFT, base `main` at `38c5998dcdb11eb49f3b150d4f19836ef637239c`, mergeable false / dirty.
- Final compare after the Run 231 documentation commits: `main...audit/gate0-v11` is `diverged`, 2,934 commits ahead and 33 behind; 300 changed paths, zero non-documentation paths.
- No exact-head pull_request/push workflow run or combined status exists for the final audit HEAD. No rebase, merge, main update or deployment was performed.
