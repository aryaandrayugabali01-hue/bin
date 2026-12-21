# BINER Member v1.1 — Reference Baseline Manifest

**Baseline ID:** `BINER-MEMBER-v1.1-REV6-20261220`  
**Revalidated:** 2026-12-21 (WIB)  
**Repository:** `aryaandrayugabali01-hue/bin`, branch `main`  
**Purpose:** Pin the current approved package and distinguish specification integrity from implementation/runtime evidence.

## Current reference archive

| Field | Verified value |
|---|---|
| Filename | `BINER_Member_v1.1_ACUAN_FINAL_REVISI_6_2026-12-20.zip` |
| Repository path | `docs/BINER_Member_v1.1_ACUAN_FINAL_REVISI_6_2026-12-20.zip` |
| Package revision | 6 |
| Package date | 2026-12-20 |
| Archive size | 8,996,262 bytes |
| Archive entries | 82 total (81 package files + `MANIFEST_TERKINI.json`) |
| Internal manifest file count | 81 |
| SHA-256 | `123e345331f9036aac7d33f11abc0925cc2bf99008f61abb936264b99dac5533` |
| Git blob SHA | `07c03dec892d14055d2424a0afeb771dbcbe8eab` |

The uploaded ZIP and the ZIP stored under `docs/` are byte-identical. The SHA-256 was recomputed from the uploaded file in this execution.

## Integrity verification

- ZIP integrity: `unzip -t` **PASS**.
- Current revision manifest: **81/81** package files match the listed sizes and SHA-256 hashes.
- Preserved 11 December baseline: its nested manifest was checked independently; **64/64** files match.
- Original baseline archive SHA-256 remains `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Included RBAC/Admin-assignment logic tests: `19 passed, 0 failed`; seven subtests also passed.

The supplied logic-test module explicitly describes itself as a model of the agreed policy and **does not exercise the live Worker or D1**. These results verify the local test model only.

## Authority inside Revision 6

1. Root `README.md` — current package authority and reading order.
2. `00_ACUAN_TERKINI/01_AMANDEMEN_KEPUTUSAN_15_19_20_DESEMBER_2026.md` — product, role and Owner permission amendments.
3. `02_MATRIKS_TIGA_ROLE_DAN_PERMISSION.md` — closed RBAC permission matrix.
4. `03_OWNER_CONSOLE_4_MENU_DAN_REFERENSI_NEXUS.md` — exact Owner menu/navigation and allowed monitoring.
5. `04_SPESIFIKASI_PRODUK_TERPADU.md` — integrated product contract.
6. `05_STATUS_TEKNIS_DAN_GERBANG_RILIS.md` — Gate 0 and release requirements.
7. `06_REGISTER_SUPERSESI.md` — superseded rule register.
8. `07_CHECKLIST_ACCEPTANCE_TERKINI.md` — acceptance checklist; unchecked means not proven.
9. `08_DATA_TRANSAKSI_PRIVASI_DAN_AUDIT.md` — transaction, privacy and audit requirements.
10. `12_MARKET_SYMBOL_MASTER_SPECIFICATION.md` — sole authority for the 12-symbol catalog, internal reference-price normalization, providers and Hybrid 5m.
11. `09_UJI_LOGIKA_RBAC_DAN_ADMIN_ASSIGNMENT.md` plus `tests/test_rbac_assignment_logic.py` — local logic-model evidence only.

The 11 December folder is preserved byte-for-byte as a historical baseline. `99_ARSIP_NON_AKTIF` content is not an active operating instruction.

## Active amendments carried by Revision 6

- Koin remains closed-loop, non-cash and non-transferable. Initial Member Koin is 0; manual Admin provisioning is the only credit path; Top Up/payment remains disabled.
- Winrate Global and Per User are Admin-only. Initial Global Winrate is 50.00%; Per User override applies only within the responsible Admin's User scope.
- Global Pause/Resume is Owner-only. Owner does not inherit Admin permissions.
- Owner has exactly four menus: HOME, TRANSAKSI, KELOLA ADMIN, KONTROL SISTEM, with a closed allowlist of permissions.
- Admin cannot manage or inspect another Admin's account, session, role, password or private audit.
- A User has at most one active Admin. Claim must be atomic; every read/search/aggregate/export/write is assignment-scoped. Disable/delete of an Admin releases assignments to UNASSIGNED; no transfer/reassignment route exists.
- The exact Market Symbol Master has 12 immutable symbols. Market reference normalization uses an internal 100-per-Koin nominal constant in backend only; no Rupiah/IDR equivalent is presented to a Member.
- 15s/30s/45s/60s outcomes use PROBABILITY. Exactly 5m uses Hybrid 2.00-pip resolution with strict source, P0/P1, freshness and validity gates; feed failure/source change/stale data produces `RECONCILIATION_PENDING`, not a Probability fallback or fabricated result.
- Existing 15 December and 19 December payout amendments remain active within their stated scope: profit component 0.85–0.95 and total return 1.85x–1.95x including stake.

## Implementation and production boundary

This ZIP is a specification, mockup, acceptance and test-reference package. It is **not** application source, a migration package, a Worker deployment artifact or proof of a live feature.

The repository audit on 2026-12-21 found material implementation gaps. In particular, Owner can still reach Admin Koin handlers through a session fallback; exclusive Admin-to-User assignment is absent from the inspected source/migrations; Owner UI still has three menus rather than four; the current round validator accepts only four symbols; and the 5m Hybrid resolver is absent. See [Revision 6 Reference Audit](REV6_REFERENCE_AUDIT_2026-12-21.md).

**Gate 0: NO-GO.** No production migration, balance/ledger/round mutation, Worker deployment or traffic change is authorized by this manifest. Revalidate the repository, Worker and D1 independently before release.
