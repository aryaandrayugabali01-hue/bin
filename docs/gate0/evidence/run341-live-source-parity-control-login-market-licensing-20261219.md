# BINER Gate 0 — Run 341 Evidence

**Timestamp:** 2026-12-19T20:54:13+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection + non-production PR candidate remediation. No production writes or deployment.

## 1. Authoritative package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- `unzip -t`: PASS.
- `MANIFEST.json`: 64 declared payload files, 64/64 SHA-256 and size checks PASS.
- Root README and the four required 00_PANDUAN authority documents were reopened. The ZIP remains immutable; approved 15/19 December amendments override only their stated clauses.

## 2. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Existing audit branch before this run: `audit/gate0-v11` at `0c71861c1485a71dbbdca57c369f6c3fd81e8a47`.
- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Worker deployment workflow provenance: commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current main is 40 commits ahead, 0 behind.
- Domain: `https://biner.my.id`.
- D1: binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 migration history: 28 rows, latest `0028_winrate_multiplier_contract.sql`. Migrations 0029–0033 remain unapplied in production.

## 3. Read-only production D1 recheck

SELECT-only queries rechecked migration history, aggregate role counts, Koin table counts, and the Koin/Owner schema catalog.

- Roles: 1 ACTIVE Admin, 4 ACTIVE Members, 0 Owner; `owner_guard` rows = 0.
- Koin counts: accounts 0; Admin operations 0; ledger 0; rounds 0; policy versions 0; policy audit 0; retained batch rows 0.
- The Koin policy-batch table still has only the live no-delete guard; INSERT/UPDATE retirement guards from migration 0033 are not live.
- Global seed migration 0031 and 50,000.00 Koin stake-cap migration 0032 are not live.
- Worker binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`, or `TWELVE_DATA_API_KEY` binding name. Secret values were not read.
- Every D1 statement in this run was SELECT/catalog-only. `rows_written=0`; `changed_db=false`.

## 4. Exact deployed-source parity

The deployment workflow's source commit and GitHub tree blobs were compared directly with current main:

| File | Deployed commit blob | Current main blob | Result |
|---|---|---|---|
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` | DIFFERENT |
| `src/ui.js` | `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` | DIFFERENT |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` | DIFFERENT |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | SAME |
| `migrations/0028_winrate_multiplier_contract.sql` | `424607f5f8ba7c0cb1789a495315a70882dbb9f1` | `424607f5f8ba7c0cb1789a495315a70882dbb9f1` | SAME |
| `migrations/0030`–`0033` | absent from deployed tree | present on main | NOT DEPLOYED |

This proves source/schema drift, not merely an assumed version gap. Worker v89 cannot be treated as current-main Koin UI/API/engine parity.

## 5. Market Reference source and licensing

- Current main `src/market-data.js` uses Binance/Kraken for chart data and Kraken → Binance → CoinGecko ticker fallback.
- GOLD is mapped through PAXG, not direct XAU/USD. EUR/USD is absent. Required 30m interval is absent.
- Current Koin Arena UI still renders a placeholder for the reference feed; the existing legacy market endpoint is not proof that the Koin four-symbol/five-timeframe panel is wired.
- Official CoinGecko API Terms, latest version shown as 5 September 2025, §4.1.7.2 prohibits use of the API “for or to promote gambling”; §4.3 requires prominent “Powered by Coingecko” attribution. BINER is explicitly a closed-loop non-cash Koin game, but whether its exact mechanic falls within the provider's contractual term is not determined here. Written provider clarification is required before relying on CoinGecko for this product.
- Kraken's official API guide requires prior permission for certain non-personal commercial use of public endpoints, including market data. Binance's public market-data documentation establishes unauthenticated endpoint access, not BINER's external-display rights.
- No provider plan, written permission, attribution approval, or venue/region entitlement was found in the checked Worker binding names or source. Market Reference remains NO-GO.

Official sources:
- CoinGecko API Terms (latest version shown 5 September 2025): https://www.coingecko.com/en/api_terms
- Kraken API guide, Notices: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Binance Spot REST API information: https://developers.binance.com/en/docs/products/spot/rest-api

## 6. Auth/security candidate remediation

A source-order review of current main and PR #133 found that managed Admin password verification (PBKDF2) ran before the dual IP/username rate limiter. Therefore, a request for an existing managed Admin username could still incur expensive password verification even after the limiter would reject the request. Successful control login also cleared only the username limiter key, leaving the IP key accumulated.

Non-production PR #133 candidate was updated:
- `src/index.js`: dual IP/username limiter now runs before managed-account lookup/password verification; successful authentication clears both limiter keys.
- `tests/owner-admin-management.test.mjs`: added a regression assertion for limiter-before-PBKDF2 ordering and both-key reset.
- Source commit: `0e8034e1a1f213758cbd18b7a5ef468a8df7bd1c`.
- Test commit / current PR #133 head: `ccdb4546fd6702b94c4e5223200d383e355a8dc5`.
- GitHub Actions validation run `50495983127` was IN PROGRESS at capture. No CI pass is claimed.
- PR #133 remains OPEN/UNMERGED. Explicit security review is still pending.

This is a candidate-branch auth backend change only. It is not deployed and does not establish production Owner readiness.

## 7. Gate 0 decision

**GATE 0: NO-GO.**

Critical open items remain:
- deployed Worker v89 differs from current main in index/UI/Koin engine;
- production D1 remains at migration 0028; Owner/owner_guard/auth_epoch parity is absent;
- 50,000 Koin stake cap, Global 50% seed, and BATCH_QUOTA table write-retirement guards are not live;
- exact market symbols/timeframes, provider permission/plan, attribution and contractual classification remain unresolved;
- public baseline and multi-viewport comparison remain partial;
- production restore and Worker rollback/live acceptance remain unverified;
- PR #133 exact-head CI and explicit security review for the new auth candidate are pending.

## 8. Change boundary

- Public pages and auth UI: unchanged.
- Production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, roles, secrets, domain and traffic: unchanged.
- Non-production PR #133 auth backend source and regression test: changed.
- Audit-only evidence: written only to existing `audit/gate0-v11` branch.
- No audit documentation was pushed to main and no production deployment was triggered.

## 9. Next exact task

Check Actions run `50495983127` on PR #133 head `ccdb4546fd6702b94c4e5223200d383e355a8dc5`. If it fails, repair the failing candidate test/source and rerun exact-head CI; if it passes, request/verify explicit security review on this exact head. Continue the production Owner custody/parity, public baseline, market entitlement and restore/rollback acceptance work independently.
