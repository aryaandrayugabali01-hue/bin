# HISTORICAL CONTRACT — NOT ACTIVE

This document records a prior implementation contract and is retained for audit history only. It is not a current product specification and must not be used to derive BINER v1.1 behavior.

The only active product authority is `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

The active package defines Winrate separately from payout: Admin Winrate 0–100% controls MENANG/KALAH; after MENANG the server selects profit factor `r=0.89–0.95` in 0.01 steps, with `N=M×r` and `H=M+N`. It retains both `PROBABILITY` and `BATCH_QUOTA`. Numeric initial Global Winrate and fixed stake minimum/maximum remain BELUM DIKETAHUI.

See `docs/gate0/KOIN_CONTRACT_RECONCILIATION_2026-12-19.md` for current implementation mismatches. No text in this historical file overrides the active ZIP.
