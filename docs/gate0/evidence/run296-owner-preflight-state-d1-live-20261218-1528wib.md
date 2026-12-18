# Run 296 — Owner preflight state, live D1 and authority drift

**Timestamp:** 2026-12-18T15:28:34+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package integrity:** ZIP CRC PASS; manifest 64/64 payload files passed SHA-256 and byte-length checks.  
**Mode:** production control-plane reads + SELECT-only D1 query + isolated local Node tests. No production mutation.

## 1. Identity and live resources

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f340abe74cdae8fe4284860327f52dbe3d03f382`.
- Audit branch before this evidence update: `audit/gate0-v11` at `2845f4b34d1590ddd56c55e545351e863a385fa1`.
- Candidate preflight branch: `fix/gate0-owner-preflight-state-20261218`, latest commit `c1c605528f48b5ba829db882d0c9abc00dd67fa5`; 4 commits ahead of main, 0 behind; three files changed.
- Worker: `biner`; latest deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100% traffic.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; account `67d2069a9ae076d3ce63a9aca629ea8b`; database reports version `production`.
- Live D1 inventory: 24 tables; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.

## 2. Owner runtime configuration — reproduced blocker

Cloudflare Worker secret metadata was read using the documented secret-name endpoint. Only binding names and types were retained; values were not requested or printed:

- `ADMIN_PASSWORD` — `secret_text`
- `ADMIN_USERNAME` — `secret_text`
- `GOOGLE_CLIENT_ID` — `secret_text`
- `GOOGLE_CLIENT_SECRET` — `secret_text`

No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding exists on the active Worker.

The current main runtime confirms:
- `src/index.js` `controlLogin()` reads `OWNER_USERNAME` and `OWNER_PASSWORD`; when neither direct credential is configured it returns HTTP 503 `CONTROL_LOGIN_NOT_CONFIGURED` (source lines 435–443).
- `POST /api/owner/bootstrap` requires `BINER_BOOTSTRAP_KEY` for first claim (lines 817–842). Once an Owner exists, a Member bootstrap attempt is rejected as `OWNER_ALREADY_INITIALIZED` (lines 847–855). A bootstrap key alone therefore cannot recover an expired Owner session after initialization.
- Merged PR #114 added a name-only preflight that accepts bootstrap-only mode regardless of whether an Owner already exists. Its Codex review contains an unresolved P2 finding: restrict bootstrap-only mode to an uninitialized Owner. The current main preflight does not query D1 Owner state.

## 3. Production D1 — SELECT-only evidence

A single aggregate SELECT checked `users.role='owner'`, `owner_guard`, active Owner count, and guard-to-Owner match count.

| Field | Result |
|---|---:|
| Owner rows | 0 |
| owner_guard rows | 0 |
| active Admins | 1 |
| active Members | 3 |
| legacy wallets | 18 |
| Koin accounts | 0 |
| Koin ledger rows | 0 |
| Koin rounds | 0 |
| policy versions | 0 |
| policy batches | 0 |
| policy audit rows | 0 |

D1 query metadata: `rows_read=9`, `rows_written=0`, `changed_db=false`. No production DML/DDL/migration was run.

The active Worker is therefore missing both Owner authentication configuration and an initialized Owner singleton. The current release preflight would correctly fail on this live state, but its bootstrap-only acceptance rule is unsafe for a later release after Owner initialization.

## 4. Non-production fix committed

Candidate branch `fix/gate0-owner-preflight-state-20261218` changes only:
- `scripts/check-owner-secrets.mjs`
- `tests/owner-secret-preflight.test.mjs`
- `.github/workflows/deploy.yml` (preflight step label only)

The new preflight:
1. Reads Worker secret binding names and types only; requires `secret_text`.
2. Reads the existing `biner-db` Owner/owner_guard singleton state through one SELECT-only D1 query.
3. Verifies D1 response metadata reports `rows_written=0` and `changed_db=false`.
4. Allows bootstrap-only mode only when no Owner and no owner_guard exist.
5. Requires direct `OWNER_USERNAME` + `OWNER_PASSWORD` after an Owner exists.
6. Fails closed for partial credential pairs, wrong secret types, disabled Owner, unknown/inconsistent singleton state.

Local validation against the candidate files:
- `node --check scripts/check-owner-secrets.mjs`: PASS.
- `node --test tests/owner-secret-preflight.test.mjs`: 14/14 PASS, 0 failed, 0 skipped.
- Live sanitized inputs reproduce `OWNER_AUTH_MODE_NOT_CONFIGURED`, as expected from the active production bindings and D1 state.

The existing main Actions run #1751 remains PASS (382/382; `npm run check` and `npm test` passed; production deploy SKIPPED). This is not an exact-head validation of the new candidate branch.

## 5. CI handoff blocker

A draft PR was not created:
- Primary repository-owner GitHub connector returned `link_id must identify an eligible linked account` for `create_pull_request`.
- The secondary linked account has read-only repository permission and GitHub rejected PR creation with HTTP 422 `must be a collaborator`.
- Candidate branch commits exist, but no PR-triggered exact-head Actions run is available yet. No workflow dispatch was attempted.

## 6. Authoritative-package drift on main

The active ZIP README explicitly requires `PROBABILITY` or `BATCH_QUOTA` (line 172), payout factor 0.89–0.95 (lines 119, 133, 151), and non-cash closed-loop Koin (line 12).

Current repository `main/README.md` lines 20–24 instead states:
- `BATCH_QUOTA` was retired by a 15 December amendment;
- payout is 1.85x–1.95x total (85%–95% profit);
- `1 Koin = Rp100`.

These statements conflict with the owner-designated 11 December ZIP, which remains the sole active authority. Do not infer that the repository README amendment supersedes the ZIP.

## 7. Gate 0 decision and production boundary

**GATE 0: NO-GO.** Owner custody/runtime configuration remains unproven; candidate preflight fix lacks exact-head CI; product-authority drift remains unresolved; all other previously recorded critical Gate 0 items remain open.

During this run:
- Public pages/auth source: unchanged.
- Production Worker/deployment: unchanged.
- Production D1/schema/data: unchanged.
- Balances, legacy wallet rows, Koin ledger, rounds, settlements, users, sessions and secrets: unchanged.
- No migration, export, restore, rollback, provisioning or production deploy.
- SQL writes: 0; database changed: false.

## 8. Next work

- `G0-OWNER-PREFLIGHT-CI-047`: obtain a GitHub connector identity with repository PR-write permission, open a draft PR for the existing candidate branch, and require exact-head `npm run check && npm test` before accepting the fix.
- Continue an independent Gate 0 item while PR creation remains blocked: complete the approved public-route baseline and verify the ZIP-vs-main product-authority discrepancy is explicitly recorded in the decision matrix.
