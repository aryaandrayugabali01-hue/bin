# Run 200 — Live production re-baseline and Gate 0 deviation

Snapshot time: 2026-12-15T09:28:13+07:00 (2026-12-15T02:28:13Z).  
Execution mode: read-only inspection of production D1 and Cloudflare Worker; audit-branch documentation only.

## Authoritative package

- File: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Required source name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- ZIP integrity test: PASS.
- MANIFEST.json: 64/64 files matched path, byte count, and SHA-256.
- Root README, 00_MASTER_PLAN, product decisions, 11 December revisions, Admin Winrate specification, data contract, Gate 0 checklist, QA and change-control documents were reopened. No minimum/maximum per-round Koin stake is specified in the active authority package; any numeric range remains unapproved by this package.

## Repository and release identity

- Repository: aryaandrayugabali01-hue/bin.
- Current main: edab35c724d8cf83d094dbb761d2a845aad56bb5.
- Existing audit branch: audit/gate0-v11, observed head before this report: 98e10e7b55791879d8f75ea818b7dc5d96172e74.
- main branch protection: disabled; no required status checks.
- Main CI #1164 / run 49446567656 used head edab35c724d8cf83d094dbb761d2a845aad56bb5. Source pack, npm run check, npm test, and the production deployment job all succeeded.
- Commit ddfef5267cf7c19b7826f6a15c9eaf761b1847c8 added the 100–100,000 Koin stake enforcement, migration 0026, scheduled recovery handler, and one-minute cron. Commit edab35c724d8cf83d094dbb761d2a845aad56bb5 added a source comment documenting that range.
- PR #83 is closed and unmerged; its stake-limit/recovery changes were committed directly to main. Its automated review attempt reported a usage-limit failure, not an independent code review.
- PR #62 remains OPEN/DRAFT/UNMERGED with zero review submissions. Its current head is dad5dfbce0207c041501ddeb6fd93601a0f25ed2, based on 5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660 and 44 commits behind current main. It does not protect current production.

## Deployed Worker

- Worker: biner.
- Current active version: number 83, ID 3ea867bd-dc80-4229-a3d9-c07e3f0a4db9, 100% allocation.
- Deployment ID: 0661a35b-3612-4ab8-9ade-9eef1bb45c92, created 2026-12-15T02:26:08.553409Z.
- Version metadata lists handlers scheduled and fetch.
- Cron schedule is active: * * * * *.
- Domain: biner.my.id. Existing workers.dev endpoint remains enabled.
- D1 binding: DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY are absent.
- CI #1164 deployed the current main head to production at approximately 02:26:05–02:26:09Z. Cloudflare version metadata does not carry a Git commit annotation; the source linkage is supported by the matching workflow head SHA and deployment timestamp.

## Production D1 snapshot

Read-only catalog query returned 24 tables: audit_logs, auth_attempts, auth_identities, d1_migrations, deposit_requests, exchange_trades, idempotency_requests, invite_codes, koin_accounts, koin_admin_operations, koin_ledger, koin_policy_audit, koin_policy_batches, koin_policy_control, koin_policy_versions, koin_rounds, ledger, owner_guard, sessions, system_control, user_notifications, users, wallets, withdrawal_requests.

Applied migration history:
- 0023_koin_engine.sql — 2026-12-15 02:12:53 UTC.
- 0024_remove_legacy_trading_contracts.sql — 2026-12-15 02:13:01 UTC.
- 0025_drop_legacy_mou_documents.sql — 2026-12-15 02:17:59 UTC.
- 0026_koin_round_stake_limits.sql — 2026-12-15 02:24:06 UTC.

Migration 0024 removes legacy positions and trade_open_rate_limits structures; migration 0025 removes mou_documents; migration 0026 creates koin_round_validate_stake_bounds enforcing 10,000–10,000,000 integer cents (100.00–100,000.00 Koin). Migration 0026 was recorded five seconds before commit ddfef526 was created. The actor/command that applied production migrations 0023–0026 is not recorded in d1_migrations and remains BELUM DIKETAHUI. These production DDL changes occurred while the documented Gate 0 decision was NO-GO.

Read-only aggregate counts:
- users 4; Owner users 0; owner_guard rows 0.
- legacy wallets 18; legacy ledger rows 0.
- Koin accounts 0; Koin admin operations 0; Koin ledger events 0; Koin rounds 0.
- policy versions 0; policy audit events 0; policy batches 0.
- koin_policy_control has one row and global_paused=0.
- stake-bound trigger exists (one).
- D1 SELECT metadata: rows_written=0; changed_db=false. No production data was changed by this run.

