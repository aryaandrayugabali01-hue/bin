# Run 244 — Owner credential issuance/reset audit

- Timestamp: 2026-12-16T19:34:11.183+07:00 (Asia/Jakarta); UTC: 2026-12-16T12:34:11.183Z.
- Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; verified SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS.
- Repository: `main` = `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch `audit/gate0-v11` before this run = `f0d27e2c8f38f3a8b777bad1a8235c2644fc0043`; audit PR #60 remains OPEN/DRAFT.
- Worker: `biner`; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; binding `DB -> biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: production metadata and D1 reads only; no secret values accessed.

## 1. Active ZIP requirements

- `01_RENCANA/01_WORK_BREAKDOWN.md:74-82` requires checking invitation, bulk provisioning, credential reset and initial allocation mechanisms; mass user creation or balance changes are prohibited until the mechanism is approved.
- `03_AUDIT_TAHAP_0/02_CHECKLIST_AUDIT_TAHAP_0.md:136-154` requires credential issuance/reset to be audited and only secret names to be recorded.
- `06_QA_DAN_RILIS/07_CHANGE_CONTROL_RILIS.md:7-10` prohibits reading/copying secret values into docs, commits, logs or screenshots.
- The active ZIP does not specify literal Owner secret names or an Owner credential issuance/reset runbook.

## 2. Current Cloudflare Worker secret bindings

Read-only GET of the Worker secret-binding list returned exactly these names and types:

- `ADMIN_USERNAME` — `secret_text`
- `ADMIN_PASSWORD` — `secret_text`
- `GOOGLE_CLIENT_ID` — `secret_text`
- `GOOGLE_CLIENT_SECRET` — `secret_text`

No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present on the active Worker. No secret value was requested, returned, copied, or changed.

Cloudflare OpenAPI evidence:
- `GET /accounts/{account_id}/workers/scripts/{script_name}/secrets` describes a names-only list.
- `GET /accounts/{account_id}/workers/scripts/{script_name}/secrets/{secret_name}` explicitly says the secret value is omitted.
- The `text` field in secret write schemas is marked `writeOnly`/sensitive.
- `PUT .../secrets` adds a secret by creating a new Worker version; DELETE removes one by creating a new version.

