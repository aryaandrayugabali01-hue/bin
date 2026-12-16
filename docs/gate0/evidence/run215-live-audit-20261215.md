# Gate 0 Run 215 — live production evidence

**Captured:** 2026-12-15T19:44:28+07:00 (Asia/Jakarta).  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP SHA-256 matches; root manifest declares 64 files excluding itself and all 64 SHA-256 entries verified. README root and active 00_PANDUAN documents were re-opened. The package is a documentation/mockup specification, not a source-code/deployment package.

## Repository and release identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` (commit changes only `docs/BINER_EXECUTION_STATE.md`).
- Audit branch before this evidence update: `eff7ad42ac64d5a261e5dea397af27403dc3a06d`.
- PR #102: OPEN, mergeable, candidate commit `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6`; 0 submitted reviews and no requested reviewer. Main branch protection API reports `protected=false`.
- Actions run #1312 / `49536062328`: SUCCESS. The `validate` job passed source validation, npm check, 30-migration isolated local D1 application and 361 tests; the existing Worker deploy job was SKIPPED. This run does not prove production deployment or production schema compatibility.

## Active Cloudflare resources

- Worker: `biner`, version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Deployment timestamp: `2026-12-15T04:30:16.168586Z`.
- Runtime: compatibility date `2026-11-16`, `nodejs_compat`, handlers `fetch` and `scheduled`; cron `* * * * *`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names observed (values not read): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent from version 89 bindings.

## Production D1 read-only snapshot

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 tables, 438,272 bytes, APAC.
- Applied migrations: **28**, latest `0028_winrate_multiplier_contract.sql`. Migrations 0029 and 0030 exist on main but are not applied to production.
- Time Travel bookmark: `00000375-00000000-00005142-24dd86e852365b565f0c3cfb177be6e1`.
- Rows: `owner_guard=0`, owner users=0, `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_policy_audit=0`. Legacy `wallets=18`.
- Balance model in source/schema: materialized `koin_accounts.available_cents/reserved_cents`; append-only `koin_ledger` records deltas and post-event balances. `koin_round_validate_reservation` checks available funds before insert; `koin_round_reserve_stake` moves available to reserved and appends a ledger event. RUNNING→SETTLED is guarded by `koin_round_validate_settlement`; `koin_round_apply_settlement` updates account balances and writes one settlement ledger event in the same D1 statement. Ledger UPDATE/DELETE triggers abort. This is source/schema evidence only; no Koin data exists to reconcile.
- Production read-only metadata: `rows_written=0`; `changed_db=false`.

## Runtime API observations (unauthenticated GET only)

- `GET /api/health`: HTTP 200, `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=READY`, `adminWinrate=NOT_CONFIGURED`.
- `GET /api/config`: HTTP 200, `initialProvisioning=0`, `provisioning=ADMIN_MANUAL`, `rounds.enabled=false`, durations 15/30/45/60/300 seconds, Global Winrate NOT_CONFIGURED, Per User AVAILABLE, payout multiplier 1.85–1.95, stake limits 100–100,000 Koin. The active ZIP does not specify a 100–100,000 stake bound or a 50% initial Global default.
- `GET /api/koin/policy`, `/api/koin/rounds`, `/api/koin/ledger`, `/api/admin/koin/overview`, and `/api/owner/system` without a session returned HTTP 401. This verifies unauthenticated denial only, not cross-account A/B isolation.
- `GET /api/market`: HTTP 200, live Kraken snapshot for PAXG/BTC/ETH/BNB/SOL/XRP/USDT. It is a legacy public ticker endpoint; PAXG is not direct XAU/USD and EUR/USD is absent. Koin Arena does not consume this endpoint.

## Contract drift against the authoritative ZIP

