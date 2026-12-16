# Run 201 — Owner guard/CSRF port and production re-baseline

- Task ID: `G0-R201-OWNER-GUARD-CSRF-PORT-TO-CURRENT-MAIN-AND-LOCAL-D1-REGRESSION`
- Timestamp: `2026-12-15T03:30:19.802Z` UTC / `2026-12-15T10:30:19+07:00` Asia/Jakarta.
- Mode: production read-only inspection; source changes confined to an existing-repository feature branch and Gate 0 audit branch.

## Authority and identity

- Library package `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity PASS; 65 archive entries; 64 manifest files excluding MANIFEST.json.
- Package-root authority: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; payout factor is 0.89–0.95 inclusive, step 0.01.
- Repository current main: `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec`.
- Worker `biner`: deployment `8cf80453-e0a3-45bc-88d1-016821f3069d`; active version `b5486f7c-3ea0-4021-b19f-e35e0872cae9`, 100% allocation, created `2026-12-15T02:41:41.608372Z`. Version-to-commit mapping BELUM DIKETAHUI.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Production D1 — SELECT only

- 25 user tables; 27 applied migrations. Latest: `0027_koin_payout_factor_range.sql`, recorded `2026-12-15 02:45:12` UTC.
- Current Time Travel bookmark: `00000372-00000004-00005142-635e9d06332cd24b63c131e4532a00b6`. Bookmark availability is not restore verification; retention plan is BELUM DIKETAHUI.
- Aggregate rows: users 4; sessions 3; Owner 0; owner_guard 0; legacy wallets 18; legacy ledger 0; Koin accounts 0; Koin admin operations 0; Koin ledger 0; policy versions 0; policy audit 0; batches 0; rounds 0; notifications 0. Global control row exists with `is_paused=0`; no active Global policy version.
- All database queries were SELECT-only; response metadata `rows_written=0`, `changed_db=false`.

## Critical schema divergence

Migration 0027 and `src/koin-engine.js` set payout-factor bounds to 85–95 percent, while the active README mandates 89–95 percent. Migration 0026 sets stake limits 100.00–100,000.00, which the active package does not define. These are unresolved contract mismatches. Migration actor/command for 0023–0027 is BELUM DIKETAHUI; migrations 0024/0025 drop legacy tables. No restore drill was run.

## Concrete source work

Current main `src/index.js` blob `73b37e12cf0d66965546f4b38940bae32ca73c85` did not bind Owner sessions to owner_guard and had no Origin / Sec-Fetch-Site rejection on unsafe API methods. Prior PR #62 was not merged wholesale because its branch is 8 commits behind and 44 ahead of current main and its source lacks the current Koin engine.

A minimal port was committed on a fresh current-main branch:

- Branch `fix/gate0-owner-guard-current-main-20261215`
- Commit `662d42f3bd36da14549f3a90dc54f08b33d2dd49`
- [PR #89](https://github.com/aryaandrayugabali01-hue/bin/pull/89), OPEN and unmerged.
- Files: `src/index.js`, `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`, `tests/gate0-owner-guard-source.test.mjs`.
- Changes: exact Owner/owner_guard session binding; singleton-safe Owner login; Member-cookie first-time bootstrap and guarded Owner-session recovery; atomic guard/role/session/audit batch; Origin/Fetch Metadata guard; atomic IP + identifier rate-limit admission for Member and control login.
- Current Koin engine was preserved. No `src/ui.js`, public page, or auth page source was changed.
- PR validation run `49455104492` was IN_PROGRESS when recorded; source packing and dependency installation passed, while `npm run check && npm test` was still running. Independent security review is pending.

## CI/release evidence

Main workflow run #1185 / `49449029712` on `ab8c9fb...`: validation PASS; production migration job FAIL with Cloudflare API error 7403 (“The given account is not valid or is not authorized to access this service”); Worker deploy step SKIPPED. D1 records migration 0027 applied after that failure; the actor/command is not evidenced by this workflow.

## Gate 0 decision

**NO-GO.** Owner secrets/account/guard absent; PR #89 is not merged or independently reviewed; payout factor schema/engine conflicts with README; stake bounds are not specified by the active package; production migration provenance is unknown; no Koin accounts/policies/ledger/batches/rounds exist; Member UI/API integration, Market Reference mapping, external API consumer inventory, public screenshots/visual comparison, and production restore/rollback drills remain incomplete.

## Change statement

No production Worker deployment, D1 DDL/DML, balance, ledger, round, settlement, user, session, or secret change was performed by this run. Production inspection was SELECT-only. Code was committed only to the feature branch; audit evidence only to `audit/gate0-v11`.

## Next exact task

`G0-R202-VERIFY-PR89-CI-AND-REVIEW-DEPLOY-CHANGE-CONTROL`.


## Verified ledger semantics from current source/schema

Migration 0023 defines `koin_accounts.available_cents/reserved_cents` as the materialized balance source and `koin_ledger` as an append-only event history with unique per-user idempotency keys. No separate reservation table exists; `koin_rounds.status='RUNNING'` plus `reserved_cents` represent active reservations. Production triggers confirm: Admin operation inserts create/update the account and PROVISION ledger event atomically; round insert moves stake from available to reserved and records ROUND_RESERVED; the single RUNNING→SETTLED update trigger consumes the reservation, credits total payout only for MENANG, and writes one ROUND_SETTLED_WIN/LOSS ledger event. Ledger and admin-operation UPDATE/DELETE are rejected; round snapshot fields are immutable after creation. `accountSummary()` reads materialized available/reserved values; `GET /api/koin/account` calls `settleDueRounds()`; scheduled recovery runs on the one-minute Worker cron. Round idempotency is enforced by UNIQUE(user_id,idempotency_key), and settlement update is conditional on status RUNNING and due time. Evidence: migration 0023 lines 5–10, 28–42, 136–172, 182–260; `src/koin-engine.js` lines 154–191, 260–342, 343–360; production `sqlite_master` trigger SELECT.


## Cloudflare audit-log correlation and release-gate work

Cloudflare account audit logs for 2026-12-15 returned 24 account events. No D1/database/migration resource event was present in that result set. The log confirms Worker version `b5486f7c-3ea0-4021-b19f-e35e0872cae9` upload and deployment `8cf80453-e0a3-45bc-88d1-016821f3069d` at 02:41:41Z by a token actor. GitHub Actions run #1183 (`49448698991`) on commit `a6f8ca50ab4b8316dd1a165992d7986c77efa69c` completed validation and Worker deploy successfully at 02:41:45Z, matching that deployment. This establishes the current Worker-to-commit correlation for that deployment. Run #1183 had no D1 migration step. Main run #1185 introduced/ran the remote D1 migration step but failed with error 7403 and skipped deploy. Migration 0027 was recorded later at 02:45:12Z; no matching D1 audit-log event was found, so its actor/command remains BELUM DIKETAHUI.

A second safety PR was created: [PR #90](https://github.com/aryaandrayugabali01-hue/bin/pull/90), branch `fix/gate0-production-release-gate-20261215`, head `a314c04852f4969bef4a5f72fb063b41e66254db`. It removes automatic production migration/deploy on main push and requires manual release, explicit D1/Worker approvals, current audit-branch GO marker, backup/restore evidence, rollback evidence, and change reference. PR is open/unmerged; CI and independent review pending.


## PR #89 CI closure and PR #90 follow-up

PR #89 current head `8e3bf4a3ebfbecb5b5055a004b256823ed8818a6` passed GitHub Actions run `49456115848`: source pack PASS, `npm run check` PASS, `npm test` PASS, 341/341 tests, including two real Wrangler + isolated local-D1 Owner bootstrap/control-login scenarios and concurrency/rate-limit tests. Deploy job SKIPPED. PR remains open/unmerged and independent security review is still pending.

PR #90 first validation run `49456299732` had 322/323 tests pass; the single failure was the static test's input-block slicing, not workflow execution. The test was corrected on head `80ca76057922e34a1e40443e727bf3945b3553e4`; new run `49456560314` is IN_PROGRESS. Deploy job is expected to be skipped on pull_request.


## PR #90 validation closure

PR #90 current head `80ca76057922e34a1e40443e727bf3945b3553e4` passed GitHub Actions run `49456560314`: source pack PASS, dependency install PASS, `npm run check` PASS, `npm test` 323/323 PASS; production deploy job SKIPPED. PR #90 remains open/unmerged and independent review is pending. It does not change main or production.
