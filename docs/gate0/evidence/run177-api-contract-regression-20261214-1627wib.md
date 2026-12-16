# Run 177 — API contract regression evidence

Timestamp: 2026-12-14T16:27:46+07:00 (Asia/Jakarta)  
Authority: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
Package SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad

## Repository alignment
- Main: 5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660.
- Existing audit branch was aligned to current main in merge commit b55c4d406827514ca87e9c8ed03b22ff648ca5be.
- Source blobs now match main: src/index.js 7223896e43dfb229afc0d0d1e7d84a41874dbd18; src/ui.js bd414ee9187e4690a13b92da92634bc5d75a82a8; package.json 1ea736de9b20ea4923714895b04354ccdd27557a.

## Synthetic regression file
`tests/gate0-api-contract.test.mjs` adds eight contract tests:
1. Legacy wallet and market query routes return 410 LEGACY_FEATURE_DISABLED before D1/session access.
2. An authenticated request to /api/koin/rounds returns 404 NOT_FOUND; anonymous access returns 401 UNAUTHENTICATED.
3. Admin and Owner namespaces reject mismatched portal roles with 403 FORBIDDEN; wrong portal cookie returns 401.
4. A blocked registration IP returns 429 RATE_LIMITED before payload parsing or writes.
5. Global pause returns 503 SYSTEM_PAUSED before session lookup on a mutating Member route.
6. Member A cannot mark Member B's notification by resource ID; SQL binds Member A's session-derived ID and returns 404 NOTIFICATION_NOT_FOUND.
7. Malformed JSON on a protected profile route returns 400 REQUEST_FAILED in the standard error envelope.
8. OPTIONS notification preflight returns 404 and emits no CORS allow headers.

## CI evidence
- Validation-only PR: https://github.com/aryaandrayugabali01-hue/bin/pull/60
- Actions run: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49254281019
- runtime_changed=false; source:pack PASS; dependency installation PASS; npm run check PASS; npm test 300/300 PASS, 0 failed, 0 skipped.
- Eight new cases passed as test IDs 62–69 in the Actions log.
- Production Worker deployment job SKIPPED.

## Scope and limitations
Tests use synthetic D1 mocks against the current main Worker source. They do not establish full live response schemas, external caller identity, or Koin service behavior. No Koin API exists on main. OPTIONS/CORS is not an enabled cross-origin contract. External consumers remain BELUM DIKETAHUI.

Cloudflare live Worker/D1 revalidation was not available to this non-interactive run. Run 176 remains the last verified live snapshot: Worker biner v74 at 100%; D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. No D1 read or write was issued in Run 177.

## Production change boundary
No public/auth/runtime source, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed. No deploy, migration, DDL, DML, provisioning, backup restore, or rollback was run.
