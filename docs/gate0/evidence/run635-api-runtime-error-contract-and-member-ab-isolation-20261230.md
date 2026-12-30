# Gate 0 Run 635 - API runtime/error contracts and Member A/B ownership

**Timestamp:** 2026-12-30T18:25:47+07:00 (Asia/Jakarta)  
**Task ID:** G0-635-API-RUNTIME-ERROR-AND-AB-OWNERSHIP-ACCEPTANCE-001  
**Mode:** production read-only recheck; synthetic QA changes confined to the candidate branch and its disposable restored-D1 test clone.

## 1. Authority package integrity

- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original source name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad - MATCH.
- ZIP CRC test: PASS.
- MANIFEST.json: 64 listed files verified, 64 PASS, 0 missing, 0 mismatched.
- Root README remains the package authority. Its historical payout interval 0.89-0.95 is superseded only by the direct BOS amendment: r=0.85-0.95 inclusive, step 0.01; N=M*r; H=M+N. Admin Winrate remains a separate outcome-distribution control. BATCH_QUOTA is retired and Koin has no IDR value or exchange rate.

## 2. Production identity and read-only D1 recheck

- Repository main: aryaandrayugabali01-hue/bin
- Current main commit: 41f0116a1629fdaedbdd035d454d587c6a737f7c
- Worker: biner; deployed version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1, created 2026-12-15T04:30:16.168586Z.
- Domain: biner.my.id
- D1 binding: DB -> biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker cron: * * * * *.
- Production D1 applied migration head: 0028.
- Actual production schema does not contain users.auth_epoch, sessions.auth_epoch, or admin_user_assignments. owner_guard exists but contains 0 rows.
- Read-only aggregate counts: koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; owner_guard=0.
- system_control.is_paused=0; koin_policy_control.is_paused=0; no triggers were returned for either pause-control table.
- All D1 steps were SELECT/PRAGMA reads. rows_written=0; changed_db=false.

## 3. Current-main API/source finding

