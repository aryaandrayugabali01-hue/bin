# Run 317 — Worker source provenance, Koin GET side effects, and read-only candidate fix

**Timestamp:** 2026-12-19T06:22:09+07:00  
**Active package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Active package verification

- SHA-256 matched the pinned value.
- ZIP CRC validation: PASS.
- `MANIFEST.json`: 64 declared files; 64/64 paths, byte sizes, and SHA-256 hashes matched; 0 missing and 0 mismatched.
- The package-root README, Master Plan, Product Decisions, 11 December Revision, Admin Winrate Specification, WBS, Gate 0 checklist, data contract, interaction flow, QA acceptance, change control, and public baseline template were reopened and reviewed.
- README remains the highest authority. The active contract keeps Winrate separate from payout; payout factor is 0.89–0.95 after MENANG only.

## 2. Repository and deployment identity

- GitHub repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Existing audit branch before this run's documentation commit: `audit/gate0-v11` at `c6a75395b5c10da83ce2fae4877a050964762041`.
- Existing candidate PR: #126, draft/open, base `main`, mergeable at the time of inspection.
- Candidate branch: `candidate/gate0-zip-contract-owner-20261219`; patched head `9c230c5da618577345e3b65f8ec7417e8fa606a2`.
- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Worker v89 created `2026-12-15T04:30:15.055542Z`.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 3. Exact Worker source provenance and drift

The deployed v89 source map was read through the Cloudflare Worker content endpoint. Git blob SHA-1 values computed from its `sourcesContent` exactly match GitHub commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`:

| Source | Deployed v89 blob | GitHub commit 2b4168 blob | Current main blob |
|---|---|---|---|
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | same | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | same | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` |

The source commit `2b416884` was committed at `2026-12-15T04:28:49Z`, about 86 seconds before Worker v89 was created. This establishes v89's source provenance; it is not the current `main` source.

Observed auth/session difference:

- Deployed v89 has no `requireKoinAdminUser` resolver and no `owner_guard` predicate in `currentUser`; its Owner guard references are in the bootstrap path only.
- Current `main` has the `owner_guard` predicate in `currentUser` (line 95), defines `requireKoinAdminUser` (line 107), and uses it in API dispatch (line 776).
- Therefore the live Worker does not yet contain the current-main Owner/Koin-Admin session enforcement.

## 4. Koin GET side effects in deployed v89

The deployed v89 source map confirms five GET handlers call `settleDueRounds`:

| Handler | Deployed source line | Effect |
|---|---:|---|
| `GET /api/koin/account` | 294 | Runs due-round settlement before reading account/statistics |
| `GET /api/koin/rounds` | 308 | Runs due-round settlement before listing rounds |
| `GET /api/koin/rounds/:id` | 318 | Runs due-round settlement before reading a round |
| `GET /api/koin/ledger` | 324 | Runs due-round settlement before reading ledger |
| `GET /api/admin/koin/overview` | 402 | Runs due-round settlement before building Admin overview |

These are source-level findings. No production GET endpoint was invoked during this audit.

The deployed Worker also has an active Cron Trigger `* * * * *` (created `2026-12-15T02:26:09.278316Z`). Its scheduled handler calls `settleDueRounds(env)`. Cloudflare's current Cron Trigger documentation confirms that the scheduled handler is the entry point for Cron invocations. The live schedule provides a separate server-side settlement path.

## 5. Non-production candidate fix and regression test

On existing PR #126 candidate branch only:

- Commit `8dde41653a5e81fc9b88da4e5fd3f3d64eea3fe5`: removed four Member GET settlement calls and one Admin overview GET settlement call from `src/koin-engine.js`; the scheduled handler remains the settlement entry point.
- Commit `9c230c5da618577345e3b65f8ec7417e8fa606a2`: added a regression test covering Member account, round list, round detail, ledger, and Admin overview GET routes. The test supplies a synthetic due round and asserts zero due-settlement reads and zero writes from GET handlers. The existing ownership test threshold was adjusted to exclude the removed settlement query.
- Candidate source now has only the `settleDueRounds` function definition in `src/koin-engine.js`; no GET handler calls it.
- PR #126 remains draft/open. No merge or deployment was performed.

