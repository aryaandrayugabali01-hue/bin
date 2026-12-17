# Run 284 — Live Worker/D1, outcome contract, Member UI and release preflight

- Timestamp: 2026-12-18T03:33:05+07:00 (2026-12-17T20:33:05Z)
- Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: `unzip -t` PASS. Manifest: 64/64 entries, byte lengths and SHA-256 values PASS. Artboard register: 9 Member + 14 states + 3 Admin = 26. Root README remains the highest authority; `99_ARSIP_NON_AKTIF` was excluded.
- Mode: read-only production inspection + isolated local Node QA. No production write path was invoked.

## Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`; `main` at initial inspection: `a85ff7b63442441da080469c388144f08c97e66a`; PR #112 merged during this run, advancing `main` to `5702e7ca2e8552db7540ec57668956df495e8967`.
- Existing audit branch before this run: `audit/gate0-v11` at `3b66a1850d0801032d47d1be5ff074d385b27b39`; PR #60 remains open. This run adds only audit evidence to that branch.
- Worker: `biner`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (version 89) receives 100% traffic. Deployment created `2026-12-15T04:30:16.168586Z`. Custom domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron `* * * * *`.
- Deployed version metadata does not expose a source Git commit SHA. Deployed module fingerprint: SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7` (module `index.js`, 1,204,895 bytes). Exact commit provenance remains **BELUM DIKETAHUI**.
- Current main is newer than the deployed Worker. Current main source contains the Owner guard/atomic bootstrap path; active v89 does not.

## Production D1 snapshot — SELECT only

The D1 Studio inspection used SELECT statements and SQLite catalog reads only.

| Item | Observed |
|---|---:|
| Applied migrations | 28, latest `0028` |
| `sqlite_master` application tables | 24 (+ `_cf_KV` internal; 25 total non-sqlite tables) |
| Cloudflare database-list `num_tables` | 0 (stale/inconsistent); database-detail `num_tables` | 24 (matches application tables) |
| User roles | 1 admin, 3 user, 0 owner |
| `owner_guard` rows | 0 |
| `koin_accounts` rows | 0 |
| `koin_ledger` rows | 0 |
| `koin_rounds` rows | 0 |
| `koin_policy_versions` rows | 0 |
| `koin_policy_audit` rows | 0 |
| `koin_policy_batches` rows | 0 |
| `koin_admin_operations` rows | 0 |
| `koin_policy_control` | 1 singleton row, `is_paused=0` |
| Legacy `wallets` rows | 18 |
| Legacy `ledger` rows | 0 |

- The D1 catalog contains materialized `koin_accounts.available_cents/reserved_cents` and immutable ledger events with post-mutation snapshots. The current API account summary reads the materialized account row; the Member Tas Koin copy currently says “saldo dihitung dari ledger akun”, which is not an accurate description of that implementation.
- Existing triggers reserve/settle against the materialized account and create ledger events. Settlement uses a conditional RUNNING-to-SETTLED update and is idempotent at the row transition; current CI includes a recovery regression for a failed due-round update.
- Production schema still contains the Probability-only and 85–95 payout guards. No Koin rows exist, so live account provisioning/round settlement behavior cannot be proven from production data.
- Cloudflare D1 Time Travel returned a current bookmark. The bookmark value is intentionally not copied into this report. This proves bookmark availability, not a successful restore rehearsal.
- Metadata: `rows_written=0`; `changed_db=false`.

## Outcome/Admin contract audit

- Current main `src/koin-engine.js` resolves policy to `PROBABILITY`; policy mutation rejects caller-supplied distribution mode/batch fields. Round creation uses server-side probability sampling, not a batch quota engine.
- Production triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject `BATCH_QUOTA`/batch position. The current main migration `0030` still installs a Probability-only trigger.
- Production trigger and current main source constrain win-profit to 85–95% and total multiplier to 1.85x–1.95x. The active ZIP requires win-profit 0.89–0.95 and total multiplier 1.89x–1.95x. The 1.85x floor is non-conforming.
- Current main migration `0029` seeds Global Winrate at 50.00%. A search of active ZIP documentation (excluding archive) found no 50% initial policy decision. Migration `0029` is not applied in production.
- Migration `0030` adds canonical market symbols but still preserves the old payout range and Probability-only guard. It also sets stake bounds 100.00–100,000.00 Koin, the active ZIP does not specify nominal minimum/maximum; these remain **BELUM DIKETAHUI**.
- Round policy snapshot and conditional settlement logic exist in source/schema, but batch isolation, BATCH_QUOTA ordering, partial remainder accounting, and the active-ZIP payout range are not implemented.
- Main has a pause-race candidate in PR #103 (previous isolated CI 348/348), but it remains unmerged. Current round creation reads pause state before insert without one atomic pause-and-create guard.

## Frontend / Market Reference audit

- Current main `src/ui.js` maps all nine primary Member screens, but secondary/detail routes such as account settings, password, verification, round detail and Top Up detail are mapped back to primary bottom tabs. This conflicts with the active ZIP rule that secondary/detail screens highlight no tab.
- Arena `PRATINJAU` opens the same confirm sheet without a direction; NAIK/TURUN opens that same sheet with direction preselected. This part matches the one-sheet interaction.
- Confirm copy is abbreviated and omits the full required effective-winrate/source disclosure sentence. The sheet and Arena also show the non-conforming 1.85x–1.95x multiplier.
- Home/Arena/All Symbols show market-feed placeholders. The authenticated Member refresh path does not call `/api/market`; current Member market reference is visual-only but has no live feed. No new market freshness/provider HTTP smoke test was possible in this run.
- Top Up remains an inert disabled `Segera Hadir` placeholder in the Koin log; no active payment or credit flow was observed in the Member view.

## Auth / deployed-source drift

- Active Worker v89 `currentUser` does not enforce the `owner_guard` row. Its Owner bootstrap writes guard, role/session and audit in separate statements rather than the current main atomic batch.
- Current main source has the `owner_guard` session check and atomic D1 batch, but those changes are not deployed to active v89.
- Active Worker secret names include Admin and Google bindings but not `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Production has 0 Owner users and 0 `owner_guard` rows.
- PR #102 remains open, mergeability false, and has zero reviews. No Owner identity or secret value was provisioned.
- This run created PR #112, branch `fix/gate0-owner-secret-preflight-20261218`, head `4fcda2b602011af67d537f2a171561aa34497261`. It adds a read-only Cloudflare secret-name preflight before production D1 migrations and fails closed if any required Owner secret name is missing. It never reads/logs secret values. Local focused tests: 5/5 PASS. PR CI status was not yet available at capture.

