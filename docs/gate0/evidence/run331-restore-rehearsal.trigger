Run 340 one-time production-snapshot restore rehearsal trigger
Timestamp: 2026-12-19T20:26:15+07:00
Purpose: execute .github/workflows/biner-gate0-production-restore.yml against current main 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5.
Safety: production D1 is exported read-only; restore and migrations run only on isolated local D1; verification and regression tests run locally; ephemeral SQL files are deleted. No production D1 writes, migrations, balance/ledger/round mutations or Worker deployment.
Evidence context: active Worker v89 was deployed from 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f; production D1 migration head 0028.
