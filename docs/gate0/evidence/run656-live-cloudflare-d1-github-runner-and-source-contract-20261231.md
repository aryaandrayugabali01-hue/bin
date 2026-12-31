# Run 656 — live Cloudflare/D1, source contract and post-incident GitHub Actions retry

**Timestamp:** 2026-12-31T08:31:39+07:00 Asia/Jakarta  
**Task:** G0-656-LIVE-CONTROL-PLANE-AND-EXACT-HEAD-RETRY-001  
**Mode:** production read-only; GitHub QA workflow retry; no production writes.

## Authority
- ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64.
- BOS 19 Dec override: r=0.85–0.95; N=M×r; H=M+N; total 1.85x–1.95x including stake.

## GitHub
- Main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit pre-head `310ceb48e354eeb2da08dd70a7118be5e264145f`.
- PR #170 head `433e5d9ca18708732060b943b1210c0ff1e5cda4`, Draft, 195 commits, 62 files, 0 reviews; main.protected=false.
- PR #127 merged 2026-12-19T06:30:17Z at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.

## Cloudflare/D1
- Worker biner v89 / 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- Binding DB → biner-db, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. Owner names absent; no values read.
- D1 latest migration 0028, applied_at `2026-12-15 04:30:11`; 26 total tables including two internal (24 app).
- Roles: Admin/CLOSED=1; User/ACTIVE=5; User/CLOSED=11; Owner=0. owner_guard=0; auth_epoch columns and admin_user_assignments absent.
- Koin accounts/ledger/rounds/policy versions/audit/batches all 0. Stake cap still 100,000 Koin; .vxc symbols remain in DB CHECK; 0030/0031/0032/0033/0040 not live.
- All D1 queries SELECT-only; rows_written=0; changed_db=false.

## Source
- Main Koin engine uses profit 85–95 inclusive, total 1.85x–1.95x, stake 100–50,000, PROBABILITY only; outcome uses effective Winrate and secure randomness; no market price input.
- Main product-contract test rejects obsolete 0.89–0.95. Last known main CI #52756784966: 419/419 PASS (not rerun this turn).
- Market feed is Kraken/Binance/CoinGecko 24h tickers for PAXG/BTC/ETH/BNB/SOL/XRP plus synthetic USDT, TTL 5s, max stale 60s; missing XAU/USD, EUR/USD and timeframe candles. Entitlement unknown.
- Candidate 0040 adds stronger BATCH_QUOTA retirement triggers; not live. Candidate first Admin creation path seeds Global 50.00% with Admin actor; test asserts it.

## CI
- Reran Biner CI #52852378012, G0-537 #52852371347 and restore #52852371387. Attempt 5 all failed before runner/steps at 01:33:17–19Z; `steps=null`, runner not assigned, logs 404/BlobNotFound. No test or restore executed.
- GitHub Status marked Actions run-start delay incident resolved at 00:19 UTC; our 01:33 UTC retries still failed. Incident is context, not proven complete cause. Billing/runner-policy settings unavailable via connector.
- GitHub Docs: private-repository hosted-runner usage can be blocked after included compute is consumed without a valid payment method; unverified possibility, not diagnosis.

## Decision
- Public baseline PASS from Run655.
- Gate 0 NO-GO: production parity, Owner custody, market contract/entitlement, exact-head QA/restore, schema-aware rollback and independent release protection incomplete.
- No public/auth page, Worker, D1, secret, binding, domain, traffic, user, balance, ledger, round or settlement changed.

## D1 Time Travel check
- Read-only Cloudflare D1 Time Travel bookmark lookup returned a current bookmark for existing `biner-db`.
- No restore was invoked. Bookmark availability is not equivalent to verified backup/restore or schema-aware rollback; isolated restore acceptance remains NO-GO.

## Second post-incident retry
- Attempt 6 reran Biner CI #52852378012, G0-537 #52852371347 and restore #52852371387; all failed before runner assignment at 2026-12-31T01:39:44Z–01:39:48Z.
- Biner job `163707032863` had zero steps; logs returned 404/BlobNotFound. No test or restore step executed.
- The failure occurred approximately 81 minutes after the official incident was marked resolved; exact repository/account-level cause remains BELUM DIKETAHUI.
