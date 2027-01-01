# BINER Baseline Manifest

**Baseline ID:** BINER-MEMBER-v1.1-GATE0-REV8  
**Captured:** 2026-12-24  
**Purpose:** Pin the approved product-reference package so repeated sessions do not re-extract or re-audit an unchanged ZIP.

## Reference archive identity

| Field | Recorded value |
|---|---|
| Current repository reference path | docs/BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip |
| User-supplied archive filename | BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip |
| Package revision | 8 |
| Package date | 2026-12-24 |
| Manifest file count | 84 |
| SHA-256 | e1194d621f1ad96e9220086e3949d8652acd198f77aa28d5f2460cfbd7641934 |
| Verification evidence | 2026-12-30 cleanup audit: ZIP integrity PASS, 84/84 entries matched, 0 exact duplicate files, 0 broken relative Markdown links |

## Integrity verification

The Revisi 8 archive's MANIFEST was checked during the 30 December 2026 file-hygiene audit. All 84 listed package files matched their recorded byte sizes and SHA-256 hashes.

**Result:** 84/84 files matched; 0 hash failures; 0 missing entries. The same audit recorded 0 exact duplicate files and 0 broken relative Markdown links.

This baseline binds the exact Revisi 8 archive above. A file with the same display name but a different SHA-256 is a different input and must be compared before use.

## What this package is

The package is the approved product specification, work plan, data/API invariants, interaction flow, acceptance criteria, templates, visual mockups, and brand assets for BINER Member v1.1 and Admin Winrate.

It is not the application source code, a database export, a migration package, or a deployment artifact. The active application implementation is inspected in this repository and verified separately.

## Current BOS authority precedence

The single current product-decision authority is [BOS Product Authority — 1 January 2027](BOS_PRODUCT_AUTHORITY_2027-01-01.md). Exactly three product rules are active: QRIS Dipay Top Up, the 12-symbol Market Reference catalogue, and 1 Koin = Rp100. All other product-rule clauses in Revisi 8, the 11 December ZIP, amendments and older records are historical only and are not active requirements.

## Product-document authority inside the package

1. BINER_Rencana_Pengerjaan_Member_v1.1/README.md — highest authority inside the immutable archive; its product clauses are historical except for the three rules repeated in the current BOS authority.
2. 00_PANDUAN/00_MASTER_PLAN.md, 02_KEPUTUSAN_PRODUK_FINAL.md, and 04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md — detailed decisions and plans subordinate to the root README.
3. Documents in 01_RENCANA through 07_TEMPLATE — task, matrix, audit, data/API, flow, QA, and template details.
4. 09_MOCKUP_REFERENSI and 10_ASET_LOGO — visual reference only; written product rules override illustrative mockup fixture values.
5. 00_PANDUAN/01_RINGKASAN_PAKET.md — quick reference, not an independent decision authority.
6. 99_ARSIP_NON_AKTIF — historical material only; never use as active operating instruction.

The current BOS authority supersedes all other product rules in the archive. Keep the ZIP immutable and retain its other product clauses as historical records only.

## Revalidation policy

At every execution, reopen the exact current Library file and recompute its SHA-256 before relying on it.

Full 84-file manifest verification and extraction are required when:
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
