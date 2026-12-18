# Run 303 — API transport regression and production identity refresh

**Timestamp:** 2026-12-18T20:31:39+07:00  
**Task:** `G0-API-ERROR-RETRY-REGRESSION-068`  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authoritative package verification

- SHA-256 matches the active owner-provided value.
- ZIP integrity check: `unzip -t` — no errors.
- Manifest: 64/64 listed payload files match both declared byte length and SHA-256.
- Authority hierarchy was re-read from the package README, Master Plan, final product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist, WBS, and QA acceptance.

## 2. Current production identity — read-only

- Repository current main: `bdc1d9246c6ec7ca72d369b8480264f0d7440636`.
- Production Worker: `biner`, v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only `sqlite_master`: 26 tables including Cloudflare internal `_cf_KV`; production D1 applied migrations: 28, latest `0028_winrate_multiplier_contract.sql`.
- Read-only counts: Owner users 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0.
- D1 query metadata: `rowsWritten=0`. No DDL/DML was issued.

## 3. Source finding and candidate change

Current main `src/index.js` returns standardized JSON error envelopes but does not expose retry metadata for HTTP 429. Auth limiter messages already instruct a 15-minute wait; current-main dual-key admission uses 8 attempts in a 900-second window.

Non-production candidate:
- Branch: `fix/gate0-api-transport-contract-20261218`
- Base: `bdc1d9246c6ec7ca72d369b8480264f0d7440636`
- Source commit: `81ce62b25db19141322f606da4cf0a8fd4e459cf`
- Test correction commit / exact PR head: `83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715`
- Draft PR: [#120](https://github.com/aryaandrayugabali01-hue/bin/pull/120)

Source change: HTTP 429 responses now include `Retry-After: 900`. No other response body or status contract was changed.

New `tests/api-transport-contract.test.mjs` covers:
1. Unsupported API method and OPTIONS return 404, not 405; no permissive CORS/Allow headers.
2. Cross-origin unsafe mutations return 403 `CROSS_ORIGIN_FORBIDDEN`; same-origin requests reach normal route handling.
3. Dual-key auth limiter admits eight attempts, rejects the next attempt atomically, returns `RATE_LIMITED`, and emits `Retry-After: 900`.
4. Member `api()` wrapper performs one fetch and has no automatic replay/backoff.

The client intentionally remains no-auto-retry; idempotency-key reuse remains the server-side replay protection. OPTIONS is not enabled and CORS allow headers remain absent, preserving the same-origin-only boundary.

## 4. CI and public smoke

- Current main CI run #1836 on `bdc1d9246c6ec7ca72d369b8480264f0d7440636`: validate SUCCESS; production deployment job SKIPPED.
- Candidate exact-head CI run #1843 on `83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715`: PENDING at this evidence timestamp. No PASS claim is made.
- Superseded candidate head `ea14b61379de28f812672640f1364da5a0ee0e5f` had run #1840 in progress; the test file was corrected before exact-head validation.
- Direct web access to `https://biner.my.id` and `/api/health` was inaccessible in this run. No production Koin GET endpoint was invoked. Public screenshot baseline was not recaptured.

## 5. Production boundary and decision

No production Worker deployment, D1 migration/write, balance, ledger, round, settlement, user/session, secret, public page, or auth page was changed. The source/test changes exist only on the non-production candidate branch.

**Gate 0 remains NO-GO.** API transport regression acceptance is pending exact-head CI. Production source parity, Owner readiness, schema/outcome conformance, public route smoke, and other Gate 0 critical items remain open.

## 6. D1 legacy and schema detail (supplementary read-only SELECT)

- Counts: users 5; legacy wallets 18; legacy ledger 0; deposit requests 0; withdrawal requests 0; exchange trades 0; sessions 4; auth identities 4. No personal rows were selected.
- Actual koin_rounds DDL still constrains symbols to legacy .vxc values, payout_factor_bp to 85–95, and total_multiplier_bp to 18500–19500. Active ZIP requires the canonical symbol set and win-profit factor 89–95%; production schema remains incompatible.
- koin_policy_versions table allows a BATCH_QUOTA enum value, but current-main insertPolicy rejects mode/distributionMode/batchSize and production triggers still enforce Probability/old payout constraints.
- SELECT metadata rowsWritten=0. No production data or schema changed.

## 7. Exact-head CI failure analysis and correction

- Candidate head 83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715 Actions #1843 completed FAILURE: 398/400 tests passed.
- The two failures were test-harness assumptions, not application regressions: unsupported-method/OPTIONS and same-origin fallthrough tests expected 404 without authenticating, while the router correctly returned 401 before the protected-route fallback.
- Regression harness was corrected to provide an isolated QA Member session and assert the 404 fallback for authenticated requests. No source-code change was needed for this failure.
- Corrected exact head: 0e0126b64629ea6d2b91872dd5c5fac9748b8bc4. Actions #1853 is queued; result pending.

## 8. Deployed-source parity delta

- Existing Worker v89 source-map evidence identifies deployed source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f.
- GitHub compare confirms current main bdc1d9246c6ec7ca72d369b8480264f0d7440636 is 31 commits ahead / 0 behind that deployed source commit.
- The delta includes src/index.js and src/ui.js changes, migrations 0029 and 0030, deployment/restore workflows, and multiple auth/Koin regression tests. Production D1 remains at 0028, so these main changes are not deployed.
- Worker/current-main parity remains NO-GO; no deployment was attempted.

## 9. Production Koin trigger definitions (read-only)

- sqlite_master returned 13 Koin triggers. Global policy trigger rejects any distribution mode other than PROBABILITY and any batch_size; round insert trigger rejects BATCH_QUOTA.
- Round snapshot trigger requires old 1.85x–1.95x total multiplier. Settlement trigger constrains win profit to 85–95%, outcome to immutable planned_outcome, and state transition to RUNNING→SETTLED.
- Stake trigger enforces 100.00–100,000.00 Koin; active final ZIP cap is 50,000.00 Koin. This is another production schema blocker.
- Reservation/settlement triggers mutate materialized account balances and append ledger rows atomically at trigger level. No operational Koin accounts/rounds/ledger exist in production, so no transaction behavior was exercised.
- D1 Studio metadata: rowsWritten=0.

## 10. Corrected exact-head CI result

- Candidate exact head 0e0126b64629ea6d2b91872dd5c5fac9748b8bc4, GitHub Actions #1853 (run ID 50307217088): SUCCESS.
- Source pack PASS; dependency install PASS; full migration history applied to isolated local D1 PASS; npm run check PASS; npm test 400/400 PASS, 0 failures, 0 skipped.
- The four new API transport regressions passed, including the corrected authenticated-session route fallthrough test.
- Existing BINER Worker deployment job was SKIPPED. PR #120 remains draft/open and undeployed.
- API transport regression acceptance: PASS on this candidate head only. Overall Gate 0 remains NO-GO.
