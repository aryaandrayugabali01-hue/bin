# Run 652 — exact-head CI retry and production read-only recheck

- Timestamp: 2026-12-31T04:30:46+07:00 (Asia/Jakarta).
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. CRC passed; manifest 64/64 verified. BOS 19 Dec payout override remains r=0.85–0.95 inclusive, step 0.01.
- Repository main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- PR #170 head: `a708f7efb04e7ef4a2412ac6ff7582296ff3ef95`; branch `qa/gate0-owner-auth-clean-main-20261224-run468`; 194 ahead / 0 behind main; 62 changed files; mergeable=true; Draft=true; formal reviews=0.
- PR #127 is merged. Historical closed PRs remain excluded. PR #170 is the current QA candidate; no merge or deployment occurred.
- Main Biner CI run #52756784966 validation job #163287158460: PASS. Log tail records `npm run check` and `npm test`: 419 passed, 0 failed, 0 skipped.
- PR #170 Biner CI #52838147333: failed. The failed validation job exposes no steps (`steps=null`), no `logs_url`, and log download returns 404. The GitHub retry API accepted a rerun; the latest attempt still has no step/log evidence. G0-537 Owner/Admin/Global-50 QA #52838138988 shows the same condition. Exact runner/platform cause is BELUM DIKETAHUI; no candidate `npm run check`, `npm test`, full local-D1 migration, or Owner/Admin A/B acceptance is claimed for this head.
- Cloudflare Worker `biner`: active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version number 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%; domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker binding names inspected only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Production D1 applied migrations remain 0001–0028; latest is `0028_winrate_multiplier_contract.sql`. `users` has 1 Admin/CLOSED, 5 User/ACTIVE, 11 User/CLOSED; Owner rows=0; `owner_guard` rows=0. `admin_user_assignments` is absent. `auth_epoch` is absent from both `users` and `sessions`.
- Koin production rows: accounts=0, ledger=0, rounds=0, policy versions=0, legacy policy batches=0. Non-PROBABILITY policy/round rows=0. Existing triggers enforce PROBABILITY-only round inserts and Global/Per-User winrate-only policy inserts; legacy batch table/columns remain in the 0028 schema. Stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap.
- D1 operations were SELECT/PRAGMA only. Every query reported `rows_written=0` and `changed_db=false`.
- Production Worker, D1, secrets, bindings, domain, traffic, users, balances, ledger, rounds, settlements, public pages and auth pages were unchanged.
- Decision: `GATE0_DECISION: NO-GO`.
- Next exact task: restore GitHub Actions job execution on the exact PR head and complete candidate check/test plus isolated D1 restore/Owner/Admin A/B/Global-50 acceptance; then resolve Owner secret custody, independent production reviewer/protection, market data entitlement, and schema-aware rollback evidence.
