# Run 491 — Public mobile screenshot and live production parity recheck

- Timestamp: 2026-12-25T07:27:18.452+07:00 (Asia/Jakarta).
- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 7,873,015 bytes; 65 entries; archive integrity PASS.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch parent: `bf4fd690e17b6466318edefa5ffc77f3a06ae141`.
- Mode: public Browser Rendering capture plus production Cloudflare architecture and D1 read-only SELECT; audit-only documentation/artifact commit.

## Public screenshot

- Evidence commit: `41eb9a37a66306461283c671317bee00ca644ece`.

- URL: `https://biner.my.id/`.
- Viewport: 390×844; DPR 1; mobile emulation and touch enabled; full-page PNG.
- Screenshot dimensions: 390×1675; PNG bytes: 447878.
- Persisted artifact: `docs/gate0/screenshots/run491-public-root-390x844.png`.
- PNG SHA-256: `b9dd073a30adb5021e914f08b20a0bb8974ae6870377d2701d9946b267aaf805`.
- Capture succeeded after the Run 490 rate-limit window. This screenshot is a visual artifact; this endpoint did not return an independently recorded HTTP status. Route HTTP status remains based on the prior Browser Rendering route-smoke evidence.

## Current production snapshot

- Worker `biner`: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Worker settings show D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; only existing Admin and Google secret names were enumerated, values not read.
- D1 migration history latest: `0028_winrate_multiplier_contract.sql`.
- Read-only parity SELECT: active Admin 1; Owner 0; owner_guard 0; assignment table absent; users/sessions auth_epoch absent; Koin accounts/ledger/rounds/policy versions/audit rows 0. D1 Studio metadata: rows_written=0.
- Live stake guard remains 100.00–100,000.00 Koin (10000–10000000 cents), not the approved 100.00–50,000.00 cap.
- Production trigger `koin_round_probability_only` rejects non-PROBABILITY and batch references for new rounds; policy insert trigger requires GLOBAL PROBABILITY and no batch_size. Legacy batch table remains present with immutable-delete protection. No production data was modified.

## CI and review

- Audit branch Biner CI run `51686106167`: SUCCESS; validate job passed, full isolated D1 migration history applied, source/regression test step passed, `# tests 426`; deployment job SKIPPED.
- PR #170 remains Draft/open at `871f5634118a59d36845db4f1bd9db47b892d93f`; exact-head Biner CI `51670111299` SUCCESS, `# tests 478`; deployment SKIPPED. Formal independent review submissions remain 0.
- PR #127 is merged; product reconciliation is already part of repository history.

## Gate 0 disposition

Public baseline is improved by a verified mobile screenshot and hash, but remains PARTIAL: full route-by-route screenshot coverage, 360/430 captures, consistent same-viewport before/after comparisons and route-specific HTTP evidence are incomplete. Production Owner/auth parity, 50,000 Koin cap, independent security review, exact candidate restore/rollback acceptance and market provider entitlement remain blockers.

**Gate 0: NO-GO.**

## Change boundary

No public/auth source, production Worker, deployment, binding, secret, D1 schema/data, balance, ledger, round, settlement or user was changed. Only screenshot evidence and Gate 0 documentation are added to the existing audit branch.
