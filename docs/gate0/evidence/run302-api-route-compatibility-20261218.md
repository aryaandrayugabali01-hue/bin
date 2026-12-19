# Run 302 — API Route Compatibility Audit

**Timestamp:** 2026-12-18T19:25:30+07:00  
**Task:** `G0-API-ROUTE-COMPATIBILITY-066` — partial closure  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package verification:** exact SHA-256 match; `unzip -t` PASS; root README, Master Plan, Product Decisions, 11 Dec revision notes, and Admin Winrate specification reopened.

## 1. Baseline identity and current resources

- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`.
- Audit branch: `audit/gate0-v11`, pre-run HEAD `c8d005dd481392517d0f8a1cb5594c7dc50844bd`; open PR #60 targets main.
- Current main is 30 commits ahead and 0 behind the exact deployed source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Production Worker: `biner`, version v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Production Worker settings: compatibility date `2026-11-16`; D1 binding `DB` points to `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Only binding names were recorded. Existing secret binding names include `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no Owner/bootstrap binding names were present. Secret values were not retrieved or printed.
- Production D1 name: `biner-db`; UUID above.

## 2. Deployed source versus current main

Cloudflare Worker v89 source map was retrieved read-only. The embedded source map contains nine original source modules: public shell, UI, legal pages, market data, three static asset modules, Koin engine, and index. Module SHA-256 values recorded from this retrieval:

| Module | SHA-256 |
|---|---|
| `src/index.js` | `364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e` |
| `src/koin-engine.js` | `9b95404287d9ee2d05014cb500f4bd05b1ac3044670bd1320c84ed85c7caeca6` |
| `src/ui.js` | `a0caf5218af84c013db043abb1c751a23fc037789f2fd0542edabccf8d312e41` |
| `src/market-data.js` | `dbc4c28261631fda1a93ac6fb58d2c1f27a64cd1ffbe45ccd3cfe423671e838c` |

Prior source-map provenance evidence records all 9/9 deployed modules matching commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. This run independently re-read the deployed v89 source map and compared current-main route source.

### Route/session dispatcher delta

**Deployed v89** selects a single cookie by URL prefix:
- `/api/admin/*` → `biner_admin_session`
- `/api/owner/*` → `biner_owner_session`
- all other authenticated APIs → `biner_session`

It then calls `requireUser` and passes the resolved user to `handleKoinRequest`. Consequences:
- `/api/admin/koin/*` accepts only an Admin session at the dispatcher; Owner session is not selected.
- `POST /api/owner/bootstrap` is treated as an Owner-only route and requires an existing Owner session. With zero Owner rows, first claim cannot enter the bootstrap handler.

**Current main** adds two dispatch exceptions in `src/index.js`:
- `isKoinAdminApi` calls `requireKoinAdminUser`, which checks Admin then Owner session and lets either authorized role reach Admin Koin routes.
- `POST /api/owner/bootstrap` uses a Member session for first claim unless an Owner cookie is already present; the handler validates the paired Owner credential configuration, 256-bit bootstrap-key format, dual rate limit, constant-time key comparison, and singleton Owner/guard state.

Source references:
- [main dispatcher, lines 751–761](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/index.js#L751-L761)
- [main Owner bootstrap, lines 817–860](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/index.js#L817-L860)
- [deployed-source commit dispatcher](https://github.com/aryaandrayugabali01-hue/bin/blob/2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f/src/index.js)

This is a material auth/session compatibility delta, not a public-page change.

## 3. Koin route and response contract map

Current main `src/koin-engine.js` and deployed v89 source map expose the following route families. The Koin engine file has one line-level change between deployed source commit and main in this comparison: the accepted symbol allowlist changed from legacy `.vxc` symbols to the four canonical symbols.

### Member session

| Method | Route | Response / side effect |
|---|---|---|
| GET | `/api/koin/policy` | `{ok, configured, paused, policy}`; policy includes scope/source, effective winrate, policy versions and effective time. |
| GET | `/api/koin/account` | `{ok, account, rounds:{total,active,finished,wins,losses,winrate}}`; calls `settleDueRounds` before reading. |
| POST | `/api/koin/rounds` | Requires `Idempotency-Key`; accepted request returns HTTP 201 `{ok, round, account}`. Same key/payload replays existing round; changed payload returns 409. |
| GET | `/api/koin/rounds?status=all|active|finished` | `{ok, rounds:[publicRound]}`; calls `settleDueRounds` before reading. |
| GET | `/api/koin/rounds/:uuid` | `{ok, round}`, SQL owner filter `id=? AND user_id=?`; calls `settleDueRounds` before reading. |
| GET | `/api/koin/ledger?limit=1..100` | `{ok, ledger:[...]}`; calls `settleDueRounds` before reading. |

No separate `/api/koin/stats` or `/api/koin/history` endpoint exists in the inspected handler. Account statistics are embedded in `/api/koin/account`; history uses the rounds list.

### Admin/Owner session

| Method | Route |
|---|---|
| GET | `/api/admin/koin/overview` |
| GET | `/api/admin/koin/policies` |
| POST | `/api/admin/koin/policies/global` |
| POST | `/api/admin/koin/policies/per-user` |
| POST | `/api/admin/koin/pause` |
| POST | `/api/admin/koin/accounts/:uuid/provision` |
| GET | `/api/admin/koin/accounts/:uuid` |
| GET | `/api/admin/koin/audit` |
| GET | `/api/admin/koin/batches` |

There is **no POST batch creation/allocation route**. The batches endpoint is read-only.

### Existing profile, notification and auth routes

- `GET /api/auth/me`
- `PATCH /api/profile`
- `POST /api/profile/password`
- `GET /api/notifications`
- `POST /api/notifications`
- Member register/login/logout; Google OIDC start/callback; Admin login/logout; Owner login/logout; Owner bootstrap.

Member Koin queries bind the owner from the server-resolved session `user.id`; client-supplied `user_id` is not the owner selector. Round detail also filters by both round ID and session user ID. Existing A/B source tests cover core Koin account, round-list and ledger paths. No production A/B test was possible because production has no provisioned Koin accounts.

## 4. Critical current-main/API/data incompatibilities

1. **Canonical symbol schema not yet applied to production.** Main `src/koin-engine.js` validates `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`. Production D1 `koin_rounds.symbol` still checks legacy values `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. Production has only 28 applied migrations; migration 0030 that rebuilds the canonical symbol constraint is not applied. A current-main deployment against the present production schema would fail round inserts for canonical symbols until the approved schema/release gate is met.
2. **BATCH_QUOTA is not operational.** Current-main `startRound` writes `distribution_mode='PROBABILITY'` and snapshots only PROBABILITY. `insertPolicy` rejects `distributionMode`, `mode`, and `batchSize` as `UNSUPPORTED_POLICY_FIELD`. Only GET `/api/admin/koin/batches` exists. Production D1 trigger `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy; `koin_round_probability_only` rejects BATCH_QUOTA rounds.
3. **Payout contract remains incompatible.** Current main and production trigger snapshots enforce profit percent 85–95 and total multiplier 1.85x–1.95x. The active ZIP requires profit factor 0.89–0.95 (89–95%) and total award = stake + profit. Current UI confirmation still displays 1.85x–1.95x.
4. **GET route side effects conflict with recovery acceptance.** Member account, rounds list/detail, ledger, and Admin overview call `settleDueRounds`; the scheduled Worker handler also settles due rounds. This means GET reads can cause D1 settlement writes. The active ZIP requires technical pending/timeout/disconnect/restart/reconciliation to be recovered from the server record without automatic outcome/refund. No production technical-state recovery proof exists.
5. **Member UI is not deployed.** Current-main `src/ui.js` calls `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, `/api/koin/ledger`, and POST `/api/koin/rounds`. Deployed v89 `src/ui.js` source map has no Member `/api/koin/*` call sites; its visible Koin API references are Admin calls. Current-main UI is therefore not evidence of live production Member integration.

Source references:
- [main Koin validation/create](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/koin-engine.js#L185-L282)
- [main Member routes](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/koin-engine.js#L283-L330)
- [main Admin policy routes](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/koin-engine.js#L335-L435)
- [main Member API loader and submit](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/ui.js#L4900-L5030)
- [migration 0030](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/migrations/0030_koin_canonical_market_reference_symbols.sql)

## 5. Production D1 read-only verification

Database binding `DB` → `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

Read-only queries executed:
- `SELECT name, sql FROM sqlite_master WHERE type='table' ORDER BY name`
- `SELECT name, sql FROM sqlite_master WHERE type='trigger' ORDER BY name`
- Count-only SELECT over `d1_migrations`, `users`, `owner_guard`, `koin_accounts`, `koin_rounds`, `koin_ledger`, `koin_policy_versions`, and `koin_policy_batches`.

Results:
- Applied migrations: 28; max migration ID: 28.
- Owner count: 0; owner_guard count: 0.
- Koin accounts: 0; rounds: 0; ledger rows: 0; policy rows: 0; batch rows: 0.
- Production trigger definitions confirm PROBABILITY-only policy/round admission and 1.85x–1.95x total multiplier validation.
- D1 query metadata: `rows_written=0`; `changed_db=false`. No DDL/DML/migration ran.

## 6. Live route smoke attempt

- Direct web open of `/`, `/privacy`, `/terms`, `/api/health`, `/api/config`, `/api/market`, `/api/auth/me`, `/api/admin/login`, and `/api/owner/login` returned “URL is not accessible via this tool”; no HTTP status is claimed from that attempt.
- Cloudflare Browser Rendering `POST /browser-rendering/content` was attempted for the same route set. The first request returned HTTP 429 `Rate limit exceeded`; the connector blocked subsequent requests and reported a 41,491-second cooldown. No retry was sent.
- Therefore this run has no fresh live HTTP smoke status. Prior telemetry is historical evidence only and is not promoted to a current-run result.

## 7. CI and impact

- Main CI run #1779 (`50277591559`) on main HEAD `3999a6d`: SUCCESS; deployment job was skipped.
- Audit PR #60 run #1830 (`50288210612`) on audit HEAD `c8d005d`: SUCCESS; this run's changes are documentation-only.
- No source code, tests, workflow, public/auth page, Worker deployment, D1 schema/data, balance, ledger, round, settlement, user, session, credential, or secret was changed.

## 8. Gate decision and next task

**Task 066: PARTIAL / NO-GO.** Route and session differences are source-verified; current-main route contracts are mapped. Full live HTTP smoke remains blocked by Browser Rendering rate limit, external headerless consumers remain BELUM DIKETAHUI, production Owner/bootstrap is not provisioned, and API/data contract mismatches remain critical.

**Overall Gate 0: NO-GO.** Do not begin functional round/ledger/schema/data phases.

**Next exact task:** `G0-API-ERROR-RETRY-CONTRACT-067` — complete the route/method/error/retry matrix from current main and deployed v89, inspect method-not-allowed/unknown-path behavior and Koin rate-limit coverage, and add source-level regression evidence without calling side-effecting production GET routes.


### CI exact-head clarification

- The last observed audit PR workflow run #1830 succeeded on the **previous** audit head `c8d005dd481392517d0f8a1cb5594c7dc50844bd`.
- This run's documentation commits advanced the audit branch to `f3b01d0fd4bd0cf27dbbcac2787ece1d521f525d`. The Actions API did not report a workflow run on this exact new head at verification time. Exact-head CI is therefore **BELUM DIKETAHUI / pending**, not PASS.
- Main CI #1779 remains SUCCESS on main HEAD `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`; deployment was skipped.
