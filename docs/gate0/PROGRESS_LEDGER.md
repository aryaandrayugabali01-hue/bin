# BINER Gate 0 Progress Ledger

This ledger records concrete execution, evidence, test results, blockers and the next exact task. It is maintained on the existing `audit/gate0-v11` branch only.

| Run / Task ID | Deliverable and files | Commit / test evidence | Result | Blocker / next task |
|---|---|---|---|---|
| 629 / G0-629-MARKET-REFERENCE-SYMBOLS-RIGHTS-RECHECK-001 | Exact-symbol market probe and provider-rights evidence. See `evidence/run629-market-reference-symbols-rights-20261230.md`. | Audit branch commit `ce58bda0662a83c15a877dccaafd26ab4987ea27`; CI #5219 later completed 444/444 PASS, deploy SKIPPED. | Technical market probe PASS: 34/34 HTTP 200, metadata 4/4, ticks 4/4, OHLC 20/20. | Upstream display rights, crypto alias permission, Koin UI integration and failure recovery remain open. |
| 630 / G0-630-PRODUCTION-D1-OWNER-MARKET-RIGHTS-RECHECK-001 | Updated `GATE0_BASELINE.md`, `DATABASE_LEDGER_MAP.md`, `AUTH_ISOLATION_AUDIT.md`, `MARKET_REFERENCE_AUDIT.md`, `QA_RELEASE_BASELINE.md`, `GATE0_DECISION.md`; added `evidence/run630-production-d1-owner-market-rights-qa-recheck-20261230.md`. | Evidence commit `711376b7cb7f265780b6fa16759c61ac081a8ef7`; Run 630 audit CI #5220 queued at evidence checkpoint. Existing exact-head candidate QA: restore #1031 519/519 PASS; G0-537 #37 PASS with one intentional restore-only skip. | Fresh Cloudflare Worker/D1 and official market-rights recheck completed; all D1 operations SELECT/PRAGMA-only; `rows_written=0`. | Production Owner credentials/bootstrap bindings absent; Owner=0, owner_guard=0, active Admin=0; production D1 migration 0028; stake cap 100,000 Koin; 0033 batch guards not live; provider rights unresolved. |
| Next / G0-631-OWNER-CREDENTIAL-CUSTODY-AND-PRODUCTION-RELEASE-PROTECTION-ACCEPTANCE-001 | Recheck exact Owner credential custody path, current candidate migration and review state, production Environment protection/rollback evidence. | No new code or production mutation authorized by Gate 0. | Pending. | Close Owner custody and release-control evidence without production provisioning/deployment. Keep Market Reference rights as an independent blocker. |

## Run 630 verification commands / checks

- `sha256sum /mnt/data/biner-authority/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` — exact expected SHA-256.
- `unzip -t /mnt/data/biner-authority/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` — PASS, 65 entries.
- Cloudflare read-only Worker settings/architecture/version reads — v89 at 100%; binding names only.
- Cloudflare D1 `SELECT`, `sqlite_master` and `PRAGMA table_info(users)` — migration 0028; 24 application tables; rows_written=0.
- GitHub Actions audit CI #5219 — 444/444 PASS; current Run 630 CI #5220 was queued at the checkpoint.
- GitHub candidate CI #5092, production-snapshot restore #1031 and G0-537 #37 — SUCCESS; restore and QA used disposable local D1 only.

## Production change boundary

No public/auth pages, production Worker, D1 schema/data, secrets, bindings, domain, traffic, balances, ledger, rounds, outcomes, settlements or users were changed. No production migration, restore, provisioning or deployment occurred.


### Run 630 addendum — read-only meta and release workflow

- Direct D1 Query API SELECT returned `changed_db=false`, `rows_written=0`, `changes=0`; the query confirmed 28 migrations and head 0028.
- Main deploy workflow source requires manual workflow dispatch plus release/D1/Worker YES inputs, exact Gate 0 GO and backup/rollback evidence, and Owner preflight. It does not declare `environment: production`; main branch is unprotected.
- Latest Run 630 audit CI #5222 was IN_PROGRESS at this checkpoint; earlier Run 630 documentation-only CI attempts were superseded/cancelled by subsequent commits. Do not claim exact-final-head CI PASS until #5222 or a later exact-head run completes.


| 631 / G0-631-OWNER-CREDENTIAL-CUSTODY-AND-PRODUCTION-RELEASE-PROTECTION-ACCEPTANCE-001 | Reopened exact authority ZIP; verified all 64 manifest hashes; refreshed Worker v89 and D1 0028 via Cloudflare; checked Owner secret names, Owner/assignment/auth_epoch state, current PR #170 exact head/reviews/CI and release workflow. Added `evidence/run631-owner-credential-custody-release-protection-acceptance-20261230.md`; updated baseline, auth, QA and decision docs. | Pre-run audit HEAD `b2684fcc55883653550f411d383a6e6eac80f6ee`; audit CI #52695708423 SUCCESS. PR #170 current HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e`; Biner CI #52618328309 SUCCESS, deploy SKIPPED. D1 SELECT-only: `rows_written=0`, `changed_db=false`. | Owner custody and release protection remain NO-GO. Main unprotected; private rulesets API denied by plan/visibility restriction; environment reviewer configuration unknown; PR #170 Draft/no independent review. | No production mutation. Next: G0-632 private-repo release-guard entitlement and independent-review acceptance; continue frontend/API/public baseline items in parallel. |
