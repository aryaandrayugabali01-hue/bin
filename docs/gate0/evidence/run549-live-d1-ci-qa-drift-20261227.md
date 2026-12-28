# Gate 0 Run 549 — exact-head CI, restore, QA drift, and production D1 recheck

**Timestamp:** 2026-12-27T12:28:23+07:00 (Asia/Jakarta)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**main HEAD:** `242fe22363af465aa926dbb27acfd1e89f68d711`  
**QA candidate:** `qa/gate0-owner-auth-clean-main-20261224-run468` @ `9834ed4e574cf5ca70811ae8350a51e23ef206ca`  
**Audit branch at run start:** `audit/gate0-v11` @ `b36d6cc1451f25fe8a03e0d28718eecc7658d80f`  
**Worker:** `biner` v89, 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.  
**Domain:** `https://biner.my.id`.  
**D1 production:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.

## 1. Authoritative package verification

- Exact Library artifact was materialized from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256 matched the pinned value exactly.
- `unzip -t` completed with no archive errors.
- Active README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; the required Master Plan, product decision, 11 December revision notes, Admin Winrate specification, and Gate 0 checklist were inspected.
- The later BOS amendments remain controlling for the exact superseded terms: PROBABILITY only, BATCH_QUOTA retired, Global default 50.00%, 100.00–50,000.00 Koin, and profit component 0.85–0.95. No Rupiah conversion.

## 2. Exact candidate workflow results

| Workflow | Run | Exact head | Result | Evidence |
|---|---:|---|---|---|
| Biner CI | #4190 | `9834ed4e574cf5ca70811ae8350a51e23ef206ca` | PASS | `npm run check` PASS; `npm test`: 494 total, 493 passed, 0 failed, 1 skipped; deploy job SKIPPED |
| Production snapshot restore | #739 | same | PASS | Read-only production export; exact migration 0028 verification; restore and candidate migrations on isolated local D1; restored suite 494/494, 0 failed, 0 skipped; cleanup PASS |
| G0-537 remote QA acceptance | #16 | same | FAIL-CLOSED | The script rejected the existing remote QA D1 migration history before accepting its fixture |

Links:
- [Biner CI #4190](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52057336688)
- [Snapshot restore #739](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52057332213)
- [G0-537 QA #16](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52057332190)
- [PR #170](https://github.com/aryaandrayugabali01-hue/bin/pull/170)

The restored-clone integration test `Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone` passed. Its source verifies direct Owner credential login, Owner-created Admins, role separation, Admin A/B assignment isolation, and initial Global 50.00% / 5000 bp / PROBABILITY with Admin-attributed immutable audit.

## 3. Why the separate remote QA workflow failed

The existing remote `biner-qa-db` (UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`) has 38 applied migrations. Candidate repository manifest has 36 and ends at `0040_retire_batch_quota_write_paths.sql`. The QA D1 additionally contains:
- `0038_koin_market_master_v3_symbols.sql`
- `0041_koin_topup_qris.sql`
- `koin_topup_orders` with IDR/DIPAY/QRIS/payment fields; row count 0.

The candidate script compares the full migration list and rejects `koin_topup_orders` before the existing Owner/Admin fixture early exit. This is the intended fail-closed behavior. The remote QA fixture itself currently has 1 active Owner, 1 active Admin, 1 owner_guard row, and 1 enabled Global 50.00% PROBABILITY policy. It is not accepted as exact-candidate schema proof. No QA D1 write was performed.

## 4. Fresh production D1 read-only evidence

Cloudflare D1 Studio queried `biner-db` directly:
- `d1_migrations`: 28 rows; latest ID 28, `0028_winrate_multiplier_contract.sql`.
- 24 production tables.
- `owner_guard` table exists, but contains 0 rows; there is no active Owner user.
- `users.auth_epoch` and `sessions.auth_epoch` are absent.
- `admin_user_assignments` is absent.
- `koin_topup_orders` is absent.
- `koin_policy_batches` remains in the 0028 schema.
- User aggregate: 1 Admin/CLOSED and 11 user/CLOSED.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, and `koin_policy_versions`: 0 rows.
- Every query returned `rows_written=0`.

This clarifies the earlier wording: the `owner_guard` table is present; the singleton guard row and Owner identity are absent.

## 5. Public/auth source-diff boundary

PR #170 `src/ui.js` hunk headers are limited to Admin view, Owner view, Member back/polling/notification/modal code, the shared delegated click handler, and Admin Koin provisioning. No public landing, public login/register renderer hunk was found. However, the shared click handler changed, and `src/index.js` changes control-auth/session APIs; therefore the public/auth regression baseline remains PARTIAL until route smoke tests and same-viewport visual evidence are complete.

## 6. Decision and change boundary

**Gate 0: NO-GO.** Exact candidate CI and restored-clone QA pass do not establish production parity or release authorization. The remote QA D1 is schema-drifted and correctly rejected. Production Worker, D1, public pages, secrets, users, balances, ledger, rounds, and settlements were not changed. No production migration or deployment was run.

**Next task:** Reconcile the remote QA fixture by treating its 0038/0041 schema as non-authoritative, keep exact acceptance on isolated D1 clones, then close public baseline, market feed/freshness/rights, rollback compatibility, independent review, and production parity evidence.
undefined

## Run 549 — rollback compatibility result

The exact candidate CI #4190 passed `tests/historic-worker-v89-rollback-compatibility.test.mjs`. The test verifies the active v89 source against historical commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, reproduces stale Admin session acceptance, cross-Admin/unassigned Member exposure, and Member-to-Owner-cookie escalation after migrations 0035/0039 on isolated D1, and confirms the candidate rejects these cases. A companion test confirms candidate Member-only compatibility on migration-0028 D1 while Owner/Admin/Koin routes fail closed. Therefore v89 cannot be the rollback target after auth_epoch and assignment migrations; a schema-aware candidate or forward-fix strategy is required.
