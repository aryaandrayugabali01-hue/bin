# Run 496 — Owner/auth source audit and release-token P1 fix

**Timestamp:** 2026-12-25 11:46 WIB (Asia/Jakarta)
**Candidate branch:** `qa/gate0-owner-auth-clean-main-20261224-run468`
**Candidate commit:** `0a54734a920290c25aa7ea9c26ace7180b8251b1`
**PR:** #170 (Draft/open/unmerged; 0 formal reviews)

## Source audit

- `src/index.js`: D1 0028 Member compatibility path; privileged Admin/Owner routes fail closed until auth-generation schema is present; Owner sessions require exact singleton guard.
- Owner first-claim uses a 256-bit bootstrap key and Member session, with atomic guard insert, role promotion, auth epoch increment, Owner session creation, old Member-session revocation and audit write. Direct Owner credentials are required after initialization; bootstrap key is first-claim only.
- `src/admin-member-assignment.js`: active Admin session/auth-generation check, unique Member assignment, same-query assignment ownership check for detail.
- `src/koin-engine.js`: privileged actor and assignment checks for Koin/Admin policy operations.
- Migrations 0031/0032/0033/0035/0039/0040 provide Global 50.00% seed, 50,000.00 Koin cap, batch write retirement, auth_epoch, exclusive Admin–Member assignment, and BATCH_QUOTA policy/round INSERT+UPDATE guards, batch-table INSERT+UPDATE+DELETE guards, and legacy batch-policy update immutability.
- Owner/bootstrap/assignment tests cover first claim, audit failure rollback, concurrent singleton claim, session revocation, Owner re-login/recovery, D1 0028 fail-closed behavior and assignment enforcement.

## P1 fix

The candidate deployment workflow previously exposed the Cloudflare API token at job scope, including during `npm install`. Commit `0a54734a920290c25aa7ea9c26ace7180b8251b1` scopes the token to only Owner preflight, Worker deploy and D1 migration steps. The dependency-install step receives no token. A regression test asserts the scope boundary.

## Verification

- Biner CI #3107 / run `51725835614`: **SUCCESS**, 479/479 tests, 0 failed, 0 skipped; Worker deployment skipped.
- Production snapshot restore #419 / run `51725829697`: **SUCCESS**, read-only source export verified as D1 0028; candidate migrations applied only to isolated local D1; integrity/foreign-key/Global-policy checks PASS; 479/479 tests PASS; v89 rollback-incompatibility subtest PASS; temporary snapshot files removed.
- Production D1/Worker/secrets/users/balances/ledger/rounds/settlements unchanged.

## Remaining Gate 0 blockers

Production migration parity, Owner bootstrap secret configuration and Owner acceptance, independent security review, complete public HTTP/screenshots, Market Reference provider entitlement/freshness, and a schema-compatible post-migration Worker rollback/recovery target remain open. Worker v89 is proven unsafe after auth_epoch/assignment migrations. Gate 0 remains **NO-GO**.
