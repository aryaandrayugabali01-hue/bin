# Run 300 — current-main versus deployed v89 source delta review

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Provenance anchors
- Deployed Worker v89 source snapshot is commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f, with exact 9/9 source-map matches documented in Run 265 and Run 270 evidence.
- Current main is 3999a6df6d46c9ea416d26fcd1eb48c75354ba73; GitHub compare reports 30 commits ahead, 0 behind.
- Current v89 version/deployment identifiers remain unchanged: dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b / f5623454-2c7c-451e-a0c2-fb59e28edff1.

## src/ui.js delta
- Deployed source Git blob: 851cf271f31aa8fbd5b17cbb80eb60ef197c5c65. Current-main blob: d2b5a7cd2c54ac2da15aa976127bb141fbfbf693. GitHub compare reports 355 additions and 121 deletions (476 changed lines).
- Direct content comparison confirms lines 1–3767 are identical. The authView() function body is byte-for-byte identical between the deployed provenance commit and current main.
- The refresh() helper gained loadMemberKoinData({includeLedger:true}) only inside the isMember branch. isMember requires state.user, role=user and portal=user. Admin, Owner, unauthenticated and public sessions do not execute that Member Koin loader.
- The shared api() helper only adds error.status=r.status on failed HTTP responses; request credentials, route, payload and successful response behavior are unchanged.
- Remaining src/ui.js additions are Koin Member state/views, Koin event handlers, and Admin Winrate slider/Per User controls. No public page or authView markup change was found in this delta.

## src/koin-engine.js delta
- Deployed provenance commit blob: 4affc928b4700af7db2c58a5f0486c3e5c7fb45f. Current-main blob: a7f05d48dc95c113fa9651cf179af580cceb95d2.
- GitHub compare patch contains exactly one line changed: the accepted symbol list changed from legacy .vxc symbols to BTC/USDT, ETH/USDT, XAU/USD and EUR/USD.
- The change does not add BATCH_QUOTA allocation or change payout constraints. Current main and deployed v89 still share the PROBABILITY-only/85–95% profit contract; current main only has the canonical symbol whitelist.

## Public/auth impact decision
- Source-level public/auth delta review: PASS for this v89→main comparison. src/public-shell.js, src/legal-pages.js, src/index.js and src/market-data.js were already recorded as exact source-map matches to current main in Run 270; src/ui.js public prefix and authView are identical; Member Koin loading is role/portal guarded.
- This is a source-level regression-scope result, not a visual baseline pass. Public route smoke and matched legal desktop screenshots remain separate acceptance items.
- No source, public/auth page, Worker, D1, user, session, secret or production resource was changed. Evidence supports keeping public/auth pages frozen during later Member/Admin implementation.