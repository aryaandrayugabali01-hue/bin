# G0-R707 — Production/QA parity, exact-head CI, and restore-workflow guard
**Timestamp:** 2027-01-02T08:22:41+07:00 (Asia/Jakarta)  
**Task:** G0-R707  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Authority verification
- ZIP SHA-256 matches the expected value.
- `unzip -t`: PASS.
- Root `README.md` present (40,353 bytes; SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`).
- Embedded manifest: 64/64 files match both declared byte lengths and SHA-256.
- Applied the direct BOS 19-Dec overrides: PROBABILITY only, BATCH_QUOTA retired, Global initial 50.00%, stake 100.00–50,000.00 Koin, closed-loop non-cash, initial Member Koin 0, manual provisioning, Top Up disabled, profit component 0.85–0.95 separate from Admin Winrate. The ZIP's 0.89–0.95 and historical Top Up material are superseded only within those exact scopes.

## Repository and candidate identity
- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Existing audit branch: `audit/gate0-v11`; compare `main...audit/gate0-v11` is diverged, 2 commits behind and 2,717 ahead. No rebase or merge was performed.
- PR #60 remains Draft.
- PR #176 remains Draft/open/unmerged; base SHA is current main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- PR #176 head before this run's safety commits: `1bfde78427566365a9f298162569c987d2e59d3a`. New head after restore-workflow and regression-test changes: `b5c2f589e699683916dc0b6cd5fc87ca40ed140d`.

## Production Worker and D1
- Worker `biner`: version 95, 100% traffic; active version ID `64964be0-4b03-451b-a4ab-f89bad948723`; deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Cloudflare version metadata does not expose a Git commit SHA. The deployment-to-source commit mapping is therefore **BELUM DIKETAHUI**; temporal correlation to GitHub commit `f7d53334da560831c409a8425130416a13dce748` is not treated as proof.
- Active Worker binding names include Admin, DB and Google bindings; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`; 24 tables and 34 triggers.
- Role/status aggregate: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0; owner_guard rows=0.
- `admin_user_assignments`, `koin_topup_orders`, `users.auth_epoch`, and `sessions.auth_epoch` are absent.
- Koin account, ledger, round, policy-version, policy-audit, retired batch rows are all 0.
- Stake trigger still permits 100.00–100,000.00 Koin. Round symbol CHECK still admits six legacy `*.vxc` symbols. Round/policy constraints still admit BATCH_QUOTA. The batch table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent.
- D1 query was SELECT-only; API metadata: `changed_db=false`, `rows_written=0`. No production write, DDL, DML or migration.

## Existing QA environment
- Worker `biner-qa`: version 3, 100% traffic; D1 `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`.
- QA D1 has 38 applied migration rows, latest `0041_koin_topup_qris.sql`.
- QA roles: Owner/ACTIVE=1; Admin/ACTIVE=1. owner_guard=1; auth_epoch exists in users and sessions; Admin assignment rows=0.
- Koin accounts=0; policy versions=1; Top Up orders=0. Retired batch INSERT/UPDATE/DELETE guards are present.
- QA Worker binding names include `BINER_BOOTSTRAP_KEY`, `DB`, and `DIPAY_MODE=sandbox`; direct Owner credentials are absent. The source preflight requires `OWNER_USERNAME` and `OWNER_PASSWORD` once an Owner exists, so QA Owner re-authentication remains blocked. No QA secret or user record was changed.

## Exact-head CI and live observations
- PR #176 pre-safety-change Biner CI run #6767: 605 tests, 604 pass, 0 fail, 1 skipped.
- That run's `isolated-restore-rollback-rehearsal.mjs` creates a **synthetic** D1 0028 snapshot from repository migrations, restores it to local D1, applies migrations through 0041, then tests candidate runtime and the historic v89 source locally. It does **not** export or restore the actual production D1. It also asserts `config.koin.topUp.enabled === true` and requires migration 0041, which conflicts with the active BOS 19-Dec Top Up-disabled contract. Therefore this PASS is local synthetic compatibility evidence only, not production backup/restore acceptance.
- PR #176 UI Boot QA run #30: PASS; workers.dev navigation HTTP 200, no page errors, no failed requests; one console 401 is from an unauthenticated API probe. Artifact ID `18435336262`.
- PR #176 Production Live Observation run #56: SUCCESS; workers.dev root/health 200, readiness 503/NOT_READY, config 200, Market Resolution NOT_READY; unauthenticated Member/Top Up probes 401.
- Current PR #176 exact-head Biner CI run #6790 and UI Boot QA run #32 were still in progress at capture. Production Live Observation run #63 completed SUCCESS: workers.dev root/health 200, readiness 503/NOT_READY, config 200, Market Resolution NOT_READY; custom-domain probes all returned Cloudflare challenge 403; browser navigation 200, no page errors, no failed requests, one unauthenticated 401 console response.
- Audit branch CI run #6786: 440 tests, 440 pass, 0 fail, 0 skipped.

## Product-contract divergence on PR #176
- PR #176 candidate `src/index.js` imports active Top Up/Dipay handlers and returns `topUp.enabled: true`, IDR minimum conversion and QRIS provider details.
- PR #176 includes `migrations/0041_koin_topup_qris.sql` and Top Up tables/handlers. Current main does not contain migration 0041 and exposes no active Top Up handler.
- PR #176 candidate must remain unmerged until this exact product-contract divergence is reconciled. No Top Up code or migration was deployed.
- Current main's Member role maps `sim-wallet`/profit destinations to Koin-only Member views; its Log Top Up tab displays the disabled “Segera Hadir” placeholder. Legacy IDR prototype functions remain in the source file but are not selected by the active Member-role view map. Current main's legacy Dipay routes are retired/guarded.

## Market and public baseline
- Current main `src/market-data.js` still defines a six-symbol PAXG/crypto quote set; the active Member Home renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as placeholders with no feed values. Required five-timeframe provider coverage, freshness/stale thresholds, rights and runtime acceptance remain **BELUM TERBUKTI**.
- Live observation #63 confirms readiness is NOT_READY because Market Resolution is not ready. Custom domain routes were edge-challenged with HTTP 403, so this run did not establish origin status or complete public visual comparison. No new custom-domain baseline screenshots were captured.

## Restore-workflow safety change made on PR #176 branch
The three candidate workflows that can export production D1 were changed from push/PR sentinel triggers to manual `workflow_dispatch` only. Each now requires both `confirm_export=YES` and repository variable `ALLOW_PRODUCTION_D1_EXPORT=true` before any Cloudflare inventory/export step:
- `.github/workflows/biner-gate0-candidate-restore.yml` — commit `f071937bed9fac85f5c7ac9de3c155e10ccceb92`
- `.github/workflows/biner-gate0-production-restore.yml` — commit `673a70da5837a766fdb4ca6733121a80cefc1d68`
- `.github/workflows/biner-v89-artifact-rollback.yml` — commit `af6042c2f21a9575e791280972e3c5dadf27d8a2`
- Regression tests updated: `tests/production-backup-restore-workflow.test.mjs` commit `4415a790ee0fa1afb621876286769c8eacebf3b1`; `tests/unified-candidate-restore-workflow.test.mjs` commit `b5c2f589e699683916dc0b6cd5fc87ca40ed140d`.
- Exact-head CI #6790 is the validation run for these changes; result was pending at capture.

## Decision
**GATE0_DECISION: NO-GO.** Critical blockers remain: production Owner custody/authentication, production D1 schema parity, actual production backup/restore and Worker rollback evidence, Market Reference runtime/provider acceptance, public baseline on the custom domain, and PR #176 product-contract divergence. The synthetic local restore rehearsal does not close production backup/restore acceptance.

## Production boundary
No public/auth source, production Worker, production D1, traffic, bindings, secrets, user, balance, ledger, round, settlement or provisioning changed in this run. All production D1 queries were read-only; `changed_db=false`, `rows_written=0`.
