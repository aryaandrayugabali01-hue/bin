# Run 655B — public baseline visual-review reconciliation

**Timestamp:** 2026-12-31T07:37:17+07:00 Asia/Jakarta  
**Task ID:** G0-655B-PUBLIC-BASELINE-VISUAL-REVIEW-RECONCILIATION-001  
**Mode:** audit evidence reconciliation; production read-only.

## Evidence inspected

- Run648 comparison artifact ID: `18271422555`.
- Artifact SHA-256: `8a61bb929ae35f2cb2be1a90c04743932bcc1743eef6150ceae3b738d86cda17`.
- Run648 comparison summary: 26 pairs, 23 PASS, 3 REVIEW, 0 FAIL. The three REVIEW rows are:
  - `admin/mobile`, 390×844, global/local SSIM 0.946487/0.943580.
  - `admin-login/desktop`, 1440×900, global/local SSIM 0.889355/0.958945.
  - `admin-login/mobile`, 390×844, global/local SSIM 0.927790/0.928785.
- Reopened `run575-public-baseline-visual-parity-recapture-20261228.md`, which records fresh captures for those exact same route/viewport/device pairs, on both `biner.my.id` and `biner.premiumdigital-id.workers.dev`.

## Reconciliation

Run648's comparison artifact still references the older Run557 image pairs for the three REVIEW rows. Run575 superseded each exact pair with fresh same-viewport captures and independently verified identical encoded bytes and SHA-256 on both hosts:

| Pair | Viewport | SHA-256 of both host files | Bytes |
|---|---|---|---:|
| admin/mobile | 390×844, DPR 2, mobile/touch | `2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733` | 56,171 |
| admin-login/desktop | 1440×900, DPR 1 | `f6f1395986222b4e73afe568ab764ca7cf6f9a1761a0649bd470e1524d571145` | 30,315 |
| admin-login/mobile | 390×844, DPR 2, mobile/touch | `2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733` | 56,171 |

The exact-byte recaptures supersede the three older SSIM REVIEW results. Run575 combines the 21 previously accepted PASS pairs with these three exact matches, yielding **24/24 accepted cross-host parity pairs**. Run648's two fresh root comparisons also PASS at 390×844 and 1440×900. The current reconciled acceptance is therefore **26/26 accepted pairs**, not 23 PASS / 3 unresolved REVIEW.

The persisted public baseline also retains the Run557 route-wide manifest of 48/48 captures across 12 routes, two hosts and two viewports, plus Run570 direct HTTP status checks of 28/28 matching expected results.

## Corrected Gate 0 status

**PUBLIC_BASELINE: PASS** for the documented route/status/capture/visual-parity acceptance. This corrects the Run654 summary, which treated Run648's stale three REVIEW rows as still open after the Run575 exact recaptures.

Overall **GATE0_DECISION remains NO-GO** because Owner custody, production auth/assignment/schema parity, stake cap and batch-write retirement, market entitlement/freshness, exact-head executed CI/restore, rollback and protected release acceptance remain unresolved.

## Latest audit-head CI note

The Run655 audit branch head `993d4e9d877b01773c94932e39e01a2a0a191d4c` triggered Biner CI #52871828994. Attempt 1 and manual retry attempt 2 both failed before runner allocation. Latest validation job `163679086165` returned null runner ID/name and zero steps; deploy job `163679150345` was skipped. No test executed.

## Change boundary

No public/auth page, Worker, D1, secret, binding, domain, traffic, user, balance, ledger, round or settlement was changed. This is documentation-only evidence reconciliation.
