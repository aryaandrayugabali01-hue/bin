# Run 219 — live D1, exact-head CI, and public-route revalidation

**Captured:** 2026-12-15T21:55:31+07:00 (Asia/Jakarta).  
**Mode:** production read-only; audit branch only; no production mutation.

## 1. Authority and identity

- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- `unzip -t`: PASS. Manifest: 64 entries checked, 64 valid, 0 failures.
- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `ba6c83caeecabc03805807d00b9aa73b9e27328e`.
- Worker: `biner`, active version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**.
- Worker binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker compatibility date `2026-11-16`, flag `nodejs_compat`.

## 2. Production D1 — SELECT-only snapshot

Database metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production, file size 438,272 bytes. The D1 database-list metadata reports `num_tables=0`, but direct `sqlite_master` SELECT returns 25 table objects (24 application tables + internal `_cf_KV`), 31 indexes and 34 triggers. The SQL catalog is the actual schema evidence; the metadata count discrepancy is recorded rather than silently reconciled.

- Applied migration rows: **28**; latest `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- Not applied: `0029_seed_global_winrate_50.sql`, `0030_koin_canonical_market_reference_symbols.sql`.
- Aggregate rows only: users 4; sessions 3; Owner users 0; `owner_guard` 0; legacy wallets 18; legacy ledger 0; Koin accounts 0; Koin ledger 0; Koin admin operations 0; policy versions 0; policy control 1; policy audit 0; policy batches 0; rounds 0; notifications 0; auth attempts 0.
- The single `koin_policy_control` row has `is_paused=0`, empty reason, timestamp `2026-12-15T02:12:53.627Z`. Policy versions and rounds are both zero; this row is not evidence of an active policy.
- All D1 query metadata: `rows_written=0`, `changed_db=false`; SQL statements were SELECT-only. No DDL/DML/migration/provisioning was issued.

## 3. Current production contract blockers

Production migration 0028 and active source still conflict with the authoritative ZIP:

- `koin_policy_config_only_winrate` forces GLOBAL `PROBABILITY` and NULL batch size; PER_USER also rejects distribution mode/batch size.
- `koin_round_probability_only` rejects `BATCH_QUOTA`, batch ID and batch position.
- `koin_round_validate_settlement` enforces 85–95% win profit and 1.85x–1.95x total multiplier; ZIP requires 89–95% win profit and 1.89x–1.95x total multiplier.
- `koin_round_validate_stake_bounds` enforces 100.00–100,000.00 Koin; the ZIP does not specify those bounds.
- Migration 0029 seeds an initial 50.00% Global policy not specified in the ZIP; migration 0030 changes the symbol contract but is not applied.
- Main `src/koin-engine.js` currently accepts the canonical four visual-reference symbols but retains the unsupported stake limits and payout contract. Run 217's live source parity remains current for Worker v89: deployed `src/koin-engine.js` still differs from main at the symbol whitelist (legacy `.vxc` symbols).

## 4. PR #102 and exact-head CI

- PR #102 head: `897782de192faac3877f8615cf80b8e9602e7b3c`; OPEN and unmerged.
- Actions #1316 / run `49564903747`, validation job `152614318319`: SUCCESS.
- Job log confirms `npm run check`, isolated local D1 migration history through 0030, and `npm test`: **364 passed, 0 failed, 0 skipped**.
- Production Worker deployment job: **SKIPPED**.
- PR review submissions: 0; inline review threads: 0; requested reviewers: none. No independent human security review is established.
- The test suite passes its current implementation contract, including 85–95% payout, PROBABILITY-only policy and 50% Global seed. This CI pass is not evidence that those values meet the ZIP.

## 5. Public route smoke

Fresh Browser Rendering origin statuses:

| Route | HTTP | Title / result |
|---|---:|---|
| `/admin` | 200 | Admin Login | Biner |
| `/owner` | 200 | Owner Login | Biner |
| `/index.html` | 200 | Biner | BINER |
| `/privacy-policy` | 200 | Kebijakan Privasi | BINER |

Existing Run 218 evidence remains valid for HTTP 200 on `/`, `/privacy`, `/terms`, `/?auth=login`, `/?auth=register`, `/admin/login`, and `/owner/login`, with matched 390×844 screenshots for Home, Privacy, Terms, Login, Register and Owner Login.

- `/terms-of-service` request received Cloudflare Browser Rendering HTTP 429; origin status is **BELUM DIKETAHUI**.
- Browser Rendering's 429 explicitly asks for a 10-second cooldown; it is a tool rate limit, not an origin HTTP result.
- `/manifest.webmanifest` and `/favicon.svg` were not revalidated in this run. Run 215 previously recorded favicon redirect 301 and target asset 200; 22 enumerated static assets returned 200.
- No screenshot was captured in this run; existing Run 218 screenshot hashes and viewport metadata remain the latest matched mobile set.

## 6. Gate decision and change declaration

**Gate 0 remains NO-GO.** Critical blockers remain: independent human security review; Owner guard/account readiness; production D1 migration 0028 versus main migration 0030; BATCH_QUOTA rejected; payout 85–95% versus ZIP 89–95%; unsupported stake bounds and unapproved 50% default; no Koin account/ledger/policy/round rows; market-reference contract/integration gaps; restore and Worker rollback drills unverified; and incomplete public-route/visual-diff acceptance.

Production/public change declaration:
- Public pages/source: NO.
- Production Worker/version/traffic: NO.
- Production D1/schema/data: NO.
- Balances, ledger, rounds, settlements, users/sessions: NO.
- Secrets, migration, DDL/DML, provisioning: NO.
- D1 query metadata: `rows_written=0`; `changed_db=false`.

**Next exact tasks:** finish current smoke for `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg` and the full static asset inventory; complete same-viewport historical pixel-diff for the Run 218 screenshots; continue independent review/Owner-readiness work; keep the existing local-only restore workflow undispatched until its production export confirmation and maintenance impact are explicitly authorized. No functional round/ledger/schema/provisioning phase is eligible before a fresh Gate 0 GO.


### Run 219 favicon redirect closeout (2026-12-15T21:55:31+07:00)

- Fresh Browser Rendering confirms `/favicon.svg` returns HTTP 301 to `/brand/biner-favicon.webp`; final asset returns HTTP 200 with content type `image/webp`, title `biner-favicon.webp (96×96)`.
- Together with the manifest HTTP 200 result, both manifest and favicon route checks are now closed for this run. Full 22-asset revalidation and same-viewport historical pixel-diff remain incomplete.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 legal alias follow-up (2026-12-15T21:55:31+07:00)

- Fresh Browser Rendering confirms `/terms-of-service` HTTP 200, title `Syarat dan Ketentuan | BINER`.
- `/sitemap.xml` recheck was rate-limited by Browser Rendering (HTTP 429); origin status remains BELUM DIKETAHUI. Run 215's prior 404 remains historical, not revalidated.
- Public baseline remains PARTIAL pending sitemap/remaining route checks, full asset refresh, and historical same-viewport pixel-diff.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 robots/sitemap route recheck (2026-12-15T21:55:31+07:00)

- `/robots.txt` freshly returns HTTP 200, `text/plain; charset=utf-8`; body begins with the site's content-signal policy.
- `/sitemap.xml` freshly returns HTTP 404, `application/json; charset=utf-8`. This confirms the previous Run 215 404; no sitemap endpoint is currently served at that path.
- Manifest HTTP 200 and favicon redirect 301 → final asset 200 were verified earlier in Run 219. Browser Rendering rate limits remain intermittent.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 public API health smoke (2026-12-15T21:55:31+07:00)

- Fresh `GET /api/health` returns HTTP 200, `application/json; charset=utf-8`.
- Response: `ok=true`, `service=BINER`, `database=true`, `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=READY`, `adminWinrate=NOT_CONFIGURED`.
- Interpretation: Koin schema is present and legacy financial features are disabled, but no active Global policy is configured and functional rounds remain unavailable. This aligns with production D1 zero policy/round rows.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 public API configuration contract smoke (2026-12-15T21:55:31+07:00)

- Fresh `GET /api/config` returns HTTP 200, `application/json; charset=utf-8`.
- Response reports `mode=KOIN_PREVIEW`, `rounds.enabled=false`, `adminWinrate.global=NOT_CONFIGURED`, `adminWinrate.perUser=AVAILABLE`, `koin.initialProvisioning=0`, `provisioning=ADMIN_MANUAL`, `topUp=DISABLED`, `minimumPerRound=100`, `maximumPerRound=100000`, `payout.minimumTotalMultiplier=1.85`, `payout.maximumTotalMultiplier=1.95`, `payout.adminConfigurable=false`.
- The 100–100,000 stake limits are not specified by the authoritative ZIP; total multiplier 1.85–1.95 implies 85–95% profit and conflicts with ZIP 1.89–1.95 total (89–95% profit). No rounds are enabled because Global policy is not configured.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.
