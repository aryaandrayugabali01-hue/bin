# G0-R721 — current Worker/D1, exact-head CI, Owner, public and Market Reference recheck

Timestamp: 2027-01-02T19:23:20+07:00 (Asia/Jakarta). Mode: read-only production inspection plus GitHub QA evidence review.

## Authority package

- Reopened Library package: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; original source name BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip.
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.
- ZIP CRC/integrity PASS; root README.md present; MANIFEST 64/64 file length and SHA-256 entries verified, zero mismatches.
- BOS 19-Dec authority in this execution overrides the exact contrary scopes in later stale notes/PRs: non-cash Koin, no IDR value or conversion, Top Up disabled, PROBABILITY only, BATCH_QUOTA retired, 50,000.00 Koin stake ceiling, profit component 0.85–0.95 separate from Admin Winrate.

## Repository and candidate refs

- Current main: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab.
- Existing audit branch audit/gate0-v11 HEAD: 7c064000eb86242ffe07e6201cbf9ba0a243ea04; branch remains diverged 2,909 commits ahead and 2 behind main. It is an evidence branch, not merge-ready.
- PR #176: open Draft, head ab64edd4a1dd74fbb324be38129eb543f55e02be. Biner CI #53242072447 SUCCESS: 602 pass, 0 fail, 1 skip. The skipped test is the restored-production-D1 Admin A/B HTTP isolation integration test. Deploy job SKIPPED.
- PR #176 UI Boot QA #53242072442 SUCCESS: workers.dev root 200 at 393x852; breathing logo; no old spinner; zero page errors and failed requests; one unauthenticated 401 probe.
- PR #176 Production Live Observation #53242072485 SUCCESS as a workflow, but its payload reports custom-domain routes 403, workers.dev root/health 200 and readiness 503 NOT_READY.
- PR #176 contains migrations/0041_koin_topup_qris.sql and src/koin-topup.js. Its source imports Dipay Top Up handlers, defines IDR_PER_KOIN=100 and returns Top Up enabled. Its branch authority document states paid QRIS Top Up is mandatory. These directly contradict the active BOS 19-Dec no-IDR/Top-Up-disabled contract. Do not merge or cherry-pick PR #176.
- Current main src/index.js blob d44b03c4647336718de6e3e606899743bdec4a81 has Top Up DISABLED and no Dipay import, IDR_PER_KOIN constant or Top Up API route.
- Clean non-cash PR #170 remains at head 0b69e95d0204aa2799cba80a3425e4bcbdb32ae5. Its branch has migration 0040 but no migration 0041, no src/koin-topup.js, and its src/index.js reports Top Up disabled. Compare against current main: main is 2 commits ahead; candidate is 211 commits ahead. Prior exact-head local Owner/Global-50 and snapshot-to-local restore tests passed, but current-main authority reconciliation and exact-head rerun remain open.
- PR #183 Owner provisioning candidate head 9a6b38ae3a76139cd851538b3b78bce35a551606 is open/non-draft. Biner CI #53119331234 SUCCESS: 422/422 pass, 0 fail, 0 skip; deploy SKIPPED. It enforces Owner-only managed Admin provisioning through /api/owner/admins and tests Member/Admin denial. This is local/source evidence, not production Owner custody.
- PR #184 public boot fix head d523e6d2d53c1c47d19e5317ee24d01454379148 is open/non-draft. CI #53173998820 SUCCESS: 420/420 pass; deploy SKIPPED. Current main src/ui.js blob 42ff35cb316b221f7deb80b0598f4f821d11be34 has two stopHeroCarousel() calls and no definition. PR #184 removes the calls and adds a static regression test. Deployed v95 branch src/ui.js blob 74bb8effc4913963a73e581491fbe5f48b5a1dc3 has zero such calls; the deployed root browser check reports no page errors. No public page was changed in this run.

## Production Worker and D1

