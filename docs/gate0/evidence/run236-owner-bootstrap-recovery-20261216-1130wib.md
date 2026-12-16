# Run 236 — Owner bootstrap recovery credential gate

- Timestamp: 2026-12-16T11:30:02+07:00 (Asia/Jakarta).
- Authoritative package: \`BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip\`.
- Package SHA-256: \`37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad\`.
- Manifest: 64/64 declared files matched their byte length and SHA-256; zero mismatches.
- Repository main: \`f7a23ff8dc5549f6980c213ff5fb69225a1ca797\`.
- Worker: \`biner\`, version 89, 100% active deployment.
- D1: \`biner-db\`, UUID \`25ca82bc-ff0a-48ef-8a53-71cfa9832485\`; applied migration ledger ends at 0028.

## Active-package boundary

The active ZIP requires the Gate 0 audit to cover credential issuance/reset and to record secret binding names only. It does not prescribe the literal Owner secret names or a bootstrap credential policy. README.md also prohibits placing real credentials in documentation. The requirement below is therefore derived from the existing Worker login/recovery implementation, not represented as a new product decision.

## Production read-only evidence

Cloudflare Worker settings GET returned binding names only:

- \`DB\` (D1)
- \`ADMIN_USERNAME\`, \`ADMIN_PASSWORD\`
- \`GOOGLE_CLIENT_ID\`, \`GOOGLE_CLIENT_SECRET\`

No \`OWNER_USERNAME\`, \`OWNER_PASSWORD\`, or \`BINER_BOOTSTRAP_KEY\` binding name is present. Secret values were not requested or read.

Read-only D1 checks:

- \`d1_migrations\`: latest applied migration is 0028.
- \`users WHERE role='owner'\`: 0.
- \`owner_guard\`: 0.
- \`koin_accounts\`: 0.
- \`koin_ledger\`: 0.
- \`koin_rounds\`: 0.
- \`koin_policy_control\`: singleton exists, \`is_paused=0\`.
- D1 tool metadata for these queries: \`rowsWritten=0\`.
- Run-level database mutation flag: \`changed_db=false\`.

## Candidate review and finding

PR #102 is open against main, unmerged and undeployed. Candidate branch: \`security/owner-guard-final-mainline-20261215\`.

Static review checked:

1. Owner sessions require a matching singleton \`owner_guard\` row and exactly one Owner identity.
2. Admin and Owner route namespaces select separate session cookies and enforce role checks.
3. First-time bootstrap uses the Member session unless an Owner session is already present.
4. Bootstrap key format is constrained to 32 random bytes represented as 64 hexadecimal characters and compared with constant-time equality.
5. Bootstrap attempts are rate-limited by IP and Member ID.
6. Owner promotion, guard claim, Owner session insertion, audit insertion and Member-session deletion execute in one D1 batch with dependent \`changes()\` predicates.
7. Owner control login returns \`503 CONTROL_LOGIN_NOT_CONFIGURED\` when either Owner credential is unavailable as a complete pair.
8. The prior bootstrap handler rejected a partial credential pair but allowed both Owner credentials to be absent. It could promote the Member, delete the Member session and issue a four-hour Owner session even though subsequent Owner control login was unavailable. This left no supported login/recovery path after that session expired.

## Regression and candidate fix

- Regression test added to \`tests/owner-bootstrap-wrangler-d1.integration.test.mjs\` in commit \`9740ae9b61bf040552a1757629363156d0bb39b7\`. It uses synthetic Member/session data and an isolated local Wrangler D1 with only the bootstrap key configured. Acceptance: HTTP 503 \`OWNER_CREDENTIAL_CONFIGURATION_REQUIRED\`; zero Owner rows; zero guard rows; original Member session retained.
- Minimal guard added to \`src/index.js\` in commit \`850abb250ff2027d7bb5ce96ddd76778e28143a0\`. Bootstrap now refuses to promote the first Member unless both Owner control-login credentials are configured.
- Exact-head CI run #1365 (\`49719464329\`) was in progress at capture; full migration step passed and validation step was running. No pass is claimed until the workflow completes.
- PR #102 review and review-thread APIs returned empty arrays. Independent human security review remains outstanding.

## Safety / decision

No production secret, user, session, role, Worker, D1, balance, ledger, round, settlement or public/auth page was changed. No deployment or production migration was run.

\`GATE0_DECISION: NO-GO\`. Owner/bootstrap readiness remains incomplete until exact-head CI is complete, an independent security review is recorded, and the release-time credential binding plan is verified without exposing values.
