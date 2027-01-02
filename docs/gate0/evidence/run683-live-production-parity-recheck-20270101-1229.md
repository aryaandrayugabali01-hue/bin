# Run G0-R683 — Live production parity and authority recheck

**Timestamp:** 2027-01-01T12:29:13+07:00 (Asia/Jakarta)  
**Mode:** Production control-plane and D1 read-only inspection; GitHub QA/audit branches only.

## 1. Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP CRC: PASS; 65 entries. The previously verified embedded manifest remains 64/64.
- Re-read active root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, and `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`. ZIP bytes were not changed.
- The immutable 11 December package still contains historical 0.89–0.95 and BATCH_QUOTA wording. The direct BOS 19 December override remains controlling for those exact scopes: 0.85–0.95 profit component, PROBABILITY only, no Koin/IDR valuation or exchange rate, and Top Up disabled.

## 2. GitHub identity and candidates

- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Current main HEAD: `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`.
- Audit branch pre-run HEAD: `11a275b046e34b29ad299f732d561981bb4cd8f0`.
- PR #127 is MERGED at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`; it pins the 19 December non-cash contract and 50,000 Koin cap.
- PR #180 remains OPEN/DRAFT at `a39693cb711a4a07596bf30cf0d8075fc48dc5d4`; exact-head Biner CI #53085463879 is SUCCESS. Its scope is documentation/regression tests, with no Worker/D1/public/auth runtime changes.
- PR #182 remains OPEN/DRAFT and conflicts with the direct BOS authority by proposing active QRIS Top Up, 12 symbols and Rp100/Koin. Exact-head CI #53088314081 failed 406/408; it is not an acceptable merge candidate.
- PR #183 remains OPEN/DRAFT at `13ee9a7a5a5c1bf776de0a07531c76b80fe3cf07`; exact-head CI #53089804661 passed 422/422. The Owner-only Admin provisioning fix is not merged or deployed.
- The active `main` document `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` still states QRIS Top Up and Rp100/Koin. This conflicts with the direct authority supplied for this execution. PR #180 is the current non-runtime reconciliation candidate; no merge or production deployment was performed.

## 3. Cloudflare and D1 live identity

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z.
- Custom domain: `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 metadata: 24 tables, 446,464 bytes, APAC, read replication disabled.
- Latest applied migration: 0028 `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11. Migrations 0031, 0032 and 0033 are not applied.

## 4. Production D1 SELECT-only findings

- Role/status counts: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0. `owner_guard` rows=0.
- `koin_accounts`=0; `koin_admin_operations`=0; `koin_ledger`=0; `koin_rounds`=0; `koin_policy_versions`=0; `koin_policy_audit`=0; `koin_policy_batches`=0.
- `admin_user_assignments` is absent. `users.auth_epoch` is absent in `PRAGMA table_info(users)`. `koin_topup_orders` is absent, consistent with the direct authority's disabled Top Up scope.
- Live trigger `koin_round_validate_stake_bounds` permits up to 10,000,000 cents = 100,000.00 Koin. Main migration 0032 changes the upper bound to 5,000,000 cents = 50,000.00 Koin, but it is not live.
- `koin_round_probability_only` rejects non-PROBABILITY rounds and batch references. `koin_policy_config_only_winrate` enforces PROBABILITY-only policy inserts.
- The only production trigger on `koin_policy_batches` is `koin_policy_batches_no_delete`. INSERT and UPDATE retirement guards from migration 0033 are absent.
- Every executed D1 statement was SELECT or reporting PRAGMA. Query metadata consistently reported `rows_written=0` and `changed_db=false`.

## 5. Worker secret-name audit

- Current Worker secret names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Current non-secret binding list includes `DB` and the same secret names.
- No Owner credential/bootstrap secret names were found. Secret values were not read.

## 6. Decision and boundary

**GATE 0: NO-GO.** Critical blockers remain: Owner custody/bootstrap and active Admin, production schema parity (50,000 cap, auth generation and Admin assignment), batch-table write retirement, exact Member disclosure, market provider/feed rights and coverage, fresh public route evidence, independent security review, and restore/rollback acceptance.

No public/auth page, production Worker, D1, binding, secret, user, balance, ledger, round, settlement or traffic was changed.

## 7. Next exact work

Continue on the existing audit/QA branches: verify the minimal Owner/Admin security candidate and its exact-head acceptance; validate migrations 0032/0033 against an isolated 0028 D1 snapshot; close remaining public, market, disclosure and restore/rollback evidence. Production remains read-only until Gate 0 is evidenced GO.
