# Gate 0 Run 544 — exact restored-D1 test repair and production read-only recheck

- Captured: 2026-12-27T07:30:37+07:00 (Asia/Jakarta).
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; exact match; `unzip -t` passed.
- ZIP root `README.md`, Master Plan, Product Decisions, 11 December Revision Notes and Admin Winrate specification were reopened. Later BOS amendments in the active execution authority supersede only their explicitly covered fields: PROBABILITY only, BATCH_QUOTA retired, initial Global 50.00%, stake maximum 50,000.00 Koin, no Koin/IDR conversion, and payout component 0.85–0.95.
- Repository: `aryaandrayugabali01-hue/bin`; PR #170 base SHA `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Test repair commit: `73d266a75f3339dca8726ede5cee77dcc5d4faef`.
- Trigger commit: `55754515f74b20e40f7a10711cead51986a0aeb4`.
- PR #170 remains open, Draft, unmerged.

## 1. Failure reproduced and repaired

The previous exact restored-D1 workflow #52025511838 failed one integration test (491 passed, 1 failed, 0 skipped). The failure was:

`wrangler d1 execute ... seed-admin-assignment-qa.sql` → `unrecognized token: "\\" at offset 0`.

Source inspection identified three double-escaped newline literals in `tests/admin-assignment-restored-d1-http.integration.test.mjs`:
- the SQL fixture join separator;
- the temporary `.dev.vars` Owner username line;
- the temporary `.dev.vars` Owner password line.

All three now use actual newline escapes. The fetched post-update file has blob SHA `787e2764df257594eabf031d960fb0bdc47b9c96`; a source check found zero remaining double-escaped newline sequences in the file.

The restore trigger was updated to launch a fresh exact-head run.

## 2. New exact-head workflows

| Workflow | Run | State at capture |
|---|---:|---|
| Biner CI | #52031940590 | IN_PROGRESS |
| Production snapshot restore to isolated local D1 | #52031938441 | IN_PROGRESS |
| G0-537 Owner/Admin/Global QA acceptance | #52031938444 | IN_PROGRESS |

No PASS is claimed for the repaired restored-D1 HTTP integration until run #52031938441 completes its exact candidate regression step.

## 3. Fresh production read-only snapshot

- Worker deployment API: latest deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, created 2026-12-15T04:30:16Z.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- Read-only aggregate: 0 Owner, 1 Admin, 11 Member, 12 CLOSED users, 0 `owner_guard`, 0 Koin accounts, 0 Koin ledger rows, 0 Koin rounds, 0 policy versions, 0 policy audit rows.
- The live stake-bound trigger still has maximum 10,000,000 cents (100,000.00 Koin), not 50,000.00.
- `koin_policy_batches` remains in production schema. Its trigger inventory still has no-delete protection but no INSERT/UPDATE retirement guard. The policy schema retains legacy batch fields.
- D1 SELECT metadata: `rowsWritten=0`.

## 4. Public baseline and release decision

A fresh web open of `https://biner.my.id/` returned a tool-level Internal Error. No origin HTTP status, page content or screenshot is inferred. Public baseline remains incomplete.

**Gate 0 remains NO-GO.** Exact-head test repair is QA-only. No public/auth source, production Worker, production D1, secrets, bindings, balances, ledger, rounds, settlements or users were changed. No production deployment or migration occurred.

Next task: poll #52031940590, #52031938441 and #52031938444; if restored-D1 regression fails, inspect the exact failing test and fix on the same QA branch; if it passes, preserve the run URL and continue independent review, public baseline and market/rollback evidence.

## 5. Independent review and HTTP recheck

- PR #170 review submissions: 0; inline review threads: 0. Independent formal security review remains outstanding.
- Fresh web retrieval of the public root returned a tool-level Internal Error. Container HTTP probes for root, privacy, terms, Admin login, Owner login, robots, sitemap and favicon returned HTTP 000 because the origin could not be reached from the execution environment. These results do not establish origin status codes.
- No screenshots, screenshot hashes or same-viewport visual comparisons were obtained.
