# Run 278 — Owner/bootstrap, policy contract, and production source revalidation

- **Task ID:** `G0-RUN278-OWNER-BOOTSTRAP-PRODUCTION-SOURCE-DRIFT-AND-KOIN-POLICY-CONFORMANCE-QA`
- **Timestamp:** 2026-12-17T21:23:04+07:00 (Asia/Jakarta)
- **Overall decision:** **GATE 0 NO-GO**
- **Mode:** exact-package verification; GitHub source/PR/CI inspection; Cloudflare Worker control-plane and deployed-script inspection; D1 SELECT-only; audit-branch documentation.

## 1. Authoritative package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Size: 7,873,015 bytes.
- Expected and actual SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP integrity test: PASS.
- `MANIFEST.json`: 64 payload entries; all 64 SHA-256 and size checks PASS. Archive has 65 entries including the manifest.
- Re-read root README, Master Plan, final product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist, data/API invariants, QA acceptance, release control, and public baseline template. Root README remains highest authority.

## 2. Repository identity and branch state

- Repository: `aryaandrayugabali01-hue/bin`; default branch `main`.
- Main HEAD: `52880de973c59bb2e2f6832b79fca4edd250e80f` (2026-12-17T11:55:11Z). Commit message: `fix: enforce Owner guard and CSRF protection`.
- Existing audit branch: `audit/gate0-v11`; HEAD before Run 278: `4a8779faa993fc351c8e9e6a90ce36494e587992`.
- No application changes were made on main in this run.

## 3. Production Worker and binding revalidation

Cloudflare control-plane read at approximately 2026-12-17T21:23+07:00:

