Run 342 one-time production-snapshot restore rehearsal trigger
Timestamp: 2026-12-19T21:35:46+07:00
Purpose: execute .github/workflows/biner-gate0-production-restore.yml against current main 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5.
Safety: production D1 is exported read-only; restore, current-main migrations and regression tests run only on isolated local D1; ephemeral SQL files are deleted. No production D1 writes, migrations, balance/ledger/round mutations or Worker deployment.
Evidence context: active Worker v89 / version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; production D1 migration head 0028.
