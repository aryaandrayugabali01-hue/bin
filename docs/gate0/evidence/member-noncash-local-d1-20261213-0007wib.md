# Member non-cash API boundary — Wrangler local-D1 integration — Gate 0

**Task:** G0-MEMBER-NONCASH-LOCAL-D1-084
**Captured:** 2026-12-13T00:07:57+07:00 (Asia/Jakarta)
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
**Audit branch before this update:** `audit/gate0-v11` at `88e82513ce3db84469d9fc3627e7faa8aa63ea36`
**Candidate:** PR [#41](https://github.com/aryaandrayugabali01-hue/bin/pull/41), branch `fix/gate0-member-noncash-boundary`, head `27c26cfb28f77284f742131150bbb04f6f368d77` (OPEN, UNMERGED).

## 1. Actual Worker + local D1 test

New candidate file: `tests/gate0-member-noncash-boundary-local-d1.integration.test.mjs`.
CI #586, run ID `49001725941`, validation job `150719818239`: SUCCESS; production deployment job `150720059630`: SKIPPED.

- `npm run check`: PASS.
- `npm test`: **349/349 PASS**, 0 failed, 0 skipped.
- New subtest #69 `Member non-cash guard blocks every legacy money and asset route on local D1`: PASS.
- Test applies the existing 22 migrations using `wrangler d1 migrations apply biner-db --local`, starts the real Worker using `wrangler dev --local`, and creates a synthetic Member session in local D1.

## 2. Eleven Member routes rejected before legacy handler execution

Each request uses a valid Member session and must return HTTP 410 / `KOIN_NON_CASH_SCOPE`:

1. `GET /api/wallet`
2. `GET /api/transactions`
3. `GET /api/trading/positions`
4. `GET /api/dipay/invoices/{id}/status`
5. `POST /api/dipay/invoices`
6. `POST /api/deposits`
7. `POST /api/withdrawals`
8. `POST /api/exchange`
9. `POST /api/trading/open`
10. `POST /api/trade/open` (legacy alias)
11. `POST /api/trading/positions/{id}/close`

The local D1 test seeds an isolated wallet and ledger fixture to make accidental reads visible. Before/after snapshots cover wallet count and available units, ledger, deposits, withdrawals, positions, idempotency, audit and Member role. All snapshots are identical after all 11 blocked requests. Synthetic user/session/wallet/ledger data is deleted in cleanup.

## 3. Decision and boundary

**Task 084 PASS for PR #41 candidate API behavior.** The Member non-cash guard is now proven against the actual Wrangler local D1/Worker runtime, not only a fake D1 test.

PR #41 remains open/unmerged. Production main still contains the legacy Member money/asset routes until the candidate is reviewed and released. No production Worker, D1, public/auth page, secret, user, role, session, balance, ledger, round, settlement or deployment was changed. The local D1 migration and synthetic fixture are QA-only.

**Overall Gate 0 remains NO-GO.** This test does not establish the full 9-screen/14-state UI acceptance, external callback ownership, production Owner readiness, Koin schema/API, outcome/policy/ledger correctness, or release/rollback readiness.

**Next exact task:** `G0-MEMBER-NONCASH-UI-SCOPE-REVIEW-085` — source-audit PR #41 Member navigation and UI for the 9 required screens, 14 states, four-tab activation rules, inert Top Up placeholder, non-cash disclosure, and absence of Rp/IDR/DATA CONTOH; verify public/auth ownership remains untouched and mark every unproven screen/state BELUM DIKETAHUI.