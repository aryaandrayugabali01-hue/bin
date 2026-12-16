# Gate 0 Run 144 — Worker rollback compatibility and Member account-settings regression

- Timestamp UTC: 2026-12-13T03:59:10.710Z
- Timestamp Asia/Jakarta: 2026-12-13T10:59:10+07:00
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Package integrity: PASS; exact ZIP reopened; root README and final authority documents read.
- Repository main: `109877939349191b5951fd765bf57c581642762e`
- Audit branch: `audit/gate0-v11`

## Worker version and rollback evidence

| Item | Current | Previous candidate |
|---|---|---|
| Worker version | v71 `86341029-5724-49d2-8f1d-5a91d4e4109b` | v70 `e351eadc-1f96-475b-b238-1576beef7673` |
| Deployment | `d8e65006-b952-4e01-b5fa-4ec8c6176d65` | `28c72031-a199-4df6-a508-f96a502fe7d3` |
| Traffic record | 100% current | historical 100% deployment |

Both version records have matching Worker runtime metadata: compatibility date `2026-11-16`, `nodejs_compat`, and standard usage model. Both expose the same D1 binding identity and the same secret binding names; secret values are not exposed or compared. Script ETags differ, as expected for different source versions.

GitHub deployment correlation:
- Actions #661 / run `49040135918`: main commit `431a01a8738d7545fa4ba40d4486e43927562db0`; validation and existing Worker deploy succeeded at the v70 deployment time.
- Actions #667 / run `49041397913`: main commit `109877939349191b5951fd765bf57c581642762e`; validation and existing Worker deploy succeeded at the v71 deployment time.
- GitHub compare confirms `1098779` is one commit after `431a01a`; 10 changed files, no `migrations/` file changed.

### Rollback compatibility finding

The v70 source predates PR #49. Re-deploying v70 would restore the removed MOU template and legacy finance/Dipay polling/submission UI code. The v70 backend already includes the PR #47 retirement of legacy handlers, so these restored UI paths would hit retired API routes (410) rather than restore functionality. This is schema-compatible but violates the final non-cash UI boundary and can expose legacy payment/MOU affordances. Therefore v70 is **not a product-safe rollback candidate**.

Cloudflare's deployment API creates a new deployment using a `versions` array with `version_id` and percentage totaling 100. The optional `force` parameter can bypass checks for rollback to older versions when a secret changed; it was not used. No deployment, rollback, traffic shift, or preview smoke test was run. Worker version previews are disabled in the current architecture.

**Rollback result:** runtime/binding precheck PASS; migration compatibility precheck PASS (no intervening migration); product-safety precheck FAIL for v70; operational rollback NOT RUN. A safe rollback candidate is BELUM DIKETAHUI.

## D1 read-only recheck

- D1: `biner-db`; binding UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- SELECT-only query confirms 22 applied migrations; latest `0022_dipay_qris_invoices.sql`.
- `rows_written=0`; `changed_db=false`.
- No Koin schema or new migration was applied.

## Member account-settings P2 repair — PR #53

Codex review found that Koin Member's `Data Akun & Kata Sandi` action was remapped to Profile and the new allowlist then rejected the account-settings page, making the existing profile/password forms unreachable.

Candidate branch: `fix/gate0-member-noncash-boundary-current-main`  
Exact head: `822605cb30b1c234dcf906d1e845f4bb05ccdf84`

Changes:
- Added `account-settings` to `KOIN_MEMBER_ALLOWED_ROUTES`.
- `memberNavigate()` preserves the requested settings route.
- `memberBack()` accepts the allowlisted settings route and returns to Profile.
- `memberNavTarget()` returns an empty target for account settings, so no primary bottom tab is highlighted.
- Existing `accountSettingsView()` renders profile-name and password forms.
- Existing `/api/profile` and `/api/profile/password` handlers were not changed; both derive the user from the authenticated server session and bind DB mutations to `user.id`.
- Public/auth renderers and `src/index.js` remain unchanged from current main.

Exact-head Actions #684 / run `49064175642`: source pack PASS; `npm run check` PASS; `npm test` 290/290 PASS; deploy job SKIPPED. The first repair run exposed three stale test assertions/syntax errors; these were corrected before the passing exact-head run.

Fresh Codex re-review was requested on the final head; result pending at capture. PR #53 remains open/unmerged/un-deployed.

## Production impact and remaining blockers

No public/auth page, production Worker version/traffic, D1 schema/data, balance, ledger, round, settlement, user, session, secret, domain, or zone setting changed. No production DDL/DML or deployment was performed.

Remaining:
- Production D1 export artifact retrieval remains blocked by signed URL HTTP 403; R2 bucket-list returned 403 / code 10042; no existing non-production D1 restore target is available.
- Production Time Travel restore and RTO/RPO remain unverified.
- v70 is not a product-safe rollback candidate; no rollback rehearsal.
- PR #53 final re-review pending.
- Gate 0 remains NO-GO.

### Additional provenance limitation

Cloudflare Worker version metadata does not expose the source Git SHA. The v70-to-`431a01a` and v71-to-`1098779` associations are supported by the matching GitHub Actions deployment-run timing and successful deploy steps, but are not a cryptographic source-to-version attestation. Secret values are also not exposed, so equal binding names do not prove equal secret values.
