# Run 274 — Owner bootstrap, PR #102, deployment binding, and Gate 0 contract recheck

**Task ID:** `G0-RUN274-OWNER-BOOTSTRAP-PR102-SECURITY-REVIEW-AND-DEPLOYMENT-BINDING-RECHECK`  
**Timestamp:** 2026-12-17T10:31:21.020Z / 2026-12-17T17:31:21+07:00 (Asia/Jakarta)  
**Active package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Package integrity and authority

- Reopened the exact Library ZIP at `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256 matches the owner-provided digest.
- `unzip -t`: no compressed-data errors.
- `MANIFEST.json`: all 64 declared files match exact byte lengths and SHA-256 values.
- Archive layout has one package directory `BINER_Rencana_Pengerjaan_Member_v1.1/`; its `README.md` is the package README authority. The archive itself does not place README.md at the outer ZIP root.

## 2. GitHub identity and PR #102

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `audit/gate0-v11` at `0c23459caf5af35e1ccedbb64169aa37ecaeda3d`.
- PR #102: OPEN, unmerged, base `main`, head `security/owner-guard-final-mainline-20261215`, head SHA `7390f5c539a491c852227a475b2b623372671511`; comparison is 82 commits ahead / 0 behind main.
- Exact-head GitHub Actions run #1484 / ID `49933039320`: SUCCESS; 381 pass, 0 fail, 3 TODO. Deployment job was skipped.
- Review submissions: 0. Review threads: 0. Requested reviewers: none. The discussion contains a failed automated Codex review/usage-limit notice, not an independent human security approval.
- PR #102 remains unmerged and no independent human review was available in the connected repository context.

## 3. Owner candidate source review

Current main still has the pre-remediation path:
- `src/index.js:82-99`: session lookup resolves the session user but does not require the Owner singleton guard.
- `src/index.js:651-661`: Owner bootstrap is separate guard insert, role update, and audit operations.

PR #102 candidate adds:
- `src/index.js:94-97`: Owner sessions must match the exact `owner_guard` row and singleton Owner count.
- `src/index.js:858-871`: bootstrap requires both `OWNER_USERNAME` and `OWNER_PASSWORD`, and validates the bootstrap key format before promotion.
- `src/index.js:888-945`: Member-first Owner bootstrap/recovery uses a D1 batch for guard, role, session and audit operations.
- `wrangler.jsonc`: declares required secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.
- `scripts/verify-worker-required-secrets.mjs`: checks only the Worker secret-name inventory through Cloudflare's List Secrets endpoint; it does not request secret values.

The candidate's own `docs/gate0/OWNER_BOOTSTRAP_SECRET_CUSTODY.md` still marks the designated Owner identity, approver, primary/recovery custodians, reset/revocation authority, and the relationship between control username and promoted Member identity as **BELUM DIKETAHUI**.

## 4. Live Cloudflare verification

- Worker: `biner`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Active version: v89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, serving 100% traffic.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Live secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Missing required Owner names: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.
- No secret values were read. PR #102 candidate is not deployed.

Cloudflare documentation confirms `secrets.required` is a supported Wrangler configuration property and validates required secret presence during deploy/version upload; the Worker Secrets API's list endpoint returns secret names. References:
- https://developers.cloudflare.com/workers/wrangler/configuration/ (updated 2026-12-16)
- https://developers.cloudflare.com/api/workers/secrets/methods/list/
- https://developers.cloudflare.com/workers/versions-and-deployments/ (updated 2026-11-28)

## 5. Production D1 read-only snapshot

- D1 API metadata reports `num_tables=24`, matching the direct SQL catalog's 24 application tables; the earlier `num_tables=0` discrepancy was not reproduced in this fresh lookup.
- Latest applied migration: id 28, `0028_winrate_multiplier_contract.sql`.
- Aggregate counts: active Owner 0; `owner_guard` 0; active Admin 1; active Member 3; sessions 3; notifications 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; policy audit 0; legacy wallets 18.
- `sqlite_master` confirms the live schema's legacy `.vxc` symbol constraint and Koin cents-based account/ledger fields.
- The live `koin_rounds` constraints still permit payout factor 85–95; `win_profit_percent` is 85–95 and total multiplier is 18500–19500 basis points.
- Every D1 query was SELECT-only; rows_written=0; changed_db=false.

## 6. Additional active-package mismatches re-confirmed

- `src/koin-engine.js:136-138` resolves all outcomes as `PROBABILITY`.
- `src/koin-engine.js:338-354` rejects client-supplied mode/batchSize and hardcodes Global mode to `PROBABILITY`.
- `migrations/0028_winrate_multiplier_contract.sql:24-31,41-48` blocks BATCH_QUOTA policy/round creation.
- `migrations/0027_koin_payout_factor_range.sql` and `0028_winrate_multiplier_contract.sql` allow 85–95; active package requires 89–95.
- Legacy `src/market-data.js` uses Kraken/Binance/CoinGecko mappings for PAXG/BTC/ETH/BNB/SOL/XRP and USDT; PAXG is a gold proxy, EUR/USD is absent, and the interval map omits 30m. This module is not the Koin Member visual-feed integration.

These are critical active-package contract mismatches, not waived by passing tests.

## 7. Decision and production boundary

**Gate 0: NO-GO.** PR #102 is a viable candidate with passing exact-head CI, but independent human review, Owner identity/custody assignments, and production secret-name readiness remain open. Outcome/BATCH_QUOTA/payout and Market Reference contracts also remain unresolved.

No public/auth pages, production Worker/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets were changed. No production provisioning, migration, deployment, or secret operation occurred.

**Next exact task:** `G0-RUN275-API-INVENTORY-AND-OWNER-ROUTE-ENFORCEMENT-RECHECK` — continue read-only route/API and ownership inventory while Owner approval/custody remains unassigned.
