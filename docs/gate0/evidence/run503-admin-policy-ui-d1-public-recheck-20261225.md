# Run 503 — Admin policy source/UI, live D1 and public baseline recheck

**Timestamp:** 2026-12-25T17:28:32+07:00 (Asia/Jakarta)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive verification:** `unzip -t` PASS; 65 entries. Root README, master plan, product decisions, revision notes and Admin Winrate specification were reopened. The 19 December BOS amendment remains authoritative over the manifest's obsolete 0.89–0.95 payout range; active profit component is 0.85–0.95 inclusive in 0.01 steps, and BATCH_QUOTA is retired.

## Repository and CI identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch HEAD before this run's documentation commit: `c8bdd54dd1a7082bed5e459a2e61293e04470dbc`.
- PR #170 candidate HEAD: `0734662318b75f47d58800b142b5f516a66e8fc9`.
- Audit branch CI run [51763672251](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51763672251): `npm run check && npm test`, 427 passed, 0 failed, 0 skipped, 0 TODO; Worker deployment SKIPPED.
- PR #170 candidate CI [51755738504](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51755738504): 483 passed, 0 failed, 0 skipped; Worker deployment SKIPPED.
- Exact candidate production-snapshot restore [51755731361](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51755731361): read-only production export verified at migration 0028, restore and migrations applied only to isolated local D1, integrity/foreign-key/Global seed/cap/batch-retirement checks PASS, 483 tests PASS. Temporary snapshot removed.
- PR #170 remains Draft/open/unmerged. Formal review submissions: 0; inline review threads: 0; requested reviewers: none. Independent human security review remains unproven.

## Deployed Cloudflare identity

- Worker `biner`: active version v89 at 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Custom domain `biner.my.id` and `biner.premiumdigital-id.workers.dev` are enabled.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Version metadata does not expose a source commit SHA; exact deployed source parity remains BELUM DIKETAHUI.
- No Cloudflare setting, binding, secret, domain, traffic or Worker version was changed.

## Production D1 — read-only evidence

Latest applied migration remains `0028_winrate_multiplier_contract.sql`.

A fresh schema count reports 24 application tables, 34 application triggers and 31 named application indexes. The corresponding raw SQLite index count is 64 (including internal indexes); the raw table count is 26 (including internal tables). This reconciles the earlier 64-index figure without treating internal indexes as application indexes.

Fresh aggregate SELECT:
- 1 ACTIVE Admin, 11 ACTIVE Member accounts, 0 ACTIVE Owners.
- 0 `owner_guard` rows; `admin_user_assignments` absent.
- `users.auth_epoch` and `sessions.auth_epoch` absent.
- 0 Koin accounts, ledger rows, rounds, policy versions, policy audit rows and policy batch rows.
- 18 legacy wallet rows remain.
- `koin_policy_control` and `system_control` each contain one control row.

All production D1 operations were SELECT-only. D1 metadata reported `rows_written=0`; no DDL, DML, migration, provisioning or ledger mutation occurred.

## Admin Winrate — source-to-UI trace

Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`:
- Lines 104–145: effective policy resolver chooses an active Per User override for its target only, otherwise Global; checks effective time and expiry; distribution mode is fixed to `PROBABILITY`, batch size null; Global pause blocks policy resolution.
- Lines 343–396: policy creation accepts `effectiveAt`, `expiresAt`, and `enabled`; validates reason; rejects payout and distribution/batch inputs; uses idempotency key; writes policy version and audit event in one D1 batch.
- Lines 413–450: Admin overview/policy list, Global and Per User policy creation, and Global pause/resume API are present. Pause/resume writes the control and audit event in one D1 batch.

Current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, lines 4609–4696:
- One `winrate` panel contains both Global and Per User sliders and history tables.
- UI does not expose `effectiveAt` scheduling, `expiresAt`, explicit disable, or Global pause/resume controls.
- Global and Per User are not separate dedicated Winrate screens. The three Admin Winrate artboard acceptance remains incomplete.
- Candidate PR #170 UI has the same gap (blob `9ce373bd431aed24fc84f3548fbb3043ec6fd296`). Main/candidate source evidence is not proof that these policy controls are active on deployed v89.

## Member route and legacy fixture residue

Current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`:
- `memberNavigate()` at line 4837 maps a Member request for `trade` to `arena`.
- `render()` at line 5351 overrides the authenticated Member home route with `memberKoinHomeView` and restricts the Member route allowlist to Koin destinations.
- Legacy `homeView()` and `tradeView()` source around lines 3993–4001 and 4249–4252 still contains IDR/Rp and DATA CONTOH fixture strings. The authenticated Member route map does not select these functions; they remain dormant source residue. Deployed-v89 visual/runtime exposure is BELUM DIKETAHUI because no authenticated screenshot was captured.

