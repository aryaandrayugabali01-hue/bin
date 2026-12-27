# Run 548 — Production parity, Owner, market and Koin schema-gate review

**Timestamp:** 2026-12-27T11:29:58+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP hash matched; archive extracted and the active README/master-plan/product-decision documents were reopened. Later BOS amendments remain controlling for the 15 Dec PROBABILITY/non-cash/cap/Top Up scope and 19 Dec 85–95 profit correction.

## 1. Current identity and production snapshot

- Repository: `aryaandrayugabali01-hue/bin`
- Production main: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Existing audit branch before this run: `audit/gate0-v11` at `ca2fe30c32f6557e2b7e9b1a85f84c9b2f74c623`
- QA candidate: `qa/gate0-owner-auth-clean-main-20261224-run468`
- Candidate source/test/trigger commits from this run:
  - `0de7d7825a6e6b1532d2e234d4e7fa525c8eec52` — source schema gate correction.
  - `0717bfe721ae6bad7e256060151fbd82c8d37eb3` — regression test correction.
  - `a4a469bad216e668c896330d9ca5352eec2efdcd` — exact-candidate restore trigger.
- Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, version `v89`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production migration head: `0028`.

## 2. Fresh read-only production D1 evidence

The production D1 schema inventory exposes 24 tables, including `users`, `sessions`, `owner_guard`, `d1_migrations`, the legacy financial tables, and the Koin tables. Applied migration history remains at `0028`.

Fresh SELECT-only row counts:
- `users`: 12.
- `owner_guard`: 0.
- `koin_accounts`: 0.
- `koin_admin_operations`: 0.
- `koin_ledger`: 0.
- `koin_rounds`: 0.
- `koin_policy_versions`: 0.
- `koin_policy_audit`: 0.

Fresh role/status aggregate:
- `admin/CLOSED`: 1.
- `user/CLOSED`: 11.
- No Owner row is present.

All production D1 operations in this run were SELECT-only. D1 query metadata reported `rows_written=0`; no DDL/DML/migration was executed. `changed_db=false` for the read-only schema/migration inspection.

## 3. Owner bootstrap and authentication parity

Current Worker settings expose the existing Admin credential binding names, but do not expose any of the required Owner auth binding names:
- `OWNER_USERNAME`: absent.
- `OWNER_PASSWORD`: absent.
- `BINER_BOOTSTRAP_KEY`: absent.

Candidate source review confirms:
- `controlLogin(..., 'owner')` requires the direct `OWNER_USERNAME` + `OWNER_PASSWORD` pair.
- `scripts/check-owner-secrets.mjs` accepts direct Owner credentials, or a first-claim bootstrap key only while no Owner exists.
- Owner recovery after initialization requires direct Owner credentials.
- The current production snapshot has no Owner, no `owner_guard`, no `auth_epoch`, and no `admin_user_assignments`; therefore Owner/Admin login is not production-ready on D1 0028.
- Existing QA acceptance is separate: it proves the isolated QA fixture, not production Owner readiness.

No Owner secret was created or changed. No production user was provisioned. Owner/auth production parity remains NO-GO pending an authorized credential bootstrap and the gated schema release.

## 4. Candidate Koin schema-gate defect found and corrected

Source inspection found that `authSchemaCapabilities()` gated Koin API availability on migrations 0031, 0032, 0033 and 0040, but omitted `0030_koin_canonical_market_reference_symbols.sql`. Migration 0030 is required for the approved canonical symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. With only the four previously counted migrations present, the API could have passed this capability check despite missing the canonical-symbol schema migration.

Candidate-only correction:
- Add `0030_koin_canonical_market_reference_symbols.sql` to the required migration set.
- Change the required migration count from four to five.
- Extend `tests/auth-runtime.test.mjs` so the schema-gate regression checks the 0030 migration name and expects HTTP 503 / `KOIN_SCHEMA_UPGRADE_REQUIRED` when only four of the five required Koin contract migrations are present.
- Trigger exact-head QA and production-snapshot restore workflows.

The patch is on the existing QA candidate branch only. It does not alter main or production. Exact-head CI/QA/restore are not yet all complete at the timestamp of this report.

Workflow observations:
- Biner CI run `52056922336` on source commit `0de7d782...`: in progress.
- G0-537 QA run `52056918546` on source commit `0de7d782...`: in progress.
- G0-537 QA run `52056934568` on exact trigger head `a4a469bad216e668c896330d9ca5352eec2efdcd`: pending.
- Production snapshot restore run `52056934573` on exact trigger head `a4a469bad216e668c896330d9ca5352eec2efdcd`: in progress.

No PASS is claimed for the new schema-gate patch until the exact-head checks finish.

## 5. Live Market Reference response and provider terms

