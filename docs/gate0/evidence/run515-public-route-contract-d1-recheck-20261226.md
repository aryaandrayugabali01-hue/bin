# Run 515 — Public route contract and production parity recheck

**Timestamp:** 2026-12-26T05:37:51+07:00 (Asia/Jakarta)

**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` — SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## Identity
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`, head after code changes `9bfd8359f79179273430f71f77cff45f24307a02`.
- Worker: `biner` v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, latest applied migration 0028, 24 tables.

## Route baseline
- Capture workflow #4, run ID `51858393002`, artifact ID `17875973607`.
- Artifact SHA-256: `9c91fab5e79e5cc95c6ee62c24de584fe4d20e6ac58f827ee0cdd87b3e2dbac2`.
- HTTP checks: 18/18 matched, 0 mismatches. `/robots.txt` returned 200 with Cloudflare Content Signals text; response header showed `server: cloudflare`. The Worker source does not contain a `/robots.txt` route. Cloudflare documents the Content Signals policy response for applicable zones; exact zone setting remains unknown.
- Screenshot attempts: 13/13 returned HTTP 403 and title `Just a moment...`; valid visual comparisons: 0. Challenge-page screenshot hashes are not accepted as site baseline screenshots.
- Cloudflare Browser Rendering API returned 429 with Retry-After 5305 seconds; no retry. Direct container HTTP lookup failed at DNS resolution.

## Code change
- Added `scripts/gate0-public-route-contract.mjs` and `tests/gate0-public-route-contract.test.mjs`.
- Updated `scripts/gate0-public-baseline.mjs` to use the shared map and record `server`, `cf-ray` and `cf-cache-status` response headers.
- Corrected `/robots.txt` expected status to 200 based on the current HTTP capture.
- Local route regression test: 1 passed, 0 failed. Full audit-branch CI on head `9bfd8359f79179273430f71f77cff45f24307a02` was still in progress at the time of this record.

## Production D1 read-only snapshot
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- Users: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner; owner_guard 0; no admin_user_assignments; no auth_epoch columns in users/sessions.
- Koin account, admin operation, ledger, round, policy version, policy audit, policy batch, idempotency and notification tables: 0 rows. Legacy wallets 18; legacy ledger 0.
- Controls: koin_policy_control and system_control each have one unpaused row.
- Production stake trigger: max 10,000,000 cents = 100,000.00 Koin. Approved maximum is 5,000,000 cents = 50,000.00 Koin.
- Batch table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. New round trigger already restricts to PROBABILITY and null batch IDs.
- D1 queries were SELECT-only; rows_written=0; changed_db=false.

## QA and decision
- PR #170 candidate exact head `ec95c22a4cf877d4264618f121f0afe8a5cfc30d`: Biner CI run `51851488482` succeeded with 484/484 tests; isolated restore run `51851486321` succeeded through candidate migration 0040. No production restore or deploy.
- PR #170 and PR #60 remain Draft with zero formal review submissions. Independent security review is not satisfied.
- Gate 0 remains **NO-GO**: screenshot baseline, production schema parity, Owner/account isolation, market feed/licensing, rollback approval and independent review remain open.

## Change declaration
Public pages: unchanged. Auth pages: unchanged. Production Worker: unchanged. Production D1: unchanged. Balances, ledger, rounds, settlements and users: unchanged.