Official Cloudflare documentation:
- [Workers Secrets](https://developers.cloudflare.com/workers/configuration/secrets/) — last updated 30 Nov 2026; secret values are hidden after configuration; `wrangler secret put` deploys a new Worker version immediately; `wrangler versions secret put` creates a version that must later be deployed.
- [Wrangler secret commands](https://developers.cloudflare.com/workers/wrangler/commands/workers/) — documents `secret put`, `secret delete`, and versioned secret commands.

These are provider capabilities, not an approved BINER Owner issuance/reset procedure. No Cloudflare secret write, delete, rotation, version creation or deployment was performed.

## 3. Repository source and runbook audit

### Deployed/main source

- `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`.
- Lines 346-352: Owner control login reads `env.OWNER_USERNAME` and `env.OWNER_PASSWORD`; when both are absent, it returns `503 CONTROL_LOGIN_NOT_CONFIGURED`.
- Lines 652-661: deployed bootstrap rejects when both Owner login secrets exist, but otherwise accepts a configured `BINER_BOOTSTRAP_KEY` and performs guard insert, role promotion and audit as separate statements. This is the non-atomic path identified in Run 243.
- `wrangler.jsonc` blob `84e55f60f5cb42f15f70cb381be81dd0cae59f3f` declares the existing D1 binding only; no `secrets.required` declaration or Owner secret names.
- `.github/workflows/deploy.yml` blob `4af2cffa9b871c318053cdead1212dc9744e75b5` gates production deployment behind manual release/migration/deploy approvals and Gate 0 evidence. Its Cloudflare GitHub Actions input is a deployment API token fallback; it does not provision Owner credential bindings.
- `docs/GOOGLE_AUTH_SETUP.md` documents Google OAuth secrets and says Admin/Owner use separate credentials, but contains no Owner issuance/reset procedure. `docs/EXECUTION_WORKFLOW.md` is a general development/release workflow, not an Owner credential runbook. Repository search found no Owner reset/rotation runbook or `wrangler secret put` Owner procedure.

### Unmerged candidate PR #102

- PR #102 is OPEN, not merged; head `850abb250ff2027d7bb5ce96ddd76778e28143a0`; review submissions = 0; requested reviewers = 0.
- Candidate `src/index.js` blob `43afcac0194c684eea5c6c0cf696eb22aec265c8`.
- Candidate lines 425-431 keep Owner login bound to `OWNER_USERNAME`/`OWNER_PASSWORD`.
- Lines 821-845 fail closed unless both Owner credentials are configured and the bootstrap key passes a 32-byte/64-hex validation; bootstrap is Member-session based and rate-limited.
- Lines 82-100 add owner_guard singleton enforcement to `currentUser()`; lines 888-918 issue a four-hour Owner session in the atomic bootstrap/recovery batch.
- Lines 744-754 show Owner logout deletes only the current session token. Lines 776-786 are the normal Member-session password-change route and update `users.password_hash`; they do not rotate the Owner Cloudflare secret pair.
- Candidate Owner control-account rows use the sentinel `control-secret-only` password hash; actual Owner login remains based on Cloudflare secret bindings.
- The candidate provides Owner session recovery through the bootstrap endpoint, not a password reset/secret rotation endpoint.

### Session invalidation gap

The candidate's Owner session cookie is valid for four hours. The Owner logout endpoint removes only the caller's current token. Rotating `OWNER_USERNAME`/`OWNER_PASSWORD` at the provider does not, in the inspected code, invalidate other existing Owner sessions. No Owner-wide session-revocation or credential-reset API/runbook was found. This remains a separate security acceptance item.

## 4. Production D1 read-only check

D1 Studio read-only SELECTs against `biner-db` returned:

- `users.role='owner'`: 0 rows.
- `owner_guard`: 0 rows.
- Role counts: admin = 1; user = 3.
- Latest recorded migration: `0028_winrate_multiplier_contract.sql`.
- Every query reported `rowsWritten=0`; `changed_db=false`.

No personal user fields were selected.

## 5. Candidate validation status

- PR #102 exact head: `850abb250ff2027d7bb5ce96ddd76778e28143a0`.
- Actions #1365 / run `49719464329`: validation SUCCESS; source pack, isolated local D1 migration history, `npm run check`, and `npm test` passed; test result recorded as 367 passed / 0 failed / 3 TODO; production deployment job SKIPPED.
- Review submissions and requested reviewers remain zero. Green CI does not constitute independent security review or production acceptance.

## 6. Decision

**Owner credential issuance/reset path: BELUM DIKETAHUI.**

Verified: Cloudflare provides secret add/update/delete/rotation controls, and the active Worker exposes a names-only inventory. Not verified: a project-approved operator, secure issuance channel, initial Owner secret generation/approval, reset/rotation runbook, emergency recovery, or Owner-wide session revocation procedure.

Production Owner readiness remains **NO-GO** because Owner bindings are absent, Owner/guard rows are zero, deployed bootstrap is non-atomic, and the remediation candidate is unmerged/unreviewed. The active ZIP's credential audit requirement is therefore not closed.

## 7. Change boundary and next task

- Audit documentation only; no application source or tests changed.
- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- D1 schema/data: unchanged; SELECT-only, `rowsWritten=0`, `changed_db=false`.
- Balances, ledger, rounds, settlements, users, sessions: unchanged.
- Secrets: names only inspected; values not read or changed.
- No production deployment or secret version creation.

Next exact task: `G0-OWNER-SESSION-REVOCATION-ROTATION-245` — verify and, if needed, implement/test a safe Owner-wide session revocation mechanism on a non-production candidate branch before any credential rotation can be treated as recoverable. Continue independent Gate 0 items; no production mutation.
