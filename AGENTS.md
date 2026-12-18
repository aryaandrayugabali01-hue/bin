# BINER Agent and Contributor Rules

These rules apply to every BINER execution.

## Mandatory reading order

1. Reopen `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` on every execution.
2. Verify the archive SHA-256 is exactly `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; verify ZIP integrity and the 64-file manifest.
3. Read the package-root `README.md`. It is the highest product authority. Then read the Master Plan, Keputusan Produk Final, Catatan Revisi 11 Desember, and Spesifikasi Admin Winrate Final.
4. Read the current Gate 0 progress ledger and decision matrix.
5. Inspect the relevant repository source, tests, migrations, Worker deployment, and D1 state.

## Non-negotiable rules

- The exact final ZIP and the current explicit execution prompt are the active project authority. Older prompts, repository amendments, mockups, fixtures, and inferred assumptions do not override it.
- Do not infer product rules from source code, migration defaults, UI fixtures, comments, PR descriptions, or old documents. Record conflicts as implementation mismatches.
- Mark facts that are not proven as **BELUM DIKETAHUI**. Never fill gaps with guesses.
- Start from Gate 0. Do not begin functional round, outcome, balance, ledger, provisioning, or schema work until the Gate 0 decision matrix is fully GO.
- During Gate 0, use read-only production queries. No production DDL/DML, migrations, user/Owner provisioning, balance/ledger/round/settlement mutations, secret changes, or Worker deployment.
- Preserve approved public and auth pages. Any shared/public/auth change requires a proven regression and focused tests.
- Reuse the existing repository, Worker, D1 database, domain, bindings, and identity model. Do not create parallel infrastructure.
- Do not expose secret values or personal records. Secret metadata may be checked by name/type only.
- CI success is not Gate 0 GO. Do not report GO, complete, deployed, or passing without exact evidence.
- Each execution must make measurable progress and update the progress ledger with task ID, files, commit SHA, commands/tests, result, blockers, and the next exact task.

## Product invariants

- Koin is closed-loop and non-cash. No buying, selling, transfer, withdrawal, cash-out, payment, QRIS, invoice, checkout, or active Top Up.
- Winrate Admin controls MENANG/KALAH distribution. Payout factor is separate and applies only after MENANG.
- Both PROBABILITY and BATCH_QUOTA are in the final ZIP. Batch scopes are isolated.
- The final ZIP's payout formula is `N=M×r`, `H=M+N`, with `r=0.89–0.95` in 0.01 steps. This is profit factor, not Winrate.
- Unknown numeric defaults and limits remain unknown until an explicit product decision exists.
- Top Up remains disabled placeholder `Segera Hadir`.

