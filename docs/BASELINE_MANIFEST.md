# BINER Baseline Manifest

**Baseline ID:** BINER-MEMBER-v1.1-GATE0-REV7  
**Captured:** 2026-12-11  
**Purpose:** Pin the approved product-reference package so repeated sessions do not re-extract or re-audit an unchanged ZIP.

## Reference archive identity

| Field | Recorded value |
|---|---|
| Uploaded filename | BINER_Member_v1.1_ACUAN_FINAL_Gate0(1).zip |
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

Do not re-extract, re-list, or re-hash this archive at every session start.

Revalidation is required only when:
- a newly supplied archive has a different SHA-256;
- BOS explicitly provides a new package revision;
- a required package file is unavailable or inconsistent;
- a concrete integrity concern is identified.

For a matching hash, this file and the package manifest are sufficient proof of the original baseline integrity. At a later session, start from BINER_EXECUTION_STATE.md and inspect only the source files relevant to the active task.

## Repository implementation snapshot

The GitHub repository snapshot used to initialize the execution workflow was:
- Repository: aryaandrayugabali01-hue/bin
- Branch: main
- Base HEAD: db34a2608b48de7ac52a9d8d8c442a1dfd12feb1
- Base commit tree: 28da23633f02dfec85e13280da9b3ef1253d1c1c

The source snapshot and live Cloudflare/D1 state are separate from the ZIP baseline. See BINER_EXECUTION_STATE.md for what was and was not verified.


## Later BOS visual authority — 2026-12-14

This is a dated, scope-limited visual amendment to the Member presentation. It does not replace or alter the BINER v1.1 Gate 0 product baseline above.

| Field | Recorded value |
|---|---|
| Supplementary archive | `BINER_Member_v1.1_ACUAN_FINAL_Gaya_Terminal_2026-12-14.zip` |
| SHA-256 | `28dad91e0e3d0edc12c4b4bc5be4855b648385560a46db4809706ffde2e6bd45` |
| Active visual spec in repository | `docs/MEMBER_TERMINAL_VISUAL_SPEC_2026-12-14.md` |
| Screenshots | Three MT-style terminal references included in the supplementary archive |

**Effective scope:** every authenticated Member page and Member navigation state. Public pages, login/register/password flows, Admin Console and Owner Console retain their prior appearance. Product rules, routes, API contracts, data, Koin/ledger behavior, round logic and security invariants are unchanged.

For Member visual decisions, the dated spec and three screenshots supersede older Member-only navy/cyan/orange, gradient-card and bottom-navigation mockups. The original Gate 0 ZIP identity and integrity record remain unchanged.
