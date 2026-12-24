# Run 484 — Live source, Worker, D1, and Arena regression recheck

**Timestamp:** 2026-12-25T00:29:01+07:00 (2026-12-24T17:29:01Z)  
**Mode:** production read-only + non-production QA branch  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive checks:** SHA-256 PASS; `unzip -t` PASS; manifest contains 65 entries excluding MANIFEST.

## 1. GitHub identity

- Repository: `aryaandrayugabali01-hue/bin`
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch at start: `audit/gate0-v11` at `6f9410a1c13aa34a8b6f138d22d0469b3b7d4ba4`
- PR #60: open, Draft, audit branch.
- PR #127: merged 2026-12-19.
- PR #170: open, Draft; no submitted reviews.
- PR #171: open, Draft; head `bac86f68f18ff92a20111ab383a43f51368b5d12`; no submitted reviews.

## 2. Active Cloudflare Worker

- Worker: `biner`
- Active version: **89**
- Version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`
- Traffic: **100%** to version 89.
- Deployment timestamp: `2026-12-15T04:30:16.168586Z`
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names observed only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Owner bootstrap names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` were not present in the active version bindings. Secret values were not read.

## 3. Production D1 — read-only evidence

Latest `d1_migrations` row is migration 0028, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.

Aggregated user roles: 1 ACTIVE Admin, 11 ACTIVE User, 0 Owner.  
`owner_guard`: 0 rows.  
Admin–Member assignment tables: no matching table.  
Global pause control: `is_paused=0`.

Koin row counts:
- `koin_accounts`: 0
- `koin_admin_operations`: 0
- `koin_ledger`: 0
- `koin_policy_versions`: 0
- `koin_policy_audit`: 0
- `koin_policy_batches`: 0
- `koin_rounds`: 0

Production schema gaps confirmed:
- `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents = 100,000.00 Koin.
- `koin_rounds.symbol` CHECK still contains only legacy `.vxc` symbols; canonical symbols are not yet allowed by the production table constraint.
- Only `koin_policy_batches_no_delete` exists. INSERT/UPDATE retirement guards from migration 0033 are not live.
- Migration 0030 (canonical symbols), 0031 (Global 50.00% seed), 0032 (50,000.00 cap), and 0033 (batch INSERT/UPDATE retirement) exist on main but are not applied to production D1.

All D1 calls were SELECT-only. `rowsWritten=0`; no production D1 state changed.

## 4. Source/API audit on current main

- `src/index.js` derives the request user from the authenticated session before calling `handleKoinRequest`.
- Admin Koin requests use `requireKoinAdminUser`; Member Koin requests use the authenticated user session.
- `src/koin-engine.js` enforces Admin/Owner versus Member role and scopes Member account, rounds, round detail, and ledger queries by the session-derived `user.id`.
- Member policy response includes `scope/source` and effective Winrate.
- Admin batch endpoint returns HTTP 410 / `LEGACY_FEATURE_DISABLED`.
- Current main validates canonical symbols, 100.00–50,000.00 Koin stake, PROBABILITY mode, and server-side profit component 85–95 inclusive. This source contract is ahead of production D1 schema 0028.

## 5. Arena regression found and QA fix

Current main `src/ui.js` had two acceptance gaps:
1. PRATINJAU reused `state.koinPreviewDirection`, and Batal only removed the sheet, so reopening preview could retain the previous direction.
2. Confirmation text did not contain the exact approved disclosure with effective Winrate and GLOBAL/PER USER source.

QA-only fix was committed on `qa/gate0-preview-disclosure-20261225-run11` and opened as PR #171:
- Preview opens with no direction; Batal clears the previous direction.
- Close/Batal controls are disabled while an idempotent create-round request may already have been accepted; the original payload/key remains recoverable.
- Exact non-cash Winrate disclosure is rendered with effective rate and source.
- Logout clears in-memory request lock while preserving per-user idempotency storage for recovery.
- Four regression tests added.

PR #171 CI run `51634650716` was **in progress** at the last check; the validate job had not yet completed. No PASS claim is made.

## 6. Public baseline and release

Direct web open attempts for `https://biner.my.id/`, `/privacy`, and `/terms` were not accessible through the web retrieval channel in this run. Existing screenshot artifacts remain in the audit branch, but same-viewport before/after visual comparison is still incomplete.

The repository deploy workflow runs production deployment only for an explicitly authorized `workflow_dispatch` on `main`, requiring Gate 0 GO, backup/restore evidence, rollback evidence, and separate migration/deploy approvals. PR #171 did not invoke deployment.

## 7. Decision

**GATE0_DECISION: NO-GO**

Critical blockers:
- Production D1 is at 0028 and does not have canonical symbol, 50,000 cap, Global seed, or batch write-retirement parity.
- No Owner and no Owner bootstrap secret bindings on active Worker v89.
- No Admin–Member assignment table in production.
- Public screenshot/visual comparison incomplete.
- Market feed and external display entitlement remain unverified.
- PR #170 has no independent security review; PR #171 CI is still pending.

**Production change statement:** public pages NO; Worker NO; D1 NO; balances NO; ledger NO; rounds NO; settlements NO; users NO; secrets/bindings NO; traffic NO.

**Next exact work:** complete PR #171 CI; obtain independent security review for PR #170; finish public visual baseline and Market Reference entitlement; then complete production parity/Owner/assignment/rollback evidence before any Gate 0 GO decision.

## 8. PR #170 candidate QA follow-up

- Exact head: `406af69609ba0d32a52e94439fcb9a07d5fc7442`.
- Candidate migrations: `0035_auth_session_generation.sql`, `0039_admin_user_assignments.sql`, `0040_retire_batch_quota_write_paths.sql`.
- Biner CI run `51587208446`: SUCCESS; validate PASS; production deployment job SKIPPED.
- Isolated restore run `51587199599`: SUCCESS on the same head.
- PR #170 remains Draft and has zero submitted reviews. These QA results do not prove production deployment parity or independent security approval.

## 9. PR #171 CI completion

CI run `51634650716` completed SUCCESS. The `validate` job passed; the production deployment job was SKIPPED. The validate workflow includes source packing, local D1 migrations, `npm run check`, and `npm test`. PR #171 remains Draft and unreviewed; no merge or deployment occurred.