## Public baseline access attempts

- Web retrieval attempts for `https://biner.my.id/`, `/robots.txt`, `/sitemap.xml` and the public GitHub repository returned tool-level inaccessible-URL errors without HTTP status.
- Direct `curl -I` attempts for the custom-domain root, `/privacy`, `/terms` and workers.dev root failed DNS resolution (curl exit 6; HTTP status 000). This is an execution-environment DNS failure, not evidence of origin downtime.
- Cloudflare Browser Rendering screenshot request returned HTTP 429, Ray ID `a6f724549fd1057b-DFW`; Cloudflare instructed a 48,872-second wait. No retry was sent and no screenshot artifact was produced.
- Public route-specific HTTP status and screenshot coverage remain PARTIAL / NO-GO.

## Run decision and change boundary

**Gate 0: NO-GO.** Critical open items include production schema/Worker parity, Owner bootstrap and account isolation, public route HTTP/screenshot baseline, independent security review, full Admin Winrate UI acceptance, Market Reference provider entitlement/freshness, and schema-aware rollback/live acceptance.

No public/auth page, production Worker, D1 schema/data, binding, secret, domain, traffic, user, balance, ledger, round or settlement was changed. Only audit-branch documentation/evidence is being updated.


## Run 503 Owner bootstrap source/schema parity addendum

