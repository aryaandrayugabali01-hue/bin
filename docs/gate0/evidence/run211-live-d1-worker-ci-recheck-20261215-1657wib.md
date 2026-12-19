# Run 211 — live D1, Worker, Owner-secret and CI revalidation

**Timestamp:** 2026-12-15T16:57:52+07:00  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package checks:** `unzip -t` PASS; `MANIFEST.json` 64/64 entries verified.  
**Execution mode:** production metadata and SQL SELECT-only; repository writes limited to this audit branch.

## 1. Repository and deployment identity

- Existing repository: `aryaandrayugabali01-hue/bin`.
- `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- `audit/gate0-v11` before this run: `a24f166fad351aa5578dceb5528b64bedd4bad5f`.
- GitHub compare reports the audit branch diverged from main: 2,394 commits ahead and 33 behind. Existing audit history was retained; no rebase or main write was attempted.
- Cloudflare Worker `biner`: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Existing D1 binding `DB`: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Domain `https://biner.my.id` remains the configured production domain. Direct container DNS lookup failed during this run, so no new HTTP status is claimed.

## 2. Fresh production D1 SELECT evidence

Cloudflare database metadata: 24 application tables, 438,272 bytes, APAC primary, read replication disabled. Applied migration history contains 28 rows; latest is `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11 database time). Migrations 0029 and 0030 exist on main but are not applied to production.

Fresh row counts:

| Table | Rows |
|---|---:|
| users | 4 |
| owner_guard | 0 |
| sessions | 3 |
| wallets (legacy) | 18 |
| ledger (legacy) | 0 |
| koin_accounts | 0 |
| koin_ledger | 0 |
| koin_rounds | 0 |
| koin_policy_versions | 0 |
| koin_policy_batches | 0 |
| koin_policy_audit | 0 |
| koin_admin_operations | 0 |

Role aggregate only: 1 active Admin, 3 active Member/user accounts; no Owner role row. `koin_policy_control` contains its singleton row with `is_paused=0`; no Global policy version exists. Legacy wallet rows remain, but no Koin account, round, ledger, policy or settlement data exists to reconcile.

Actual schema and trigger inspection confirms:

- `koin_accounts.available_cents/reserved_cents` are materialized integer-cent balances.
- `koin_ledger` has no-update/no-delete triggers; reserve and settlement triggers move reserved/available cents and append ledger events.
- `koin_rounds` has a RUNNING-to-SETTLED guarded transition and immutable policy snapshot fields.
- Table-level checks contain a `BATCH_QUOTA` value, but live `koin_round_probability_only` rejects every non-`PROBABILITY` round and any batch ID/position. `koin_policy_config_only_winrate` likewise rejects BATCH_QUOTA policy inserts. The schema therefore does not implement the package's required isolated batch mode.
- The live round symbol constraint still contains only legacy `.vxc` symbols. Main migration 0030 adds canonical symbols but retains the probability-only trigger.
- Live settlement constraints accept 85–95% profit and 1.85x–1.95x total multiplier. The authoritative package requires 0.89–0.95 profit, so the 85% lower bound is incompatible.
- Live stake trigger enforces 100.00–100,000.00 Koin. The authoritative ZIP does not define those bounds; this value remains an unsupported assumption and must be recorded as BELUM DIKETAHUI, not treated as approved.

Every successful production SQL statement in this run was SELECT-only. D1 metadata for the successful queries reported `rows_written=0`, `changes=0`, and `changed_db=false`. One read-only compound-count query exceeded SQLite's compound SELECT term limit; it was replaced with individual COUNT SELECTs. No DDL/DML, migration, export, restore or write was issued.

## 3. Current-main source and migration contract

Source files inspected on main:

- `migrations/0029_seed_global_winrate_50.sql`: seeds Global Winrate at 50.00% and attributes it to a 15 December decision. The 11 December authoritative ZIP specifies Global as the default scope but does not set an initial percentage. The 50.00% seed is therefore not authorized by the active package.
- `migrations/0030_koin_canonical_market_reference_symbols.sql`: adds the four canonical reference symbols while retaining historical `.vxc` symbols; it does not implement BATCH_QUOTA and keeps the probability-only trigger.
- `migrations/0028_winrate_multiplier_contract.sql`: establishes 85–95% profit and 1.85x–1.95x total return, conflicting with the active package's 89–95% profit range.
- `src/koin-engine.js`: `resolvePolicy()` hardcodes `distributionMode: 'PROBABILITY'`; `settleDueRounds()` and payout constants use 85–95% profit.
- `src/ui.js`: the Koin Member views exist, but source still hardcodes 100.00–100,000.00 stake and includes a Top Up detail view; legacy view code still contains `DATA CONTOH`, `Rp` and IDR strings. Their route/render reachability must be verified before claiming member UI compliance.

## 4. Owner bootstrap readiness and PR #102

Cloudflare Worker secret inventory exposes names only:

- Present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.

Production also has zero Owner rows and zero `owner_guard` rows. No secret values were read or recorded. The Owner login/bootstrap path is not production-ready.

PR #102 (`security/owner-guard-final-mainline-20261215`) is still OPEN, not merged, mergeable, with zero submitted reviews and no requested reviewers. Exact head: `bd86316673fb420629022487aae18af4dcb0a8ae`. GitHub Actions #1303 / run `49497602684` completed SUCCESS: validation job passed; exact-head test log reports 358 passed, 0 failed, 0 skipped. Production deployment job was SKIPPED. This CI result does not replace the required independent security review or production Owner readiness.

## 5. CI and release evidence

- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`: Actions #1293 / run `49474712778` SUCCESS; validation job completed and exact log reports 347 passed, 0 failed, 0 skipped. Production deployment job SKIPPED.
- PR #102 exact head: Actions #1303 / run `49497602684` SUCCESS; 358 passed, 0 failed, 0 skipped. Production deployment job SKIPPED.
- Both workflows packed canonical source, installed dependencies, applied the full migration history to isolated local D1 and ran source/regression tests. Neither deployed production.

## 6. Public baseline and limitations

The existing Run 210 evidence contains paired 1440×1000 and 390×844 screenshots for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`, plus HTTP smoke results for the recorded routes. Pixel-level diff/SSIM and manual historical v79 comparison remain open. This run's container could not resolve `biner.my.id` or `github.com`; GitHub connector access remained available. No new public screenshot or HTTP status is claimed.

## 7. Decision

**GATE 0: NO-GO.** Critical blockers remain: active Worker v89 differs from current main Koin UI; production D1 is still at 0028 with no Koin account/ledger/round/policy data; BATCH_QUOTA is rejected by current source and production triggers; payout factor is 85–95 rather than 89–95; the 50% Global seed is not specified by the authoritative ZIP; stake bounds remain BELUM DIKETAHUI; Owner secrets/identity/guard and independent PR #102 security review are absent; canonical market provider/freshness/30m acceptance is incomplete; public pixel comparison and production restore/Worker rollback evidence remain incomplete.

## 8. Production impact

Only audit documentation was changed on `audit/gate0-v11`. No main source, public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed. No deployment or traffic shift occurred.

**Next exact task:** `G0-R212-PR102-INDEPENDENT-SECURITY-REVIEW-AND-OWNER-READINESS`, while independently completing the public v79/v89 pixel/SSIM comparison and external API-consumer trace.
