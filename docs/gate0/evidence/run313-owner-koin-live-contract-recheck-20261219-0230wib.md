# Run 313 — Owner candidate, Koin write surface, and live contract recheck

**Task ID:** `G0-RUN313-OWNER-BOOTSTRAP-AND-KOIN-WRITE-SURFACE-QA`  
**Timestamp:** 2026-12-19T02:30:15+07:00 (`2026-12-18T19:30:15Z`)  
**Mode:** production read-only inspection + GitHub source/CI review; no production mutation.  
**Active product authority:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authoritative package verification

- Reopened the exact Library ZIP. SHA-256 matches.
- Archive root: `BINER_Rencana_Pengerjaan_Member_v1.1/`.
- 65 archive entries including `MANIFEST.json`; 64 payload files listed and 64 actual payload files.
- All 64 file byte lengths and SHA-256 hashes match the manifest; no missing/extra files.
- ZIP CRC check: PASS (`testzip() = None`).
- Root `README.md` is the highest authority. `99_ARSIP_NON_AKTIF/` remains historical only.

## 2. Current repository and production identity

| Resource | Verified value |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Current `main` | `a50563416a4ae7a969aeba8c26a7555a7058b4a5` |
| Existing audit branch before this run | `audit/gate0-v11` at `5eb6dd6b47da63f5304de37404760a2fe59835f8` |
| Worker | `biner` |
| Active Worker version | v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic |
| Last deployment timestamp | `2026-12-15T04:30:16.168586Z` |
| Domain | `https://biner.my.id` |
| D1 binding | `DB` → `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| D1 backend | `version=production`, 24 application tables |

The deployed Worker version has no `workers/commit_sha` annotation in the deployment metadata; exact deployed-source commit provenance remains **BELUM DIKETAHUI**.

## 3. Production D1 — SELECT-only evidence

- Applied migration history ends at `0028_winrate_multiplier_contract.sql` (28 migrations).
- Current `main` contains migrations 0029–0033; these are not applied to production D1.
- Role counts: Admin 1, Member 4, Owner 0.
- `owner_guard` rows: 0.
- Sessions: 4; legacy wallets: 18; legacy `ledger`: 0.
- Koin accounts, Koin ledger, Koin rounds, policy versions, policy batches, Admin operations, and policy audit rows: all 0.
- `koin_policy_control` has singleton row 1 with `is_paused=0`; no Global policy version exists.
- Current Time Travel bookmark GET succeeded: `0000038e-00000000-00005145-510a346c42182f3042d3ebcf26fd1f52`.
- All D1 inspection statements were SELECT-only; each query reports `rowsWritten=0`. `changed_db=false`. No PII rows were emitted.

### Database-side Koin guard findings

The live D1 schema contains 19 Koin triggers. The active trigger definitions prove:

1. `koin_policy_config_only_winrate` accepts only Global `PROBABILITY`; it rejects batch mode/batch size.
2. `koin_round_probability_only` rejects non-`PROBABILITY` rounds and any batch ID/position.
3. The same round trigger requires payout snapshot bounds `18500–19500` basis points.
4. `koin_round_validate_settlement` requires `win_profit_percent` in `85–95` and total multiplier `18500–19500`.
5. The applied stake trigger allows `10000–10000000` cents (100–100,000 Koin), while current source validation allows 100–50,000 Koin.

The Koin reserve/settlement triggers and immutable ledger triggers exist, but zero Koin accounts/rounds/ledger rows means no production lifecycle has been exercised.

## 4. Active ZIP contract versus current source/migrations

The active ZIP README defines:

- Winrate 0–100% determines the MENANG/KALAH distribution; payout is a separate parameter.
- On MENANG: `N = M × r`, `H = M + N`, where `r = 0.89–0.95` in 0.01 steps. Therefore total prize is 1.89x–1.95x including the returned modal.
- On KALAH: the entire stake is lost.
- Both `PROBABILITY` and `BATCH_QUOTA` are required. Batch Global and each Per User scope are isolated; batch outcome order is server-randomized and remainder/partial allocation is recorded.
- Per User overrides only its target user's Winrate; mode, batch size, and schedule follow Global in this specification.

Current source evidence:

- Main `src/koin-engine.js` blob SHA: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- `resolvePolicy()` hardcodes `PROBABILITY` and `batchSize=null`.
- Settlement uses 85–95 profit percent and total multiplier 1.85x–1.95x.
- Main input validation enforces 100–50,000 Koin; the applied D1 trigger enforces 100–100,000 Koin. The ZIP does not specify minimum/maximum stake bounds.
- Migration 0031 seeds Global 50%; the active ZIP does not specify a numeric initial Global value.
- Migration 0032 sets a 50,000 Koin maximum; the active ZIP leaves bounds **BELUM DIKETAHUI**.
- Migration 0033 retires BATCH_QUOTA; the active ZIP explicitly requires BATCH_QUOTA.
- Production D1 remains at 0028, so migrations 0029–0033 are present in source but unapplied.

**Critical:** 85–95 in current code/schema is a payout-profit field, not Winrate. It must not be described or tested as a Winrate. The source/DB payout and batch contracts remain incompatible with the active ZIP.

## 5. Owner bootstrap candidate and production readiness

- Cloudflare Worker secret metadata lists only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No secret values were read. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- Production Owner and `owner_guard` rows are both 0.
- Current main `currentUser()` checks the Owner singleton guard, but current-main Owner control login still contains an Owner creation/adoption path.
- Candidate PR #126 head: `7e7751f7ac9e41be4660331aab0a42514903ec99`, draft/open, based on current main. Its `src/index.js` candidate changes Owner login to fail closed unless exactly one Owner matches `owner_guard`; first claim uses an authenticated Member session, bootstrap key, credential pair, and a D1 batch for guard/role/session/audit changes.
- Candidate PR #126 does not modify `src/koin-engine.js` or migrations 0029–0033. Candidate and main `src/koin-engine.js` share the same blob SHA.
- Exact-head GitHub Actions run `50364024468`: validation SUCCESS; deployment job SKIPPED. Log summary: 412 tests passed, 0 failed, 0 skipped. This is candidate regression evidence, not production acceptance or independent security review.
- Production Owner identity, eligibility, approver, custodian, recovery/revocation authority, and Member-to-Owner identity mapping remain **BELUM DIKETAHUI**.

## 6. Public baseline, backup, and rollback

- Fresh web-open attempts for `/`, `/privacy`, `/terms`, and `/api/health` returned inaccessible-URL errors before an HTTP response. HTTP status remains **BELUM DIKETAHUI**; no new screenshot or screenshot hash was produced.
- Cloudflare D1 metadata confirms `version=production`; current Time Travel bookmark is retrievable. Plan retention is **BELUM DIKETAHUI**. No export/restore rehearsal was run.
- Cloudflare documentation says D1 Time Travel retention is 7 days on Workers Free and 30 days on Workers Paid, and restoring overwrites the database in place. Worker rollback creates a new deployment routing 100% to the selected version; connected D1 resources are not rolled back, and version/static-asset skew must be considered. Official references:
  - https://developers.cloudflare.com/d1/reference/time-travel/
  - https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
  - https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/
- No D1 restore or Worker rollback rehearsal was performed.

## 7. Gate 0 decision

**GATE 0: NO-GO.**

Critical blockers still open:

1. Production Admin Koin write surface is enabled while the Koin policy-control row is unpaused and the Admin policy/provisioning endpoints exist.
2. Deployed v89 Owner guard gap and absent Owner secret bindings/identity custody.
3. BATCH_QUOTA disabled by source and live DB triggers, contrary to the active ZIP.
4. Payout factor and total multiplier constraints differ from the active ZIP.
5. Numeric stake bounds and initial Global value are not specified by the ZIP; source/migration values cannot become product decisions.
6. Public HTTP status and same-version screenshot baseline remain unverified.
7. Market Reference provider entitlement/licensing and exact symbol mapping remain open.
8. D1 export/restore and Worker rollback rehearsal remain unverified.

### Changes in this run

- Created this evidence file on `audit/gate0-v11`.
- Updated the existing execution progress ledger and active-ZIP acceptance matrix.
- No source code, tests, migration, public/auth page, production Worker, traffic, D1 schema/data, balance, ledger, round, settlement, user, session, or secret was changed.

**Next exact task:** `G0-RUN314-ADMIN-KOIN-WRITE-GATE-AND-OWNER-SESSION-QA` — use synthetic isolated local D1 to verify Admin write authorization, Owner session guard, first-claim concurrency/recovery, and fail-closed behavior; keep all changes on the existing non-production branch.
