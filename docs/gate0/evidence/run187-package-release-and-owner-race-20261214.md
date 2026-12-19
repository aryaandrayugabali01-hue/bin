# BINER Gate 0 — Run 187 evidence refresh

**Timestamp:** 2026-12-14T23:23:46+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Package integrity

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Materialized bytes: 7,873,015.
- SHA-256 computed from the materialized ZIP: exact match with the owner-provided hash above.
- `unzip -t`: PASS.
- Root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`, Gate 0 checklist, and public-baseline template were reopened.
- `MANIFEST.json`: all 64 listed files match their byte lengths and SHA-256 values; 0 mismatches.
- Manifest status explicitly identifies this as a documentation/mockup package, not proof of runtime or deployment implementation.

## 2. Repository and release-control identity

- Repository: `aryaandrayugabali01-hue/bin`; default branch: `main`.
- Current main full SHA: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Existing Gate 0 audit branch: `audit/gate0-v11`; pre-run head: `fe7b0657cb744668a4ceafb5ee91137ec16e4b89`.
- `main` branch API response reports `protected=false`, protection disabled, and required status checks empty.
- Audit branch API response also reports `protected=false`.
- Repository rulesets endpoint returned an empty array.
- Direct branch-protection read returned 403 `Resource not accessible by integration`; the branch object and rulesets response above independently expose the current unprotected state.
- Main `wrangler.jsonc` blob `e413ba3f6f7005e860617ee98336f97a177cdfd5` confirms Worker `biner`, entry `src/index.js`, D1 binding `DB` to `biner-db`, database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, and `workers_dev=true`. It has no `routes` entry; the custom-domain mapping remains unverified without Cloudflare control-plane access.
- Main `package.json` blob `1ea736de9b20ea4923714895b04354ccdd27557a` exposes `source:pack`, `dev`, `deploy`, `db:local`, `db:remote`, `test`, and `check`; no build or lint script is defined.

## 3. Exact-head CI evidence

| Ref | Commit | Actions run | Validation | Worker deploy |
|---|---|---:|---|---|
| main | `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660` | #886 / `49238363888` | `npm run source:pack`, `npm run check`, `npm test` 292/292 PASS | SKIPPED |
| audit/Gate 0 | `fe7b0657cb744668a4ceafb5ee91137ec16e4b89` | #962 / `49325999044` | `npm run source:pack`, `npm run check`, `npm test` 300/300 PASS | SKIPPED |
| Owner candidate predecessor | `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a` | #951 / `49323697570` | `npm run source:pack`, `npm run check`, `npm test` 302/302 PASS | SKIPPED |
| Owner candidate new fix | `a70c33b0bf36a2802900e791370ee61c743ceeaa` | #964 / `49335217291` | PENDING at capture | Not run yet |

Run #962 job log confirms 300 passed, 0 failed, 0 skipped. Run #951 job log confirms 302 passed, 0 failed, 0 skipped. Run #886 job log confirms 292 passed, 0 failed, 0 skipped. All three deploy jobs were skipped; no Worker upload occurred.

## 4. New Owner bootstrap race found and candidate-only correction

Reviewing PR #62 exact head `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a` found a remaining concurrency window:

1. Two Member bootstrap requests can both read no Owner and no `owner_guard`.
2. The first D1 batch claims the singleton guard and promotes its Member.
3. The second batch then fails the guard insert and conditional promotion; its conditional Owner-session insert makes no row.
4. The audit insert was unconditional, so SQLite `changes()` becomes 1 for the audit row.
5. The following Member-session delete uses `AND changes()=1`, so it can delete the losing Member session even though no Owner session was issued.

This race is distinct from the previously fixed audit-write failure. The previous sequential second-claimant test did not exercise both requests passing the initial reads.

Candidate correction on PR #62:
- `auditStatement()` now optionally inserts via `INSERT ... SELECT ... WHERE changes()=1`.
- Bootstrap and recovery audit rows are gated on the immediately preceding successful Owner-session insert.
- Member/Owner session rotation therefore runs only after a successful session insert and successful audit insert in the same D1 batch.
- Added synthetic regression `concurrent Owner bootstrap conflict preserves the losing Member session`, which injects a competing Owner claim between the initial guard read and the write batch.
- Candidate commit: `a70c33b0bf36a2802900e791370ee61c743ceeaa`.
- Exact-head Actions #964 / `49335217291` was pending at capture. No PASS is claimed yet.
- PR #62 remains draft/open/unmerged and requires independent security review.

## 5. Phase sequencing and public baseline

- PR #61 `Apply MT-style terminal UI to authenticated BINER Member` changes `src/ui.js` plus visual-spec/docs/tests. Its base is still main; it is not merged.
- Because the package gates visual Phase 1 on a captured public baseline, PR #61 was converted from ready-for-review to draft. It remains open and unmerged on `ui/member-terminal-reference-2026-12-14` at `7d8148438520feb2b6afb7bda6b9f454136f6994`.
- A fresh web open of `https://biner.my.id/` reported the URL inaccessible in the web runtime.
- Local resolver/HTTP probe could not resolve `biner.my.id` or the historical workers.dev hostname. This is evidence of this runner's DNS limitation, not proof that the production zone is down.
- No baseline screenshot, route HTTP status, or visual hash was produced. Public baseline remains BELUM DIKETAHUI.

## 6. Cloudflare and production boundary

- Cloudflare Worker diagram and Cloudflare OpenAPI search calls both returned `User input required but current turn is running in a non-interactive mode`. No live control-plane call completed.
- Current active Worker version, deployment ID, traffic percentage, custom-domain route, live D1 schema/migration count, and secret-name inventory remain BELUM DIKETAHUI for this run.
- No production D1 SQL was dispatched; no migration, backup/restore, provisioning, or production Worker deployment occurred.
- `rows_written=0`; `changed_db=false`.

## 7. Gate 0 decision

**NO-GO.** Critical unknowns remain: live Worker/D1 state, public HTTP/screenshot baseline, independent Owner security review, release branch protection, rollback/restore verification, and complete Koin API/ledger/outcome/market/account-isolation acceptance. No functional round, ledger, provisioning, schema, or data work is authorized by this evidence.
