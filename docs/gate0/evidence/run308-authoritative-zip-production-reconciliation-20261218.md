# Run 308 — authoritative ZIP and live production reconciliation

**Audit timestamp:** 2026-12-18T22:24:00+07:00 (2026-12-18T15:24:00Z)  
**Mode:** authoritative package verification + GitHub read-only inspection + Cloudflare production SELECT-only inspection + non-production CI review  
**Decision:** **GATE 0 NO-GO**

## 1. Active package verification

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — **MATCH**
- ZIP integrity: **PASS** (`unzip -t`)
- `MANIFEST.json`: **64/64 SHA-256 entries PASS**
- Root `README.md` is the highest active authority. `99_ARSIP_NON_AKTIF` remains historical only.
- Search of active non-archive Markdown/JSON files found no numeric initial Global Winrate, no 50% seed, and no nominal minimum/maximum stake. Those values remain **BELUM DIKETAHUI**.

The active ZIP requires both `PROBABILITY` and `BATCH_QUOTA`, with Global and each Per User batch isolated. It requires random win-profit factor **0.89–0.95**, so total prize is **1.89x–1.95x including stake**.

## 2. Current repository identity

| Resource | Verified value |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Current `main` | `a50563416a4ae7a969aeba8c26a7555a7058b4a5` |
| Latest main commit | `test(owner): cover concurrent singleton bootstrap on current main` |
| Existing audit branch | `audit/gate0-v11` |
| Audit branch head before this run's documentation updates | `79300fa31d4cff99afb2c4a073698625b128ce7e` |
| Audit PR | #60, draft/open; historical branch divergence remains unresolved |

The audit branch is preserved as a non-production evidence branch. PR #60 must remain draft/unmerged while its historical base diverges from current main. No runtime source or main branch was changed in this run.

## 3. Cloudflare production identity

| Resource | Verified value |
|---|---|
| Worker | `biner` |
| Active version | **v89** |
| Version ID | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Active deployment ID | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| Traffic | **100% on v89** |
| Deployment created | `2026-12-15T04:30:16.168586Z` |
| D1 binding | `DB` |
| D1 database | `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| D1 size | 438,272 bytes |
| Compatibility date | `2026-11-16`; `nodejs_compat` |

Cloudflare control plane confirms custom domain `biner.my.id` is attached to service `biner`, environment `production`, enabled, with previews disabled. Zone status is active. The Worker source-to-main commit provenance is **BELUM DIKETAHUI**.

Worker binding names inspected (secret values were not read): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The following required production bindings are absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`, `TWELVE_DATA_API_KEY`.

## 4. Production D1 — actual read-only schema and counts

Applied migrations: **28**, latest `0028_winrate_multiplier_contract.sql`; migrations 0031–0033 are not applied to production.

Actual `sqlite_master` inspection returned 26 tables. The Cloudflare database-list metadata reports `num_tables=0`, which disagrees with the live SQL catalog; use the SQL catalog for schema evidence and retain this metadata discrepancy for follow-up.

Aggregate-only counts (no personal records selected):

| Entity | Count |
|---|---:|
| users | 5 |
| roles: admin / user / owner | 1 / 4 / 0 |
| owner_guard | 0 |
| wallets (legacy) | 18 |
| legacy ledger | 0 |
| auth_identities | 4 |
| audit_logs | 12 |
| deposit_requests / withdrawal_requests / exchange_trades | 0 / 0 / 0 |
| user_notifications | 0 |
| koin_accounts | 0 |
| koin_ledger | 0 |
| koin_rounds | 0 |
| koin_policy_versions | 0 |
| koin_policy_batches | 0 |

### Actual Koin schema/trigger findings

- `koin_accounts` is a materialized per-user balance with `available_cents` and `reserved_cents`.
- `koin_ledger` stores immutable event deltas and after-balances, with a per-user unique idempotency key. Update/delete triggers reject changes.
- `koin_round_reserve_stake` moves available to reserved on accepted round insert and creates a reserve ledger event.
- `koin_round_apply_settlement` releases reserved stake and credits total payout only on MENANG; KALAH credits no payout.
- `koin_policy_versions` and `koin_policy_batches` tables exist, but their operational row counts are zero.
- Trigger `koin_policy_config_only_winrate` rejects Global policies unless distribution mode is PROBABILITY and rejects Per User batch fields.
- Trigger `koin_round_probability_only` rejects every non-PROBABILITY round and any batch ID/position.
- Trigger `koin_round_validate_settlement` enforces win-profit **85–95%** and total multiplier **1.85x–1.95x**.
- Trigger `koin_round_validate_stake_bounds` enforces 100–100,000 Koin. These bounds are not specified by the active ZIP and are therefore not an approved product limit.