- Worker: `biner`; active version number 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z; 100% traffic assigned to version 89.
- Existing custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active Worker binding names include `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `DB`. `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD` are absent. Secret values were not read.

### Deployed Worker source versus current main

The downloaded active version-89 script (2,570,868 bytes) was inspected without executing any application mutation:

1. Deployed `currentUser()` checks session expiry and active user status but does not enforce the `owner_guard` singleton or exactly-one-Owner predicate.
2. Deployed request dispatch maps all `/api/admin/*` paths to `biner_admin_session`. Owner login issues `biner_owner_session`; no Owner-session fallback exists for `/api/admin/koin/*`.
3. Deployed `/api/owner/bootstrap` has no initial-bootstrap session exception. It requires an existing Owner session and then requires `env.BINER_BOOTSTRAP_KEY`; the required binding name is absent. With no Owner and no guard row, the first Owner bootstrap is unreachable in the active deployment.
4. Current main `src/index.js` has since added an Owner guard predicate in `currentUser()` and the `isOwnerBootstrap` exception that allows the initial request to use the Member session when no Owner cookie exists. That route still requires `BINER_BOOTSTRAP_KEY`, which is absent from active Worker bindings.
5. Current main dispatcher still routes `/api/admin/*` through `biner_admin_session`. The Owner-session fix for Admin Koin APIs is present only in PR #106, not in main or the active Worker.

## 4. PR #106 and exact-head CI

- PR: [#106](https://github.com/aryaandrayugabali01-hue/bin/pull/106), state OPEN, mergeable, not merged.
- Base: `main` at `52880de973c59bb2e2f6832b79fca4edd250e80f`.
- Head: `fix/gate0-owner-koin-session-scope`, commit `f58488b1a4a72fd44190e2e11cef0e393114cf99`.
- Changed files: `src/index.js`, `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`.
- PR review submissions: 0; inline review threads: 0. A prior bot summary comment is not a formal review of the latest head.
- Exact-head workflow [#50054849405](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50054849405): validate job SUCCESS; local D1 migration history applied; `npm run check` PASS; `npm test` 358/358 PASS, 0 fail, 0 skipped, 0 TODO. Existing Worker deploy job SKIPPED.
- Main HEAD workflow [#50046923240](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50046923240): validate job SUCCESS; `npm run check` PASS; `npm test` 358/358 PASS; local D1 migration history applied. Deploy job SKIPPED.
- These CI runs prove isolated source/test validation, not production Owner readiness or deployment. The test suite follows current main's implementation contract and does not establish ZIP conformance for BATCH_QUOTA or payout bounds.

## 5. Production D1 — read-only snapshot

D1 Studio catalog: 24 application tables. Fresh SELECT-only aggregate:

- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
- Active Owner users: 0; `owner_guard` rows: 0.
- Koin accounts: 0; Koin ledger: 0; Koin rounds: 0; policy versions: 0; policy batches: 0; policy audit: 0; Admin operations: 0.
- Legacy `wallets`: 18 rows.
- SQL metadata: `rows_written=0`. No DDL/DML, migration, provisioning, restore, settlement, or production mutation was performed.

Fresh `sqlite_master` inspection returned 19 Koin triggers. Critical definitions:

- `koin_policy_config_only_winrate` rejects Global policy modes other than `PROBABILITY` and rejects batch size.
- `koin_round_probability_only` rejects non-`PROBABILITY` rounds and any `batch_id` / `batch_position`.
- `koin_round_validate_settlement` requires winning profit percent 85–95 and total multiplier 1.85x–1.95x.
- Reservation and settlement triggers exist, but operational Koin tables contain no account/round/ledger records to demonstrate a production lifecycle.

## 6. Outcome and Admin policy conformance

Current main `src/koin-engine.js` and migration `0028_winrate_multiplier_contract.sql` conflict with the active ZIP:

| Contract | Active ZIP | Current main / production schema |
|---|---|---|
| Distribution | `PROBABILITY` and `BATCH_QUOTA` | Engine hard-codes `PROBABILITY`; batch is absent; D1 trigger rejects batch |
| Win profit factor | 0.89–0.95 (89–95%) | Engine and D1 accept 85–95% |
| Total multiplier | 1.89x–1.95x | Engine and D1 accept 1.85x–1.95x |
| Initial Global target | Not specified in ZIP | Migration 0029 seeds 50.00%; not applied in production |
| Stake min/max | Not specified in active ZIP | Main code/trigger use 100.00–100,000.00 Koin; treat ZIP bounds as BELUM DIKETAHUI |

Main migration `0030_koin_canonical_market_reference_symbols.sql` adds the four canonical symbols but retains legacy `.vxc` symbols in the CHECK constraint. It is not applied in production. Neither 0029 nor 0030 is applied; production remains at 0028.

The required winning profit values are 89, 90, 91, 92, 93, 94, or 95. The current engine can generate 85–88, and its settlement trigger accepts them; this is a deterministic contract mismatch, not an unverified assumption.

## 7. Market Reference and Top Up frontend findings

The deployed version-89 bundle was searched directly:

- Member home quote list uses `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, and `ETHUSD.vxc`; canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, and `EUR/USD` strings were not found in the deployed bundle.
- Koin home quote rows render placeholder values (`—`, `Belum tersedia`); old trade state still contains PAXG. This does not prove the required canonical visual-reference contract.
- The deployed Member Log still has an enabled Top Up tab and enabled detail-navigation action; `memberKoinTopUpDetailView()` renders a detail page, not the required disabled `Segera Hadir` placeholder.
- The deployed bundle retains legacy Deposit IDR / Transfer and Admin QRIS UI. The source API retirement gate returns HTTP 410 for enumerated legacy financial routes, but no live POST/financial operation was invoked in this run.

## 8. Public baseline access

Web retrieval attempts for `https://biner.my.id/`, `/privacy`, and `/terms` returned access errors. No new HTTP status or screenshot is claimed. Existing Run 271 public-route/asset and same-viewport evidence remains the latest completed public baseline evidence. No public page or asset was changed.

## 9. Decision and next action

**GATE 0 remains NO-GO.** Current main has the Owner guard/bootstrap source correction, but production Worker v89 does not contain it; the bootstrap key binding is absent; PR #106 is open/unreviewed; production Owner and guard records are zero; D1 triggers and current main engine reject BATCH_QUOTA and allow 85–88% profit; production D1 has no Koin operational data; canonical market symbols and inert Top Up are not present in the deployed bundle.

Next exact task: `G0-RUN279-OWNER-BOOTSTRAP-QA-ON-CURRENT-MAIN-PLUS-PR106-REVIEW-AND-ZIP-PAYOUT-BATCH-CONTRACT-REGRESSION`. Continue with isolated QA and audit-branch work; do not deploy, mutate production D1, or seed/provision any production account.

## 10. Production change boundary

During Run 278:
- Public pages/assets: NO CHANGE.
- Production Worker/version/traffic: NO CHANGE.
- Production D1 schema/data: NO CHANGE.
- Balances, ledger, rounds, settlements: NO CHANGE.
- Users/sessions: NO CHANGE.
- Secret values: NOT READ.
- Production D1 query writes: 0.

## 11. Owner regression subtests visible in CI logs

Main HEAD validation log and PR #106 exact-head validation log both show these Owner-specific subtests passing:

- Owner bootstrap audit stores request context inside the atomic batch.
- Owner sessions require an exact `owner_guard` binding.
- First-time Owner bootstrap selects Member session unless an Owner session is explicitly present.
- Owner bootstrap batches guard, role, session, and audit writes.
- Owner control login creates or adopts only a singleton guard-bound Owner.
- Owner session rejects singleton drift.
- Owner bootstrap and recovery use real Wrangler Worker + isolated local D1 batch semantics.
- Owner control login provisions or adopts exactly one guard-bound Owner on isolated local D1.

The PR #106 integration test additionally asserts that a guard-bound Owner session reaches `/api/admin/koin/overview` with HTTP 200, while a Member session receives HTTP 401; Member Koin account access remains HTTP 200. These tests pass in isolated Wrangler/local D1 CI only. They do not alter the active Worker or production D1.