- Current-main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` contains the Owner bootstrap route. It requires either the direct credential pair `OWNER_USERNAME` + `OWNER_PASSWORD`, or the first-claim `BINER_BOOTSTRAP_KEY`; bootstrap and session recovery use `users.auth_epoch` and `sessions.auth_epoch`.
- Candidate PR #170 `src/index.js` blob `ae55a2932a2af4e99e5cb391451b5c9e8b09064f` uses a 256-bit bootstrap key, dual IP/user rate limiting, constant-time key comparison, singleton Owner guard, atomic role/session/audit writes and generation-fenced session recovery.
- Candidate `scripts/check-owner-secrets.mjs` blob `60a4f9e37a17ab48a0c64ba835717b39640646e4` reads secret-binding names/types only and uses read-only D1 Owner-state checks. With the deployed v89 secret-name set (no Owner credentials or bootstrap key) and production Owner state 0/0/0/0, its resolver yields `OWNER_AUTH_MODE_NOT_CONFIGURED`; no secret values were read.
- Candidate migration `0035_auth_session_generation.sql` adds `users.auth_epoch` and `sessions.auth_epoch`. Candidate migration `0039_admin_user_assignments.sql` creates exclusive Admin-to-Member assignment and assignment guards. Candidate migration `0040_retire_batch_quota_write_paths.sql` blocks new batch policy/round/batch writes and makes legacy batch rows immutable. Production D1 is still 0028, so these schema/guard changes are not live.
- Candidate PR #170 CI log confirms the tests `Owner bootstrap fails closed on D1 0028 before rate-limit or account writes`, `No configured Owner authentication mode fails closed`, `Owner bootstrap and recovery use real Wrangler Worker + isolated local D1 batch semantics`, and concurrent singleton bootstrap all pass. These are QA-only tests; no production bootstrap or migration occurred.
- Owner production readiness remains NO-GO until the approved secret names are configured through the authorized release process and the required migrations/rollback are accepted after Gate 0 GO.

## Run 503 — actual deployed v89 script-content evidence

Cloudflare GET of the existing Worker script content endpoint was read-only. Active Worker v89 content response length: 2,570,868 bytes; response SHA-256: 4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328. The active version remains dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100% traffic.

Deployed v89 source findings:
- Contains /api/owner/bootstrap, OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY, but contains no auth_epoch or admin_user_assignments references.
- Its Owner bootstrap block uses a direct string comparison for the bootstrap key, then separate owner_guard insert, user role update and audit writes. This differs from the candidate's constant-time check, generation-fenced session, atomic batch and fail-closed preflight.
- Production v89 binding metadata has no Owner credential or bootstrap-key names. The Owner direct-login path therefore reports CONTROL_LOGIN_NOT_CONFIGURED; first-claim bootstrap cannot validate a missing BINER_BOOTSTRAP_KEY.
- Contains Global Koin pause and policy effective-time/expiry logic. It does not contain the BATCH_QUOTA_RETIRED trigger marker; production D1 0028 also lacks migration 0040 retirement triggers. Batch-retirement enforcement on the deployed Worker/API remains BELUM DIKETAHUI.
- The string 5000000 appears in the legacy IDR deposit preset; it is not proof of a 50,000 Koin stake cap. The deployed Koin cap remains unverified from this string search; production D1 0028 schema still has the old 100,000-cent trigger bound.
- Legacy IDR/DATA CONTOH and Dipay UI functions remain in the bundle, but the deployed authenticated Member route map overrides home to memberKoinHomeView, sim-wallet to memberKoinBagView, and maps trade to arena; trade/legacy-trade are excluded by the Member route allowlist. This confirms route-level isolation in source, not screenshot-level runtime acceptance.

## Run 503 — deployed v89 round engine and settlement trigger audit

- Deployed v89 source sets MIN_WIN_PROFIT_PERCENT=85 and MAX_WIN_PROFIT_PERCENT=95 inclusive, total multiplier basis points 18500–19500, and uses secureRandomInt with crypto.getRandomValues/rejection sampling. This matches the 19 December BOS payout correction. Admin Winrate is separately resolved as probability.
- Deployed v89 startRound validates direction/duration/symbol/stake, requires an idempotency key, replays only the same payload, resolves Global/Per User policy server-side, checks Global pause and provisioned balance, chooses planned_outcome server-side from effectiveWinrateBp, and stores policy snapshot/version fields with distribution_mode PROBABILITY and no batch fields.
- Deployed v89 validateRoundInput and D1 trigger both still allow a maximum stake of 100,000.00 Koin. Current main src/koin-engine.js and migration 0032 set the approved 50,000.00 Koin cap. Production D1 0028 has not applied migration 0032; this is a confirmed production parity blocker.
- D1 koin_rounds schema restricts status to RUNNING/SETTLED and planned_outcome/outcome to MENANG/KALAH. The round insert trigger enforces PROBABILITY, null batch identifiers and no pre-settlement payout values.
- koin_round_reserve_stake atomically moves available Koin to reserved and writes ROUND_RESERVED ledger event. koin_round_apply_settlement atomically releases reserved stake, credits total payout only for MENANG, and writes one ROUND_SETTLED_WIN/LOSS ledger event. Ledger uniqueness is per user/idempotency key; koin_ledger has no-update/no-delete triggers.
- koin_round_validate_settlement enforces immutable round/policy snapshot, due-time, reserved balance, outcome equals planned_outcome, profit component 85–95, multiplier 18500–19500 and exact ROUND_UP payout arithmetic.
- settleDueRounds is invoked from GET rounds, round detail and ledger handlers; it settles only server-recorded RUNNING rounds whose ends_at is due, using stored planned_outcome. The update WHERE clause and transition trigger prevent repeat settlement. No production round/ledger rows exist, so live acceptance is not proven. Technical timeout/restart/reconciliation recovery beyond idempotent replay remains BELUM DIKETAHUI.
- Existing 0028 policy/round insert triggers already block new BATCH_QUOTA policy/round records. However koin_policy_batches only has a no-delete trigger; insert/update are not blocked in 0028. Candidate migration 0040 adds batch-table insert/update/delete archive guards and stronger policy/round update guards.
