# BINER Baseline Manifest

## Latest supplied execution archive — 24 December 2026

| Field | Verified value |
|---|---|
| ZIP filename | `BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip` |
| SHA-256 | `e1194d621f1ad96e9220086e3949d8652acd198f77aa28d5f2460cfbd7641934` |
| ZIP entries | 85 |
| Embedded baseline manifest | 64 listed files |
| Embedded baseline integrity | 64/64 files matched byte size and SHA-256; 0 missing; 0 mismatch |
| Current addenda | 16 entries under `00_ACUAN_TERKINI/`, plus README, two changelogs and `MANIFEST_TERKINI.json` |
| Latest status document label | Package revision 7, dated 24 December 2026 |
| Archive display filename | Revisi 8, dated 24 December 2026 |

**Metadata note:** the archive filename says Revisi 8, but its 24 December status document says “Revisi paket: 7” and identifies the Revisi 6 baseline; the acceptance checklist and RBAC test note retain Revisi 6 labels. This manifest records the actual filename and digest without silently normalizing those internal labels. For current scope decisions, the dated 24 December status and the specific current documents in `00_ACUAN_TERKINI/` take precedence. The embedded 11 December 64-file package remains immutable and its hashes were rechecked inside this archive.


**Baseline ID:** BINER-MEMBER-v1.1-GATE0-REV7  
**Captured:** 2026-12-11  
**Purpose:** Pin the approved product-reference package so repeated sessions do not re-extract or re-audit an unchanged ZIP.

## Reference archive identity

| Field | Recorded value |
|---|---|
| Current Library filename | BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip |
| Original source filename | BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip |
| Earlier Library alias | BINER_Member_v1.1_ACUAN_FINAL_Gate0(1).zip (same SHA-256) |
| Package name | BINER_Member_v1.1_ACUAN_FINAL_Gate0 |
| Package revision | 7 |
| Package date | 2026-12-11 |
| Archive root | BINER_Rencana_Pengerjaan_Member_v1.1/ |
| Archive entries | 65 (64 package files plus MANIFEST.json) |
| Manifest file count | 64 |
| SHA-256 | 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad |

## Integrity verification

The archive MANIFEST.json was read and all 64 listed files were checked against both their recorded byte sizes and SHA-256 hashes.

**Result:** 64/64 files matched; 0 hash failures; 0 missing entries.

This baseline binds the exact uploaded archive above. A file with the same display name but a different SHA-256 is a different input and must be compared before use.

## What this package is

The package is the approved product specification, work plan, data/API invariants, interaction flow, acceptance criteria, templates, visual mockups, and brand assets for BINER Member v1.1 and Admin Winrate.

It is not the application source code, a database export, a migration package, or a deployment artifact. The active application implementation is inspected in this repository and verified separately.

## Product-document authority inside the package

1. BINER_Rencana_Pengerjaan_Member_v1.1/README.md — highest active authority.
2. 00_PANDUAN/00_MASTER_PLAN.md, 02_KEPUTUSAN_PRODUK_FINAL.md, and 04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md — detailed decisions and plans subordinate to the root README.
3. Documents in 01_RENCANA through 07_TEMPLATE — task, matrix, audit, data/API, flow, QA, and template details.
4. 09_MOCKUP_REFERENSI and 10_ASET_LOGO — visual reference only; written product rules override illustrative mockup fixture values.
5. 00_PANDUAN/01_RINGKASAN_PAKET.md — quick reference, not an independent decision authority.
6. 99_ARSIP_NON_AKTIF — historical material only; never use as active operating instruction.

A later explicit BOS decision supersedes an earlier package rule only within the exact scope stated in that decision. Record such an amendment in a dated addendum and the execution checkpoint.

## Revalidation policy

At every execution, reopen the exact current Library file and recompute its SHA-256 before relying on it.

Full 64-file manifest verification and extraction are required when:
- the per-execution SHA-256 differs from the pinned value;
- a required document or manifest entry cannot be read;
- a concrete integrity discrepancy is found.

If the per-execution SHA-256 matches, the prior 64/64 manifest verification may be reused; still read the active authority documents needed for the current task.

Additional revalidation triggers:
- a newly supplied archive has a different SHA-256;
- BOS explicitly provides a new package revision;
- a required package file is unavailable or inconsistent;
- a concrete integrity concern is identified.

For a matching hash, the original manifest verification remains valid, but the ZIP itself must still be reopened and its SHA-256 checked at every execution. Start from BINER_EXECUTION_STATE.md and inspect the source files relevant to the active task.

## Repository implementation snapshot

The GitHub repository snapshot used to initialize the execution workflow was:
- Repository: aryaandrayugabali01-hue/bin
- Branch: main
- Base HEAD: db34a2608b48de7ac52a9d8d8c442a1dfd12feb1
- Base commit tree: 28da23633f02dfec85e13280da9b3ef1253d1c1c

The source snapshot and live Cloudflare/D1 state are separate from the ZIP baseline. See BINER_EXECUTION_STATE.md for what was and was not verified.