Cloudflare Browser Rendering retrieved `GET https://biner.my.id/api/market` with HTTP 200. Response:
- `source=Kraken`, `isLive=true`, `stale=false`.
- `updatedAt=2026-12-27T04:28:02.939Z`.
- Symbols returned: `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, `USDT`.

This does not meet the approved Member visual-reference set:
- BTC/USDT and ETH/USDT are present in a provider-specific concatenated symbol format.
- XAU/USD is not present; PAXGUSDT is a PAX Gold proxy, not the approved direct XAU/USD instrument.
- EUR/USD is absent.
- Extra BNB/SOL/XRP/USDT instruments are exposed.
- The API response does not establish the required 1m/5m/15m/30m/1H chart interval contract or exchange-origin timestamp freshness.

The current source maps `GOLD` to a PAXG proxy and does not implement EUR/USD. Its chart interval map omits 30m. Koin outcome source remains isolated from market-data imports; the feed is not an outcome input.

Official Kraken API guidance states that certain non-personal commercial uses of publicly accessible endpoint data, including market data, require prior permission and directs applicants to `marketdata@kraken.com`: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ . Kraken's WebSocket FAQ confirms public unauthenticated market-data feeds, but that fact alone does not grant redistribution/display permission: https://support.kraken.com/articles/360022326871-kraken-websocket-api-frequently-asked-questions . No BINER-specific permission or applicable commercial/display entitlement is evidenced. Market Reference remains NO-GO.

## 6. Public baseline observation

A fresh Browser Rendering content retrieval of the frozen root page still contains the public meta description `BINER digital asset wallet and trading platform`. This is a pre-existing public-content mismatch against the non-cash Koin product contract. Public pages are frozen; no public/auth source was changed. The existing Run 481 route-status and Run 465 screenshot evidence remains the baseline; complete same-viewport visual comparison and remaining route captures are still outstanding.

## 7. Run boundary and decision

- Public pages: unchanged.
- Auth pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Owner/Admin secrets and bindings: unchanged.
- Balances, ledger, rounds, settlements, and production users: unchanged.
- Audit branch: evidence/report update only.
- QA candidate branch: two code/test corrections and one workflow trigger; exact-head validation pending.

**GATE 0: NO-GO.** Production Owner/auth parity, production schema parity, approved market feed/licensing, full public visual baseline, independent formal PR review, and production restore/rollback/live acceptance remain incomplete.

**Next exact task:** `G0-549-POLL-EXACT-HEAD-CI-QA-RESTORE-AND-CLOSE-0030-GATE-REVIEW-001`.


## Run 548 addendum — QA migration drift and acceptance bypass

A fresh read-only inspection of the existing QA D1 (`biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`) found 38 applied migration records. The current candidate repository contains 36 migration files and ends at `0040_retire_batch_quota_write_paths.sql`. The QA D1 has two extra migration records:
- `0038_koin_market_master_v3_symbols.sql`
- `0041_koin_topup_qris.sql`

The QA D1 also contains `koin_topup_orders`, created with IDR amount fields, DIPAY provider constraints, QRIS payload/image, payment URL, provider status, and credit-token columns. The table currently has zero rows; the schema itself is still out of the approved non-cash/Top Up-disabled scope. The active Owner/Admin fixture and Koin ledger are present separately.

A QA acceptance defect was confirmed: `scripts/run-g0-537-qa-acceptance.mjs` accepted an existing Owner/Admin fixture and exited before the migration-head assertion. Its old assertion expected 38 migrations and 0041, so Run 547's fixture PASS did not prove the QA database matched the current candidate or the approved product scope.

Candidate-only correction:
- Compare the complete ordered D1 migration history to the exact migration filenames in the candidate repository.
- Require candidate migration head `0040_retire_batch_quota_write_paths.sql`.
- Require no `koin_topup_orders` table.
- Run these checks before the existing-fixture early exit.
- Add `tests/product-contract-reconciliation.test.mjs` coverage for the preflight ordering and Top Up schema guard.

Candidate commits:
- QA script correction: `17ae8572acc5ef9dfba63e1ed3640ed1ca7b855a`.
- Contract regression test: `a41f823e6051f2602e1ab91c58e3ef5fb5865e0b`.
- Exact-head QA/restore trigger: `9834ed4e574cf5ca70811ae8350a51e23ef206ca`.

The existing QA database was not modified. The updated acceptance script is expected to fail closed against this drift until the existing QA D1 is reconciled through an approved QA reset/restore process after the relevant Gate 0 release gate. Exact-head CI/QA/restore results for the new head are not yet available. Prior Run 547 QA PASS is therefore limited to its Owner/Admin/Global-policy fixture checks and must not be treated as current migration-parity acceptance.


## Run 548 final candidate status refresh — 2026-12-27T11:34:31+07:00

After the QA migration-drift guard was added, the exact candidate head is `9834ed4e574cf5ca70811ae8350a51e23ef206ca`. The latest candidate commits now include the 0030 schema-gate correction, exact migration-manifest QA preflight, Top Up schema rejection, and static regression coverage.

Latest workflows for that exact head:
- Biner CI #52057336688: in progress.
- G0-537 QA #52057332190: pending behind the earlier QA job.
- Production snapshot restore #52057332213: in progress.
- The earlier exact-head QA run #52056934568 was cancelled when a newer run was queued.
- Job logs were not yet available while the jobs were running.

No PASS is claimed for the new candidate head. The Cloudflare Browser Rendering screenshot attempt for a new root 1440×900 artifact was rate-limited (HTTP 429); no new screenshot artifact or hash was created. Existing Run 465 screenshot artifacts remain the baseline.


## Run 548 official provider terms update — checked 2026-12-27

Kraken's public market-data REST endpoints do not require an account (support article last updated 2026-12-14): https://support.kraken.com/in/articles/360000919986-public-endpoint-examples-you-can-try-them-directly-in-a-web-browser- . Kraken's API guidance nevertheless requires prior permission for certain non-personal commercial uses of public endpoint data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ . Kraken's Global Terms of Service were last updated 2026-12-02 and include content-use restrictions and prior-permission requirements for other uses: https://www.kraken.com/legal/global-terms . Public API accessibility therefore does not establish BINER's Member-facing display/redistribution rights.
