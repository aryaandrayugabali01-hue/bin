# Run 279 — Owner/Koin session review and active-ZIP outcome contract verification

Timestamp: 2026-12-17T22:25:51+07:00 (Asia/Jakarta)

## Authority and identity

- Authoritative file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP CRC/integrity: PASS. Archive has 65 file entries including `MANIFEST.json`; the manifest declares 64 files excluding itself, and all 64 SHA-256 entries verify.
- Active authority checked: root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`.
- Repository: `aryaandrayugabali01-hue/bin`.
- Main at check: `52880de973c59bb2e2f6832b79fca4edd250e80f`.
- Audit branch at check start: `audit/gate0-v11` at `9f12367efb91f975d3834b0b055afb70ccc6c212`.
- Worker: `biner`, version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b)), 100% traffic; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: production metadata + SELECT-only D1 inspection; no D1 writes, no Worker mutation/deploy.

## Owner bootstrap and Koin Admin session

Current main source:
- `src/index.js` blob `d9a57aa97624032c18282cc5058f334c56f10b8d`.
- `currentUser()` checks Owner sessions against `owner_guard` and exactly one Owner identity (around lines 82–99).
- First bootstrap accepts the authenticated Member session when no Owner cookie exists, validates `BINER_BOOTSTRAP_KEY`, and batches guard insertion, role promotion, Owner session creation, audit and Member-session revocation (around lines 800–900).
- Main source contains this correction; deployed Worker v89 predates it.

Live Worker metadata:
- Secret-name inventory only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Production D1 counts: active Owner 0; `owner_guard` rows 0; active Admin 1; active Member 3; sessions 3.
- Therefore production Owner bootstrap remains NO-GO until the existing Worker release path and required binding custody are resolved.

PR #106:
- URL: https://github.com/aryaandrayugabali01-hue/bin/pull/106
- Base: main `52880de973c59bb2e2f6832b79fca4edd250e80f`.
- Current head: `f58488b1a4a72fd44190e2e11cef0e393114cf99`; OPEN, unmerged, mergeable; 3 commits, 2 files.
- Patch changes only `src/index.js` and `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`. The new helper accepts a valid Admin session first, then falls back to a guard-valid Owner session only for `/api/admin/koin/*`. `handleKoinRequest()` still enforces role `admin|owner`; Member Koin routes require role `user`.
- Regression assertions: Member Koin account GET = 200; Owner session Admin Koin overview = 200; Member session Admin Koin overview = 401.
- Exact-head CI run 50054849405: validate SUCCESS; isolated full D1 migration history SUCCESS; `npm run check` SUCCESS; `npm test` 358/358 PASS, 0 failures/skips/TODO; production deploy job SKIPPED.
- Main CI run 50046923240: validate SUCCESS; production deploy job SKIPPED.
- Formal review submissions: 0. The existing Codex code-review comment references older commit `0fb2a17`, not current head.
- Fresh Codex security review requested on current head via PR comment 7810838106 at 2026-12-17T15:24:27Z. Result is pending at this checkpoint.

## Outcome / Admin Winrate contract

Authoritative ZIP:
- `README.md` lines 119, 133, 151, 172–176: winning factor is 0.89–0.95 inclusive in 0.01 steps; both `PROBABILITY` and `BATCH_QUOTA` are required; GLOBAL and each PER_USER batch must be isolated, server-randomized, and audited.
- `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 40–53 confirms the two modes and isolated batches.

Current main:
- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`.
- `resolvePolicy()` hardcodes `distributionMode: 'PROBABILITY'` and `batchSize: null` (around lines 114–139).
- Settlement constants allow 85–95% profit / 1.85x–1.95x total return (around lines 173–193).
- `insertPolicy()` rejects `distributionMode`, `mode`, and `batchSize`, then writes PROBABILITY only (around lines 338–354).
- `tests/koin-engine.test.mjs` blob `c960690b375eb61b1928d817b29ac9bee36fa165`, lines 70–85 asserts 85–95%; lines 275–281 explicitly assert BATCH_QUOTA retired. These tests are green but conflict with the active ZIP.
- Production D1 has 19 Koin triggers. Applied migration history ends at `0028_winrate_multiplier_contract.sql`; migration 0030 is not applied.
- Production triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA and batch identifiers. Settlement trigger permits 85–95%, including 85–88%, which the active ZIP forbids.
- Production `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_batches`, and `koin_policy_audit` are empty. `koin_policy_control` has one control row. Legacy `wallets` contains 18 rows.
- Production migration history has 28 applied migrations; no migration was run in this execution.

## Public baseline probe

Web retrieval was attempted for:
- https://biner.my.id/
- https://biner.my.id/privacy
- https://biner.my.id/terms

All three requests returned an internal retrieval error; no HTTP status, screenshot, or new visual hash is claimed. Existing approved/public evidence remains the previous audit record. No public page was changed.

## Production read-only evidence

D1 table inventory: 24 application tables. Koin/Owner SELECT aggregates:
- owner_guard 0; active Owner 0; active Admin 1; active Member 3; sessions 3.
- Koin accounts 0; Admin operations 0; ledger 0; rounds 0; policy versions 0; batches 0; policy audit 0; policy-control rows 1.
- Legacy wallets 18.
- Latest applied migration 0028; 19 Koin triggers.
- Every D1 Studio query reported `rowsWritten=0`.

## Decision and change boundary

Gate 0 remains **NO-GO**. The PR #106 fix is isolated to a feature branch and passes CI, but it is not merged, formally reviewed, or deployed. Production Owner readiness is blocked by absent Owner bindings and zero Owner/guard rows. The outcome engine and production schema conflict with the active ZIP on BATCH_QUOTA and payout range. Public baseline retrieval is still incomplete.

Changed this run:
- Read-only inspection of package, GitHub, Worker metadata, and D1.
- One PR comment requesting a fresh security review of PR #106 current HEAD.
- Audit documentation only.

Not changed:
- Public/auth pages, production Worker/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, and secret values.

Next exact task: `G0-RUN280-RECHECK-PR106-SECURITY-REVIEW-AND-OWNER-BOOTSTRAP-EXACT-HEAD-QA; CONTINUE-INDEPENDENT-GATE0-CHECKS-WHILE-REVIEW-PENDING`.

## Addendum — direct active Worker v89 bundle inspection (2026-12-17T22:28:56+07:00)

Cloudflare GET `/accounts/{account_id}/workers/scripts/biner/content/v2` returned the active deployed script bundle. The `index.js` module is 1,204,895 characters; active script etag is `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.

Direct source facts from the deployed bundle:
- `currentUser()` checks only session token hash, expiry, and active user status; no `owner_guard` predicate and no exactly-one-Owner check.
- Route dispatcher maps `/api/admin/*` to `biner_admin_session` and `/api/owner/*` to `biner_owner_session`; no `requireKoinAdminUser` Owner fallback exists. The Koin handler accepts `admin|owner`, so an Owner cookie cannot reach the Admin Koin handler through this dispatcher.
- `/api/owner/bootstrap` is dispatched through the Owner session before the handler. The handler then checks `BINER_BOOTSTRAP_KEY`, inserts `owner_guard`, updates the user role, and writes audit as separate D1 operations; it is not the current-main Member-first atomic bootstrap. The active binding inventory lacks `BINER_BOOTSTRAP_KEY`, so the bootstrap cannot complete.
- Active bundle contains no `Sec-Fetch-Site`, `CROSS_ORIGIN_FORBIDDEN`, or `Origin` guard tokens. The current main source does contain a mutation guard at `src/index.js:581–588`; source-level test `tests/gate0-owner-guard-source.test.mjs:11–12` and runtime test `tests/owner-bootstrap-wrangler-d1.integration.test.mjs:384–407` cover cross-origin and same-site sibling-origin rejection. These protections are not in Worker v89.
- Deployed Koin policy resolver sets `distributionMode: "PROBABILITY"` and `batchSize: null`; the bundle contains no `BATCH_QUOTA`.
- Deployed payout constants are 85–95%, not the ZIP's 89–95%.
- Deployed Member quote UI still contains `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, and `ETHUSD.vxc`.

This direct deployed-bundle inspection supersedes any inference based only on deployment dates: production v89 itself lacks the current-main Owner guard, first-bootstrap flow, Origin/Fetch-Metadata mutation guard, Koin Owner fallback, canonical market symbols, BATCH_QUOTA, and 89–95% payout contract. No source was uploaded and no deployment was performed.

## Addendum — exact-head review and main Owner regression evidence (2026-12-17T22:30:02+07:00)

- PR #106 Codex code-review summary now shows **completed with no findings** for exact head `f58488b1a4a72fd44190e2e11cef0e393114cf99`; `has_any_findings=false`, `has_unresolved_findings=false`. This is a code review, not a formal GitHub review. Formal review submissions remain 0; the separate `security_review` field remains null.
- PR #106 remains OPEN and unmerged. The Owner Koin session fallback is not in production.
- Main CI run 50046923240 log confirms `npm run check && npm test`, full local D1 migration history, and Owner regression tests: audit in atomic batch; Owner session requires exact `owner_guard`; first bootstrap selects Member session when no Owner cookie; guard/role/session/audit are batched; singleton drift is rejected; real Wrangler + isolated local D1 bootstrap/recovery passes. Total 358/358, 0 failures.
- Exact-head PR CI run 50054849405 also passes 358/358 and its deployment job is SKIPPED.
- Gate 0 remains NO-GO because the active Worker v89 source is materially behind main and production binding/Owner readiness remains unresolved.

## Addendum — Member A/B ownership audit (2026-12-17T22:39:23+07:00)

Current main source:
- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`, lines 517–548: Admin Koin APIs require `admin|owner`; Member Koin APIs require role `user`.
- Member account summary, round list, detail, statistics, and ledger bind `user.id` from the authenticated session. Round detail SQL is `WHERE id=? AND user_id=?` (around lines 311–327). The `PER_USER` policy target is accepted only in the Admin handler.
- `src/index.js` blob `d9a57aa97624032c18282cc5058f334c56f10b8d`, lines 754–804: profile update/password use `WHERE id=?` with session `user.id`; notifications GET/mark-all/mark-one use `user_id=?` and mark-one uses `id=? AND user_id=?`.
- `tests/koin-engine.test.mjs` blob `c960690b375eb61b1928d817b29ac9bee36fa165`, lines 213–222: Member B requesting Member A's round returns 404 `ROUND_NOT_FOUND` and SQL is bound to Member B.
- `tests/notifications-runtime.test.mjs` blob `3d11c0b4edf99eafdb81a9b22d8d26c63e61d354`, lines 124–134: Member A can mark own notification; attempting another account's notification returns 404 and leaves the other account unread.
- `tests/role-isolation.test.mjs` blob `bc36d9f34679830f0c2a7054faf8ba4f468c5540` checks role-cookie cross-portal rejection.
- Active Worker v89 bundle also contains 11 `WHERE user_id=?` predicates, 4 `WHERE id=? AND user_id=?` predicates, and the Member-role gate. This is source-level evidence for the deployed Koin/notification ownership filters.

Coverage remains PARTIAL: there are no explicit A/B regression tests found for Koin account/balance, round list, ledger, aggregate statistics, or profile update/password. Notifications and round detail have explicit cross-user tests. Owner guard/bootstrap, Koin Owner-session routing, and Origin/Fetch-Metadata protection remain missing from deployed v89.
