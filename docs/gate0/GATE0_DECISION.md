# Gate 0 Decision — BINER v1.1

**Decision timestamp:** 2026-12-24T04:35:00+07:00  
**Decision:** **NO-GO**

## Decision matrix

| Area | Evidence | Status |
|---|---|---|
| Baseline identity | Main SHA, Worker v89/version/deployment/100% traffic, D1 binding/UUID, migration 0028 | PARTIAL |
| Public baseline | Source route map exists; HTTP smoke tests/screenshots/hash/visual comparison missing | NO-GO |
| Frontend route map | Nine current renderers identified; exact 14 states and 3 Admin Winrate screens not fully proven | PARTIAL |
| Worker/API inventory | Main handlers and Koin endpoints mapped; external consumers and every request/response/error contract not fully tested | PARTIAL |
| Database/ledger | Actual production schema, triggers, row counts and migration history inspected read-only | PARTIAL |
| Outcome/Admin | Source supports probability/global/per-user and separate payout; production Global seed absent | PARTIAL |
| Market Reference | Current providers/symbols/intervals mapped; approved XAU/USD/EUR/USD/30m feed not implemented | NO-GO |
| Auth/account isolation | Production Owner, auth_epoch, assignment absent; PR #161 QA bridge pending CI | NO-GO |
| QA/release/rollback | Main CI PASS; exact-head PR161 CI pending; v89 incompatible post-migration; restore chain not accepted | NO-GO |
| Migration parity | Production 0028 vs main 0031–0033 and candidate 0035/0039 | NO-GO |

## Critical blockers

1. Production D1 remains at migration 0028; Global Winrate 50% seed and 50,000 Koin cap are not live.
2. Owner does not exist; owner_guard is empty; Owner/bootstrap bindings are absent from Worker v89.
3. auth_epoch and Admin–Member assignment schema are absent in production.
4. The v89 Worker is not a safe rollback target after the approved auth/assignment migrations.
5. Public HTTP/screenshot baseline is incomplete.
6. Market Reference lacks the approved XAU/USD and EUR/USD mappings and 30m interval; the Koin UI currently shows placeholder feed.
7. Exact UI acceptance for all 9 screens, 14 derived states, and 3 Admin Winrate screens is not fully evidenced.
8. PR #166 includes unauthorized 12-symbol and QRIS Top Up changes; PR #169 is based on that branch and is audit-only.

## Release decision

No functional round, ledger, provisioning, schema/data migration, or production deployment is authorized by this Gate 0 result. Continue safe QA/source verification until every critical matrix item is evidenced.


## Run 462 re-evaluation — 2026-12-24T05:24:46+07:00

**Decision remains NO-GO.**

New evidence:
- Active Worker v89 / 100% and its D1 binding were re-read from Cloudflare deployment architecture.
- Production D1 migration history and actual columns were re-read; latest applied migration remains 0028, with no auth_epoch or assignment table.
- Production Koin account, ledger and round tables remain empty; legacy wallets remain present.
- PR #161's latest exact-head CI is still in progress after two test-fixture failures were isolated and corrected. This does not establish rollback compatibility yet.

No critical Gate 0 item is newly closed by these checks. Public HTTP/screenshot baseline, complete Market Reference mapping/freshness, and a green exact-head rollback bridge across schema states remain outstanding. Production was not changed.


## Run 462 deployed-source parity blocker

The active Worker v89 is running source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f, while current main is 242fe22363af465aa926dbb27acfd1e89f68d711. The three critical runtime files src/index.js, src/ui.js and src/koin-engine.js have different blob SHAs. This is not a documentation-only difference:
- Production still allows 100,000 Koin and six legacy symbols.
- Production v89 lacks the atomic GLOBAL pause predicate already present in main.
- Production v89 still exposes a read-only legacy batch listing; current main returns 410.
- Production v89 Top Up Log offers a clickable detail preview rather than the exact inert disabled placeholder.

These are additional production-parity blockers. Gate 0 remains NO-GO; main-source fixes are not evidence of deployed behavior.


## Run 462 QA closure update — 2026-12-24T05:36:02+07:00

PR #161 exact-head CI 51453170632 is now GREEN on commit 7e28ff556fd580d4095d76508b11d7010786cdea: source packing, full local migrations through 0040, npm run check, and npm test 458/458 passed; deployment skipped.

A new candidate schema-state matrix test was committed as 26c4398a22cb82dcd33fa1c1657ee2ac80bb0c04. It covers local D1 cutoffs 0035, 0039 and 0040. CI 51454703398 is queued, so rollback-bridge acceptance remains open. Production v89 source parity, Owner bootstrap/assignment in production, public baseline, Market Reference and live acceptance remain unresolved. Gate 0 remains NO-GO.


## Run 462 Owner bootstrap blocker

Cloudflare Worker settings confirm the Owner credential/bootstrap bindings are absent: OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY. Only Admin and Google secret bindings are present, and no plain vars are configured. Production Owner count and owner_guard count remain zero. Gate 0 remains NO-GO until the Owner bootstrap and role/assignment enforcement are proven in QA and production parity is established under change control.
