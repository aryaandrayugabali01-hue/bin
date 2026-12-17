# Run 277 — live production, D1, Owner bootstrap, and product-contract revalidation

**Task ID:** `G0-RUN277-LIVE-REVALIDATION-OWNER-BOOTSTRAP-D1-POLICY-CONFORMANCE`  
**Timestamp:** 2026-12-17T20:25:54+07:00 (Asia/Jakarta)  
**Overall Gate 0:** **NO-GO**  
**Mode:** production control-plane/source inspection and SELECT-only D1 queries; audit-branch documentation only.

## 1. Authority and integrity

- Reopened Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- Expected and actual SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- `unzip -t`: PASS. `MANIFEST.json`: all 64 payload files match declared size and SHA-256 (64/64, zero mismatches).
- Root `README.md`, Master Plan, final product decisions, 11 December revision notes, Admin Winrate specification, Gate 0 checklist, data/API invariants, QA acceptance, release control, and public baseline template were inspected. The ZIP remains the sole active product authority.

## 2. Repository and release identity

- Repository: `aryaandrayugabali01-hue/bin`; default branch: `main`.
- Main HEAD at inspection: `52880de973c59bb2e2f6832b79fca4edd250e80f`.
- Existing audit branch: `audit/gate0-v11`; HEAD at run start: `d72de8449bd956dbcc89260f41c166894b9e6aa3`.
- PR #106 remains OPEN / unmerged, base `main` at `52880de973c59bb2e2f6832b79fca4edd250e80f`, head `f58488b1a4a72fd44190e2e11cef0e393114cf99`.
- No source branch was merged in this run.

## 3. Live Worker identity and Owner bootstrap

Cloudflare control-plane inspection at approximately `2026-12-17T20:24:34+07:00` reconfirmed:

