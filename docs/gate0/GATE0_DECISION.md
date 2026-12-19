## Run 347 — decision matrix refresh (2026-12-20T01:23:12+07:00; Asia/Jakarta)

| Area | Fresh evidence | Decision |
|---|---|---|
| Authority package | Exact SHA matched; ZIP CRC PASS; manifest 64/64 verified | PASS |
| Baseline identity | Main, Worker v89/100%, domain, D1 binding/UUID and migration 0028 rechecked | PASS (identity only) |
| Public baseline | Existing 360/390/430/1440 captures and route evidence remain; paired same-browser quantitative pixel/SSIM comparison and full current route/asset sweep remain incomplete | NO-GO |
| Frontend/API production parity | Deployed v89 still uses legacy .vxc symbols, 100,000 Koin cap and old Top Up route string; current main uses canonical symbols and 50,000 cap | NO-GO |
| DB/ledger | D1 migration 0028; no Koin account/ledger/round/policy rows; live stake trigger allows 100,000; batch-table INSERT/UPDATE retirement guards absent | NO-GO |
| Outcome/Admin | Profit 85–95 and total return 1.85x–1.95x are enforced; no live Global policy/round acceptance; sampling distribution/factor-lock timing remain product-level BELUM DIKETAHUI | NO-GO |
| Auth/Owner | Production v89 lacks auth_epoch/Owner guard enforcement; Owner=0, guard=0, Owner bootstrap bindings absent; PR #133 thread resolved and CI 433/433 but no independent APPROVED review | NO-GO |
| Market Reference | Current provider does not supply XAU/USD or EUR/USD; 30m absent; USD fallback labelled USDT; rights/entitlement unverified | NO-GO |
| QA/restore/rollback | PR #133 CI passed; production deploy skipped; safe local restore workflow re-triggered; result pending; Worker rollback rehearsal absent | NO-GO |
| Live acceptance | No production Koin accounts, policies, rounds or ledger rows | NO-GO |

**GATE0_DECISION: NO-GO.** Functional round, outcome, balance, ledger, provisioning, migration and production release phases remain blocked until every critical row has source/deployment evidence and the matrix is GO.

## Run 347 post-write verification

- PR #133 inline review threads: 9/9 report `is_resolved=true`; the candidate remains open/unmerged and has no independent human APPROVED review.
- Safe restore workflow #14 / run `50524594749`: production export, local restore, current-main migration application and restored-clone verifier have completed successfully; current-main source/check/test step is still running at this verification point. Production Worker rollback remains untested.
- Gate 0 remains NO-GO.

### Run 347 restore workflow final result

- Existing restore workflow #14 / run `50524594749`: **SUCCESS**. Production snapshot export read-only, isolated local restore, current-main migrations, restored-clone integrity/migration/Global-policy verifier and current-main check/tests all passed; 422/422 tests; ephemeral SQL removed.
- This closes the D1 snapshot-export/local-restore rehearsal only. Remote D1 replacement restore and Worker rollback remain unverified; overall Gate 0 remains NO-GO.
