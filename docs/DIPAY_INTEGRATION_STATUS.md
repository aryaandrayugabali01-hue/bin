# Historical archive: Dipay QRIS integration

**Status: RETIRED FROM BINER MEMBER v1.1 SCOPE.**

This document described the legacy deposit/payment implementation before the approved BINER Member v1.1 closed-loop Koin specification. It is retained only as historical context for the old code and database migration history.

The v1.1 product does not use Dipay, QRIS, deposits, withdrawals, cash-out, payment invoices, or money-to-Koin purchases. Do not use this document to configure, test, operate, or extend the current Member product.

The historical source and migration `migrations/0022_dipay_qris_invoices.sql` are retained for audit and migration continuity. Migration files are append-only history and must not be deleted or rewritten. Runtime routes, UI callers, tests, and documentation references are to be retired in dependency order as the replacement Koin backend is completed.

**Current authority:** the supplied `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip` and the current Gate 0 baseline/dependency map.
