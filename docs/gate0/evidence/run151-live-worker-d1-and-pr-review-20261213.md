# BINER Gate 0 — Run 151 live identity, D1 and candidate review

**Timestamp:** 2026-12-13T10:24:31Z / 2026-12-13T17:24:31+07:00 (Asia/Jakarta)  
**Authoritative Library file:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Package integrity and authority

- Reopened the ZIP from Library and read root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`, Gate 0 checklist and public-baseline template.
- `sha256sum` matches the authoritative hash above.
- `unzip -t` passed.
- `MANIFEST.json`: 64 payload files checked; 64/64 byte lengths and SHA-256 values matched; zero mismatches.
- Package contains 65 file entries including the manifest. No active instruction was taken from `99_ARSIP_NON_AKTIF`.

## Current GitHub and production identity

- GitHub repository: `aryaandrayugabali01-hue/bin`; default branch `main`.
- Current `main` ref fetched directly: `109877939349191b5951fd765bf57c581642762e`.
- Audit branch: `audit/gate0-v11`; pre-run head `2edcd05f3e0d41edffc2dff300da608e40ef03c5`.
- Cloudflare Worker: `biner`; current deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b` (version 71); traffic allocation 100%.
- Runtime: compatibility date `2026-11-16`, `nodejs_compat`, usage model `standard`; Worker previews disabled.
- Cloudflare Worker Domain API confirms `biner.my.id` → service `biner`, environment `production`, enabled=true, previews_enabled=false; zone `biner.my.id`, zone ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`.
- Worker binding names only: `DB` → D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, plus `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding names are present. Secret values were not read.

## Production D1 read-only snapshot

- D1 name `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Worker binding `DB`.
- Schema inventory: 18 application tables, `d1_migrations`, and internal `_cf_KV`.
- Applied migration history: 22 entries, latest `0022_dipay_qris_invoices.sql`.
- Read-only counts: users=4; Owner users=0; `owner_guard`=0; wallets=18; ledger=0; sessions=3.
- No Koin balance/ledger, reservation, round, policy, batch, or outcome tables exist in production schema.
- SQL statements executed were SELECT-only: table catalog, migration list, and aggregate counts. Each response reported `rows_written=0` and `changed_db=false`. No DDL/DML/migration was run.

## Candidate PR and CI evidence

- PR #51, branch `fix/gate0-owner-bootstrap-main-20261213-current`, exact head `248841a585acf613ea67a2dbb2373bde907dc18a`, remains open/unmerged/undeployed.
- Exact-head GitHub Actions run `49092701854`: `npm run check` PASS; `npm test` 313/313 PASS, zero failures and zero skips; both isolated local-D1 integration tests PASS; production deployment SKIPPED.
- Codex exact-head review reported “Didn't find any major issues.” This was a general code review; a separate explicit security review remains pending.
- PR #51 does not establish production Owner readiness: production Owner secret bindings are absent and Owner/owner_guard counts remain zero.

## Public and API evidence cross-reference

- PR #52 same-day Browser Rendering evidence reports `/`, `/privacy`, `/terms`, and `/api/health` returned HTTP 200.
- Archived homepage capture: `docs/evidence/public-home-mobile-320x693-2026-12-13.svg`, viewport 320×693, SHA-256 `b3edeed5ec6128b01e57862bcfc2c95d4954d628ee187de30abd77b5dacad240`.
- These HTTP results and screenshot belong to the PR #52 evidence run; this Run 151 control-plane refresh did not perform a new Browser Rendering request.
- PR #52's two P2 documentation findings are corrected on its evidence branch: `pollUserNotifications()` maps only to `GET /api/notifications`; login/register, notification mutations and logout are attributed to their submit/click handlers. Old v68 and unavailable-probe statements are marked historical and superseded by a current v71 section.
- Current source `src/ui.js` blob on main: `bd414ee9187e4690a13b92da92634bc5d75a82a8`. `refresh()` starts at line 3616, `authView()` at 3647, and `pollUserNotifications()` plus the submit handler at line 4541; notification and logout mutations are in the click handler around line 4419.

## Gate 0 decision and boundaries

**Overall Gate 0: NO-GO.** Critical blockers remain: production Owner credential/bootstrap readiness; Koin schema/API/ledger/provisioning; persisted Admin Winrate and server-side outcome; complete external-consumer inventory; exact Market Reference contract/wiring; D1-native restore and production traffic rollback; full 9-screen/14-state/Admin runtime acceptance and historical public pixel comparison.

Production public/auth pages, Worker code/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets and deployment were not changed. Only GitHub audit/evidence branches were updated.


### Run 151 addendum — exact-head CI and independent reviews

- PR #52 evidence branch exact head: `f31935f1365743a835cc8799107ffc70abbe487a`.
- GitHub Actions Biner CI run `49098302557`: SUCCESS; `npm run check` PASS; `npm test` 284/284 PASS, zero failures/skips; production Worker deploy job SKIPPED.
- GitHub Actions local v70 rollback-rehearsal run `49098302554`: SUCCESS. It checked out exact v70 source, rebuilt a disposable local D1 from v70 migrations, started the Worker locally, and passed health/config, public route HTTP 200 and retired legacy API HTTP 410 checks. This is a local rehearsal, not production traffic rollback or D1-native restore.
- Codex re-review requested for PR #52 exact head in comment `7670572139`; pending.
- Explicit Codex security review requested for PR #51 exact head `248841a585acf613ea67a2dbb2373bde907dc18a` in comment `7670571790`; pending.
- Both PRs remain open and unmerged. No production deployment or D1 mutation.
