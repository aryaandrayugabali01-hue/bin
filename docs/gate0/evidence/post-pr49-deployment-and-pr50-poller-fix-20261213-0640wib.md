# Run 136 — post-PR #49 deployment, PR #50 Member poller fix and current D1 baseline

**Timestamp:** 2026-12-13T06:40:41+07:00 (Asia/Jakarta)  
**Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## Production deployment after PR #49

- PR #49 merged at `2026-12-12T23:40:04Z`, merge commit `109877939349191b5951fd765bf57c581642762e`.
- Actions #667: validation SUCCESS; existing Worker deployment SUCCESS.
- Cloudflare Worker `biner`: deployment `d8e65006-47a5-4c3d-92a0-5f6d3df20f62`; active version `86341029-6c4e-4b1a-9c61-1e2f09ccecb0`; 100% traffic; domain `biner.my.id`.
- PR #49 removed the MOU template and retired MOU/Dipay/admin/owner financial polling from `src/ui.js`; `src/mou-template.js` was deleted. Current UI blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.
- `src/public-shell.js` and `src/legal-pages.js` remain unchanged. The MOU route was already HTTP 410; root/privacy/terms source routes remain. No live HTTP screenshot/status was available in this pass.
- The deployment was detected from PR #49 and Actions #667; this audit did not merge or deploy.

## PR #50 Member notification render regression

- Current main still has `pollUserNotifications` at `src/ui.js:4541` injecting legacy `messagesView()` when a new notification arrives while the Member is on `messages`, bypassing the Koin Notifications page/filter wrapper.
- PR #50 fixes this to call `render()` and replaces transaction/trading toast text with account-neutral wording.
- PR #50 head `8f06a7d84369cf96416216ea65e410978e05e8e0`, base current main `109877939349191b5951fd765bf57c581642762e`, ready for review, mergeable=true.
- Actions #668 passed `npm run check` and `npm test`: 287 passed, 0 failed; deploy job skipped. Diff relative to current main is one poller line plus a new 3-test regression file; it does not reintroduce PR #49 deletions.

## Current D1 read-only snapshot

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 22 applied migrations, latest `0022_dipay_qris_invoices.sql`.
- 19 application tables plus 2 SQLite internal tables in sqlite_master.
- Users: 1 Admin, 3 Member; `owner_guard=0`; wallets 18; legacy ledger 0; positions 0; notifications 0; deposits 0; withdrawals 0; exchange trades 0; MOU documents 0; idempotency records 0.
- No `coin_*` or `winrate_*` tables. Every SELECT reports `rows_written=0`; no D1 change detected.

## Owner bootstrap PR refresh

- PR #48 was based on old main `431a01a` and became non-mergeable after PR #49 advanced main.
- A fresh PR #51 branch was created from current main `1098779` and carries the same minimal atomic Owner bootstrap fix plus the seven bootstrap and three profile A/B tests. PR #51 head `4c43bc0971fa18151043921104d2b54ec5fd42c0`, base current main; Actions #669 validation in progress.
- No production secret, D1, user, session, Worker or deployment change.

**Overall Gate 0: NO-GO.** Public HTTP/screenshot evidence, Owner bootstrap secret, exact-head PR #51 CI, Koin APIs/schema, Market Reference integration, transport security, external provider configuration and restore/rollback rehearsal remain incomplete.
