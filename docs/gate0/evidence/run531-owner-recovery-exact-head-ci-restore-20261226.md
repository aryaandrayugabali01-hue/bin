# Run 531 — Owner recovery exact-head CI, restore, and live D1 verification

**Timestamp:** 2026-12-26 19:25 WIB (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** PASS

## Repository and candidate identity

- Repository: `aryaandrayugabali01-hue/bin`
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch before this evidence commit: `audit/gate0-v11` at `899a0ddebb3cf3c39a0aeb9255f27192fb081de5`
- PR #170: open, Draft, unmerged, base main `242fe22363af465aa926dbb27acfd1e89f68d711`
- PR #170 candidate HEAD: `4b7f0de006789090d0c7df4cf54442cda3c1254f`
- Formal PR reviews: 0

## Candidate QA results

| Check | Run | Result |
|---|---:|---|
| Biner CI #3676 | 51941338508 | PASS |
| Full local D1 migration history | #3676 | PASS |
| `npm run check` | #3676 | PASS |
| `npm test` | #3676 | 485 pass, 1 skipped, 0 failed |
| Production snapshot restore #589 | 51941333244 | PASS |
| Snapshot D1 0028 verification | #589 | PASS |
| Isolated local restore + candidate migrations | #589 | PASS |
| Integrity / FK / policy verification | #589 | PASS |
| Restore regression suite | #589 | 486 pass, 0 skipped, 0 failed |
| Production Worker deployment | both | SKIPPED |

## Owner security tests in candidate

- Bootstrap-key-only mode passes only before the Owner singleton exists.
- Existing Owner requires both direct Owner credential secret names for release preflight.
- Partial credentials, wrong secret type, inactive Owner, inconsistent owner_guard, multiple Owners and missing auth mode fail closed.
- Secret lookup copies only binding names/types; a regression test proves the secret value property is never read.
- D1 Owner-state check uses SELECT and rejects nonzero or missing `rows_written` metadata.
- Google OAuth recovery test requires an active singleton Owner whose identity matches `owner_guard`; verifies Strict Owner-only cookie, four-hour lifetime and recovery audit event; rejects guard mismatch and multiple Owner records.

## Live production Cloudflare / D1 read-only evidence

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied migration ledger: 28 rows; last `0028_winrate_multiplier_contract.sql`.
- `owner_guard` exists but has 0 rows; Owner users 0.
- Active Admin 1; active Members 11.
- `users.auth_epoch` and `sessions.auth_epoch` absent; `admin_user_assignments` absent.
- `koin_policy_control` 1 row; policy versions/audit, Koin accounts/ledger/rounds and batch rows 0.
- Production policy schema still permits legacy `BATCH_QUOTA` in its CHECK constraint.
- Owner binding-name lookup returned no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; no secret values were requested or returned.
- D1 query metadata: `rows_written=0`; no schema or data change.

## Decision

QA Owner recovery and exact-head restore acceptance passed. Production Owner bootstrap and auth/assignment parity remain absent. PR #170 is Draft with no formal independent reviewer. Public baseline, full Market Reference acceptance, rollback/change-control and live acceptance remain open.

**GATE0_DECISION: NO-GO**

No production public/auth source, Worker, D1, secrets, users, balances, ledger, rounds, settlements, bindings, domain or traffic was changed.
