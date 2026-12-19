# BINER Gate 0 — Run 337 Evidence
Timestamp: 2026-12-19T17:30:26+07:00 (Asia/Jakarta)
Mode: read-only production inspection + isolated QA candidate source change; no production writes.

## Authoritative package verification
- File: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP CRC test: PASS; 65 archive entries.
- Manifest: 64 declared files; all 64 file hashes match.
- Root README path inside archive: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`.
- The immutable 11 December ZIP still contains its historical 0.89–0.95 wording and BATCH_QUOTA clauses. Apply only the explicit 15/19 December BOS amendments; do not edit the ZIP or revive superseded rules.

## Repository and PR evidence
- Current main: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Audit branch before this evidence update: `a5861e84e4c55e268b5a825df7dc2c93d77ba14b`.
- PR #133 remains OPEN/UNMERGED; branch `security/owner-csrf-main-sync-20261219`.
- New exact PR head after Run 337 source/test changes: `272b2550f60b783ef6a7785cf546c5e4d7429df6`.
- PR base SHA is still `0585fea76ab3b957595946a0a293020cf2a555dc`, one docs-only main commit behind current main `52c7bcd`. Exact-head CI has not yet run against a synchronized current-main base.
- Previous exact head `f19e46144e30ba2534390da56961a46a697ecd06`: GitHub Actions run `50470936313` SUCCESS; validation job success; full local D1 migration chain; `npm run check` PASS; `npm test` 425/425 PASS; production deploy job SKIPPED.
- Codex general code-review receipt on `f19e461`: no major issues. This is not an explicit security-review receipt.
- Explicit security review was requested for `f19e461` in comment `7865437370`; no security-review receipt was present at the time of this run.
- New source/test commits: `af41c97ef5048f59619b027eddc8b707bcf9c215` and `272b2550f60b783ef6a7785cf546c5e4d7429df6`.
- New exact-head CI run `50476947096` is QUEUED; no result is claimed.
- Fresh code + security review requested against exact head `272b2550f60b783ef6a7785cf546c5e4d7429df6` in PR comment `7865483440`.

## Auth source audit and concrete correction
- Inspected `src/index.js` at PR head `f19e461`: every `sessionForUser` call site passes the captured/current `auth_epoch`; `currentUser` requires cookie namespace role equality and `sessions.auth_epoch = users.auth_epoch`.
- Found a remaining password-change generation race: the handler updated password + incremented auth_epoch, then re-read auth_epoch in a separate query. An intervening generation change could be adopted by the older password-change request, allowing it to issue a session at the newer generation.
- Fixed on PR #133: `UPDATE users ... RETURNING auth_epoch` captures the generation produced by the exact password mutation; `sessionForUser` receives that returned generation. If another transition advances the epoch before session insert, the conditional INSERT fails.
- Added a real Wrangler/local-D1 integration regression. A synthetic AFTER UPDATE trigger advances auth_epoch after the password update; the password-change request must return `SESSION_GENERATION_CHANGED`, leave no session, and a subsequent login with the new password must create a session at the current generation.
- The regression is committed but still awaits exact-head CI run `50476947096`; it is not yet accepted.
- No production auth code or migration was changed. Candidate migration `0034_auth_session_generation.sql` remains PR-only.

## Current production Cloudflare/D1 evidence
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 tables, 438,272 bytes.
- Applied migration history ends at ID 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Production users: 1 ACTIVE Admin, 4 ACTIVE Members; Owner=0; owner_guard=0.
- Production users and sessions table schemas do not contain `auth_epoch`; PR migration 0034 is not live.
- Koin rows: accounts=0, ledger=0, rounds=0, policy_versions=0, policy_audit=0, policy_batches=0.
- Live stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 cap.
- Live policy/round INSERT triggers reject non-PROBABILITY and batch-linked new policy/round records. `koin_policy_batches` has only a no-delete trigger; no INSERT/UPDATE retirement guard is present in production.
- Settlement trigger still enforces profit component 85–95 and total multiplier 18,500–19,500 bp, consistent with the 19 December BOS correction.
- Every production D1 query in this run was SELECT/PRAGMA only. All returned `rows_written=0` and `changed_db=false`.

## Gate 0 status
**NO-GO.** Current PR candidate review/CI, Owner production identity and auth_epoch parity, 50,000 cap, BATCH_QUOTA retirement guards, full public baseline, market entitlement/mapping, production restore and Worker rollback rehearsal, and live acceptance remain incomplete.

## Change statement
- Public pages: unchanged.
- Production Worker: unchanged.
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions, secrets, traffic and domain: unchanged.
- Only the existing PR #133 non-production branch received the source correction and regression test. The existing audit branch received this evidence.

## Next exact task
Wait for CI `50476947096` on PR #133 head `272b2550f60b783ef6a7785cf546c5e4d7429df6`; inspect the full job result and explicit security-review response. Then synchronize PR #133 with current main `52c7bcd`, rerun exact-head CI/review, and continue production Owner/parity and Gate 0 evidence.
