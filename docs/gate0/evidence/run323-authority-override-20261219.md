# Run 323 — current owner authority reaffirmation

- Timestamp: 2026-12-19T08:49:22+07:00 (Asia/Jakarta).
- Active authority reverified from the user's current instruction: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP manifest: 64 files, 0 hash mismatches.
- The user explicitly reasserted this ZIP as the **single active work authority** and designated README.md as the highest-level source. This instruction supersedes conflicting repository-side summaries or amendment notes.
- Repository file `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` is outside the authoritative ZIP and conflicts with the current user instruction (notably its claim that BATCH_QUOTA is retired and its altered payout/seed assumptions). It is therefore not an active product instruction for this execution.
- The Run 319 amendment erratum in the progress ledger is superseded by this current authority reaffirmation. Do not use it to retire BATCH_QUOTA or replace the ZIP's payout formula.

## Contract restored for all subsequent work

- `BATCH_QUOTA` remains an active required mode; GLOBAL and each PER_USER batch pool must be isolated.
- Winrate remains Admin-controlled 0–100%; it is not a payout factor.
- Winning profit factor `r` is 0.89–0.95 in 0.01 steps; total reward is `M + (M × r)`.
- Initial Global numeric value and stake min/max are not specified by the ZIP excerpts checked here; retain **BELUM DIKETAHUI** until the authoritative package explicitly supplies them.
- Do not treat 50%, 50,000, 100,000 or retired-batch assumptions from external repo notes as active product decisions.

## QA/branch status

- Candidate PR #126 remains draft/unmerged and is not a production release.
- The A/B Worker-local D1 integration test is QA-only. It uses canonical `XAU/USD` and now injects both `user_id` and `userId` spoof values in the request body; CI for the latest test head is pending.
- No production code, D1, Worker, secret, balance, ledger, round, settlement, user, session or public/auth page changed.

Gate 0 remains NO-GO. The only product contract used from this point is the ZIP identified by the SHA above.
