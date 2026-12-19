# Run 344 — live identity, D1 parity and public baseline

- Timestamp: 2026-12-19T23:33:09.498+07:00 (Asia/Jakarta).
- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Reopened and hash matched; the prior 64/64 manifest verification remains valid.
- Repository: main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch pre-run `e1b8a31cd0366e7f249c719289587a06b3435b9a`. Audit branch comparison: 1,737 ahead / 20 behind main; kept as audit-only workspace.
- Worker: `biner` v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1: read-only migration query confirms applied head 0028 (`0028_winrate_multiplier_contract.sql`); rows_written=0; changed_db=false.
- Public capture: Browser Rendering screenshot succeeded for `/`, 360×844, deviceScaleFactor 1, full-page JPEG. File `docs/gate0/evidence/public/run344-home-360x844-20261219.jpg`; 6179 bytes; SHA-256 `48d93f95b1891784cb1978aa0080ae354b521c1d58a99c65616638a037be98ef`. Screenshot endpoint did not return origin HTTP status. Fresh web-renderer opens and container curl failed before origin HTTP; no status is inferred. Prior Run343 root HTTP 200 remains the last successful status evidence.
- PR #127 is merged into main as `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.
- PR #133 remains open/unmerged at `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`; exact-head CI `50500180376` passed 429/429 and production deploy was skipped. Prior Codex review was for earlier head `d6c01ab80c9b4b7925509c5d33050e2b12814f88`; new exact-head security review request is PR comment `7870609703`.
- Gate 0 remains NO-GO: production Owner/owner_guard/auth_epoch parity, migrations beyond 0028, public route/viewport and quantitative visual comparison, market rights/mapping, Worker rollback rehearsal and live acceptance remain incomplete.
- Production impact: no public/auth source, Worker, D1 schema/data, balance, ledger, round, settlement, user, session, role, secret, domain or traffic change.