Evidence in current main:
- src/index.js:82-110 resolves the session from the cookie hash and expiry, checks ACTIVE status and Owner guard, but has no auth_epoch session-generation check.
- src/index.js:107-114 permits either the Admin session or the Owner session to enter the Koin Admin request path.
- src/index.js:770-781 routes /api/admin/koin/* through that shared privileged-session resolver.
- src/koin-engine.js:6 defines the JSON error envelope {ok:false,error:{code,message}}.
- src/koin-engine.js:525-556 accepts both admin and owner roles on /api/admin/koin/*; Member Koin endpoints require role user. Error mapping includes 400 validation errors, 401 authentication/session errors, 403 role errors, 404 missing/foreign resources, 409 idempotency or insufficient-Koin conflicts, and 503 pause/unconfigured-policy states.

Current main therefore still lacks the candidate's Owner exclusion and Admin-to-Member assignment boundary. The live D1 schema also lacks the columns/table required by the candidate. This is a production parity blocker, not a reason to run migrations during Gate 0.

## 4. Isolated candidate and A/B acceptance

- PR #170 remains Draft/open. Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
- Candidate head after this run: cf8afc1521a7763ce283c6dc3777613455f77af4.
- Candidate compare against current main: diverged, 166 commits ahead and 2 behind; merge base 242fe22363af465aa926dbb27acfd1e89f68d711. Rebase/current-main parity and review are still required before any merge.
- Candidate src/index.js:111-181 implements schema-aware session generation and rejects Owner use of Admin Koin operations; src/koin-engine.js:189-226 scopes Admin Member detail through active admin_user_assignments; src/koin-engine.js:522 onward scopes Admin Koin data by the authenticated Admin.
- Existing tests: tests/admin-user-assignment.test.mjs:23-86 covers exclusive claims, stale Admin session invalidation, assigned-only provisioning/policy writes, Owner-only release and assigned Member detail. tests/gate0-koin-account-isolation.test.mjs:112-143 checks account/statistics, round and ledger query tampering with a FakeD1 adapter; it is not a restored-D1 HTTP integration test.
- Prior restored-D1 workflow #52618320744 passed on earlier candidate head 0acfa1cbdfa98558907480fbee969c6940d5558e: 519 tests, 519 pass, 0 fail, 0 skipped. The Admin A/B list/claim/status HTTP integration subtest passed on that earlier head. G0-537 run #52618320765 also passed on that earlier head.
- This run added a restored-D1 HTTP integration extension in tests/admin-assignment-restored-d1-http.integration.test.mjs:171-591. It creates synthetic Member A/B sessions, assigns A to Admin A and B to Admin B, provisions both on the disposable clone, starts one isolated round per Member, verifies account/round/ledger reads ignore a foreign user_id query, rejects cross-Member round/detail access, and checks INVALID_ROUND_FILTER, INVALID_LIMIT and INVALID_IDEMPOTENCY_KEY responses. The test setup only normalizes pause flags in the disposable local clone.
- Test-only commit: cf8afc1521a7763ce283c6dc3777613455f77af4.
- Candidate Biner CI run #52740848185 is in progress at this evidence capture. The restore-specific integration assertions have not yet been verified on the new head; the prior restore run is not evidence for this new test extension.

## 5. QA and decision

- Current-main Biner CI #52720740423: validate passed; npm run check && npm test; 418 tests, 418 pass, 0 fail, 0 skipped. Deploy job skipped.
- Candidate CI #52740848185: in progress; no pass claim.
- No public/auth runtime code, production Worker, production D1, production balances, ledger, rounds, settlements, or user records were changed.
- Gate 0 remains NO-GO. Critical blockers: production D1 is still at 0028 without auth_epoch/admin_user_assignments; current main still permits Owner into Koin Admin; candidate PR #170 is Draft and 2 commits behind main; the new restored-D1 Member A/B Koin API assertions await execution on the new candidate head; public baseline, market-provider/freshness evidence, restore/rollback parity and final live acceptance remain open.

## 6. Next exact task

G0-636-MARKET-PROVIDER-RIGHTS-AND-REQUIRED-SYMBOL-TIMEFRAME-ACCEPTANCE-001: verify the current main and deployed Worker market-reference provider, symbols, timestamp/freshness, stale/disconnected/rate-limit/error behavior and fallback, while the new restored-D1 test remains pending. Revisit the new candidate integration result when a restore run for cf8afc1521a7763ce283c6dc3777613455f77af4 is available.

## 7. Market Reference source audit (same Gate 0 run)

- src/index.js:581-615 disables legacy /api/market requests with symbol or rates query parameters (410 LEGACY_FEATURE_DISABLED); the no-query GET route at 653-661 uses the legacy snapshot. The current Member refresh path at src/ui.js:4063-4077 skips that endpoint for authenticated users.
- Member Koin Home/Arena at src/ui.js:5060-5115 displays the four required symbols as placeholders and has no market feed. Round-duration buttons are not market timeframes. No Koin-specific market endpoint/data hook is present.
- Legacy src/market-data.js:46-53 uses 7-second request timeouts; ticker TTL 5 seconds and stale cap 60 seconds at 175-176; Kraken -> Binance -> CoinGecko ticker fallback at 217-297; chart feed Binance -> Kraken at 334 onward. It maps PAXG/BTC/ETH/BNB/SOL/XRP/USDT, not the required XAU/USD and EUR/USD; GOLD is a PAXG proxy; chart intervals do not include 30m.
- Provider response timestamps are not preserved; updatedAt is local fetch time. HTTP errors fall through to another provider; explicit Retry-After handling, backoff and distributed rate limiting are absent. No Member Koin WebSocket/disconnect/reconnect state exists because no feed is connected.
- Current official guidance: Kraken public REST market-data calls at about 1 request/second or less generally stay within limits (https://support.kraken.com/articles/206548367-what-are-the-api-rate-limits-); Binance documents HTTP 429/418 and Retry-After, with required backoff (https://developers.binance.info/en/docs/products/spot/rest-api); CoinGecko free Demo/keyless access is for testing/exploration, while commercial use requires an eligible paid plan and attribution (https://www.coingecko.com/en/api/ and https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses).
- Outcome separation confirmed at source boundary: the Koin engine does not import/use market-data.js, and Member disclosure states that market data is visual only. Market Reference integration remains PARTIAL/NO-GO; provider rights for Kraken/Binance remain BELUM DIKETAHUI.

## 8. Fresh official market-data rights confirmation

- Binance API Market Data Terms v1.0, last updated 2026-12-04: CC BY-NC-SA 4.0 non-commercial licence; commercial licensing is expressly excluded and commercial use requires a separate written enterprise data licence. Source: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Kraken API Center Notices require prior permission for non-personal commercial use of public endpoint data, including market data; no BINER permission record was found. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- CoinGecko free Demo/keyless access has no commercial rights; paid plans grant standard commercial rights with prominent attribution and hyperlink. Source: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses
- Biquote Terms allow in-product display only to the extent Biquote can grant upstream rights, prohibit raw-feed redistribution and provide no SLA; prior Run 629 probe is technical evidence only, not a licence. Source: https://api.biquote.io/terms.html
- Twelve Data classifies public websites, app/client-portal charts and user-facing price display as external use requiring Venture or Enterprise; no BINER plan is evidenced. Source: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- The legacy public ticker component src/ui.js:4146 renders prices without a visible provider credit. Public pages were not changed. The product's closed-loop/non-cash rule does not by itself determine upstream commercial-use classification.
- Market-provider rights remain NO-GO; the Member Koin feed remains disconnected and market data remains isolated from outcome logic.
