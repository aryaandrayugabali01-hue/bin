# Gate 0 Run 550 — schema-aware rollback and first-Admin Global 50 acceptance

**Timestamp:** 2026-12-27T13:30:35+07:00 (Asia/Jakarta)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**main HEAD:** `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Audit branch HEAD before this evidence:** `63b96e551d8785c9637aa60aca37056d46a7825a`  
**QA candidate:** `qa/gate0-owner-auth-clean-main-20261224-run468` @ `df60c3abf188a8b2c44da5e7860452c911e9b695`  
**PR:** [#170](https://github.com/aryaandrayugabali01-hue/bin/pull/170), Draft/open/unmerged; zero formal review submissions.  
**Production Worker/D1:** Existing resources only; all inspection below is read-only.

## 1. Authority verification

- Materialized the exact Library ZIP and checked its SHA-256 against the pinned authority.
- `unzip -t` passed.
- Inspected the active package README, Master Plan, product decision, 11 December revision notes, Admin Winrate specification, Gate 0 checklist and public-baseline template.
- Applied the later BOS amendments: PROBABILITY only, BATCH_QUOTA retired, initial Global 50.00%, stake 100.00–50,000.00 Koin, closed-loop non-cash, and profit component 0.85–0.95. No Rupiah conversion.

## 2. Production D1 read-only recheck

Cloudflare D1 API confirmed `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend version `production`, 24 tables, 442,368 bytes, and creation time `2026-12-08T16:39:40.339Z`.

Read-only SQL findings:

- `d1_migrations`: 28 applied; latest `0028_winrate_multiplier_contract.sql`.
- `users`: 12 rows (1 Admin/CLOSED and 11 user/CLOSED); cause of the CLOSED state is BELUM DIKETAHUI.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`: 0 rows each.
- `admin_user_assignments`: table absent.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- `koin_rounds` still checks the legacy `.vxc` symbol catalog and allows the historical BATCH_QUOTA schema value.
- `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents (100,000.00 Koin).
- `koin_policy_batches` has only the no-delete trigger; INSERT/UPDATE retirement guards are absent.

Every production SQL query reported `rows_written=0` and `changed_db=false`.

## 3. Production Worker Owner preflight

The Cloudflare Worker settings API returned binding names only; no secret values were read. Existing secret bindings include `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. The Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.

Candidate `scripts/check-owner-secrets.mjs` requires direct Owner credentials for recovery after an Owner singleton exists, and accepts a bootstrap key only before the singleton is created. Since production has no Owner and no Owner bindings, the current production Owner preflight is not ready. No secrets were changed.

## 4. D1 Time Travel and restore evidence

Cloudflare D1 detail reports backend `version=production`. The read-only Time Travel bookmark endpoint returned:

- Current bookmark: `000003b7-00000000-0000514e-86faffc0c5a2a1694549c3eedd90beef`.
- Bookmark at 2026-12-20T06:28:00Z (7 days): `00000392-00000075-00005147-946986e206ba5b14eedbd1d5d9613069`.
- Bookmark at 2026-12-16T06:28:00Z (11 days): `00000372-00000008-00005143-1fa6ad0ea8bde0fb3205a819b8b813d5`.
- Bookmark at 2026-12-10T06:28:00Z (17 days): `000000aa-00000006-0000513d-aadb07cf6fcbf10b4c2ba2d1d15d7f86`.
- Bookmark at 2026-12-09T06:28:00Z (18 days): `00000054-00000002-0000513c-7250588de647f9ea328da5ab0baa1dd2`.

This proves at least 18 days of available history at the queried timestamp. The account plan and maximum retention window remain BELUM DIKETAHUI. Cloudflare's current documentation says Time Travel is always on and supports 7 days on Workers Free or 30 days on Workers Paid; a Time Travel restore overwrites the database in place and is destructive. No production restore was attempted.

The previous exact-candidate restore workflow #739 passed: production export was read-only, exact D1 0028 was verified, restore/migrations ran on isolated local D1, and the restored suite passed 494/494. New exact-head restore #762 is running against candidate `df60c3a`.

## 5. Rollback target and first-Admin acceptance work

Updated `tests/historic-worker-v89-rollback-compatibility.test.mjs` on the QA candidate branch:

- Retains the schema-aware Worker build while the isolated clone is at migration 0028.
- Applies candidate migrations through 0040 to the same local D1 clone.
- Restarts the unchanged retained Worker after migrations 0035, 0039 and 0040.
- Exercises Member session continuity, Owner login, Owner-created Admin, Admin login, Admin–Member claim/list, and auth-generation revocation.
- New assertions verify migration 0031 does not create an unattributed Global policy when no active Admin exists, then the first Owner-created Admin creates exactly one enabled 50.00% / 5000 bp PROBABILITY Global policy with that Admin as actor and exactly one matching immutable `POLICY_ENABLED` audit event.
- Removed the test's dependency on configured `ADMIN_USERNAME`/`ADMIN_PASSWORD`; the Admin is now provisioned through the approved Owner flow, then authenticated through managed credentials.

Candidate commits:
- Test extension: `e9030e7651bac2cbcf08e29249451dc5e3eb913f`.
- Admin cookie matcher correction: `e6f61e548df69c9ac68db66482073ca71553490b`.
- Exact-head restore trigger: `df60c3abf188a8b2c44da5e7860452c911e9b695`.

Exact-head workflows:
- Biner CI #4254 / run ID `52068965520`: IN_PROGRESS.
- Production snapshot restore #762 / run ID `52068962013`: IN_PROGRESS; production snapshot export, 0028 verification, isolated restore/migrations, and restored-clone verifier have passed; exact source/regression suite is running.
- G0-537 remote QA #18 / run ID `52068962046`: PENDING. Prior run #16 failed closed because the existing remote QA D1 has 38 migrations (through 0041) while the candidate manifest has 36 (through 0040), including the out-of-scope Top Up table. No QA write was performed.

The v89 incompatibility regression from Run 549 remains valid: v89 is not a safe rollback after auth_epoch/assignment migrations. The retained schema-aware candidate is the intended application rollback target, subject to the new exact-head run #762 passing.

## 6. Decision and safety boundary

**Gate 0 remains NO-GO.** The new rollback/first-Admin acceptance is pending exact-head CI and restore results. Production parity, Owner credential configuration, public baseline completion, market-feed licensing/freshness acceptance, independent review, and live acceptance remain open.

Public pages, production Worker, production D1, secrets, bindings, domain, balances, ledger, rounds, settlements, and users were **not changed**. Production D1 reads were SELECT/metadata only; all reported `rows_written=0`, `changed_db=false`. No production migration, deployment, secret mutation, provisioning, or destructive restore was run.

## 7. Next exact task

`G0-551-VERIFY-RUN550-CI-RESTORE-AND-CLOSE-ROLLBACK-EVIDENCE-001` — poll #4254 and #762 on exact candidate HEAD `df60c3abf188a8b2c44da5e7860452c911e9b695`; record the new rollback/first-Admin Global 50 result, fix any regression on the existing QA branch, then update the Gate 0 decision matrix. Continue NO-GO until all remaining critical evidence is complete.
