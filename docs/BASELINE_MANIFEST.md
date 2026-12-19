# BINER Baseline Manifest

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
\n\n## Run 290 archive alias and authority reaffirmation — 2026-12-18\n\nThe exact current Library input is `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. CRC and all 64 manifest entries passed. The earlier `(1).zip` filename recorded above is a same-content alias with the same pinned SHA. The latest user instruction explicitly reaffirms the 11 December package as the sole active authority; the 15 December repository amendment is superseded for this execution.\n