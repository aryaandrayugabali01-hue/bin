# Run 638I — PR #170 mainline conflict inventory

Timestamp: 2026-12-30T21:43:57+07:00 Asia/Jakarta

- PR #170: OPEN/DRAFT, candidate head `f08ed88967c59ab9a4c69878c686cb89cbe28400`, 171 commits ahead, 4 behind, 60 changed files.
- GitHub PR metadata: `mergeable=false`, `mergeable_state=dirty`.
- Current main head: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Four commits from PR base to main: `84b2853831928b7988ad82562423b026ee1e8723`, `41f0116a1629fdaedbdd035d454d587c6a737f7c`, `4d38dbf663f786be069184ddbedfee24112c0f80`, `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Overlapping files: `src/index.js`, `src/ui.js`, `tests/control-login-configuration.test.mjs`, `tests/google-auth.test.mjs`, `tests/member-koin-ui.test.mjs`, `tests/stage1-visual-first.test.mjs`, `tests/trade-ui-regression.test.mjs`.
- Main also deletes `src/trade-quote.js`, `tests/trade-market-data-regression.test.mjs`, `tests/trade-quote-regression.test.mjs`; candidate references must be checked.
- No merge/rebase or production changes were performed. Resolve after the active restore/Owner QA runs finish.
