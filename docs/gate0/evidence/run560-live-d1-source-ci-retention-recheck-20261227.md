# Run 560 — live D1, source, CI and release-gate recheck

**Timestamp:** 2026-12-27T22:23:45+07:00 (Asia/Jakarta)  
**Task:** `G0-560-LIVE-D1-SCHEMA-OWNER-POLICY-MARKET-CI-RECHECK-001`

## Authority package

- Reopened Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Archive: 65 files total; embedded manifest declares 64 non-manifest files. All 64 entries, byte sizes and SHA-256 values verified; zero mismatch.
- Read root README, Master Plan, product decision, 11 December revision notes, Admin Winrate specification and Gate 0 checklist. The 19 December BOS clarification and 15 December amendment remain the only later scoped overrides. ZIP remains immutable.

## Repository and CI

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`, HEAD `efb1069a4dbba65e12cb0a5980cffa8fb3a08a2e`; PR #60 remains open/unmerged.
- Exact audit-branch Push CI #4410 (`52124182260`) and PR CI #4411 (`52124186870`) both SUCCESS. Both ran source packing, dependency install, full migration history on isolated local D1, `npm run check` and `npm test`; each test log reports **440 tests, 440 passed, 0 failed**. Production deployment job was SKIPPED.
- Unified candidate PR #166 exact-head Push/PR CI #4408/#4409 passed **553/553**; snapshot restore/rollback workflow #797 (`52123867050`) also passed on candidate HEAD `44bf7548d1d6492758b87893ba74bd7149129869`. This is QA-only evidence. PR #166 remains DRAFT and contains active Dipay/QRIS Top Up, IDR conversion and a 12-symbol catalog, so it conflicts with current BOS authority and is not a merge/release candidate.
- PR #170 remains DRAFT/open at `df60c3abf188a8b2c44da5e7860452c911e9b695`; no formal reviews are recorded. PR #171 remains DRAFT/open. No PR was merged.

## Cloudflare production identity

- Worker: `biner`, version **89**, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**, deployed `2026-12-15T04:30:16Z`.
- Worker settings binding names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY`. Secret values were not accessed.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Production D1 — SELECT-only

The live D1 query batch inspected migration history, role/status aggregates, Koin table counts, policy control and relevant trigger definitions. Every successful query reported `rows_written=0` and `changed_db=false`.

- Latest applied migration: **0028** (`0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`). Migrations 0030–0033 are not live.
- Users: 15 total; 1 Admin/CLOSED, 3 Member/ACTIVE, 11 Member/CLOSED. Owner count: 0. `owner_guard`: 0 rows.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: each 0 rows. `koin_policy_control`: 1 row; its semantic state was not queried.
- Live `koin_rounds` symbol CHECK still contains legacy `.vxc` symbols, not the four canonical references. Migration 0030 in current main adds the canonical symbol contract.
- Live stake trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). Migration 0032 changes the new-round ceiling to 5,000,000 cents (50,000.00 Koin).
- Live round insert trigger rejects non-PROBABILITY and batch-linked rounds; live policy insert trigger rejects BATCH_QUOTA configuration. However, `koin_policy_batches` still exists and the live trigger inventory contains only its no-delete guard, not the 0033 retired INSERT/UPDATE guards. Migration 0033 is required to close those table write paths.
- Settlement trigger encodes the 85–95 profit-component range and 1.85x–1.95x total return. No production Koin account, round or policy records exist.

## Current-main source audit (not production parity)

- `src/koin-engine.js` maps outcome distribution to PROBABILITY, accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`, and validates 100.00–50,000.00 Koin. Its current implementation chooses a 85–95 integer profit component in `settleDueRounds`; this is a current-main implementation observation, not a new product rule. The 19 December product clarification leaves sampling distribution and factor-lock timing unspecified.
- `src/market-data.js` still maps the legacy PAXG/BTC/ETH/BNB/SOL/XRP catalog and intervals 1m/5m/15m/1H/4H/1D/1W/1M. It does not provide the required four-symbol Market Reference contract (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD) with the required 30m interval. Market Reference acceptance remains NO-GO; it is not an outcome source.
- Main migration files 0030, 0031, 0032 and 0033 exist. Migration 0031 seeds Global 50.00% only when an active Admin/Owner actor exists. Production currently has no active Admin and no Owner, so the seed has not been applied.

## Public baseline and backup

- Latest valid screenshot capture remains Run 557: 48/48 HTTP 200 screenshots across 12 routes × 2 hosts × 2 viewports, with SHA-256 manifests. Same-viewport comparison is only qualitative for the root route; per-route comparison and complete public API/asset route matrix remain open. Browser Rendering retry cooldown is still active; no new capture was attempted.
- Frozen public metadata/legal copy still contains legacy wallet/trading/deposit/withdrawal wording. Public pages were not changed.
- Cloudflare subscription lookup was retried and returned HTTP 403 / error 10000 because the connection lacks `billing:read`. Actual account plan and retention are **BELUM DIKETAHUI**. Official D1 docs state Time Travel retention is 7 days on Workers Free and 30 days on Workers Paid: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/d1/platform/limits/ (updated 2026-12-23). A Time Travel bookmark was previously observed; this run did not restore or mutate production.

## Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical blockers remain: production D1 migration parity (0028 vs 0030–0033), 100,000 Koin production cap, legacy symbol CHECK, incomplete batch-table retirement guards, no Owner credentials/bindings or Owner row, no active Admin for Global seed, no production Koin accounts/policies, incomplete four-symbol market feed/provider acceptance, partial public visual/API-asset baseline and legacy public wording, backup retention plan unknown, and missing independent formal security review.

## Safety statement

- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged; SELECT-only, `rows_written=0`, `changed_db=false`.
- Balances, ledger, rounds, settlements, users, credentials, bindings and secrets: unchanged.
- No migration, DDL, DML, provisioning, payment, deployment or traffic change.
- Local repository clone/test was not available because container DNS could not resolve `github.com`; exact-head GitHub Actions CI above supplies the test evidence.

**Next exact task:** `G0-561-MARKET-REFERENCE-FOUR-SYMBOL-PROVIDER-FRESHNESS-AND-LICENSING-AUDIT-001` — close the canonical four-symbol/1m,5m,15m,30m,1H provider mapping, timestamp/freshness, stale/disconnect/error fallback and licensing/entitlement evidence using QA/read-only probes. Gate 0 remains NO-GO until all critical items are evidenced.
