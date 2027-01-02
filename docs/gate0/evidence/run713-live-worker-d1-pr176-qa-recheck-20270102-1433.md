# G0-R713 — fresh exact-head CI, Worker settings and production D1 recheck

**Timestamp:** 2027-01-02T14:32:46.814+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Authority SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Mode:** production metadata GET + SELECT-only D1; GitHub read-only CI/PR inspection; isolated QA evidence review.

## 1. Authority package verification

- Materialized the exact Library file at `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256 matches the required digest above.
- `unzip -t` passed with no archive errors.
- Embedded `MANIFEST.json`: 64/64 files passed byte-length and SHA-256 verification.
- Re-read root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `03_AUDIT_TAHAP_0/02_CHECKLIST_AUDIT_TAHAP_0.md`, and `07_TEMPLATE/11_TEMPLATE_PUBLIC_BASELINE.md`.
- The ZIP's historical 0.89–0.95 and BATCH_QUOTA clauses remain superseded only within the exact scope of BOS's later 19-Dec and 15-Dec instructions. Active work uses r=0.85–0.95, PROBABILITY only, and disabled Top Up/no IDR conversion.

## 2. Repository and PR status

- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch pre-run HEAD: `34db2bbee4e2a2f4367efa8b3af6847f5fda44c5` (`audit/gate0-v11`).
- GitHub reports `main` branch protection disabled.
- PR #127 is already merged; head `a21a0b7a5f56240f87030fc36655a00017e2c28a`. It is historical merged reconciliation, not a pending PR.
- PR #176 remains Draft/open/unmerged; exact head `ab64edd4a1dd74fbb324be38129eb543f55e02be`.
- PR #186 remains Draft/open/unmerged; exact head `bc30161458f47dd7c093280d782a127234460756`.

## 3. Exact-head QA results

### PR #176

- Biner CI [run 53242072447](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072447): **SUCCESS** on exact head `ab64edd4a1dd74fbb324be38129eb543f55e02be`.
- Test summary: 603 tests, 602 pass, 0 fail, 1 skip. `npm run check` and `npm test` completed successfully.
- The skipped restored-D1 Admin A/B HTTP integration test is explicitly gated by `CI=true` and `BINER_RESTORED_D1_INTEGRATION=1`. The ordinary Biner CI job does not set that variable. The separate candidate-restore workflow requires `workflow_dispatch`, `confirm_export=YES`, repository variable `ALLOW_PRODUCTION_D1_EXPORT=true`, and a supported Cloudflare token before read-only production D1 export. That workflow was not dispatched in this run.
- Isolated local restore/rollback rehearsal passed: 38 migrations through 0041, candidate runtime, and schema-aware v89 rollback. This is not proof of a production D1 restore or production Worker rollback.
- UI Boot QA [run 53242072442](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072442): **SUCCESS**. Artifact ID `18442144028`, SHA-256 `72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13`; viewport 393×852. Root navigation 200; logo breathing animation observed; old spinner/orbit absent; 0 page errors and 0 failed requests. One unauthenticated `/api/auth/me` 401 was expected; `/api/market` returned 200. This is public-root boot evidence, not authenticated Member/Admin acceptance.

### PR #186

- Biner CI [run 53235613205](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53235613205): **SUCCESS**, 422/422 pass, 0 fail, 0 skip; deploy job skipped.
- PR remains Draft/unmerged; the fail-closed legacy BATCH_QUOTA resolver correction is validated on its exact PR head only.

## 4. PR #176 product-authority conflict

The exact PR #176 candidate contains:

- `migrations/0041_koin_topup_qris.sql`, which adds `TOPUP_CREDIT` and `koin_topup_orders` for paid Dipay QRIS Top Up.
- `src/koin-topup.js`, which defines `IDR_PER_KOIN = 100` and implements Dipay QRIS invoice/callback handling.
- `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md`, which asserts Top Up enabled, 1 Koin = Rp100, and a 12-symbol catalog.

These exact candidate contents conflict with the active BOS authority supplied for this run: Top Up disabled, no IDR/Rupiah value or exchange rate, and the four visual-only pairs BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. PR #176 must remain unmerged under the current contract. No PR was merged or cherry-picked.

## 5. Current production Worker and D1

Cloudflare read-only settings/deployment GET at `2027-01-02T07:32:46.814Z`:

- Worker `biner`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, active version `64964be0-4b03-451b-a4ab-f89bad948723`, traffic 100%.
- Custom domain `biner.my.id`; workers.dev host `biner.premiumdigital-id.workers.dev`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.

Fresh D1 Studio read-only results:

- Latest applied migration: id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- 24 application tables.
- Owner=0; active Admin=0; `owner_guard` rows=0.
- `koin_accounts`=0, `koin_ledger`=0, `koin_rounds`=0, `koin_policy_versions`=0, `koin_policy_audit`=0, `koin_policy_batches`=0.
- `admin_user_assignments` table absent; `users.auth_epoch` and `sessions.auth_epoch` columns absent; `koin_topup_orders` table absent.
- Production `koin_rounds.symbol` CHECK still allows six legacy `.vxc` symbols, not the four approved pair labels.
- Production `koin_policy_versions.distribution_mode` and `koin_rounds.distribution_mode` CHECK constraints still allow `BATCH_QUOTA`.
- Production stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap.
- D1 account/ledger/round/policy data remain empty. Every query was read-only; D1 metadata reported `rowsWritten=0`.

## 6. Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical blockers remain: production Owner custody and secret bindings; Admin assignment/auth_epoch parity; 50,000.00 stake cap and four-symbol schema parity; BATCH_QUOTA retirement in production schema; authenticated A/B isolation acceptance; exact Member Market Reference 4×5 timeframe implementation and provider rights; complete same-viewport public-route baseline; and production restore/Worker rollback evidence.

**Change statement:** no production Worker deploy, D1 write/DDL/DML/migration, export, restore, rollback, provisioning, secret/binding change, user/role/session mutation, balance/ledger/round/settlement mutation, or public/auth page change occurred.

**Next exact task:** complete public-route baseline capture and source ownership comparison for the current deployed Worker; continue Owner custody and Admin assignment acceptance through a QA-only path; retain Gate 0 NO-GO until all critical evidence is present.
