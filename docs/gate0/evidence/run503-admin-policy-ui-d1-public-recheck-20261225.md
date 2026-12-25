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
