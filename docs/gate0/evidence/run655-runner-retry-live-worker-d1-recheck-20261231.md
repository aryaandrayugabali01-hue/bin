# Run 655 — exact-head CI runner retry and live Worker/D1 verification

**Timestamp:** 2026-12-31T07:34:25.821+07:00 Asia/Jakarta  
**Task IDs:** G0-655-PACKAGE, G0-655-CI-RETRY, G0-655-WORKER, G0-655-D1, G0-655-OWNER, G0-655-RELEASE  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** `sha256sum` exact match; `unzip -t` PASS; embedded manifest 64/64 file SHA-256 and byte-length checks PASS.

## 1. Repository and candidate identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch: `audit/gate0-v11`, pre-run head `7f65bfe3d1ef05ce61d72fbe07c3cb34edc53cda`; this branch is the head of existing audit Draft PR #60.
- PR #170 remains a separate QA candidate on `qa/gate0-owner-auth-clean-main-20261224-run468`, head `433e5d9ca18708732060b943b1210c0ff1e5cda4`, OPEN/DRAFT/UNMERGED; formal review count 0.
- The latest known main CI PASS is run #52756784966 (419/419); it was not rerun in this execution.

## 2. Exact-head runner retry

Rerun-failed-jobs was accepted for all four existing workflow runs. The fourth attempt completed as follows:

| Workflow | Run | Attempt | Job | Result |
|---|---:|---:|---:|---|
| Biner CI, PR #170 | 52852378012 | 4 | 163677038336 | FAILURE before runner allocation |
| G0-537 Owner/Admin QA | 52852371347 | 4 | 163677043894 | FAILURE before runner allocation |
| Production snapshot restore rehearsal | 52852371387 | 4 | 163677054560 | FAILURE before runner allocation |
| Audit branch Biner CI | 52863026490 | 2 | 163677059738 | FAILURE before runner allocation |

GitHub Jobs API returned null runner IDs/names, empty labels and `steps=[]` for the failed validation jobs. The audit branch deploy job 163677124898 was SKIPPED. No test, migration, Owner/Admin acceptance or restore step ran in these attempts. This is not a code assertion failure. The exact platform cause remains **BELUM DIKETAHUI**. GitHub connector access to repository Actions permissions/runners administration endpoints was rejected by its endpoint allowlist, so runner quota/entitlement could not be inspected.

## 3. Live Cloudflare Worker identity

Read-only Cloudflare architecture and settings calls located the existing BINER resources under the connected Primary Cloudflare account. The D1 UUID was not found in the separate Zaindodi9 account connection (HTTP 404); no resource was created or moved.

- Worker: `biner`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%.
- Custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cron: `* * * * *`; workers.dev endpoint remains enabled.
- Binding names returned by Worker settings: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap binding names were present. Secret values were not read.

## 4. Production D1 read-only checks

The live D1 table list contains 24 application tables. Read-only schema, aggregate, role and trigger queries were executed; each D1 result reported `rowsWritten=0`.

- Latest migration: ID 28, `0028_winrate_multiplier_contract.sql`.
- User role/status aggregate: 1 Admin/CLOSED, 5 User/ACTIVE, 11 User/CLOSED; Owner count 0; active Admin count 0; `owner_guard` count 0.
- `admin_user_assignments` table absent; `auth_epoch` absent from both `users` and `sessions`.
- Koin accounts=0; Koin ledger=0; rounds=0; policy versions=0; policy audit=0.
- The live `koin_rounds` CHECK still permits legacy `.vxc` symbols and `BATCH_QUOTA` in the stored distribution enum. The `koin_policy_versions` CHECK also retains `BATCH_QUOTA` compatibility.
- Live stake trigger accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin); the approved 50,000.00 cap migration is not applied.
- 13 relevant Koin triggers were inspected. `koin_policy_config_only_winrate` blocks new non-PROBABILITY policy inserts and `koin_round_probability_only` blocks new non-PROBABILITY rounds. `koin_policy_batches_no_delete` exists, but batch INSERT/UPDATE retirement guards are absent.
- The migration 0030 canonical-symbol update, 0031 Global 50% seed, 0032 50,000 cap and 0033 batch-write retirement are not live.

D1 operations were SELECT/schema metadata only. **rows_written=0; changed_db=false.** No production rows were selected at user-record granularity.

## 5. Gate 0 decision delta

**GATE0_DECISION: NO-GO.**

The runner retry did not execute tests. Production Owner/assignment/auth-generation prerequisites remain absent. Production schema remains at 0028 with legacy symbol/stake/batch constraints. PR #170 remains Draft with no independent review. The existing main CI PASS does not substitute for current candidate CI or restored-D1 acceptance.

## 6. Production change boundary

No public/auth page, Worker deployment/version/traffic, D1 schema/data, secret, binding, domain, user, balance, ledger, round, outcome, settlement or production configuration was changed. No production migration, restore, provisioning or deployment occurred.


## Run 655 supplemental — exact audit-commit CI result (2026-12-31T07:35+07:00 Asia/Jakarta)

- Push-triggered Biner CI #52871599767 ran against this evidence commit `af54b8fe32a25dd5b9eb3cc021eceb162df550f4`. Attempt 1 failed before runner allocation; manual retry attempt 2 also failed before runner allocation.
- Latest Jobs API result: validation job `163678247122` completed FAILURE with null runner ID/name and zero steps; deployment job `163678313218` was SKIPPED. No test step executed on the exact Run655 audit commit.
- This confirms the runner-allocation blocker remains present on the exact updated audit head. Platform cause remains BELUM DIKETAHUI.