## Koin API and backend source

Member endpoints:
- GET /api/koin/policy
- GET /api/koin/account
- POST and GET /api/koin/rounds
- GET /api/koin/rounds/{uuid}
- GET /api/koin/ledger

Admin endpoints:
- GET /api/admin/koin/overview
- GET /api/admin/koin/policies
- POST /api/admin/koin/policies/global
- POST /api/admin/koin/policies/per-user
- POST /api/admin/koin/pause
- POST /api/admin/koin/accounts/{uuid}/provision
- GET /api/admin/koin/accounts/{uuid}
- GET /api/admin/koin/audit
- GET /api/admin/koin/batches

handleKoinRequest checks Member role for Member routes and Admin/Owner roles for Admin routes. Member account, round, and ledger reads bind ownership to the server-resolved session user ID. The source includes policy resolution, probability/batch outcome selection, server-side planned outcomes, round snapshots, idempotency handling, reservation and settlement triggers, and scheduled due-round recovery. Production has no Koin accounts, policy versions, batches, ledger events, or rounds, so no end-to-end acceptance is evidenced. The global control row is unpaused, but no active Global policy exists.

## Current source and product-contract mismatches

- src/index.js advertises minimumPerRound=100 and maximumPerRound=50,000; src/koin-engine.js and migration 0026 enforce 100–100,000. The active ZIP does not define either bound.
- src/ui.js contains zero /api/koin or /api/admin/koin calls. Member Koin screens are placeholders and are not integrated with the backend.
- Arena UI uses six legacy .vxc symbols, not the four required visual reference pairs.
- Preview and confirmation have separate modal renderers; the required single preview/confirm bottom sheet is not proven.
- Outcome UI accepts WIN/LOSS while the server contract requires MENANG/KALAH.
- Top Up log offers an enabled Pratinjau Detail action and a detail route; the active specification requires a disabled Segera Hadir placeholder with no detail modal/sheet/API.
- Legacy Member source still contains IDR/Rp and DATA CONTOH strings. Whether every legacy route remains reachable from the current Member navigation is BELUM DIKETAHUI.
- Market source bases are PAXG, BTC, ETH, BNB, SOL, XRP; GOLD is a PAXG proxy. The chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. EUR/USD and 30m are absent; exact final pair mapping and Koin stale/error UX are not complete.
- Market data is not used by the server-side outcome engine.

## Owner/authentication

- Current main currentUser resolves a session and role but does not enforce that an Owner session user matches owner_guard(singleton_id=1).
- The shared session selector chooses biner_owner_session for every /api/owner/* path, including first-time POST /api/owner/bootstrap, although first-time bootstrap requires the Member session. This leaves first-time bootstrap unreachable through the intended Member session.
- Owner user count and owner_guard rows are both zero; Owner secret binding names are absent.
- PR #62 contains candidate Owner guard/bootstrap and auth hardening, but it is draft, unreviewed, and 44 commits behind current main. It must be ported/revalidated against current main before it can close the production auth blocker.

## Gate 0 decision

NO-GO. Critical blockers remain: Owner session/guard/bootstrap and production Owner secret readiness; UI/API integration and product-contract mismatches; market symbol/timeframe mismatch; unapproved stake bounds; incomplete public baseline refresh; unknown external API consumers; production backup/restore and rollback drill not evidenced.

This run made no production deployment, D1 mutation, provisioning, balance, ledger, round, settlement, user, or session change. The D1 migrations and Worker deployment listed above were already observed in the live environment and are recorded as a Gate 0 change-control deviation, not attributed to this run.

Next task: G0-R201-OWNER-GUARD-PORT-TO-CURRENT-MAIN-AND-LOCAL-D1-REGRESSION.

## Additional Owner/API origin-protection source check

Current main src/index.js blob ec86d296536a2fa1efe21444a777caeebfad029e contains no Sec-Fetch-Site or CROSS_ORIGIN_FORBIDDEN guard. The candidate Owner/security branch source blob 7a8f87635beb4e20ff22cf18796ec3f5a099d307 contains both guards, owner_guard identity checks and bootstrap credential configuration validation. PR #62 documents a prior synthetic same-site sibling-origin PATCH /api/profile using text/plain JSON and a Member cookie that changed the profile before the candidate fix. This run did not replay that mutation against production. Current main therefore still lacks the candidate Origin/Fetch-Metadata protection; independent review and current-main regression remain required.
