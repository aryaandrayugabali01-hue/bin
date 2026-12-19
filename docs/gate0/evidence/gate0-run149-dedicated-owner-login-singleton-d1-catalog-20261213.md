# Gate 0 Run 149 — Dedicated Owner Login Singleton & Production D1 Catalog

**Timestamp:** 2026-12-13T08:38:12Z / 2026-12-13 15:38:12 WIB  
**Mode:** production read-only inspection + isolated local-D1 QA only  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package integrity:** ZIP SHA matched; MANIFEST 64/64 payload files matched byte length and SHA-256.

## 1. Baseline identity recheck

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `109877939349191b5951fd765bf57c581642762e`.
- Candidate PR #51 base: same `main`; current candidate head: `d659920b510542b590155abdc04a420f1619d11e`.
- PR #51 remains open, unmerged, and undeployed.
- Worker: `biner`; latest deployment ID `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`; traffic 100%.
- Worker D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap secret names remain absent. No secret values were read or emitted.

## 2. Owner singleton P2 — candidate implementation

Fresh Codex finding on PR #51: dedicated `POST /api/owner/login` could create a second `role='owner'` row after a Member-bootstrap Owner already existed.

Candidate source now routes Owner creation through `ensureOwnerControlUser()`:

- Existing `owner_guard` is checked before creating any account; only the sole matching active Owner is reused.
- Exactly one active legacy Owner without a guard is adopted by inserting the guard conditionally.
- With no Owner, the account and singleton guard are created in one D1 batch; concurrent dedicated logins converge on the same row.
- Multiple Owner rows, a mismatched/orphan guard, disabled Owner, or conflicting account state fail closed before session/audit creation.
- Controlled conflict response: `409 OWNER_SINGLETON_CONFLICT`.

Changed PR files are limited to `src/index.js` and test files. No public HTML, `src/ui.js`, auth-page markup, or approved public-page source was changed. The `src/index.js` change is a narrowly scoped API authentication fix for the reviewed P2.

## 3. Exact-head QA evidence

GitHub Actions run **703 / 49088044036** on candidate head `d659920b510542b590155abdc04a420f1619d11e`:

- `npm run check`: PASS.
- `npm test`: **313/313 PASS**, 0 failures, 0 skipped.
- Isolated local-D1 test: dedicated Owner login creates one Owner and guard, repeated login reuses the same Owner.
- Runtime tests: bootstrap Owner reuse, one legacy Owner adoption, duplicate legacy Owner rejection, guard mismatch rejection, and 12 concurrent dedicated logins converging on one guarded Owner all PASS.
- Production Worker deployment job: SKIPPED.

An intermediate CI run failed because the test cleanup attempted to delete immutable audit rows. The local-D1 integration now uses a disposable `--persist-to` state and discards that state directory; it does not delete audit records. Production audit/ledger immutability triggers were confirmed by read-only catalog inspection.

Fresh Codex review was requested for exact head `d659920...` in PR comment `7669091462`; independent review remains pending. The P2 thread remains open until that review confirms closure.

## 4. Production D1 catalog — SELECT only

Database UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

Read-only `sqlite_master`, migration, trigger, and count queries returned:

- 18 application tables, plus `d1_migrations` and internal `_cf_KV` in the catalog (20 catalog rows total; Cloudflare D1 metadata reports 19 non-internal tables).
- 22 applied migrations; latest `0022_dipay_qris_invoices.sql`.
- Counts: users 4; Owner rows 0; `owner_guard` rows 0; wallets 18; ledger rows 0; positions 0.
- `owner_guard`: `singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1)`, `owner_user_id` references `users(id)`.
- Legacy wallet is materialized by `wallets.available_units/locked_units`; the existing `ledger` schema has legacy asset/event/delta fields but currently contains zero rows. No Koin-specific balance, round, reservation, policy, or outcome schema exists.
- Legacy tables remain for deposit requests, withdrawal requests, exchange trades, positions, MOU documents, wallets and ledger.
- Immutable triggers `audit_logs_no_delete`, `audit_logs_no_update`, `ledger_no_delete`, and `ledger_no_update` are active. This is why isolated QA must discard its temporary D1 state rather than delete audit/ledger rows.

Production D1 query metadata: `rows_written=0`; `changed_db=false`.

## 5. Gate 0 decision

**Overall Gate 0 remains NO-GO.**

The candidate fix is source/CI verified but not yet independently reviewed, merged, or deployed. Production still has no Owner row, no `owner_guard` row, and no Owner credential binding. Koin schema/API/ledger/round/outcome/Admin Winrate remain absent; market parity, external API consumers, production export/restore, rollback rehearsal, and remaining public/member acceptance remain unresolved.

## 6. Production impact

No approved public pages, auth-page markup, production Worker, traffic, D1, balances, ledger, rounds, settlements, users, sessions, secrets, DNS, or deployment were changed. All production database operations in this run were SELECT-only.
