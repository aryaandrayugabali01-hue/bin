# Independent Security Review Brief — BINER Gate 0

**Status:** Awaiting an independent human reviewer. This brief is preparation material only and is not a review or approval.  
**Target PR:** [#170](https://github.com/aryaandrayugabali01-hue/bin/pull/170)  
**Candidate head:** `0734662318b75f47d58800b142b5f516a66e8fc9`  
**Current production:** Worker `biner` v89 at 100%; D1 `biner-db` remains migration 0028.  
**Current decision:** Gate 0 NO-GO.

## Review scope

PR #170 changes 45 files, including:
- `.github/workflows/deploy.yml`
- `.github/workflows/biner-gate0-production-restore.yml`
- `migrations/0031_seed_global_winrate_50.sql`
- `migrations/0032_koin_max_stake_50000.sql`
- `migrations/0035_auth_session_generation.sql`
- `migrations/0039_admin_user_assignments.sql`
- `migrations/0040_retire_batch_quota_write_paths.sql`
- `scripts/check-owner-secrets.mjs`
- `src/admin-member-assignment.js`
- `src/index.js`
- `src/koin-engine.js`
- `src/ui.js`
- Owner, auth, assignment, migration, restore and regression tests.

## Required independent review questions

1. **Owner singleton/bootstrap:** verify secret preflight, race-safe first Owner creation, exactly-one-Owner invariant, `owner_guard` consistency, failure behavior on production D1 0028, and recovery after partial bootstrap.
2. **Session generation:** verify every authentication path reads/writes `auth_epoch`, every role/status revocation increments it, stale in-flight login cannot create a usable session, and existing sessions fail closed after migration.
3. **Admin–Member assignment:** verify atomic exclusive claim, no cross-Admin reads or writes, Owner-only release, immutable assignment history, role checks on every Admin endpoint, and behavior for legacy/unassigned/frozen Members.
4. **Policy authority:** verify Global default 50.00%, Per User precedence, effective-time handling, immutable round snapshot, pause precedence, server-only outcome selection, and separation of Admin Winrate from the profit component.
5. **BATCH_QUOTA retirement:** verify no new policy/round/batch writes, historical batch records are immutable, and no legacy code path can reactivate archived modes.
6. **Koin amount and payout contract:** verify 100.00–50,000.00 Koin stake, integer-cent arithmetic, absolute ROUND_UP semantics, one debit/credit, server-selected r=0.85–0.95 step 0.01, and no cash/IDR conversion.
7. **Ledger and recovery:** verify exactly-once settlement, idempotency, reservation/debit atomicity, restart/reconnect recovery, terminal MENANG/KALAH only, and technical statuses never becoming settlement/refund outcomes.
8. **Read-path side effects:** inspect existing GET account/round/history/ledger/Admin overview paths for settlement calls. Confirm GET does not mutate settlement state and identify any remaining side-effect path.
9. **Market Reference:** verify provider entitlement, symbol/timeframe mapping, timestamp/freshness/error handling, and that market values never affect outcome, payout or Koin value.
10. **Release and rollback:** verify Worker-before-migration ordering, v89 compatibility on D1 0028, failure handling between deploy and migration, migration rollback limits, exact snapshot restore, and no production write before explicit Gate 0/release acceptance.
11. **Privacy minimization:** `src/admin-member-assignment.js` `requestContext()` currently collects IP, city, region, country, timezone and User-Agent into audit metadata. Review necessity, retention, access scope, redaction and user-facing privacy disclosures. This is a review item, not a declared vulnerability.

## Existing candidate evidence

- Candidate PR #170 exact-head Biner CI #3124: PASS.
- Candidate isolated production-snapshot restore workflow #434: PASS, 483/483 tests.
- Candidate remains Draft/open; current review query returned zero submitted reviews, zero inline review threads and no requested reviewers.
- Current production D1 recheck: migration 0028, Owner 0, owner_guard 0, no admin_user_assignments, no auth_epoch columns, Koin tables empty.
- Migration `0032_koin_max_stake_50000.sql` exists on main and candidate and sets 5,000,000 cents. Production has not applied it; the live trigger remains 10,000,000 cents.

## Required reviewer output

The reviewer should:
- be a human with repository review permission and no authorship of the candidate changes;
- review the exact candidate head above, not a moving branch;
- submit a formal GitHub PR review with severity-ranked findings and file/line references;
- explicitly assess Owner/auth, assignment isolation, ledger/outcome, migrations, privacy, deployment and rollback;
- distinguish tested behavior from source-pattern assertions;
- state whether any critical/high issue blocks Gate 0.

No reviewer is currently assigned. The connected GitHub tool did not expose a collaborator list or branch-protection read; required-review protection is BELUM DIKETAHUI. No identity is guessed or substituted. Until a formal independent review is recorded, this Gate 0 item remains NO-GO.


### Run 513 reviewer update — 2026-12-26T03:33:08+07:00

The exact candidate head remains `0734662318b75f47d58800b142b5f516a66e8fc9`. New mandatory review item: the exact candidate test `tests/historic-worker-v89-rollback-compatibility.test.mjs` demonstrates that active production v89 accepts stale Admin sessions, exposes Members outside the current Admin assignment, and accepts a Member token in the Owner cookie namespace to bootstrap Owner after auth_epoch/assignment migrations. The reviewer must assess this as a critical rollback/privilege-boundary finding and determine the permitted rollback target.

Live Owner preflight also fails: no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY secret binding exists; production Owner and owner_guard counts are zero. Candidate CI #3124 and restore #434 pass on isolated QA, but neither is independent human security approval. PR #170 and PR #60 still have zero formal reviews and zero inline threads. No reviewer identity is guessed.

## Run 600 exact-head evidence refresh (2026-12-29T11:27:18+07:00 Asia/Jakarta)

- Review target is the current PR #170 head `53d836b6ba83bbe3d2448acc247f0fab680fc382`, not any earlier candidate SHA.
- Biner CI #4835: SUCCESS; `npm run check` passed; 500 passed / 0 failed / 1 skipped. Snapshot restore #957: SUCCESS; exact 0028 read-only export/verification, isolated restore, candidate migrations, integrity checks and 501/501 regression tests passed. G0-537 QA #34: SUCCESS; direct Owner credential login, singleton guard, Owner-created Admin, Admin role boundary, Global 50.00% PROBABILITY seed and Admin-attributed audit passed on disposable local D1.
- Candidate restore workflow scopes the production Cloudflare token to the read-only export step and explicitly approved production preflight/deploy/migration steps; install and test steps receive no production token. Exact-head CI and restore passed after this change.
- PR #170 is still OPEN / DRAFT / UNMERGED. Current GitHub review query returns zero formal reviews. The earlier P1 finding is remediated in candidate source/workflow, but no independent authorized human has formally approved the exact current head.
- Production remains Worker v89 / D1 migration 0028, with Owner=0, active Admin=0, owner_guard=0, no assignment table and no auth_epoch columns. Candidate QA is not production acceptance.
- Required reviewer must assess the exact head and submit a formal review with severity-ranked findings. No reviewer identity is inferred or substituted.
