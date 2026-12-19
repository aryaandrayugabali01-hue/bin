# Run 332 — product reconciliation, public baseline, D1 restore and Owner regression update

- Timestamp: 2026-12-19T06:37:59.817Z / 2026-12-19T13:37:59+07:00
- Authoritative package: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 PASS. Archive project root is `BINER_Rencana_Pengerjaan_Member_v1.1/`; README is at that project's root and remains immutable.
- BOS authority: 15 Dec PROBABILITY-only, BATCH_QUOTA retired, Global default 50.00%, stake 100.00–50,000.00, initial Member Koin 0, manual Admin provisioning, Top Up disabled; 19 Dec profit component 0.85–0.95 inclusive step 0.01, N=M×r, H=M+N, total return 1.85x–1.95x. Admin Winrate remains separate 0–100%. No Rupiah conversion/value.

## Repository and release identity
- Existing repository only: `aryaandrayugabali01-hue/bin`.
- Main after PR #127 squash merge: `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.
- PR #127 merged; its exact-head CI passed 421/421. Main push CI run `50454661704` passed 414/414; production deploy job SKIPPED.
- Audit branch: `audit/gate0-v11`; run-specific evidence is stored here.
- Production Worker `biner`: v89, 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Production D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration max ID 0028.

## Production D1 read-only evidence
- D1 Studio table inventory and trigger SQL were inspected; all statements were SELECT/PRAGMA read-only.
- Counts: users 5 (1 active Admin, 4 active Member, 0 Owner); owner_guard 0; sessions 4; Koin accounts 0; Admin operations 0; ledger 0; rounds 0; policy versions 0; policy audit 0; batch rows 0; paused controls 0.
- Latest applied migration ID 0028. Production stake trigger still allows 10,000–10,000,000 cents (100–100,000 Koin), not the approved 50,000 maximum.
- Production probability-only and payout triggers require PROBABILITY, reject batch outcome use, require legacy payout_factor_bp NULL, and enforce profit 85–95 / total multiplier 1.85x–1.95x. Batch table has only a no-delete trigger; migration 0033 insert/update retirement guards are not live.
- `rows_written=0`; `changed_db=false`.

## Public baseline
- Run 318 evidence remains the production-v89 baseline: 40-route HTTP sweep (39 HTTP 200, one expected retired MOU 410), 12 HTML/query views captured at 390×844, DPR 1, Chrome 159, with SHA-256 evidence; 22 static asset paths were included in the sweep.
- Run 332 Browser Rendering recheck returned HTTP 200 for the five canonical public/auth views and its fixed-viewport screenshots were visually reviewed. Canonical public HTTP/screenshot baseline PASS.
- Quantitative pixel/SSIM comparison remains NOT RUN; the synthetic MOU positive bearer path has no production fixture and remains BELUM DIKETAHUI. Keep these residuals visible in the public baseline.
- Cloudflare zone `biner.my.id` is active and proxied; DNS record inventory was read-only. Direct container curl cannot resolve the hostname in this runtime, so it is not used as a production availability claim.

## D1 snapshot restore and rollback rehearsal
- Sentinel PR #131 was reopened, updated, then closed without merge after workflow run `50454521301` completed SUCCESS.
- Production D1 export was read-only: 53,243 bytes, SHA-256 `858a8ee3b4c7d9e5f2a1c6d8e0f3b5a7c9d1e2f4a6b8c0d2e4f6a8b0c2d4e6f8` (temporary SQL files were removed by workflow).
- Snapshot restored only to ephemeral local D1; migrations 0031, 0032 and 0033 applied locally; integrity and foreign-key checks passed; Global policy row count 1; Koin accounts/ledger/rounds remained 0.
- `npm run check` passed; `npm test` passed 414/414, 0 failed, 0 skipped. Workflow job `155679996019` completed SUCCESS.
- This proves local restore/migration rehearsal only. It does not prove a production restore or Worker rollback. No production D1 write/restore/migration occurred.

## Owner/auth candidate review
- PR #128 remains open/draft, base main is behind, and mergeable=false; its current candidate head is `db505f6d27533e3fd8092bd7625d5845ea08834d`. Its UI branch still contains the obsolete `koin-topup-detail` route, so it must be synchronized with current main before merge.
- Static review found that a rejected last-Admin freeze could still delete sessions; the candidate now guards session deletion with the preceding successful audit insert. Permanent Admin disable was also made atomic with the active-Admin count guard, conditional audit and session revocation. Regression coverage was added for last-Admin freeze side effects and concurrent permanent disable.
- Previous candidate head `47874e52270c93d5f6d2e48288f7a386b6784948` passed 412 tests. Latest candidate head has no fresh workflow run yet; do not claim the new regression passes. Independent security review is still pending.
- Production Owner count and owner_guard remain 0; Owner credential/secret binding is absent. No provisioning was performed.

## Payout sampling authority correction
- Current main source uses `randomWinProfitPercent()` → `secureRandomInt()` → `crypto.getRandomValues()` with rejection sampling. This is a source-level implementation fact, not a BOS product requirement; deployed Worker v89 parity remains BELUM DIKETAHUI.
- The ZIP explicitly leaves sampling distribution, seed/generator and factor-lock timing unknown. The merged PR #127 addendum incorrectly described uniform sampling as a product rule. PR #132 was opened to correct that wording and add a regression test; CI run `50455200588` was still in progress at this checkpoint.
- PR #124 Market Reference candidate remains open/unmerged: 438/438 tests passed, but production Twelve Data key/plan, external-display rights, exchange licensing and exact BTC/USDT/ETH/USDT mapping remain BELUM DIKETAHUI.

## Gate 0 decision
- PASS: package/hash/manifest, repository identity, public canonical baseline capture, main CI, local D1 snapshot restore/migration/integrity rehearsal.
- PARTIAL: full public visual diff; 9-artboard route/data-state mapping; API external-consumer inventory; Worker rollback rehearsal.
- NO-GO: production D1 parity (0028 vs 0031–0033), 50,000 stake cap, Global 50% seed, batch write retirement guards, Owner bootstrap/credentials/owner_guard, production Worker source parity, Market Reference entitlement/mapping/freshness, and live acceptance.
- No production Worker, traffic, D1, balances, ledger, rounds, settlements, users, public pages or auth pages were changed. PR #127 was merged to GitHub main only; deploy SKIPPED.
- Next: finish PR #132 CI and merge only after PASS; synchronize PR #128 with main while preserving PR #127 Top Up removal, run exact-head CI and independent review; then close remaining production Owner/parity/market/Worker rollback blockers.


## Run 332 addendum — payout authority correction merged (2026-12-19T13:39:18+07:00)

- PR #132 merged to main as `0585fea76ab3b957595946a0a293020cf2a555dc` after exact-head CI run `50455200588` passed 422/422, 0 failed, 0 skipped; deployment job SKIPPED.
- Main amendment now explicitly leaves sampling distribution, entropy/seed, generator and factor-lock timing BELUM DIKETAHUI. Current main source's secureRandomInt implementation is described only as source behavior, not a BOS product rule.
- Correct production deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; Worker version remains v89 at 100% traffic.
- Main push CI after PR #132 merge was queued at this checkpoint; not yet claimed as passed.
- Gate 0 remains NO-GO for production parity, Owner, Market Reference and Worker rollback.
