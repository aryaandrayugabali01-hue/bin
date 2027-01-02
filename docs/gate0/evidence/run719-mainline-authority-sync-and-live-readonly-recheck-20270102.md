# G0-R719 — current authority sync, exact-head CI and live read-only recheck

**Timestamp:** 2027-01-02T17:56:38+07:00 (Asia/Jakarta)  
**Task ID:** G0-R719-MAINLINE-AUTHORITY-AND-TEST-PARITY-RECONCILIATION-001  
**Mode:** Audit branch / production read-only.  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad

## 1. Authority package verification

- Reopened the exact Library package at /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip.
- ZIP SHA-256 matches the pinned value.
- ZIP integrity check passed.
- Root README.md and priority documents were read. The root README remains the highest authority within the immutable package; the direct BOS 19-Dec correction and 15-Dec amendment override only their stated scopes.
- MANIFEST.json: all 64/64 listed files matched recorded byte lengths and SHA-256 digests; no missing or mismatched entries.

## 2. GitHub current-main authority reconciliation

- Repository: aryaandrayugabali01-hue/bin.
- Current main: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab.
- Audit branch pre-run: fa882760a317511be10cd8edc51b85287b21bad2.
- Audit branch after the four content-sync commits: 17271c2cc7660547d52d37ab1a5f2aeb5121c3f8.
- GitHub compare at pre-run: main contained two commits absent from the audit branch; the audit branch had 2,881 commits not in main. The branch is highly divergent and is not a merge candidate.
- Synced the final current-main content for only these product-authority/test files onto the existing audit branch:
  - docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md
  - README.md
  - tests/member-koin-ui.test.mjs
  - tests/product-contract-reconciliation.test.mjs
- Post-sync SHA checks confirm those four files are byte-identical to current main. This is content reconciliation, not a history merge or runtime-code merge.
- src/ui.js remains byte-identical to current main. src/koin-engine.js differs from current main and was not changed; its source-level diff remains for review. No runtime source, migration, workflow or public/auth code was changed.

## 3. Exact-head CI

- Push-triggered Biner CI: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53287817105, head 17271c2cc7660547d52d37ab1a5f2aeb5121c3f8.
- At this evidence capture the validation job was still in progress. Checkout, Node setup, runtime-change detection and source packaging had succeeded; dependency installation, isolated full migration history and npm run check && npm test had not yet completed.
- Prior PR #176 exact-head CI #53242072447 is SUCCESS: 603 total, 602 passed, 0 failed, 1 skipped. The skipped test is the restored-production-D1 Admin A/B HTTP integration test; it requires an explicitly enabled integration run and a non-empty restored production snapshot.
- PR #176 UI Boot QA #53242072442 is SUCCESS. Root-only 393×852 report: HTTP 200, splash hidden, breathing logo present, old spinner absent, 0 page errors, 0 failed requests; unauthenticated /api/auth/me returned 401 and /api/market returned 200. Artifact SHA-256: 72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13.
- PR #176 remains Draft/unmerged. Its changed-file list includes src/koin-topup.js, Dipay callback/API, migrations/0041_koin_topup_qris.sql, and 22/24-Dec Top Up authority documents. These conflict with the active 19-Dec authority and must not be treated as a release candidate.
- The restore rehearsal in PR #176 uses a synthetic local migration-0028 snapshot and applies candidate migrations through 0041. It is not a production D1 backup/restore rehearsal.

## 4. Current production Worker and D1 — read-only

