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

The package is an immutable historical reference containing the 24 December 2026 product specification, work plan, data/API notes, interaction flows, acceptance criteria, templates, visual mockups, and brand assets. Its non-whitelisted product clauses are not active requirements under the 1 January 2027 BOS authority.

It is not the application source code, a database export, a migration package, or a deployment artifact. The active application implementation is inspected in this repository and verified separately.

## Current BOS authority precedence

The single current product-decision authority is [BOS Product Authority — 1 January 2027](BOS_PRODUCT_AUTHORITY_2027-01-01.md). This cleanup is limited to three rules: QRIS Top Up, the 12-symbol catalogue, and 1 Koin = Rp100. The existing Winrate rule is explicitly exempt and remains unchanged. Other product clauses in Revisi 8 and older amendments are historical only. The ZIP remains immutable audit evidence and is not an active source for additional product rules.

## Historical document hierarchy inside the package

The numbered hierarchy below describes the source package as it was assembled on 24 December 2026. It is retained to locate historical material only:

1. The package root README was the package-level authority at capture time.
2. The master plan and detailed decision/specification documents were subordinate historical records.
3. Planning, API, flow, QA, template, mockup, and asset folders remain reference material.
4. The `99_ARSIP_NON_AKTIF` folder is archived material.

This hierarchy does not make any package rule active today. The current BOS authority above is the only active product-rule source.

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