These production constraints directly conflict with the active ZIP's mandatory BATCH_QUOTA mode and 0.89–0.95 win-profit factor (1.89x–1.95x total). Production Koin tables are empty, so no live A/B account isolation or settlement reconciliation can yet be demonstrated.

All production SQL statements in this run were SELECT-only. D1 metadata for every query reported **rows_written=0**, **changes=0**, and **changed_db=false**.

## 5. Current main and exact-head CI

- Current main commit: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Main push Actions run #1925 / run ID `50320485056`: **SUCCESS**; `npm run check`, full isolated local D1 migration history, and `npm test` passed (**412/412**, 0 failures, 0 TODO). Production deploy job **SKIPPED**.
- PR #125 is merged into current main. Its exact-head Actions #1924 passed **412/412** and included a four-way concurrent Owner bootstrap regression on isolated Wrangler local D1. This closes the current-main QA race-test gap only; it does not provision production Owner or update Worker v89.
- PR #102 remains OPEN/unmerged and is currently not mergeable; its base is stale and independent human security review is absent. Do not treat its old CI as current-main release evidence.

## 6. Market Reference candidate PR #124

- PR #124 remains OPEN/unmerged.
- Exact head: `91f478c7a54e48d9feed60ab81651de483c4c99d`.
- Exact-head Actions #1941 / run ID `50324618466`: **SUCCESS**, **438 passed, 0 failed, 0 skipped, 0 TODO**. Full migration history passed on isolated local D1. Production deploy job **SKIPPED**.
- Candidate adds `GET /api/koin/market` for Member sessions, a shared D1 cache, a 700-credit/day UTC budget guard, source-candle freshness checks, stale fallback, OHLC validation, and Retry-After propagation. Migration 0034 is candidate-only and not production-applied.
- The candidate does not pass Market Reference values into round creation or settlement.
- PR #124 remains blocked by proof of commercial/external-display entitlement, regional/exchange permissions, and exact account support for `BTC/USDT` and `ETH/USDT`. Production Worker has no `TWELVE_DATA_API_KEY` binding.

Official Twelve Data information checked on 18 December 2026:
- Business pricing states Basic is for internal/non-display use; Venture or Enterprise is required to show data to app/site users, subject to exchange licensing and additional regional approval: https://twelvedata.com/pricing-business
- Usage guidance distinguishes internal from external use and says user-facing charts/prices require Venture or Enterprise: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- Attribution must appear next to external data: https://support.twelvedata.com/en/articles/12647398-attribution-rules

## 7. Public baseline attempt

- Cloudflare control plane confirms the custom domain is active and attached to the existing production Worker.
- HTTP probes to `/`, `/privacy`, `/terms`, `/manifest.webmanifest`, and `/favicon.svg` failed in this runtime with DNS resolution error `Could not resolve host: biner.my.id`; no HTTP status is claimed.
- Web open for `https://biner.my.id/` returned inaccessible/internal error.
- Cloudflare Browser Rendering screenshot request for the same public domain returned HTTP 429 / error 2001 and requested a wait of **30,731 seconds**. No screenshot or screenshot hash was produced. Do not retry before the returned wait interval.
- Previously mapped public routes remain `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, plus static manifest, favicon and referenced brand assets. Live status and same-version visual comparison remain **BELUM DIKETAHUI**.

## 8. Change statement

- Public pages/auth pages: unchanged.
- Main/runtime source: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, legacy wallets, Koin ledger, rounds, settlements, users and sessions: unchanged.
- No secrets or personal user records were read or printed.

## 9. Gate 0 decision and next exact work

**GATE 0: NO-GO.** Critical blockers: active-ZIP contract conflicts with current main and production triggers; production Owner and owner_guard are absent; production Worker v89 has no Owner or Market Data bindings; Market Reference commercial/pair entitlement is unverified; public HTTP/screenshot baseline is incomplete; production D1 restore and production Worker rollback are not verified.

Next exact work:
1. Preserve the active ZIP contract while preparing a non-production reconciliation plan for BATCH_QUOTA and the 0.89–0.95 payout factor; do not alter production schema or data.
2. Recheck the exact PR #124 head/CI and obtain provider commercial entitlement and exact pair support evidence; keep migration 0034 unmerged until accepted.
3. Resume public route HTTP/screenshot baseline only after the reported Browser Rendering retry window and DNS resolution are available.
4. Continue Owner bootstrap/release audit using current-main QA evidence; production Owner identity, credential custody and provisioning remain unverified.

