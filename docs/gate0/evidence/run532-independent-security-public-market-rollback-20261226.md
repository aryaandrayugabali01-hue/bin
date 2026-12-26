# Run 532 — Independent Security, Public, Market and Rollback Evidence

**Task ID:** G0-532-INDEPENDENT-SECURITY-REVIEW-AND-PUBLIC-MARKET-ROLLBACK-EVIDENCE-001  
**Timestamp:** 2026-12-26T20:31:54+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection + isolated QA evidence review

## 1. Authority and repository identity

- Reopened Library package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`).
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Archive: 65 entries; CRC integrity check passed.
- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch at run start: `audit/gate0-v11`, HEAD `7549ebf83a89be0f783c3a3f629ee7f5d4950a3d`.
- Product reconciliation PR #127 is closed and merged at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd` on 2026-12-19T06:30:17Z. Its body records the 15/19 December product amendments and continued Gate 0 NO-GO boundary.

## 2. Production Worker and D1 identity

Cloudflare read-only Worker API:

- Worker: `biner`.
- Active version: **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Traffic: **100%** to version 89.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret-name metadata only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Missing Owner secret names: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. Secret values were not requested or read.

Cloudflare read-only D1 API:

- Database version: production; 24 tables; file size 442,368 bytes.
- Applied migration history: 28 rows, ending at `0028_winrate_multiplier_contract.sql`.
- `users.auth_epoch`: absent.
- `sessions.auth_epoch`: absent.
- `admin_user_assignments`: absent.
- Role/status aggregate: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner.
- Counts: `owner_guard=0`; `koin_accounts=0`; `koin_ledger=0`; `koin_rounds=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; `koin_policy_batches=0`; legacy `wallets=18`.
- `koin_policy_batches` and round/policy batch columns remain in the 0028 schema. The batch table has a no-delete trigger but no INSERT/UPDATE retirement trigger in the live trigger inventory. The round insert trigger rejects non-`PROBABILITY` and non-null batch references. Migration 0040 retirement is not live.
- Live `koin_round_validate_stake_bounds` trigger remains 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. The approved 50,000.00 cap is not live.
- No Global policy seed exists in production because `koin_policy_versions` has zero rows; migration 0031 is not live.

All D1 statements were SELECT or PRAGMA inspection. Every returned query metadata block reported `rows_written=0`, `changed_db=false`, and `changes=0`.

## 3. PR #170 security-review and candidate QA state

- PR #170 remains **open / Draft / unmerged**.
- Exact candidate HEAD: `4b7f0de006789090d0c7df4cf54442cda3c1254f`; base is current main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Requested reviewers: empty.
- Formal review submissions: empty.
- Inline review comments: empty.
- The connected project identity is the PR author. A formal approval from this identity cannot satisfy independent review. No second project identity was used.

Exact-head QA evidence:

- Biner CI #3676, run `51941338508`: **SUCCESS**. Source packing, dependency installation, full local D1 migration history, source/regression validation passed. Deploy job was **SKIPPED**. Recorded result: 485 passed, 0 failed, 1 skipped.
- Production-snapshot restore #589, run `51941333244`: **SUCCESS**. The workflow exported the production snapshot read-only, verified it was exactly migration 0028, restored it into isolated local D1, applied candidate migrations, verified integrity/policy state, ran the candidate suite, and removed temporary snapshot files. Recorded result: 486/486 passed. No production D1 write occurred.

Rollback compatibility evidence in `tests/historic-worker-v89-rollback-compatibility.test.mjs`:

- Test around line 196 proves active production Worker v89 is not rollback-compatible after `auth_epoch` and Admin assignment migrations: stale-generation sessions and missing assignment predicates are accepted by v89.
- Test around line 565 rehearses a schema-aware candidate Worker retained before migrations 0035/0039, applies those migrations to the same isolated 0028 clone, then restarts the retained Worker and verifies Owner/Admin/Member and assignment/session-revocation behavior.
- This is a positive isolated-clone rollback rehearsal, not a production rollback or approval to migrate/deploy. A production rollback-compatible target and release sequence remain unaccepted.

## 4. Public baseline attempt

- The existing 21-route contract and earlier HTTP/screenshot evidence remain the accepted historical baseline.
- A fresh Cloudflare Browser Rendering `/content` request to `https://biner.my.id/` returned control-plane HTTP 429 with Retry-After 37,550 seconds before an origin response was obtained.
- Web retrieval of the root, `/robots.txt`, and `/sitemap.xml` also returned tool-level inaccessible/internal errors, not origin HTTP statuses.
- No new screenshot was captured or accepted. The 429 is a Browser Rendering quota response and is not evidence that the site is down.
- Public baseline remains PARTIAL / NO-GO pending full same-viewport screenshot and quantitative visual comparison coverage.