- Worker biner: active version 64964be0-4b03-451b-a4ab-f89bad948723, deployment 836d7011-5551-432f-9756-cbd4b7406a8e, 100% traffic; Cloudflare deployment record timestamp 2027-01-01T17:42:34.072586Z.
- D1 biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485: latest applied migration 0028_winrate_multiplier_contract.sql.
- SQLite catalog: 24 application tables and 34 triggers.
- Aggregate role/status counts: Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11; Owner=0. owner_guard table exists but has 0 rows.
- admin_user_assignments is absent. users.auth_epoch and sessions.auth_epoch are absent.
- Koin tables exist but rows are all zero: accounts=0, admin operations=0, ledger=0, rounds=0, policy versions=0, policy audit=0, policy batches=0.
- koin_round_validate_stake_bounds still permits 10,000,000 cents = 100,000.00 Koin, above the active 50,000.00 Koin product cap.
- koin_policy_batches has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. New round/policy triggers constrain new policy/round paths to PROBABILITY, but the archive table remains writable.
- Worker binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names are absent; no secret values were read.
- D1 query metadata for every statement: rows_written=0, changed_db=false, changes=0. All queries were SELECT/PRAGMA only.

## 5. Market Reference provider-rights refresh

- Twelve Data Terms of Use currently state that external display to users must be expressly permitted by subscription tier/add-on or written agreement. Its current support matrix says Venture/Enterprise cover external display, Enterprise+ is required for redistribution, and displayed data requires attribution. Its business pricing page says non-US regional price data may need additional commercial approval. Exact BINER account plan, regional approval, exact BTC/USDT and ETH/USDT catalog rows remain BELUM DIKETAHUI.
- Binance Vision Dataset Terms v1.1 (last updated 2026-12-21) grant a non-commercial CC BY-NC-SA licence except for expressly permitted personal own-funds trading; other commercial use requires a separate written enterprise data licence. Its 2026-12-21 FAQ says a free or pre-launch feature can still be commercial if it supports paid memberships, attracts customers or promotes services. BINER's actual membership/commercial classification remains BELUM DIKETAHUI.
- Kraken API guide says prior permission is required for certain non-personal commercial uses of public endpoints, including market data; current Global Terms restrict use of content to the user's own benefit absent prior permission.
- CoinGecko API Terms prohibit use of its API for or to promote gambling. Whether BINER's closed-loop non-cash game falls within that clause remains BELUM DIKETAHUI.
- No provider is approved. No provider API, key or secret was accessed.

Official sources:
- https://twelvedata.com/terms
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://twelvedata.com/pricing-business
- https://support.twelvedata.com/en/articles/12647398-attribution-rules
- https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md
- https://github.com/binance/binance-public-data/blob/master/FAQ.md
- https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- https://www.kraken.com/legal/global-terms
- https://www.coingecko.com/en/api_terms

## 6. Decision and production boundary

**GATE 0: NO-GO.** Critical blockers remain Owner custody, assignment/auth-generation schema, production stake-cap and batch-retirement parity, complete public baseline acceptance, market provider rights/coverage, production backup/restore and Worker rollback evidence, and authenticated Member/Admin live acceptance.

No public/auth pages, production Worker, D1 schema/data, bindings, secrets, accounts, roles, sessions, balances, ledger, rounds or settlements were changed. No migration, export, restore, provisioning or deployment was performed.


## 7. Current-main market source recheck addendum

Current main src/market-data.js blob bc918d5466e2a308682e8bd54561ed3f8d0c2357 is a 24-hour ticker feed for PAXG/BTC/ETH/BNB/SOL/XRP plus a USDT display row, with Kraken → Binance → CoinGecko fallback. No 1m/5m/15m/30m/1H OHLC feed is present. Current main src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 contains no market/price/ticker/quote/OHLC references; src/member-market.js is absent on main. Market Reference remains NO-GO; outcome separation is confirmed at source level.


## 8. Exact-head audit CI final result

Biner CI #53288330364 completed SUCCESS on head 02e676bba59292fb7f1704a3e0c9ebcd54faff37. Validate job 165026806303 passed source packaging, dependency installation, the full local D1 migration history, npm run check and npm test. Final test count: 445 passed, 0 failed, 0 skipped. The Worker deploy job was SKIPPED. This verifies the audit branch test/check state only; it is not production deployment, production migration, or production restore evidence.
