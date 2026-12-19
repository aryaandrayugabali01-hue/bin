# Run 169 — Gate 0 live evidence refresh

**Timestamp:** 2026-12-14T09:24:17+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package verification:** ZIP test PASS; manifest SHA-256/byte-length checks 64/64 PASS.  
**Mode:** Read-only production inspection; source changes confined to existing non-production PR branch.

## 1. Identity and deployment

- Repository: `aryaandrayugabali01-hue/bin`.
- Production `main`: `109877939349191b5951fd765bf57c581642762e` (rechecked from GitHub branch API).
- Gate 0 audit branch: `audit/gate0-v11`.
- Domain: `https://biner.my.id`.
- Worker: `biner`, active version 71, version ID `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic.
- Worker version metadata does not include a source commit annotation. Exact Git SHA for deployed v71 remains **BELUM DIKETAHUI**.
- Worker binding `DB` points to `biner-db`, D1 ID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No secret values were read. `BINER_BOOTSTRAP_KEY` is absent.

## 2. Production D1 read-only snapshot

Direct `sqlite_master` SELECT confirmed 18 application tables plus `d1_migrations`; the applied migration ledger contains 22 entries, latest `0022_dipay_qris_invoices.sql`.

| Count | Read-only result |
|---|---:|
| Users | 4 |
| Admin | 1 |
| Member | 3 |
| Owner | 0 |
| `owner_guard` | 0 |
| Legacy wallets | 18 |
| Legacy ledger | 0 |
| Positions | 0 |
| Sessions | 3 |
| Notifications | 0 |

No Koin, coin, round, winrate, policy, or reservation tables appeared in the live catalog. The D1 database-list metadata returned `num_tables: 0`, which conflicts with the direct SQLite catalog and migration queries; the direct read-only SQL catalog is the evidence used here.

All D1 statements were SELECT-only. Query metadata reported `rows_written=0`; no database mutation, migration, provisioning, or seed occurred.

## 3. Auth regression fix on non-production PR #51

- PR #51 branch: `fix/gate0-owner-bootstrap-main-20261213-current`.
- Exact head after this run: `0518571babd10b85824abb196bf8d2426447b09a`.
- Fixed the Google OAuth re-entry regression for a Member promoted to Owner: OAuth callback now accepts `role='owner'` only when `owner_guard` points to that same account and the database contains exactly one active Owner. The identity last-login update is deferred until after the guard check.
- Added three runtime regressions: guarded Owner re-entry succeeds; missing/mismatched guard rejects without session/audit/identity update; ordinary Member Google login remains available.
- Exact-head Actions run `49198724766`: `npm run check` PASS; `npm test` PASS, 337/337, 0 failed, 0 skipped. Production deployment job SKIPPED.
- Re-review request `@codex review` posted against this exact head. A fresh review result has not yet appeared.
- Existing security findings remain open: the browser-solvable proof-of-work is not an independent identity factor for privileged retries; production CSPRNG bootstrap-secret provisioning is not evidenced; Owner and `owner_guard` remain absent in production.
- No merge, secret write, Owner provisioning, or deployment occurred.

## 4. Out-of-order WIP PR #58

- PR #58 is open and **draft**, head `3f0351f1cbc2cd0c8cb30dda18d807927c5511c2`.
- It adds migration `0023_koin_engine.sql`, Koin services, round engine, Winrate service, API/UI changes, and tests. This is functional-phase work while Gate 0 remains NO-GO; it is not merged, not deployed, and migration 0023 is not applied to production D1.
- Exact-head Actions run `49198708333` failed in `npm test`: 322/323 passed; the failing assertion is `tests/koin-round-api.test.mjs:26`, expecting `/planned_outcome = 'MENANG'/` in the round engine source. The deployment job was SKIPPED.
- The PR also contains `docs/BINER_KOIN_DECISION_ADDENDUM_20261214.md`, which is not part of the authoritative ZIP. Its backend `1 Koin = Rp100` asset-price conversion is not adopted by this Gate 0 audit; the ZIP and current locked non-cash product rules remain controlling.

## 5. Gate 0 decision and change record

**Gate 0 remains NO-GO.** Critical blockers: production Owner/bootstrap readiness and privileged identity verification; exact Worker v71 source provenance; native D1 restore/production traffic rollback verification; missing production Koin ledger, round, policy, outcome, reservation, and account-isolation implementation; external API consumers and several runtime behaviors still unverified.

- Approved public pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Balances, legacy ledger, rounds, settlements, users, sessions, and secrets: unchanged.
- Only non-production PR #51 auth backend/test files were updated; no UI file was changed by this run.

## 6. Next exact work

1. Complete independent review of PR #51 exact head and resolve the remaining privileged identity-factor and CSPRNG provisioning evidence gaps without production writes.
2. Establish exact source provenance for Worker v71 and continue non-production D1 restore/rollback verification.
3. Keep PR #58 draft/unmerged and keep all functional Koin/round/ledger/schema work locked until the Gate 0 decision matrix is fully evidenced GO.
