# Run G0-R686 — Production source provenance and read-only parity

**Timestamp:** 2027-01-01 15:31 Asia/Jakarta (2027-01-01T08:31Z)  
**Mode:** Cloudflare/GitHub read-only; D1 SELECT-only; no production mutation.

## Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP integrity: PASS; 65 entries.
- Active root README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; the similarly named README under `99_ARSIP_NON_AKTIF` is a historical pointer. The direct 19 December BOS authority in current main supersedes only the exact conflicting scopes.

## Repository and CI

- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Current main SHA: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- PR #180 is merged at that SHA. Main CI run #53107088704: SUCCESS; production deploy skipped.
- PR #183 head: `ad83c8a847a96dc61e8b1af9d64aba187762be59`; Draft/open/unmerged; no review submissions returned. Exact-head CI #53108239448: SUCCESS, 422/422 per PR evidence; production deploy skipped.
- Compare main to PR #183: PR head is 1 commit behind and 13 commits ahead. Keep PR unmerged pending synchronization/review and Gate 0 acceptance.
- Audit branch at run start: `audit/gate0-v11`, SHA `5a4dc0ba300a78edb24bbf7a000eb44e3ad2bc0f`.

## Production Worker source provenance — resolved

- Worker: `biner`; domain `biner.my.id`.
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Downloaded v89 source map contains nine `sourcesContent` entries. Git blob SHA-1 of all nine deployed source contents was compared against GitHub files at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`: **9/9 exact matches**.
- That source commit was created `2026-12-15T04:28:49Z`; its CI run #49463356231 is SUCCESS.
- Therefore v89 source provenance is now identified as commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Current main `7a6f04e...` is 50 commits ahead of that deployed source commit. Source provenance is no longer BELUM DIKETAHUI; production/source parity remains incomplete.

## Production D1 — SELECT-only

- Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Worker binding `DB`.
- Table inventory: 24 tables.
- `d1_migrations` max id 28; latest `0028_winrate_multiplier_contract.sql`.
- Read-only aggregate: owner_guard 0; active Owner 0; policy versions 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; legacy batch rows 0.
- Production schema still accepts six legacy `.vxc` round symbols and `BATCH_QUOTA` in legacy policy/round constraints. Migrations 0030–0033 are not applied. Main has candidate migrations for canonical symbols, Global 50% seed, 50,000 cap and batch-write retirement.
- D1 query metadata: rows_written=0; changed_db=false.

## Owner/Admin custody

- Current main `src/index.js` still contains the legacy Admin secret fallback at lines 408–409. PR #183 removes direct Admin-secret bootstrap and adds Owner-only manual Admin provisioning regression coverage.
- Active Worker secret-name listing returned `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` only. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` were not present in the secret-name listing. Their existence as non-secret vars is not established.
- Production Owner/Owner Guard rows remain zero. No credentials or secret values were read.

## Market Reference and disclosure

- Current main `src/koin-engine.js` accepts exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; new-round stake maximum is 50,000.00 Koin; outcome mode is PROBABILITY.
- Current main Koin Home/Arena UI lists the four approved symbols, but quote/chart values remain placeholders and no five-timeframe chart selector/feed is evidenced. Round durations are not chart timeframes.
- Current main confirmation copy does not yet contain the exact required BOS disclosure string.
- `src/market-data.js` still defines a separate six-base ticker module; its relation to the Koin Arena feed is not established. Do not count it as proof of the four-symbol/five-timeframe Koin feed.

## Release and public baseline

- Main deploy workflow uses explicit `workflow_dispatch` with release authorization, D1/Worker approvals, exact audit HEAD, and backup/restore plus Worker rollback evidence checks.
- PR #183 has no review submissions. Main branch-protection status could not be read through this connection (GitHub API 403); mark BELUM DIKETAHUI.
- Existing public baseline evidence remains PASS for deployed v89 (48/48 captures, 28/28 HTTP checks, 26/26 accepted visual pairs). New web-reader probes to the five public/auth URLs failed at the reader layer and provide no HTTP status; they do not replace or invalidate the existing browser evidence.

## Decision

**GATE0_DECISION: NO-GO**

Source provenance is resolved, but critical blockers remain: production Owner custody/bootstrap, deployed Admin direct-secret path, D1 schema parity (0030–0033), live four-symbol/five-timeframe Market Reference acceptance, exact disclosure, restore/rollback rehearsal, and live acceptance evidence. No production Worker, D1, secrets, bindings, public/auth pages, balances, ledger, rounds, settlements or users were changed.

## D1 API read-only metadata confirmation

A direct Cloudflare D1 API `SELECT 1 AS gate0_read_only_check` returned success with `changed_db=false`, `rows_written=0`, `changes=0`, `served_by_primary=true`, region `APAC`, colo `HKG`. This confirms the read-only boundary for the run.