- ZIP requires both `PROBABILITY` and `BATCH_QUOTA`; production `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject BATCH_QUOTA. Main `src/koin-engine.js` hardcodes PROBABILITY; batch allocation/order randomizer/partial accounting is absent.
- ZIP payout factor is 0.89–0.95 (total 1.89–1.95). Production triggers, main engine, and `migrations/0028` enforce 0.85–0.95 (total 1.85–1.95).
- Main `src/koin-engine.js` and migration 0026 impose 100–100,000 Koin per round; no such min/max is set by the active ZIP. Treat as unapproved/unknown.
- Main migration 0029 seeds Global Winrate 50%; the active ZIP does not define an initial percentage. Do not treat that migration as authorized by this package.
- Main migration 0030 adds canonical reference symbols but production D1 still has the legacy `.vxc` symbol constraint. Migration 0030 still reinstalls probability-only and 1.85–1.95 payout triggers; it does not close the BATCH_QUOTA/payout drift.
- Main `src/koin-engine.js` stores server-generated `planned_outcome`, immutable policy snapshot and uses conditional RUNNING→SETTLED updates. Scheduled recovery retries due RUNNING rounds. Separate PENDING/PROCESSING/ERROR/RECONCILIATION state records are not present; failed settlement remains RUNNING for a later cron retry.
- The current main source has Global/Per User resolution, Global pause precedence, idempotency and immutable policy/ledger triggers. These capabilities do not make the incompatible distribution/payout contract acceptable.

## Owner/security status

- Main `currentUser()` validates the session and active user but does not enforce the singleton `owner_guard`. Main Owner bootstrap uses separate guard insert, role promotion and audit statements rather than one atomic batch.
- PR #102 candidate adds Owner guard enforcement and atomic bootstrap/session/audit flow, but remains OPEN with zero reviews and is not deployed.
- No Owner user/guard exists in production and Owner bootstrap secret bindings are absent.
- Source uses the authenticated session user ID for Member round/account/ledger queries; round detail lookup includes both round ID and session user ID. Admin/Owner Koin routes require Admin/Owner role. A/B cross-account tests remain unverified because no QA Member accounts or Koin accounts exist.

## Public baseline

- Browser: HeadlessChrome `159.0.8154.59`, DPR 1; current viewport captures are full-page JPEG quality 60. Historical baseline browser was Chrome 152; current is Chrome 159, so pixel comparison is indicative, not exact-engine equivalence.
- 40 routes/assets checked: 38 final HTTP 200, 1 HTTP 404, 1 HTTP 410. /favicon.svg returned a 301 redirect and its target returned 200. All 22 enumerated static assets returned 200.
- Screenshots and route evidence are under `docs/gate0/evidence/public/run215-20261215/`.
- `src/public-shell.js`, `src/legal-pages.js`, and static asset modules are byte-identical to the 2026-12-11 baseline commit. `publicLandingView`, `publicLandingMarketCard`, and hero carousel functions in `src/ui.js` are byte-identical; `src/index.js` and the full `src/ui.js` changed for backend/Member work, but the public landing blocks are unchanged.
- Current root meta description still uses legacy “digital asset wallet and trading platform” language. Public pages remain frozen; no change made.
- Login-entry screenshots are unauthenticated only. Positive MOU signing flow and authenticated Admin/Owner views remain unverified.

### Screenshot hashes and RGB comparison

Pixel diff columns are normalized RGB MAE / percentage of pixels with any channel difference >24 / PSNR dB. Exact legal-page equality is shown as 0 / 0 / exact.

| Capture | Viewport | SHA-256 | Pixel diff |
|---|---:|---|---|
| home-360 | 360×800 | 8a4e382def19aa38e22fcff6a959b985688888ff87c1a3fddd4bdbdda3764487 | 0.003038 / 0.95% / 30.02 |
| home-390 | 390×844 | dd5cc3b3d91674769bb6ac3916f0609177a0746448ce4bad08e9fa2b3edc8f77 | 0.003028 / 0.949% / 29.97 |
| home-430 | 430×932 | cd5d4cebb256b63d20ac75312d03b961453ffea7dd9f267f33c740c5df99a35b | 0.003038 / 0.913% / 29.79 |
| home-desktop-1440 | 1440×1000 | 621362f8150b04fbe2d554f090e09cd9397879d65227c1368a13a3ab5d45aa76 | 0.002086 / 0.602% / 31.33 |
| privacy-390 | 390×844 | 58378dec7ab603aafcae8493cb3caaae8fe6cc0874f23118b69cf7f2e098cc70 | 0 / 0% / exact |
| terms-390 | 390×844 | 6c66db46d896c3d2d2cce75c4a2a9e5e5f4859a262dff47f9594ffb8161de295 | 0 / 0% / exact |
| admin-login-390 | 390×844 | 8df8fd3c3314ba3549d792234670f11c6137d61ef8b836b7014448e32a6c5735 | new baseline |
| owner-login-390 | 390×844 | d1bd91e8b8e6ea01560e0627269c3a1d5f6a1ab39b64e94b3eb00d9e9f3eec6d | new baseline |

## Change declaration

No public page, production Worker, production D1, balance, ledger, round, settlement, user, or secret was changed. All production database access was SELECT-only; no migration, DML, DDL, provisioning or deployment was performed. Gate 0 remains NO-GO.
