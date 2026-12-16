# Run 251 — Current Worker, D1, source and public probe

**Timestamp:** 2026-12-17T01:38:14+07:00 (ISO UTC: 2026-12-16T18:38:14.056Z)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive verification:** 7,873,015 bytes; `unzip -t` PASS; 65 entries; no CRC errors. `MANIFEST.json` lists 64 payload files; **64/64 byte-length and SHA-256 checks PASS**.

## 1. Repository and deployed identity

- `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` (fresh Git ref read).
- `audit/gate0-v11` before this evidence commit: `5594cc50dd8c937add2092b3d0e0e56f90197a9e`.
- Worker: `biner`, active version **v89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Custom domain: `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker architecture read at `2026-12-16T18:33:22.047Z`; deployed settings expose secret binding **names only**: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent from this deployed settings response. No secret values were read.

## 2. Production D1 — SELECT-only evidence

- Database reports 24 tables; `sqlite_master` lists 24 tables.
- Applied migration history: **28**, latest `0028_winrate_multiplier_contract.sql`.
- Main currently contains migrations 0001–0030; 0029 and 0030 are not applied in production.
- Koin counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_admin_operations=0`, `koin_policy_audit=0`.
- Owner readiness: `users.role='owner'=0`, `owner_guard=0`.
- Read-only Time Travel bookmark is present: `0000037f-00000000-00005143-64a5a8ee6173256d56c4905bce00c8c5`.
- Every D1 query in this run was SELECT-only; each returned `rowsWritten=0`. Run metadata: `rows_written=0`, `changed_db=false`.

### Active production trigger contract

Read from `sqlite_master`; 19 Koin-related triggers were returned.

- `koin_policy_config_only_winrate` forces GLOBAL policy to `PROBABILITY` and rejects batch settings.
- `koin_round_probability_only` rejects any round whose mode is not `PROBABILITY`, or whose batch fields are set.
- `koin_round_validate_settlement` accepts `win_profit_percent` 85–95 and total multiplier 1.85x–1.95x.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100–100,000 Koin).

This conflicts with the active ZIP's required `BATCH_QUOTA` mode and 0.89–0.95 win-profit factor / 1.89x–1.95x total payout. The active ZIP does not provide a separate hard minimum/maximum stake; the production 100–100,000 range therefore remains unapproved.

## 3. Current-main source and migration drift

- `migrations/0029_seed_global_winrate_50.sql`, lines 1–10 and 14–20, inserts an initial GLOBAL 50.00% policy and audit event. The active ZIP does not specify 50% as the initial policy value; this migration is pending and is not approved by the active package.
- `migrations/0030_koin_canonical_market_reference_symbols.sql`, lines 9, 23, 30, 38–45 and 100–122, allows canonical symbols and declares a BATCH_QUOTA table enum, but its active triggers still force PROBABILITY and 85–95 / 1.85x–1.95x payout constraints.
- `src/koin-engine.js`, lines 136–137, 173, 187–190 and 248, hardcodes PROBABILITY and the 85–95 payout range. No active BATCH_QUOTA implementation is present in this file.
- The production schema still predates 0029/0030, and its active triggers independently reproduce the same mismatch.

## 4. Public baseline probe

- Cloudflare Browser Rendering `/links` returned origin status **200** for `https://biner.my.id/`; discovered same-origin anchors: `/`, `/?auth=register`, `/?auth=login`, `/privacy`, `/terms`.
- A Browser Rendering crawl completed with one root record: HTTP **200**; `robots.txt` was available with status **200**.
- Follow-up Browser Rendering `/content` and `/screenshot` requests were rate-limited with HTTP **429** and Retry-After guidance. No new route status or screenshot hash is claimed.
- Last persisted route evidence remains Run 249 (20 routes: 18×200, 1×404 `/sitemap.xml`, 1×410 retired invalid MOU) and Run 229 (40 routes: 38×200, 1×404, 1×410; 22/22 static assets HTTP 200). Those are prior-run results, not a fresh Run 251 route refresh.
- No public/auth source or route was changed.

## 5. Restore, rollback and independent review

- Current-main workflow `.github/workflows/biner-gate0-production-restore.yml` is `workflow_dispatch` only. Its documented path exports production D1 read-only to ephemeral runner storage, restores it into isolated local D1, applies current-main migrations locally, verifies the clone and runs source/check/test. This workflow was inspected but not dispatched.
- The connected GitHub action set has no workflow-dispatch operation; no run was started. No production export, restore, D1 write or rollback rehearsal occurred.
- Current PR #102 is OPEN/unmerged, head `ee168075587340bc12177e4d2d1bf82cc1a986b1`; Actions run #1413 validation PASS and production deploy SKIPPED. Review API: zero submissions, zero review comments, no requested reviewer.
- PR #103 remains draft/open/unmerged; it is a candidate atomic GLOBAL-pause guard, not a BATCH_QUOTA or payout fix.
- Main branch protection endpoint returned HTTP 403 `Resource not accessible by integration`; branch protection status is **BELUM DIKETAHUI**.

## 6. Change boundary and decision

- Public pages/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements, users and sessions: unchanged.
- Secret values: not read or changed.
- `rows_written=0`; `changed_db=false`.

**GATE 0: NO-GO.** Critical blockers remain: Owner identity/guard and independent security review; BATCH_QUOTA and payout mismatch; unapproved 50% seed and stake bounds; incomplete current full-route/asset and screenshot baseline; production snapshot-to-local restore and Worker rollback acceptance.

**Next exact task:** `G0-RUN252-PUBLIC-ROUTE-ASSET-REFRESH-AND-RESTORE-ACCEPTANCE`. Continue with GET-only route/asset probes after Browser Rendering rate limit clears; obtain an authorized workflow-dispatch path for the existing restore workflow; keep independent Owner/security review as an external blocker.


## 7. Supplemental read-only D1 control-state recheck

- Legacy `wallets` rows: 18; legacy `ledger` rows: 0.
- `koin_policy_control` rows: 1; `system_control` rows: 1.
- The singleton `koin_policy_control.is_paused` value is 0 (not paused). No active GLOBAL policy version exists in production, so this does not establish that new rounds are admissible.
- Cloudflare D1 database metadata returned `num_tables=0`, while the read-only `sqlite_master` query returned 24 tables. The direct SQL schema snapshot is used as the schema evidence; metadata count is recorded as an API inconsistency.
- All supplemental queries were SELECT-only and returned `rowsWritten=0`; `changed_db=false`.
