# Run 225 — Live Worker, Owner security review, D1 contract and CI revalidation

**Timestamp Asia/Jakarta:** 2026-12-16T03:23:54+07:00  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package verification:** SHA-256 exact; ZIP CRC/integrity PASS; manifest 64/64 SHA-256 entries PASS; root README read (548 lines); priority docs and Gate 0 checklist read.  
**Repository:** `aryaandrayugabali01-hue/bin`; main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run HEAD `c6225d51f6aea128c013450f9949eacbda4b2092`.  
**Mode:** read-only production inspection; GitHub audit branch documentation only.

## 1. Current production identity

- Worker: `biner`, version **89**, active version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, traffic **100%**. Cloudflare architecture read completed at `2026-12-15T20:28:18.558Z`.
- Domain and D1 resource binding are confirmed by the Cloudflare architecture result. D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker settings read: compatibility date `2026-11-16`, flag `nodejs_compat`. Binding names were inspected without reading secret values. Active secret bindings include Admin and Google OAuth names; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- Source-to-deployed-Worker full commit mapping remains **BELUM DIKETAHUI**. PR #102 is not deployed; its exact-head deployment job is skipped.

## 2. Live D1 read-only snapshot

- D1 storage version: `production`; reported file size: 438,272 bytes; current bookmark returned by Cloudflare.
- `d1_migrations`: **28** applied rows, latest `0028_winrate_multiplier_contract.sql`.
- `sqlite_master`: 26 tables including Cloudflare/internal SQLite tables; 24 application tables.
- Counts: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`, `koin_rounds=0`, `owner_guard=0`, `wallets=18`.
- Non-PII role/control counts: `owner_users=0`, `admin_users=1`, `system_paused=0`, `winrate_paused=0`.
- Every SQL statement was SELECT-only. Cloudflare metadata on the D1 queries reports `rows_written=0` and `changed_db=false`.

## 3. Production trigger/source contract findings

- `koin_policy_config_only_winrate` rejects Global policies whose mode is not `PROBABILITY`; it rejects batch size.
- `koin_round_probability_only` rejects non-PROBABILITY round inserts and any batch ID/position.
- The settlement trigger validates winning profit at **85–95%** and total multiplier at **18,500–19,500 bp**. The authoritative ZIP requires profit factor **0.89–0.95** and total multiplier **18,900–19,500 bp**.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100–100,000 Koin); this range is not specified in the authoritative ZIP and remains unapproved/BELUM DIKETAHUI.
- Table-level enum support for `BATCH_QUOTA` is not active engine support: current resolver hardcodes `PROBABILITY`, and production triggers reject batch execution.
- Current main README/product amendment dated 15 December states BATCH_QUOTA is retired and payout is 85–95%. The current execution instruction explicitly re-designates the 11 December ZIP as the sole authority; therefore that mainline amendment is treated as repository drift, not as an instruction to revise the ZIP. The deployed code/schema mismatch against the ZIP remains a critical NO-GO.

## 4. PR #102 focused security review and CI

- PR #102 remains **OPEN / UNMERGED**, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, exact head `89960878e6005be5d49d873b7c9e4786f0fbe74a`.
- Exact-head Actions run **#1321** (run ID `49627742470`) completed SUCCESS. Validation job passed source packing, dependency install, 30 local D1 migrations, `npm run check`, and `npm test`. Test output: **365 passed, 0 failed, 0 skipped**. Production deploy job: **SKIPPED**.
- GitHub review submissions: **0**; inline review threads: **0**; requested reviewers: none. Independent human security review remains open.
- Static source review confirmed: Owner sessions are bound to the singleton `owner_guard` and exactly one Owner row; first bootstrap uses an authenticated Member session and a 256-bit-format bootstrap key; the bootstrap batch combines guard insert, role promotion, Owner session issuance, audit insert, and Member session revocation. Tests cover transaction rollback on audit failure, second-bootstrap rejection, session recovery, A/B notification/profile isolation, cross-origin/missing-origin rejection, and dual IP/username rate limiting.
- `handleKoinRequest` checks Admin/Owner role for `/api/admin/koin/*` and restricts `/api/koin/*` to `user`; Member balance/round/ledger lookups bind the authenticated `user.id`.
- The Admin managed-account lookup and PBKDF2 verification are now behind the atomic IP+username limiter. No new confirmed code defect was found in the reviewed paths; this is a focused static review, not independent human approval.
- Production readiness remains blocked: no Owner row/guard exists and the active Worker lacks the three Owner/bootstrap secret names.

## 5. Restore and public baseline

- Main-branch production snapshot workflow has no explicit export-confirmation input. PR #102 adds `confirm_production_export` (default false), a preflight guard, exact-dispatch-SHA checkout, local-only snapshot restore, and schema/table-content hash comparison.
- No production export or restore was dispatched. The GitHub connector available in this run is GET-only for repository resources and exposes no workflow-dispatch action. Cloudflare D1 export requires D1 Write permission and Cloudflare documents that an in-progress export blocks other database requests; explicit export confirmation remains a separate gate.
- Web probes for `/`, `/privacy`, and `/terms` returned tool-level inaccessible errors. No HTTP status or screenshot is claimed; PUBLIC_BASELINE remains PARTIAL.

## 6. Gate 0 decision

**GATE0_DECISION: NO-GO**

Critical blockers still open:
1. Deployed source commit mapping and Owner/bootstrap readiness.
2. No production Koin account, ledger, policy version/audit, batch, or round rows.
3. Production policy/round triggers and active engine reject the ZIP-required BATCH_QUOTA mode.
4. Production payout checks enforce 85–95%, not ZIP-required 89–95%; stake bounds remain unapproved.
5. Independent human review of PR #102 is absent.
6. Production snapshot-to-local restore and Worker rollback verification are incomplete.
7. Public route HTTP/screenshot baseline remains partial.
8. Full frontend/API/auth/public source-to-deployment mapping still has unverified items.

## 7. Change statement and next task

- Public pages/auth pages: unchanged.
- Production Worker/deployment: unchanged.
- Production D1/schema/migrations/data: unchanged.
- Balances, wallets, Koin ledger, rounds, settlements, users, sessions, and secrets: unchanged.
- No DDL/DML, production export, restore, migration, deployment, or credential operation was performed.
- Next exact task: continue the independent Owner/CSRF/API security review on PR #102, preserve the human-review blocker, and finish public/source-to-deployment baseline evidence. Gate 0 remains NO-GO.
