# Run 575 — Public baseline visual-parity recapture

**Task ID:** G0-575-PUBLIC-BASELINE-HTTP-AND-VISUAL-ACCEPTANCE-RETRY-001  
**Timestamp:** 2026-12-28T09:37:59+07:00 (Asia/Jakarta)  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Expected and verified SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive integrity:** unzip -t PASS; embedded manifest 64/64 files verified.

## 1. Identity recheck

- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch: audit/gate0-v11; screenshot evidence commits 96ace53cc67a5c77a79043cd8f8f9fb47c18bed5, 8c1d117ea7488f19d5c045f88f5e135cf88ad3da, and 221177b1b5029584e8b076eef89d98414d22f3e0.
- Worker: biner v89, active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, traffic 100%.
- Domain: https://biner.my.id.
- D1 binding: DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Latest production D1 migration: 0028_winrate_multiplier_contract.sql (28 applied migration rows).
- Production inspection and Browser Rendering capture were read-only. No credentials, secret values, or PII were read.

## 2. Fresh same-viewport screenshots

Captured through the existing Cloudflare Browser Rendering screenshot endpoint using JPEG quality 60, fullPage=false, networkidle2, and an 800 ms post-navigation wait. Both custom-domain and workers.dev captures used the same viewport/device parameters.

| Pair | Custom-domain file | workers.dev file | Viewport / device | SHA-256 (both files) | Bytes |
|---|---|---|---|---|---:|
| Admin/mobile | screenshots/run575-admin-custom-390x844-dpr2.jpg | screenshots/run575-admin-workersdev-390x844-dpr2.jpg | 390×844, DPR 2, mobile + touch | 2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733 | 56,171 |
| Admin Login/desktop | screenshots/run575-admin-login-custom-1440x900-dpr1.jpg | screenshots/run575-admin-login-workersdev-1440x900-dpr1.jpg | 1440×900, DPR 1, desktop | f6f1395986222b4e73afe568ab764ca7cf6f9a1761a0649bd470e1524d571145 | 30,315 |
| Admin Login/mobile | screenshots/run575-admin-login-custom-390x844-dpr2.jpg | screenshots/run575-admin-login-workersdev-390x844-dpr2.jpg | 390×844, DPR 2, mobile + touch | 2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733 | 56,171 |

The corresponding Git blob SHA is 27777b3096414f7d38f2dd1834fca11c57ba70f4 for the two mobile captures and 78c6897f260ef8ba43ab7c1339fcb218296b3ed0 for the desktop captures. JPEG dimensions were independently parsed and verified as 780×1688 for mobile and 1440×900 for desktop.

**Comparison method:** SHA-256 equality and identical encoded bytes for each custom-domain/workers.dev pair. This is exact byte-level equality, stronger than an approximate SSIM threshold; no separate SSIM calculation is claimed. The prior Run 570 REVIEW pairs are therefore superseded for these exact route/viewport pairs:
- admin/mobile, prior SSIM 0.946487 → exact byte match;
- admin-login/desktop, prior SSIM 0.889355 → exact byte match;
- admin-login/mobile, prior SSIM 0.927790 → exact byte match.

Combining the prior 21 accepted PASS pairs from Run 570 with these three fresh exact recaptures yields 24/24 accepted cross-host parity pairs. The Run 557 48/48 capture manifest remains the route-wide baseline: 12 routes, two hosts, two fixed viewports, all recorded HTTP 200 and all capture SHA-256 fields present. Run 570's direct HTTP matrix remains 28/28 expected statuses.

## 3. Public-baseline decision

**PUBLIC_BASELINE: PASS for the required route/status/capture/visual-parity baseline.**

The six direct web-reader opens attempted during this run were inaccessible at the reader layer; no origin HTTP status was inferred from those errors. HTTP status evidence continues to rely on the persisted Cloudflare direct HTTP matrix and Worker telemetry, not the web reader.

Legacy wallet/trading/transaction wording remains present in public metadata/legal content as previously recorded. Those pages remain frozen; this is a documented product-copy discrepancy, not a reason to alter the captured baseline.

## 4. Production D1 read-only recheck

SELECT-only queries reconfirmed:
- users: 1 admin/CLOSED, 4 user/ACTIVE, 11 user/CLOSED;
- owner_guard rows: 0; admin_user_assignments table: absent; users.auth_epoch column: absent;
- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit, koin_policy_batches rows: all 0;
- koin_policy_control.is_paused=0; system_control.is_paused=0;
- koin_round_validate_stake_bounds still accepts 100.00–100,000.00 Koin (10,000–10,000,000 cents);
- policy and round CHECK constraints still retain BATCH_QUOTA compatibility values, while active insert triggers reject non-PROBABILITY policy/round creation and non-null batch fields;
- payout validation trigger accepts profit component 85–95 and total multiplier 18,500–19,500 bp, consistent with the 19 December BOS correction.

Every successful read-only D1 query reported rows_written=0 and changed_db=false. No DDL, DML, migration, restore, or production write was executed.

## 5. QA / review status

- Audit PR #60 remains OPEN/DRAFT/UNMERGED with zero formal reviews.
- Candidate PR #170 remains OPEN/DRAFT/UNMERGED with zero formal reviews; its local Owner/auth and restore rehearsals are QA evidence only.
- Audit branch CI runs #4568 (push) and #4569 (pull_request) were queued/in progress at the evidence timestamp; restore workflow #858 was skipped. No production deployment was triggered.

## 6. Change boundary

Public pages: unchanged. Auth pages: unchanged. Production Worker: unchanged. Production D1: unchanged. Balances, ledger, rounds, settlements, users, secrets, bindings, domain, and traffic: unchanged. All screenshots and audit documentation are confined to audit/gate0-v11.


### Run 649 exact-content deduplication

The Admin/custom-domain and workers.dev captures with identical SHA-256 content now share one canonical screenshot artifact per viewport. HTTP route checks remain separate in the capture manifest; the duplicated binary copies were removed. This preserves the capture records without retaining byte-identical files.
