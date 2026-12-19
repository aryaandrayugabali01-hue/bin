# Run 345 — authoritative package, main, Worker and live D1 refresh

**Timestamp:** 2026-12-19T23:54:19+07:00 (Asia/Jakarta)  
**Task:** G0-RUN345-AUTHORITY-MAIN-WORKER-D1-READONLY  
**Repository:** aryaandrayugabali01-hue/bin  
**Main HEAD:** `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`  
**Audit branch before this update:** `audit/gate0-v11` at `ed42d17b71eb7d050eab46ec3d77e2ac35893164`

## 1. Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive test: PASS.
- Manifest: 64 entries verified, 64 pass, 0 fail.
- README root, Master Plan, product decision, 11 December revision note, Admin Winrate specification, Gate 0 checklist and public-baseline template were reopened.
- The ZIP's old payout wording remains immutable reference material. The explicit 19 December BOS amendment is the scoped override: profit component 0.85–0.95 inclusive, step 0.01; N=M×r; H=M+N; total return 1.85x–1.95x including stake. Admin Winrate 0–100% remains separate. Current main also records payout sampling distribution and factor-lock timing as BELUM DIKETAHUI at product level.

## 2. Repository and open candidates

- Current main HEAD is `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; it follows product reconciliation merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.
- PR #127 is merged. Its scope includes the approved non-cash product contract and Member-only removal of the dormant Top Up detail route; its description records no production deployment or D1 migration.
- Existing Gate 0 audit branch is `audit/gate0-v11`; its head before this run was `ed42d17b71eb7d050eab46ec3d77e2ac35893164`. Existing draft PR #60 still targets main from an older base.
- PR #133 (Owner/CSRF/auth-session generation candidate) remains OPEN and UNMERGED. Head `c223ab0a033a82e5589ff2103ddaaa64d251c629`; base SHA `0585fea76ab3b957595946a0a293020cf2a555dc`, while current main is `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`. Its latest recorded CI run `50513163390` succeeded, with validation success and production deployment skipped. Review submissions are COMMENTED only; GitHub reports 9 review threads still unresolved. It has no independent APPROVED security review. Migration `0034_auth_session_generation.sql` is candidate-only.
- PR #135 is an open test-only payout wording correction based on current main; CI run `50494918347` succeeded, and production deployment was skipped.

## 3. Cloudflare production identity

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Source-to-deployed-Worker parity with current main remains BELUM DIKETAHUI; Worker v89 is not evidence that current main has been deployed.

## 4. Live production D1 read-only findings

The live D1 query returned migration ID 28, `0028_winrate_multiplier_contract.sql`, and these counts:

- users 5: active Owner 0, active Admin 1, active Members 4; owner_guard rows 0.
- Koin accounts 0; Admin Koin operations 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; batch rows 0.
- Legacy wallets 18.

Schema/trigger evidence:

- `users` and `sessions` do not contain `auth_epoch`; PR #133 migration 0034 is not applied.
- `koin_accounts` uses integer-cent `available_cents` and `reserved_cents`. `koin_ledger` is immutable by update/delete triggers and unique on (user_id, idempotency_key).
- Round reservation and settlement triggers move materialized account balances and append ledger events. This is schema-level evidence only; production has no Koin rows, so real-account reconciliation/recovery is not proven.
- The live settlement trigger enforces profit component 85–95, total multiplier 18,500–19,500 bp and ceiling-to-cent arithmetic, matching the 19 December payout correction.
- The live stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap. Migration 0032 is not live.
- Active policy/round insert triggers reject BATCH_QUOTA, but table CHECK constraints still retain historical BATCH_QUOTA-compatible fields. The batch table has a no-delete trigger only; migration 0033 INSERT/UPDATE retirement guards are not live.
- Production remains at migration 0028. Migration 0031 Global 50.00% seed, 0032 50,000 cap and 0033 batch-write retirement are not live.

All D1 statements were SELECT/catalog reads. The row-count query reported `rows_written=0`; `changed_db=false` by read-only operation scope.

## 5. Gate 0 decision

**GATE 0: NO-GO.**

Identity is refreshed, but production parity, Owner/auth security, 50,000 stake cap, batch-table retirement guards, public-baseline completion, market-reference acceptance, Worker rollback and live Koin acceptance remain unresolved. No production migration, provisioning, balance/ledger/round/settlement mutation or deployment was performed.

## 6. Change boundary and next task

- Public pages/auth pages: unchanged.
- Production Worker/traffic: unchanged.
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements, users and sessions: unchanged.
- Only the existing audit branch receives documentation/evidence updates.

**Next exact task:** sync PR #133 to current main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`, inspect and resolve its 9 open review threads against the current head, obtain independent APPROVED security review, then re-run exact-head CI. Keep migration 0034 QA-only until release gates are satisfied.
