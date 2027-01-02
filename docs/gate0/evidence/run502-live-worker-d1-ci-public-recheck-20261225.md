# Run 502 — live Worker, D1, exact-head QA and public access recheck

**Timestamp:** 2026-12-25T16:25:57+07:00 (Asia/Jakarta)

## Authority package
- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `unzip -t`: PASS; 65 archive entries. The package remains immutable. BOS's 15 December PROBABILITY amendment and 19 December payout correction remain the only later overrides applied to their exact scopes.

## GitHub identity
- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Existing audit branch at start: `audit/gate0-v11`, HEAD `e48a4c68e17d22f909f4c2bfa3d51f0f68147b96`
- PR #170 candidate: `qa/gate0-owner-auth-clean-main-20261224-run468`, HEAD `0734662318b75f47d58800b142b5f516a66e8fc9`; Draft/open/unmerged, base main.
- Candidate source blobs: `src/index.js` `ae55a2932a2af4e99e5cb391451b5c9e8b09064f`; `src/ui.js` `9ce373bd431aed24fc84f3548fbb3043ec6fd296`; `src/koin-engine.js` `aeff9c20291c84456547e4188b7905d551a5d2b4`.

## Deployed Worker and public entry points
- Worker: `biner`, version **v89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**.
- Custom domain `biner.my.id`: enabled.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Workers.dev subdomain `biner.premiumdigital-id.workers.dev`: **enabled**; preview URLs disabled.
- Cron: `* * * * *`; Worker logs/traces enabled.
- Deployed binding names only: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bootstrap bindings are absent. No secret values were read or recorded.

## Production D1 — SELECT/PRAGMA only
- Applied migration ledger contains 28 migrations; latest is `0028_winrate_multiplier_contract.sql`.
- `sqlite_master`: 24 application tables, 34 triggers, 64 indexes; total table objects 26 including internal `_cf_KV` and `sqlite_sequence`. Earlier Run 498 recorded 36 triggers; this current count is 34 and the discrepancy is not yet reconciled.
- Aggregate role counts: 1 ACTIVE Admin, 11 ACTIVE `user` accounts, 0 Owner; `owner_guard` rows 0.
- `users.auth_epoch` and `sessions.auth_epoch`: absent. `admin_user_assignments`: absent.
- Koin counts: accounts 0, ledger 0, rounds 0, policy versions 0, policy audit 0, policy batches 0. Legacy wallets: 18.
- Live `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin); approved new-round maximum is 50,000.00 Koin.
- `koin_policy_batches` has only its no-delete trigger; INSERT/UPDATE retirement guards from migration 0033 are absent.
- The live policy trigger enforces GLOBAL PROBABILITY and rejects batch size; the settlement trigger applies RUNNING→SETTLED and writes the settlement ledger. No Koin data exists for live round acceptance.
- All D1 operations in this run were SELECT/PRAGMA. Query metadata reported `rows_written=0`, `changes=0`, `changed_db=false`. No DDL, DML or migration was issued.

## Exact-head QA
- PR #170 candidate HEAD `0734662318b75f47d58800b142b5f516a66e8fc9`:
  - [Biner CI run 51755738504](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51755738504): SUCCESS. `npm run source:pack`, full isolated local migration history, `npm run check`, and `npm test`; 483 passed, 0 failed, 0 skipped, 0 TODO. Worker deployment SKIPPED.
  - [Production snapshot restore run 51755731361](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51755731361): SUCCESS. Production export was read-only and verified as exact D1 0028; restore and candidate migrations ran only in isolated local D1; integrity, foreign keys, canonical Koin schema, 50,000 cap, batch retirement and Global 50.00% seed checks passed; 483 tests passed; temporary snapshot files removed.
- Audit branch HEAD `e48a4c68e17d22f909f4c2bfa3d51f0f68147b96`:
  - [Biner CI run 51758933626](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51758933626): SUCCESS, 427 passed, 0 failed, 0 skipped, 0 TODO; deployment SKIPPED.
  - Restore run 51758933584 was SKIPPED because the audit commit was documentation-only.
- Candidate QA does not establish production deployment, schema parity, Owner provisioning or production rollback acceptance.

## Public route retrieval
- Fresh web retrieval attempts for `https://biner.my.id/`, `/robots.txt`, `/sitemap.xml`, `/privacy`, `/terms`, `https://biner.premiumdigital-id.workers.dev/` and its `/robots.txt` returned tool-level inaccessible results without HTTP status.
- Direct `curl -I` for the custom-domain routes failed DNS resolution (`curl: (6) Could not resolve host`). This is an execution-environment resolution failure, not an origin HTTP failure finding.
- No new route screenshots or HTTP status PASS results are claimed. Existing Run 493 root captures and same-viewport comparisons remain the available screenshot evidence; route-specific public baseline remains PARTIAL.

## Candidate UI and review state
- Candidate Member UI now contains the exact approved pre-confirmation non-cash disclosure, clears preview direction on cancel/backdrop/Escape, maps unknown technical round states to `MENUNGGU SINKRONISASI`, and limits net statistics to terminal MENANG/KALAH.
- Admin Winrate UI still exposes Global/Per User sliders and history only. It does not expose effective-time scheduling, expiry/disable or Global pause/resume controls, although candidate backend policy fields/operations exist. Three Admin Winrate screen acceptance remains incomplete.
- PR #170 has 0 formal review submissions, 0 inline review threads and no requested reviewer. The secondary connected GitHub identity has read-only repository permission. Independent human security review remains unverified.

## Change boundary and decision
- Public/auth pages: unchanged.
- Production Worker, traffic, domain, D1 schema/data, secrets/bindings, users, balances, ledger, rounds and settlements: unchanged.
- Only the existing audit branch documentation/evidence is updated by this run.
- **Gate 0 remains NO-GO.** Critical production parity, Owner/auth isolation, independent review, public route baseline, Market Reference and Admin UI acceptance are not complete.
