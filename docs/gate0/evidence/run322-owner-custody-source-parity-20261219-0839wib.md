# Run 322 — Owner custody, secret bindings, and deployed Worker source parity

- Timestamp: 2026-12-19T08:39:07.139+07:00 (Asia/Jakarta).
- Task: `G0-RUN322-OWNER-CUSTODY-SECRET-BINDING-AND-DEPLOYED-SOURCE-PARITY`.
- Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC and all 64/64 manifest hashes previously verified in Run 317/318.
- Repository: `aryaandrayugabali01-hue/bin`; `main` `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch before this run `542700bcff1e21fbf27065ff897fde5ec2d21f1c`.
- Mode: read-only production inspection and audit-branch documentation only.

## 1. Production identity and Owner readiness

Fresh production D1 SELECT returned:
- Active Admin rows: 1.
- Active Member rows: 4.
- Active Owner rows: 0.
- `owner_guard` rows: 0.
- Sessions: 4.
- Koin accounts, ledger, rounds, policy versions, batches, and policy audit rows: all 0.
- D1 query metadata: `rows_read=19`, `rows_written=0`, `changed_db=false`.

Owner identity, approving authority, primary custodian, backup custodian, and recovery authority remain **BELUM DIKETAHUI**. No production Owner was provisioned.

## 2. Live Worker, deployment, and binding metadata

Cloudflare read-only control-plane inspection returned:
- Worker: `biner`.
- Active version: 89; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version 89 receives 100% traffic.
- Version 89 creation time: `2026-12-15T04:30:15.055542Z`.
- Previous version 88 ID: `e24e7101-f494-4947-844a-e8c5a5b2721d`; previous deployment `5e62d3db-d3eb-477b-9684-8654e03190ad`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No secret values were read.
- Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- Cron Trigger remains `* * * * *`.

The active v89 and v88 version metadata responses do not include source commit annotations. Do not infer a Git commit from the Worker version number.

## 3. Deployed source provenance

The exact source-map provenance recorded in Run 317 remains attached to the same immutable version-89 ID and deployment. Run 317 read the deployed v89 source map and computed Git blob SHA-1 values matching commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, not current `main`:

| File | v89 deployed blob | Commit `2b416884` | Current main blob |
|---|---|---|---|
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | same | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | same | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` |

Because the active version/deployment ID is unchanged, that source-provenance result remains applicable to live v89. Run 317 also established that v89 lacks the current-main `owner_guard` predicate in `currentUser` and the dedicated `requireKoinAdminUser` session resolver. Current main contains these checks; v89 does not.

Run 314 established the additional first-claim problem: deployed v89 routes `/api/owner/bootstrap` through the Owner-session namespace before the first Owner exists, while no Owner bootstrap binding is deployed and production has no Owner session/record. This is a production bootstrap deadlock, not merely a missing QA test.

## 4. Pull request and QA status

- PR #102: OPEN, unmerged, `mergeable=false`; stale head branch `security/owner-guard-final-mainline-20261215`. The old branch is not a releasable substitute for current main.
- PR #126: OPEN, DRAFT, unmerged; candidate branch `candidate/gate0-zip-contract-owner-20261219`, head `c577c2bc6d83ba0f8801081df416bcee86d651f2`, based on current main and currently mergeable.
- Current-main Actions `50320485056`: SUCCESS, 412 passed, 0 failed, 0 todo; Owner four-way bootstrap concurrency test uses Wrangler Worker and isolated local D1.
- PR #126 exact-head Actions `50418365147`: SUCCESS, 413 passed, 0 failed, 0 skipped, 0 todo; deployment job SKIPPED.
- These are source/QA results only. There is no production Owner identity or custody approval, no independent human security approval, and no production parity/deployment acceptance.

## 5. Run 319 erratum

This run adds `run319-contract-audit-erratum-20261219.md`. Corrected facts:
- Per User policy rows intentionally store NULL mode/batch size and inherit Global settings.
- Production migration-0028 schema allows a separate Per User batch row in `koin_policy_batches`; the live triggers block Global BATCH_QUOTA policy creation and BATCH_QUOTA round insertion.
- Migration 0033 batch-retirement triggers exist in current main but are not live in production, which remains at migration 0028.
- ZIP payout factor remains 0.89–0.95 profit, giving total return 1.89x–1.95x; live trigger still permits 0.85–0.95 / 1.85x–1.95x.

## Decision and change boundary

**GATE 0: NO-GO.** Owner singleton concurrency is proven in isolated QA, but production has no Owner record, guard, Owner bindings, approved custody/approver, or current-main source parity. Production Worker v89 still serves 100% traffic from the older source commit. PR #102 is not mergeable; PR #126 remains a draft candidate.

No production D1 DDL/DML, migration, data/ledger/balance/round/settlement change, Owner provisioning, secret write, Worker upload/deployment, traffic change, or public/auth page change occurred. Direct D1 inspection remained SELECT-only and reported `rows_written=0`.

**Next exact task:** `G0-RUN323-ISOLATED-A-B-KOIN-OWNERSHIP-AND-RECOVERY-ACCEPTANCE`, using synthetic local D1 only and preserving the production release boundary.