- Worker: `biner`; active version number 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; the deployment assigns 100% traffic to version 89.
- Domain and D1 relationship are the existing `biner.my.id` and `biner-db` resources. D1 binding is `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active version binding metadata exposes names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `DB`. The names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were requested or read.

The downloaded active Worker script (2,570,800 bytes) confirms a production/source mismatch:

1. Owner control login creates the `biner_owner_session` cookie.
2. The deployed request dispatcher selects `biner_admin_session` for every `/api/admin/*` route and calls `requireUser` with that cookie before dispatching to `handleKoinRequest`. Therefore a valid Owner cookie cannot reach `/api/admin/koin/*` in the active Worker.
3. The deployed `/api/owner/bootstrap` route is itself behind `biner_owner_session`; it then requires `env.BINER_BOOTSTRAP_KEY` before creating `owner_guard`. With no existing Owner session, no Owner row, no guard row, and no bootstrap-key binding, the first Owner bootstrap is unreachable in the active deployment.
4. Current main contains a newer `isOwnerBootstrap` special case that allows the initial bootstrap request to use the Member session, but this special case is absent from the deployed version-89 source.
5. PR #106 adds `requireKoinAdminUser`, which accepts Admin session first and then only a guard-valid Owner session for Admin Koin endpoints. This fix is not in the active Worker and is not merged.

This is a verified critical blocker, not merely an assumption based on a UI or documentation note.

## 4. PR #106 QA evidence

- Workflow run: [#50054849405](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50054849405).
- Exact tested head: `f58488b1a4a72fd44190e2e11cef0e393114cf99`.
- `validate` job: SUCCESS. Steps include source packing, dependency installation, full migration history applied to isolated local D1, and source/regression validation.
- Existing Worker deploy job: SKIPPED.
- This proves the isolated PR validation path only; it does not prove production bootstrap, Owner readiness, or production deployment.

## 5. Production D1 read-only snapshot

- Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; version `production`.
- D1 Studio catalog returns 24 application tables including `d1_migrations`, plus internal SQLite/Cloudflare tables. Cloudflare list metadata reported `num_tables=0`, while database detail reported 24; the SQL catalog confirms the application schema. Treat the list/detail metadata discrepancy as a provider metadata inconsistency, not as an empty database.
- Applied migrations: 28; latest: `0028_winrate_multiplier_contract.sql`. Main contains `0029_seed_global_winrate_50.sql` and `0030_koin_canonical_market_reference_symbols.sql`, but neither is applied in production.
- Aggregate counts only (no user records or PII): Owner users 0; `owner_guard` 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; Koin policy versions 0; Koin batches 0; Koin policy audit 0; Koin Admin operations 0.
- Legacy records remain: `wallets` 18 rows; legacy `ledger`, deposits, withdrawals, and exchange trades each 0 rows.
- All D1 operations in this run were read-only SELECT/catalog queries. Returned write metadata: `rows_written=0`; no DDL/DML, migration, provisioning, settlement, or restore was run.

## 6. Database constraints versus the active ZIP

Actual production trigger definitions show:

- `koin_policy_config_only_winrate` rejects Global policy modes other than `PROBABILITY` and rejects batch size.
- `koin_round_probability_only` rejects any round whose mode is not `PROBABILITY`, and rejects `batch_id` / `batch_position`.
- `koin_rounds` and settlement triggers constrain win-profit to 85–95%, while the active ZIP requires the payout factor to be 0.89–0.95 (89–95%).
- The current production round symbol check contains legacy `.vxc` symbols. Main migration 0030 adds canonical visual reference symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, and `EUR/USD`, but that migration is unapplied.

The table names alone do not prove functionality: the Koin operational tables are empty and the triggers actively prevent the ZIP-required BATCH_QUOTA mode.

## 7. Main-source and documentation drift

Current main `src/koin-engine.js` hard-codes `distributionMode: 'PROBABILITY'` and defines a winning profit range of 85–95%. The main README and `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` state that BATCH_QUOTA is retired, seed Global at 50%, and use 85–95% profit. These statements conflict with the active 11 December ZIP, which requires both PROBABILITY and BATCH_QUOTA modes and payout factor 89–95%; the ZIP does not specify an initial Global 50% value. Migration 0029's 50% seed is therefore not supported by the active ZIP.

Authority handling: the ZIP remains controlling. Main-branch amendment/code/schema are recorded as implementation/documentation drift; they do not supersede the ZIP. No conflicting main files were changed.

## 8. Public baseline and access limitation

A direct web open of `https://biner.my.id/`, `/privacy`, and `/terms` returned an internal access error from the web retrieval service. No fresh HTTP status or screenshot is claimed from that attempt. Previously captured public baseline evidence remains in the existing audit branch; this run did not change any public page or public asset.

## 9. Gate 0 decision and next work

**Decision: NO-GO.** Critical blockers remain:

- active Worker cannot bootstrap the first Owner and does not accept the Owner session for Admin Koin routes;
- Owner/bootstrap secret bindings are absent and production has no Owner/guard record;
- PR #106 is validated in isolated CI but remains open/unmerged and its deployment job was skipped;
- production D1 has no Koin accounts, ledger events, rounds, or policies;
- production triggers and main engine force PROBABILITY-only and 85–95%, conflicting with the ZIP's BATCH_QUOTA and 89–95%;
- canonical market symbol migration 0030 is not applied;
- the public route refresh could not be repeated through the web retrieval service in this run.

Next exact task: `G0-RUN278-OWNER-BOOTSTRAP-PRODUCTION-SOURCE-DRIFT-AND-KOIN-POLICY-CONFORMANCE-QA` — build a non-production regression matrix for the active-Worker bootstrap/session mismatch and the ZIP-vs-main/production BATCH_QUOTA and payout constraints; keep all production operations read-only until Gate 0 evidence and release authorization are complete.

## 10. Production change boundary

During Run 277: public pages **NO CHANGE**; production Worker **NO CHANGE**; production D1 **NO CHANGE**; balances **NO CHANGE**; ledger **NO CHANGE**; rounds **NO CHANGE**; settlements **NO CHANGE**; users/sessions **NO CHANGE**; secret values **NOT READ**.


## 11. CI log detail — exact-head PR #106

The decoded GitHub Actions validate-job log (job `154310310450`, workflow `50054849405`) confirms:

- `wrangler d1 migrations apply biner-db --local` applied 30 migrations to the isolated local D1.
- `npm run check && npm test` completed successfully.
- Node test summary: `# tests 358`, `# pass 358`, `# fail 0`.
- The test suite explicitly checks the main-branch 50.00% Global seed, the 1.85x–1.95x multiplier migration, and canonical-symbol migration 0030. Those assertions reflect the 15 December main-branch amendment and do not prove conformance with the active ZIP's BATCH_QUOTA and 0.89–0.95 payout-factor requirements.
- The snapshot restore assertions run against isolated/local D1. The production Worker deploy job remains SKIPPED; no production database restore or write occurred.



## 12. Top Up UI and legacy financial API boundary

The deployed Worker bundle was searched for the exact Member and legacy API paths:

- memberKoinLogView() renders an enabled Top Up tab (data-koin-log-tab="topup"). Its click handler accepts topup and switches the active tab.
- The empty state renders an enabled Pratinjau Detail Top Up button (data-koin-log-detail="topup"). The click handler navigates to koin-topup-detail.
- memberKoinTopUpDetailView() renders a separate Detail Top Up page with transaction fields and the text "Transaksi Top Up belum diaktifkan."; it does not show the required Segera Hadir disabled placeholder. It has no invoice/payment API in this view, but the enabled tab and detail route violate the active ZIP inert-placeholder-only rule.
- The deployed bundle also retains legacy Deposit IDR / Transfer UI and an Admin QRIS deposit form. These are stale UI paths; their API counterparts are behind isLegacyFinancialApiRoute(), which returns HTTP 410 LEGACY_FEATURE_DISABLED for the enumerated wallet, deposit, withdrawal, exchange, Dipay, and trading endpoints (including Admin deposit/withdrawal and manual wallet adjustment routes). This was confirmed from deployed source; a fresh live HTTP request was not possible because direct web retrieval failed.
- No deposit, withdrawal, exchange, QRIS, or Top Up operation was invoked. D1 counts remain unchanged and read-only.

This is an additional frontend acceptance blocker. Do not treat the legacy API 410 gate as proof that the Member UI meets the ZIP Top Up placeholder requirement.