- Worker biner: v95 at 100% traffic; active version 64964be0-4b03-451b-a4ab-f89bad948723; deployment 836d7011-5551-432f-9756-cbd4b7406a8e; source annotation f7d53334da560831c409a8425130416a13dce748.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY absent. No secret values read.
- D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, DB binding DB. Latest applied migration 0028_winrate_multiplier_contract.sql; 24 application tables and 34 triggers.
- Production aggregates: owner_guard=0, active Admin=0, koin_accounts=0, koin_ledger=0, koin_rounds=0, policy_versions=0, policy_audit=0, policy_batches=0.
- admin_user_assignments table absent; auth_epoch absent from users and sessions. koin_policy_batches has only koin_policy_batches_no_delete, no INSERT/UPDATE retirement guard. Global pause row is not paused.
- koin_round_validate_stake_bounds still permits 10,000,000 cents = 100,000.00 Koin, above the approved 50,000.00 Koin maximum.
- All D1 reads were SELECT/PRAGMA only. Query metadata: rows_written=0, changed_db=false. No D1 mutation, migration, export or restore was performed.

## Public and market evidence

- Live observation: custom-domain application routes return Cloudflare challenge HTTP 403 from the runner. workers.dev root and /api/health return 200; /api/ready returns 503 NOT_READY. Readiness flags: topup_schema=false, admin_assignment_schema=false, owner_guard_schema=true, auth_epoch_schema=false. The unauthenticated Top Up probe returns 401.
- Twelve Data current Terms of Use allow external display only when the subscription tier, add-on or separate agreement authorizes it; its current support matrix identifies Venture/Enterprise for external display and Enterprise+ for redistribution. Exact BINER account tier/rights remain BELUM DIKETAHUI.
- Binance API Market Data Terms provide a non-commercial CC BY-NC-SA grant and require a separate written enterprise data licence for commercial utilization. Exact account licence and BINER classification remain BELUM DIKETAHUI.
- Kraken documentation says prior permission is required for certain non-personal commercial use of public endpoints, including market data. Account-specific permission remains BELUM DIKETAHUI.
- CoinGecko API Terms prohibit using the API for or to promote gambling. BINER's non-cash Koin game classification under this clause remains BELUM DIKETAHUI.
- Current main market source remains a six-base 24-hour ticker feed, not the required four visual pairs × five timeframes. Market Reference provider rights and exact coverage remain NO-GO.

## Gate 0 decision and boundary

Gate 0 remains NO-GO. Critical blockers: production Owner custody and credential binding; Admin assignment/auth_epoch schema parity; 50,000.00 Koin production stake cap and BATCH_QUOTA INSERT/UPDATE guards; PR #176's prohibited Top Up/Dipay/IDR scope; custom-domain 403 and readiness 503; market provider rights and four-pair/five-timeframe coverage; production restore/rollback proof; restored-production Admin A/B isolation (CI test skipped).

During this run: no public/auth page, production Worker, deployment, D1 data/schema, binding, secret, user, role, session, balance, ledger, round or settlement changed.

Next exact task: reconcile the clean non-cash PR #170 candidate with current main's two authority commits while preserving its additional Owner/UI QA coverage; rerun exact-head CI, G0-537 and snapshot-to-local restore on the reconciled head. Keep production read-only, then continue Owner credential custody, provider rights/coverage, public baseline and rollback evidence.


## Rollback version inventory follow-up

- A fresh Cloudflare Worker versions/deployments GET confirms v95–v90 are all PR #176 lineage. v95 is active at 100%. The previous pre-PR #176 version is v89 (version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, created 2026-12-15T04:30:16Z).
- The existing WORKER_V89_ROLLBACK_AUDIT_2026-12-24.md records WORKER_ROLLBACK_VERIFIED: FAIL for v89: it lacks auth_epoch and Admin–Member assignment enforcement, Owner/bootstrap bindings, the current four-symbol Market Reference contract, the 50,000.00 Koin stake cap and full batch-write retirement guard.
- v89 is therefore not an accepted rollback target for the required product/security state. No Worker rollback, version upload, traffic change or deployment was performed.
