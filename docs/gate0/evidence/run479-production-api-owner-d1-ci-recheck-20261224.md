# Run 479 — production API, Owner, D1 and CI recheck

**Timestamp:** 2026-12-24T19:23:05+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection; GitHub source/CI inspection; QA candidate evidence only.

## Authority package
- Library file: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad — exact match.
- Root README, 00_MASTER_PLAN and Gate 0 checklist were reopened. The ZIP remains immutable. The README's historical 0.89–0.95 profit range is superseded by the direct BOS 19 Dec correction (0.85–0.95 inclusive, step 0.01); the 15 Dec amendment retires BATCH_QUOTA and keeps PROBABILITY only.

## Repository and CI
- Repository: aryaandrayugabali01-hue/bin
- Main: 242fe22363af465aa926dbb27acfd1e89f68d711
- Audit branch: audit/gate0-v11
- Audit head: 4258978a624277bebdb5beb8c83542857c252bb2
- PR #60: open Draft, head equals audit branch head.
- Audit Biner CI #2939 / Actions 51577361121: SUCCESS on exact audit head; validation passed; deploy job SKIPPED.
- PR #170: open Draft, current head ac0578cf36d11941dfa71f3c0e3b91313ff0016f.
- PR #170 CI #2903 / Actions 51530445599: SUCCESS, 476/476 tests on exact head.
- PR #170 restore #278 / Actions 51530436078: SUCCESS on the same exact head using an isolated local restore.
- PR #170 submitted review records: 0. Independent security review remains outstanding.

## Cloudflare Worker settings
The existing Worker biner remains v89 / 100% traffic. Active version: dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment: f5623454-2c7c-451e-a0c2-fb59e28edff1. D1 binding DB points to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

A Cloudflare GET of Worker script settings returned binding names/types only. Present names: ADMIN_PASSWORD, ADMIN_USERNAME, DB (D1), GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Missing Owner/bootstrap names: OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY. Secret values were not retrieved.

## Production D1 schema and counts
- 24 application tables; latest applied migration is 0028 (0028_winrate_multiplier_contract.sql).
- No admin_user_assignments table.
- users and sessions do not contain auth_epoch.
- koin_rounds still has legacy batch_id, batch_position, payout_factor_bp, win_profit_percent, and total_multiplier_bp columns.
- koin_policy_versions retains distribution_mode and batch_size; koin_policy_batches remains present.
- Stake trigger bounds are 10,000–10,000,000 cents = 100.00–100,000.00 Koin. Required maximum is 5,000,000 cents = 50,000.00 Koin.
- koin_policy_batches_no_delete is present; no INSERT/UPDATE retirement trigger exists on the batch table.
- Round/policy triggers enforce PROBABILITY and reject batch fields on new policy/round records.

Read-only counts: owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; batch rows 0. Aggregate roles: 1 ACTIVE Admin, 11 ACTIVE Members, no Owner. All D1 statements were SELECT/PRAGMA only; rows_written=0.

## API/source comparison
- Current main src/index.js blob: c2cd7b2ba170b2858e347dc96e1bc340ec1b2735.
- Current main src/koin-engine.js blob: 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.
- Deployed-v89 source commit recorded in the repository: 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f; its src/index.js blob is 10ba2752bc426e1678fba64361c849df13e9471e, and src/koin-engine.js blob is 4affc928b4700af7db2c58a5f0486c3e5c7fb45f. These differ from current main.

Current main uses session-derived Member identity and user-scoped Koin reads; round creation requires Idempotency-Key. Current main's Admin Koin member-detail route is not assignment-scoped. PR #170 candidate adds auth_epoch generation fencing, active Admin–Member assignments and assignment-aware single-query detail. Candidate source tests cover concurrent assignment, A/B account isolation and stale-session races.

The PR #170 rollback test demonstrates v89 is not safe after auth_epoch/assignment migrations: v89 ignores session generation, exposes cross-Admin/unassigned Member data and accepts a Member session in the Owner cookie namespace. A safe rollback target/procedure remains unproven.

## Public baseline retry
A new Cloudflare Browser Rendering screenshot attempt for the public homepage at 390×844 returned HTTP 429, Ray ID a6ef98cf6eb34b6f-SJC, with a 41,587-second retry window. No screenshot was produced. Direct web retrieval of the homepage and public health/config endpoints was inaccessible. Run 478 remains the latest successful HTTP baseline: route/API status results and one homepage screenshot hash e42d0e0034f8c81c9c389fd2313a8eec89a545a085b19ad89fc04e7dda6f4446; remaining screenshot assets and same-viewport comparison are incomplete.

## Gate 0 decision and safety
Gate 0: NO-GO. Critical blockers: Owner/bootstrap bindings and Owner record absent; auth_epoch/assignment schema absent; live stake cap 100,000; batch table lacks INSERT/UPDATE retirement guards; v89 rollback unsafe after auth/assignment migrations; public visual evidence partial; approved Market Reference mapping/entitlement/freshness incomplete; PR #170 has no independent review.

No public/auth page, production Worker, D1, balance, ledger, round, settlement, user, secret value, domain, binding or traffic was changed.
