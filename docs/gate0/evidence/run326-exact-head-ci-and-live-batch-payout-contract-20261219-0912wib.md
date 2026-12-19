# Run 326 — exact-head CI repair and live BATCH_QUOTA/payout contract recheck

**Timestamp:** 2026-12-19T09:12:07+07:00 (Asia/Jakarta)  
**Task:** `G0-RUN326-EXACT-HEAD-CI-AND-OWNER-SESSION-REGRESSION`  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Package and repository identity
- Reopened the exact ZIP from Library; SHA-256 matches the pinned value.
- ZIP integrity: PASS; 64/64 manifest file byte lengths and SHA-256 values match.
- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Audit branch before this report: `fca1f14899d7f7ecfa015af06b3685eb2ba99c8d`.
- Candidate PR #126 head before the CI repair: `282280eebd7b3b5edb6f4bac66cadc2d9d02745d`.
- Candidate PR #126 after the documentation assertion repair: `444b6148308cf9bfdcebb7ff0f46ef987522e63c`.

## 2. Deployed Worker and D1 identity
Cloudflare control-plane read-only architecture fetch at `2026-12-19T02:12:07.980Z` confirms:
- Worker `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cron `* * * * *`.

## 3. Production D1 read-only facts
Read-only D1 Studio inspection:
- Applied migration history latest: `0028_winrate_multiplier_contract.sql`, id 28.
- Counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_policy_audit=0`, `owner_guard=0`.
- Users aggregate: one ACTIVE Admin and four ACTIVE Members.
- Every SELECT reported `rowsWritten=0`; `changed_db=false`.

Actual production batch schema:
- `koin_policy_batches.batch_size` CHECK is 2–10,000 (observed schema constraint, not an approved product default).
- `quota_wins`, `quota_remainder_numerator`, `quota_rounding_adjustment`, `rounds_allocated`, `wins_allocated`, and OPEN/CLOSED/PARTIAL status columns exist.
- A partial unique index permits one OPEN batch per `scope_key`; GLOBAL and each PER_USER scope can be represented separately.
- `koin_policy_versions` table CHECK admits GLOBAL BATCH_QUOTA with a batch size and requires PER_USER mode/batch fields NULL (inherit Global).

Actual production trigger blockers:
- `koin_policy_config_only_winrate` rejects GLOBAL mode other than PROBABILITY and rejects Global batch size.
- The same trigger requires PER_USER mode and batch size NULL, which matches the ZIP's inheritance rule.
- `koin_round_probability_only` rejects every non-PROBABILITY round and any batch_id/batch_position.
- The live payout validator accepts profit 85–95% and total multiplier 18,500–19,500 bp; it therefore admits 85–88% / 1.85x–1.88x, below the active ZIP minimum.

## 4. Source and migration reconciliation
Current main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`:
- `src/koin-engine.js` resolver hardcodes `distributionMode='PROBABILITY'` and `batchSize=null`; no allocator is present.
- Current main payout constants remain 85–95% profit / 18,500–19,500 bp total.
- Migration 0031 seeds Global 50%; active ZIP does not define an initial numeric Global target.
- Migration 0032 caps new stakes at 50,000 Koin; active ZIP does not define fixed minimum/maximum.
- Migration 0033 retires batch policy and batch-record writes, conflicting with active ZIP BATCH_QUOTA.

Candidate PR #126:
- Candidate `src/koin-engine.js` and migration 0034 correct the payout floor to 89–95% profit / 18,900–19,500 bp total without rewriting historical rounds.
- Candidate resolver still hardcodes PROBABILITY; there is no batch allocator.
- Candidate migration 0033 still retires batch writes, and migration 0034 retains a PROBABILITY-only round trigger. BATCH_QUOTA remains unimplemented.
- Candidate `validateRoundInput` still enforces 100–50,000 Koin while `/api/config` advertises no fixed stake bounds. Both numeric bounds remain BELUM DIKETAHUI as product authority.

## 5. Exact-head CI and repair
- Candidate exact-head Actions run `50429276645` for `282280eebd7b3b5edb6f4bac66cadc2d9d02745d`: **411 passed, 1 failed**; source packaging, dependency installation and full isolated local D1 migration succeeded.
- Sole failure: test #109 in `tests/koin-engine.test.mjs:32` expected the explicit bold marker `Batas minimum/maksimum nominal ronde: **BELUM DIKETAHUI**`; the reconciliation file expressed the unknown without that exact marker.
- Fixed only the reconciliation document marker. Candidate commit: `444b6148308cf9bfdcebb7ff0f46ef987522e63c`.
- New exact-head candidate Actions run `50430183077` was queued at the time of this report; no pass is claimed.
- Audit branch Actions run `50429431203` for head `fca1f14899d7f7ecfa015af06b3685eb2ba99c8d` completed SUCCESS; validation job passed and deploy job was SKIPPED.

## 6. Local arithmetic and batch-model QA
Temporary Python/SQLite model only (not Worker/D1 integration):
- ROUND_UP examples: 4/4 pass (`0.001→0.01`, `1.231→1.24`, `1.230→1.23`, `9.999→10.00`).
- Seven payout factors 0.89–0.95; 35 stake/factor arithmetic combinations reconciled.
- Exact integer quota cases: 6/6 pass.
- GLOBAL, PER_USER A, and PER_USER B pools remain isolated.
- Concurrent SQLite `BEGIN IMMEDIATE` claims: 100 unique positions, no duplicate.
- Fractional quota (e.g. 33.33% × 3) is explicitly rejected by the model as BELUM DIKETAHUI; no rounding/carry rule was invented.
- Script SHA-256: `1bc6c350c422efddf0d84386498aed845816872602a2809b882676d61931e8f1`.
- Output JSON SHA-256: `e726bb062e80b87e95b6d98aad623d20c50488bbaeb357607eaeda1eb2f65405`.

## 7. Decision and safety
**GATE 0: NO-GO.** Critical blockers: BATCH_QUOTA engine/trigger mismatch; fractional quota rounding/carry and batch lifecycle semantics are not specified; payout mismatch remains in production; unsupported Global seed/stake cap; Owner guard/custody; production source parity; production restore and Worker rollback acceptance.

No production Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets, traffic, public/auth pages changed. No production migration, DDL, DML, provisioning or deployment.

**Next exact task:** `G0-RUN327-CANDIDATE-CI-CLOSEOUT-AND-BATCH-IMPLEMENTATION-READINESS`.


## Run 326 addendum — current D1 backup capability and rollback boundary (2026-12-19T09:15:20+07:00)

- Cloudflare D1 database metadata GET confirms `biner-db` uses storage `version=production`, with 24 tables. Current Time Travel bookmark GET succeeded.
- No production restore was attempted. The bookmark proves a recoverable point exists, not that a restore was rehearsed or accepted. Account plan/retention window remains BELUM DIKETAHUI.
- Official Cloudflare D1 docs (last updated 2026-12-08) state production D1 Time Travel restore overwrites the database in place and cancels in-flight queries/transactions. Therefore production restore rehearsal is not safe for Gate 0; use isolated local/QA D1 and record a non-destructive production bookmark only.
- Official Workers docs (last updated 2026-11-19) state rollback creates a new deployment using the selected Worker version at 100% traffic; Worker version rollback does not revert D1 data. The existing local regression already disproves v88 compatibility with the post-0028 schema; a compatible rollback target remains unverified.
- No D1 restore, export/import, migration, DDL, DML, Worker rollback or deployment was performed.
- References: https://developers.cloudflare.com/d1/reference/time-travel/ ; https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ ; https://developers.cloudflare.com/workers/versions-and-deployments/.
