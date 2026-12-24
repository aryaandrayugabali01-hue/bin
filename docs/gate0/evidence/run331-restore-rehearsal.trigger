Run 464 restore rehearsal trigger — 2026-12-24T07:35+07:00 Asia/Jakarta.
The workflow exports the existing production D1 snapshot read-only, restores it only into isolated local D1, applies current main migrations, verifies integrity/foreign keys/Global 50%/50,000 cap/PROBABILITY-only/four canonical symbols, then runs source packing, npm run check and npm test. No production write or deployment.
