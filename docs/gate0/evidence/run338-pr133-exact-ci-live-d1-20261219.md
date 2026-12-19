# BINER Gate 0 — Run 338 Evidence

Timestamp: 2026-12-19T18:27:04+07:00 (Asia/Jakarta)  
Mode: read-only production inspection + isolated GitHub CI review. No production writes.

## Authoritative package
- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP: 65 entries; CRC PASS; manifest 64/64 declared file hashes PASS.
- Root README: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`.
- The ZIP remains immutable. Apply the approved 15/19 December BOS amendments only to their stated scope; the 19 December profit component remains 0.85–0.95 inclusive, step 0.01, separate from Admin Winrate.

## Repository and PR #133
- Current `main`: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Current PR #133 head: `56e146e797cb518d01d3069f8b0b8d98b1415fb8`.
- Main-to-head compare: 46 commits ahead, 0 behind; merge base is current main. PR candidate is synchronized with current main.
- PR #133 remains OPEN/UNMERGED.
- Exact-head GitHub Actions run #2160 / `50481030140`: SUCCESS.
  - Source pack PASS.
  - `npm run check` PASS.
  - Full migration history applied to isolated local D1 only.
  - `npm test`: 428/428 PASS, 0 failed, 0 skipped.
  - Production Worker deployment job: SKIPPED.
- All seven returned inline review threads are marked resolved. The latest general Codex review receipt says no major issues on head `56e146e`; this is not an explicit security-review receipt.
- Fresh explicit security review was requested against exact head `56e146e` in PR comment `7866187604`; response remains pending.

## Candidate auth implementation evidence
- Migration `0034_auth_session_generation.sql` adds `auth_epoch` to `users` and `sessions`.
- `currentUser()` binds each cookie namespace to its exact role, checks active status, Owner singleton guard and equality of session/user auth epochs.
- `sessionForUser()` inserts only when the user is ACTIVE and the supplied captured epoch still matches.
- All inspected session issuance paths pass an epoch from the credential/account record or the exact password UPDATE.
- Member password change now predicates its UPDATE on the authenticated session epoch and uses `RETURNING auth_epoch` from that exact mutation.
- The Wrangler/local-D1 regression reproduces a concurrent generation advance after password update; the stale request returns `SESSION_GENERATION_CHANGED`, issues no session, and a fresh login succeeds.
- Restore verifier and its test now require migration 0034 and both auth_epoch columns.

## Live Cloudflare and D1
- Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`: 100% traffic to version 89.
- Domain: `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables.
- Production migration history ends at 0028 `0028_winrate_multiplier_contract.sql`.
- Deployed binding names include Admin and Google credentials plus D1. Owner credential/bootstrap secret names are absent; values were not read.
- Production Owner rows = 0; `owner_guard` rows = 0.
- Koin accounts, Koin ledger, rounds, policy versions, policy audit and policy batch rows = 0.
- Production `users` and `sessions` schemas do not contain `auth_epoch`; migration 0034 is candidate-only.
- Live stake trigger still permits 100.00–100,000.00 Koin; approved 50,000.00 maximum is not live.
- Live `koin_policy_batches` has only a no-delete trigger; INSERT/UPDATE retirement guards are absent.
- Live round INSERT trigger requires PROBABILITY and rejects batch references. Live settlement trigger enforces profit component 85–95 and total multiplier 18,500–19,500 bp (1.85x–1.95x including stake).
- D1 checks were SELECT-only; rows_written=0; changed_db=false.

## Gate 0 decision
**NO-GO.** Candidate CI and main synchronization pass, but production parity remains incomplete: Owner identity/guard and secret custody, auth_epoch migration, 50,000 Koin stake cap, BATCH_QUOTA table retirement guards, full public baseline, market rights/mapping, production restore and Worker rollback, and live acceptance remain open.

## Change boundary
- Public/auth pages: unchanged.
- Production Worker: unchanged.
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions, secrets, domain and traffic: unchanged.
- Only audit-branch evidence and PR review request were updated.

## Next exact task
Wait for explicit security review of PR #133 head `56e146e797cb518d01d3069f8b0b8d98b1415fb8`; address any actionable finding on the candidate branch and rerun exact-head CI. Continue Owner/secret production readiness, public baseline, market entitlement/mapping, and production restore/rollback evidence.