## 5. Market Reference source and provider rights

Current main source review:

- `src/market-data.js:1-3`: supported chart intervals omit 30m.
- `src/market-data.js:55-56`: Binance mapping converts GOLD/PAXG to `PAXGUSDT`; other symbols are treated as `SYMBOLUSDT`.
- `src/market-data.js:132-135`: Kraken maps GOLD/PAXG to `PAXGUSD`; no direct XAU/USD or EUR/USD mapping exists.
- `src/market-data.js:175-183`: ticker cache TTL 5 seconds, stale fallback ceiling 60 seconds, required bases PAXG/BTC/ETH/BNB/SOL/XRP.
- `src/market-data.js:336-355`: chart normalization/provider path supports the legacy bases and intervals, not the approved four-symbol contract.
- `src/ui.js:4903-4926`: Member Koin data loading fetches policy, account, rounds and ledger; it does not fetch `/api/market`.
- `src/ui.js:5080-5094`: Arena displays the four approved labels but quote/chart values remain unavailable placeholders.
- `src/koin-engine.js:114-140`: outcome policy resolves server-side and hardcodes `PROBABILITY`; market-data is not an input to this resolver.

Current official provider documentation rechecked 2026-12-26:

- Twelve Data says external display to people outside the company requires Venture or Enterprise; redistribution requires Enterprise+. Attribution is required when external users see the data. Sources: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data and https://support.twelvedata.com/en/articles/12647398-attribution-rules
- Twelve Data Terms §2.2–2.4 limits external display/redistribution to the subscription tier, add-on or separate written agreement: https://twelvedata.com/terms
- Binance Spot REST documentation supports the 30m kline interval and public market-data endpoints, but only for Binance-supported spot instruments; it does not supply the required XAU/USD and EUR/USD mappings. Sources: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md and https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md
- Project evidence of an applicable Twelve Data business plan, exact XAU/USD/EUR/USD entitlement, exchange approvals or external-display licence remains absent.

Market Reference remains visual-only and separate from the outcome engine. The approved four-symbol/30m live-feed acceptance remains NO-GO.

## 6. Product-amendment parity

Current main `src/koin-engine.js` source implements:

- Profit component 85–95 inclusive in 1% steps; total multiplier 1.85x–1.95x including stake.
- Stake bounds 100.00–50,000.00 Koin in integer hundredths.
- Policy resolver always selects `PROBABILITY` and `batchSize: null`.

Production D1 remains migration 0028 with a 100,000.00 Koin stake ceiling, no Global seed and retained legacy batch schema. Current-main source compliance is not deployed-production parity.

## 7. Change boundary and decision

No public/auth source, production Worker, production D1 schema/data, balances, ledger, rounds, settlements, users, Owner account, secrets, bindings, domain or traffic were changed.

**Gate 0 remains NO-GO.** Critical blockers include production schema/Worker parity, Owner bootstrap and assignment enforcement, independent security approval, complete public visual baseline, approved live Market Reference mapping/licensing, and accepted production rollback/change-control evidence.

### Next exact task

`G0-533-API-EXTERNAL-CONSUMER-AND-ROLLBACK-CONTROL-INVENTORY-001`

Continue read-only API/external-consumer inventory and release/rollback control inspection while the Browser Rendering quota is unavailable. Preserve all production boundaries and keep unverified facts marked BELUM DIKETAHUI.