## QA / release evidence

- Main push CI #1662 on `a85ff7b`: SUCCESS. It applied all 30 migrations to isolated local D1, ran `npm run check && npm test`, and passed 369/369 tests. Production deploy job was SKIPPED.
- The passing main suite still contains assertions that migration `0029` seeds 50% and migration `0030` enforces 1.85x–1.95x. Those passing tests validate current implementation assumptions, not conformance with the active ZIP.
- Audit PR #60 exact-head CI #1666: SUCCESS; deploy job SKIPPED.
- Restore workflow is manual-dispatch only. No restore workflow run exists for current main commit `a85ff7b`; the available GitHub connector has no workflow-dispatch action, so no production export/restore was started. No Worker rollback rehearsal was performed.
- Main branch protection is not enabled. Production deployment remains manually gated by explicit release inputs and evidence markers. The Owner secret-name preflight is now merged to main and runs before production D1 migrations when a Cloudflare token is present; current production secret inventory still lacks the required Owner names.

## Public baseline

- Fresh web probes of `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` returned “URL is not accessible”; no new HTTP status or screenshot is claimed.
- The last verified baseline remains Run 282: 10 public routes HTTP 200 and five canonical mobile screenshots. Desktop/pixel-diff evidence remains incomplete. No public/auth page was changed in this run.

## Gate 0 decision

**GATE0_DECISION: NO-GO.** Critical blockers remain: deployed Worker/Owner security drift and missing Owner secret names, no Owner identity, zero Koin account/policy/ledger/round rows, BATCH_QUOTA and payout contract mismatch, unauthorized 50% seed migration, unsupported nominal bounds, missing Member market feed, UI disclosure/navigation/ledger-copy mismatches, incomplete public visual baseline, and unverified production snapshot restore/Worker rollback.

## Change record

- Audit branch: `audit/gate0-v11` (docs/evidence only).
- Separate non-production fix branch: `fix/gate0-owner-secret-preflight-20261218`; PR #112.
- Public pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Balances, legacy wallets, Koin accounts, ledger, rounds, settlements, users, sessions: unchanged.
- No production migration, provisioning, secret write, Worker deploy, or rollback occurred.


## Post-merge correction — 2026-12-18T03:40:00+07:00
- Production table catalog recheck: 24 application tables plus internal `_cf_KV` (25 total non-`sqlite_%` tables). Cloudflare database-list metadata reported `num_tables=0`; the direct database-detail endpoint reports `num_tables=24`, matching the 24 application tables. SQLite catalog also includes internal `_cf_KV` (25 total non-sqlite tables).
- Corrected the active-ZIP nominal min/max statement: the package does not specify a nominal minimum or maximum; these remain BELUM DIKETAHUI. The current 100–100,000 Koin source/migration limits are therefore unsupported assumptions.
- PR #112 merged to main as `5702e7ca2e8552db7540ec57668956df495e8967`. Its exact-head CI #50151731306 passed 374/374; deploy job SKIPPED. Main post-merge CI #50152270248 remained IN_PROGRESS at capture.
- Gate 0 remains NO-GO; no production deployment, migration, secret write, user provisioning, or D1 mutation occurred.


## Final post-merge CI result — 2026-12-18T03:41:17+07:00
- Main commit `5702e7ca2e8552db7540ec57668956df495e8967` completed push CI #50152270248 with SUCCESS. The isolated local D1 migration-history step passed; `npm run check` and `npm test` passed 374/374. The production deploy job was SKIPPED.
- PR #112 is merged. Its exact-head PR CI #50151731306 also passed 374/374 with deploy SKIPPED.
- The merged preflight is present on main, but the current Cloudflare Worker secret-name inventory still lacks the three Owner names. A manual release would fail closed before production D1 migrations.
- No production Worker, D1, user, session, balance, ledger, round, settlement, or secret mutation occurred.
