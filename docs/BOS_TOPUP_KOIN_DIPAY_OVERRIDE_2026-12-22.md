# Superseding BOS Amendment — Member Koin Top Up via Dipay
**Effective:** 22 December 2026  
**Scope:** BINER Member v1.1, Top Up Koin only.

## Authority and supersession
BOS has explicitly reaffirmed that Member Koin Top Up must exist and be usable. This instruction supersedes the 20 December reference package's clauses that mark Top Up as disabled/placeholder-only, but only for the Top Up feature. All other provisions of the authoritative package remain in force unless a later BOS instruction changes them.

## Product contract
- Member can request a Koin Top Up invoice through QRIS Dipay.
- The invoice credits the Member's existing Koin account only after Dipay's live paid status and callback signature, invoice identity, amount, total, reference, mode and status have all been validated.
- Sandbox callbacks and sandbox invoices never credit production Koin.
- Each invoice may credit at most once. Credit of the Koin account and append-only `TOPUP_CREDIT` ledger entry must be atomic and idempotent.
- Koin remains non-transferable and non-withdrawable. Top Up does not enable cash-out, transfers, redemption, investment returns or legacy IDR wallet credits.
- Admin manual provisioning remains a separate audited operation. Owner does not provision Koin, approve payment callbacks, or mutate Koin balances.
- Dipay callback endpoint: `https://biner.my.id/api/dipay/callback`.
- Missing credentials, unavailable schema, invalid signatures, mismatched invoices, sandbox mode, paused system or provider errors fail closed and never create a production Koin credit.

## Release controls
- Keep PRs and CI QA-only until complete local tests, backup/restore/rollback evidence, migration order validation and production schema compatibility pass.
- Migration 0041 must be applied only after verified backup and successful restore/rollback rehearsal.
- Deploy only after the live Worker code and D1 schema are proven compatible. Production callback and paid invoice acceptance are separate post-deployment gates.
- Never include Dipay API keys in source control, logs, test output or documentation.