**Exact-head CI at report time:** run `50410138471` was `in_progress`. Source packaging, dependency installation, and the full migration history on isolated local D1 had completed successfully; the validation/test step was still running. No final test result is claimed in this evidence.

## 6. Production D1 — read-only snapshot

- D1 Studio reports 24 application tables and 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Users by role: 1 Admin, 4 Member; Owner count 0; `owner_guard` rows 0.
- Koin accounts, ledger, rounds, policy versions, policy batches, and policy audit rows: all 0.
- Global Koin pause: `0` (not paused).
- Koin trigger count: 19.
- Critical live triggers:
  - `koin_policy_config_only_winrate` rejects any Global distribution mode other than PROBABILITY and rejects batch fields.
  - `koin_round_probability_only` rejects non-PROBABILITY rounds and batch IDs/positions; its payout snapshot still requires total multiplier 18500–19500 bp.
  - `koin_round_validate_settlement` still accepts/requires `win_profit_percent` 85–95 and total multiplier 18500–19500 bp.
  - `koin_round_validate_stake_bounds` enforces 100–100,000 Koin; the active ZIP does not set these numeric limits, so their product authority remains BELUM DIKETAHUI.
- Version 89 binding names are `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner/bootstrap binding name is present in the deployed version metadata. Secret values were not read.
- All production database operations in this run were SELECT-only; D1 metadata reports `rowsWritten=0`. No DDL/DML/migration was sent.

## 7. Public baseline access limitation

- `web.open` for `https://biner.my.id/` returned “not accessible via this tool”.
- Cloudflare `execute` explicitly refused external-domain fetches before sending the request because that connector reaches only the Cloudflare API host.
- Therefore HTTP status for public/auth routes is **BELUM DIKETAHUI**; no 403 is inferred from the connector refusal. Browser screenshots and visual hashes remain unavailable.

## 8. Run decision

**Gate 0: NO-GO.**

Critical blockers remain: live Worker source drift from current main; deployed Owner/Koin-Admin session enforcement gap; no Owner/owner_guard record or Owner bootstrap binding; production D1 triggers reject BATCH_QUOTA and retain the old payout range; public HTTP/screenshot baseline is unverified; and D1 restore/Worker rollback rehearsal is incomplete.

Production public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, sessions, and secrets were not changed.

**Next exact task:** `G0-RUN318-OWNER-SESSION-AND-ADMIN-ROLE-PARITY-QA`.


## CI closeout — exact candidate head 9c230c5 (2026-12-18T23:30:42.421Z)

- GitHub Actions run `50410138471` completed **SUCCESS** for PR #126 head `9c230c5da618577345e3b65f8ec7417e8fa606a2`.
- Validation job `155534195939`: source packaging PASS; dependencies installed; full D1 migration history applied to isolated local D1 PASS; `npm run check` PASS; `npm test` PASS.
- Test output: **413 passed, 0 failed, 0 skipped, 0 todo**. New test #121, “Member ownership reads ignore client user_id and all Koin GET endpoints are read-only”, passed.
- Deploy job `155536069860` was **SKIPPED**. No Worker deployment occurred.
- PR #126 remains draft/open/mergeable. This closes the candidate CI validation only; it does not close live Owner/session parity, payout/BATCH_QUOTA, public baseline, or restore/rollback blockers.


## Owner QA evidence from exact-head CI #50410138471

The successful 413-test run also passed these source/QA checks on candidate head `9c230c5da618577345e3b65f8ec7417e8fa606a2`:

- Test #82: Owner sessions require an exact `owner_guard` binding.
- Test #85: Owner bootstrap batches guard, role, session, and audit writes.
- Test #87: Owner session rejects singleton drift.
- Test #195: Owner bootstrap/recovery use real Wrangler Worker plus isolated local D1 batch semantics.
- Test #196: concurrent Member bootstrap claims exactly one Owner singleton.
- Test #197: Owner control login requires an already claimed singleton and never provisions/adopts Owner rows.
- Test #121: Member ownership reads ignore client `user_id` and all Koin GET endpoints remain read-only.

These are candidate/local-QA results only. The live v89 Worker source is still the older commit identified above, and the deployed version has no Owner username/password binding names. They do not prove production Owner activation or live account isolation.
