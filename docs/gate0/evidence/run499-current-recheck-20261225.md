# Run 499 — Current Gate 0 recheck and exact-head QA evidence

**Timestamp:** 2026-12-25T14:27:44+07:00 (Asia/Jakarta; run start)  
**Evidence collection:** 2026-12-25T07:28Z onward  
**Mode:** production read-only inspection + isolated local-D1 QA

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Size: 7,873,015 bytes; archive test: PASS; 65 archive entries.
- Root README confirmed as the highest active package authority. The 15/19 December BOS amendments remain controlling only for their explicit scope: PROBABILITY only, BATCH_QUOTA retired, Global default 50.00%, stake 100.00–50,000.00 Koin, non-cash closed-loop, zero initial Member Koin, manual Admin provisioning, disabled Top Up, and payout component 0.85–0.95 with 1.85x–1.95x total return.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`; default branch `main`.
- Current main SHA: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; HEAD at inspection: `12362a5eb50e59a45ab461e0233e79bc5ba53a76`.
- PR #170 candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; exact HEAD `38469820f91c576e0a3ed95102d6a66a19417495`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker schedule: `* * * * *`; workers.dev remains enabled.
- PR #170's recorded deployed-source provenance ties Worker v89 to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, not current main. Production source parity remains NO-GO.

## Fresh production D1 read-only evidence

One read-only D1 query against the existing database returned:

| Field | Observed value |
|---|---:|
| Latest migration | 0028 `0028_winrate_multiplier_contract.sql` |
| Active Owner | 0 |
| Active Admin | 1 |
| Active Member | 11 |
| `owner_guard` rows | 0 |
| `admin_user_assignments` table | absent |
| `users.auth_epoch` column | absent |
| Koin accounts | 0 |
| Koin ledger | 0 |
| Koin rounds | 0 |
| Koin policy versions | 0 |
| Koin policy audit | 0 |
| Legacy wallet rows | 18 |
| Legacy ledger rows | 0 |
| Batch-table INSERT guards | 0 |
| Batch-table UPDATE guards | 0 |

The deployed `koin_round_validate_stake_bounds` trigger still permits `stake_cents <= 10000000`, i.e. 100,000.00 Koin, not the required 50,000.00 Koin. Production migration parity and batch retirement remain incomplete.

D1 response metadata: `rows_written=0`, `changed_db=false`, `changes=0`. No DML/DDL/migration was issued.

## Exact-head QA and restore results

### PR #170 candidate

- Biner CI #3113, run `51732378500`, exact candidate HEAD `38469820f91c576e0a3ed95102d6a66a19417495`: **SUCCESS**.
- Job log: `npm run check && npm test`; full local migration history applied to isolated local D1; **480 tests, 480 passed, 0 failed, 0 skipped, 0 TODO**.
- Worker deploy job: **SKIPPED**.
- Snapshot restore #425, run `51732375514`, same exact candidate HEAD: **SUCCESS**.
- Restore job exported production D1 read-only, verified source snapshot at migration 0028, restored it into isolated local D1, applied exact candidate migrations, verified integrity/migration/Global policy, ran **480/480** candidate tests, and removed temporary snapshot files.
- These results prove isolated candidate QA/restore only. They do not create Owner or assignment rows in production and do not authorize production migration or deployment.

### Audit branch

- Biner CI #3117, run `51739702564`, audit HEAD `12362a5eb50e59a45ab461e0233e79bc5ba53a76`: **SUCCESS**, **426/426 passed**, 0 failed, 0 skipped; full local migration history and `npm run check` passed.
- Worker deploy job: **SKIPPED**.
- Restore workflow #429, run `51739702360`, audit docs-only HEAD: **SKIPPED**. No restore PASS is claimed for this audit-only commit.

## Independent review availability

- PR #170 is OPEN / DRAFT / unmerged.
- GitHub API reports zero formal review submissions, zero inline review threads, and no requested reviewers.
- PR #170 issue comments inspected in this run were authored by the repository owner.
- The 100 most recent repository commits and 100 most recent listed PRs returned only the repository owner as author.
- The second linked GitHub identity is `indrabli00-bot`; the repository permission lookup reports `read`. It is a bot identity and cannot supply the required independent human approval.
- No independent human reviewer is identified by the currently available connected evidence. Formal review remains a release blocker; no review was fabricated.

## Remaining Gate 0 blockers

1. Production remains at migration 0028 with the 100,000 Koin cap and no batch INSERT/UPDATE retirement guards.
2. Owner, Owner guard row, `auth_epoch`, and Admin–Member assignment are absent in production.
3. PR #170 candidate QA/restore passes are isolated; independent human security review and production release approval remain absent.
4. Public route-specific HTTP/screenshot evidence remains partial; no new route screenshots were captured in this run.
5. Market Reference remains a placeholder/unwired Member feed; provider entitlement, exact symbol/timeframe live coverage, freshness and fallback acceptance remain BELUM DIKETAHUI.
6. Worker v89 is not a safe rollback target after the candidate auth/assignment schema changes. A schema-aware retained Worker has passed isolated compatibility rehearsal, not production release acceptance.

Cloudflare's current rollback documentation states that Worker rollback changes the active Worker version but does not change connected resources; older code may fail when the database schema has changed. D1 migrations and database recovery must therefore be controlled separately. See:
- https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ (updated 19 Nov 2026)
- https://developers.cloudflare.com/d1/reference/migrations/ (updated 8 Dec 2026)
- https://developers.cloudflare.com/d1/reference/time-travel/ (updated 8 Dec 2026)

## Change boundary

No public page, auth page, production Worker, production D1, balance, ledger, round, settlement, user, secret, binding, domain, traffic or deployment was changed. All production D1 activity was read-only; candidate restore occurred only in isolated local D1.

**Gate 0 decision: NO-GO.**

**Next exact task:** `G0-500-INDEPENDENT-REVIEW-AND-ROLLBACK-ACCEPTANCE-001` — continue locating an eligible independent human reviewer through verified repository access, then close schema-aware rollback acceptance and the remaining public-route/Market Reference evidence.


## Source-level acceptance audit — PR #170 candidate (2026-12-25T14:35+07:00)

Candidate source was inspected directly after the exact-head QA results above.

### Server-side contract evidence

- `src/koin-engine.js` lines 257–277 implement the approved winning-profit component as integer percent 85–95 inclusive, with `secureRandomInt(11)`; lines 259–261 calculate total return as stake plus profit using BigInt ceiling-to-cent arithmetic. Lines 348 and 449–451 keep Admin Winrate as outcome distribution and reject payout/multiplier fields. This matches BOS's 19 December correction.
- Candidate migration `0040_retire_batch_quota_write_paths.sql` adds INSERT/UPDATE guards for policy and rounds plus INSERT/UPDATE/DELETE guards for legacy batch records. This is QA candidate source only; production remains at 0028.
- Candidate migration `0035_auth_session_generation.sql` adds `auth_epoch` to users and sessions. `0039_admin_user_assignments.sql` adds exclusive assignments and validates Admin/Member ownership.

### Confirmed Member UI gaps in candidate source

1. `src/ui.js` line 5131 does not render the exact required disclosure from the authoritative README. It currently renders a shorter sentence: “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” The effective winrate and source appear separately in the grid, but the required exact disclosure sentence is absent.
2. `memberKoinRoundCard` at lines 4955–4960 maps every non-RUNNING row that is not MENANG/KALAH to `SELESAI`. This conflates technical/unknown states with a completed round and violates the terminal-only MENANG/KALAH contract. `memberKoinOutcomeRecord` correctly refuses unknown outcomes, but the list-card fallback remains unsafe.
3. `memberKoinModalHtml('preview')` at line 5117 reuses `state.koinPreviewDirection || ''`. The `data-koin-modal-close` handler at line 5522 only removes the backdrop; it does not clear the direction. After selecting NAIK/TURUN and pressing Batal, a later PRATINJAU can reopen with the stale direction instead of no direction.
4. `Top Up Segera Hadir` is rendered as a disabled, inert placeholder at line 5181; no active top-up action is wired from this view.
5. The Member round submit is sent only by `submitMemberKoinRound()` at line 5003 after `data-koin-round-confirm`; the preview and direction controls do not themselves POST a round.

The current `tests/member-koin-ui.test.mjs` checks preview and inert Top Up, but does not assert exact disclosure copy, stale-direction reset after Batal, or technical-status rendering. The 480 passing tests therefore do not close these three UI acceptance gaps.

### Admin Winrate UI gap

- `src/ui.js` lines 4684–4693 render one Winrate panel with Global and Per User sliders and history tables.
- Backend `src/koin-engine.js` lines 463–469 accepts `effectiveAt`, `expiresAt`, and `enabled`; `/api/admin/koin/pause` is implemented from line 557 onward.
- The current UI forms only send `targetWinrate` and a fixed hidden reason. No `effectiveAt`, `expiresAt`, `enabled=false`, or Global pause/resume control is exposed. The history tables show creation time rather than scheduled effective time. Therefore schedule, expiry/disable, and Admin pause acceptance are not demonstrated by the UI.
- The source shows a separate Admin audit panel, but the mapping of all three Admin Winrate artboards to distinct accepted screens/states is not yet evidenced.

These are audit findings, not implementation changes. They remain open for the post-Gate-0 UI/round phases.

## Additional production schema and source audit — 2026-12-25T14:41+07:00

### Worker v89 metadata

Cloudflare version detail confirms active version 89 (version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`), created 2026-12-15T04:30:15Z by Wrangler, script etag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`, handlers `fetch` and `scheduled`, compatibility date `2026-11-16`. Binding names: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap binding names are present. Version metadata does not expose a source commit SHA; exact commit-to-version parity remains BELUM DIKETAHUI.

### D1 triggers and canonical symbol migration

Production D1 trigger inspection confirms:
- Round INSERT validates available balance, reserves stake and writes `ROUND_RESERVED` ledger.
- RUNNING→SETTLED validates due time, immutable policy snapshot, planned outcome and payout math, then updates Koin account and writes one settlement ledger row.
- Ledger UPDATE/DELETE are blocked.
- New round inserts are PROBABILITY-only and validate payout snapshot; Global policy inserts are PROBABILITY-only; policy versions are immutable.
- Legacy batch table currently has only a no-delete guard, so INSERT/UPDATE remain possible.

Main migration `0030_koin_canonical_market_reference_symbols.sql` SHA `51fbf26192e2f14c321256c55307ba8fad6dff40` expands round symbol CHECK to canonical BTC/USDT, ETH/USDT, XAU/USD and EUR/USD while preserving historical .vxc symbols and reinstating triggers. It is not applied in production because D1 remains at 0028. Candidate restore #425 log confirms 0030, 0031, 0032, 0033, 0035, 0039 and 0040 all applied successfully to isolated local D1; integrity passed and 480/480 tests passed.

### Market and Member UI evidence

Candidate Arena lists the four approved symbols but explicitly renders “Market Reference belum tersedia” and “feed belum terhubung”. No `/api/koin/market` route or 1m/5m/15m/30m/1H timeframe control was found. Provider, mapping, timestamp, freshness, stale threshold and fallback remain BELUM DIKETAHUI.

The Member-specific source region contains no Rp/IDR/Rupiah/kurs/`DATA CONTOH`; Top Up is disabled/inert. Remaining UI gaps: exact required disclosure copy is absent; Batal leaves `koinPreviewDirection` set; unknown round statuses display `SELESAI`; Admin Winrate UI lacks effective-time, expiry/disable and pause/resume controls.

### Latest audit CI

Audit branch commit `5c4f82fc23ba00f5df68a5e2355d82a7aa32b512`: CI #3119 / run `51748681973` SUCCESS; `npm run check && npm test` produced 426/426, 0 failed/skipped/TODO; full local migration history passed; Worker deploy SKIPPED. Audit restore #431 / run `51748681916` SKIPPED because the commit is documentation-only.


## D1 Time Travel and final audit CI — 2026-12-25T14:47+07:00

- D1 database metadata reports `version=production`, so the existing database supports D1 Time Travel.
- Read-only Cloudflare Time Travel bookmark lookups succeeded for the current database state and for timestamp `2026-12-24T12:00:00Z`. Raw bookmark values were not written to this report.
- No Time Travel restore was executed. Retention entitlement is BELUM DIKETAHUI because the Cloudflare plan was not established.
- Worker version details for v85, v86, v87, v88 and v89 were sampled. All five versions have the same binding-name set: DB, ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; none has Owner bootstrap bindings.
- Cloudflare rollback documentation states a Worker rollback changes the Worker deployment but does not change connected resources such as D1; old Worker code can fail when the schema has changed. Therefore v89 and the sampled older versions are not established as safe rollback targets after the candidate auth/assignment migrations.
- Audit CI #3120 / run `51749541984` on exact commit `c581521fc1e6ccd87bfec225e75f67a04a057738`: SUCCESS, `npm run check && npm test`, 426/426, 0 failed/skipped/TODO, full local migration history PASS, deploy SKIPPED. Audit restore #432 / run `51749541999`: SKIPPED for documentation-only changes.
