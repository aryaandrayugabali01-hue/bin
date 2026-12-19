Run 334 one-time restore rehearsal trigger
Timestamp: 2026-12-19T15:36:00+07:00
Purpose: trigger .github/workflows/biner-gate0-production-restore.yml on audit/gate0-v11 push.
Safety: workflow exports production D1 read-only, restores/migrates only isolated local D1, verifies, then deletes ephemeral SQL files. No production D1 writes or Worker deployment.
Source main at trigger: 0585fea76ab3b957595946a0a293020cf2a555dc
