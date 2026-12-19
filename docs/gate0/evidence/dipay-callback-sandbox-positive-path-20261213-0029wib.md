# Run 88 — G0-API-DIPAY-CALLBACK-POSITIVE-PATH-088

- **Timestamp:** 2026-12-13T00:29:41.645+07:00 (Asia/Jakarta) / 2026-12-12T17:29:41.645Z (UTC)
- **Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- **Package verification:** ZIP integrity PASS; 64/64 manifest payload SHA-256 and byte-length checks PASS; README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- **Repository:** main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11` parent `b1977a962e7a54d61de66d87575d99003652ae78`.
- **Production:** Worker `biner` v65 active 100%, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Callback source contract (current main)

- Public endpoint: `POST /api/dipay/callback` (`src/index.js:911-934`), before Member/Owner authentication routing; the route is a separate external webhook, not a Koin Member API.
- Signature: HMAC-SHA256 over the exact raw request body, compared constant-time against `X-Dipay-Signature` (`src/index.js:652-663, 906-928`). `event=test` is acknowledged without invoice settlement; `invoice.paid` requires the mode-specific key.
- Payment validation requires a boolean sandbox flag, exact invoice ID/reference, amount, total, sandbox-mode match, and `status='paid'` (`691-705`).
- Sandbox settlement updates only `deposit_requests.provider_status/provider_paid_at/provider_checked_at/review_note` and adds `DIPAY_SANDBOX_PAID` audit; it returns `walletCredited:false` and duplicate state. It does not credit wallet or ledger (`706-720`).
- Live settlement code exists and batches deposit approval, IDR wallet credit, ledger `DEPOSIT_CREDIT`, user verification update and audit under an invoice-derived idempotency key (`721-764`). This is a legacy money path, outside the final non-cash Koin scope; it was not invoked in this audit or the candidate test.

## Production configuration and actual usage

- Active Worker v65 bindings do not contain `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`; no secret values were read.
- Production D1 SELECT-only counts: `deposit_requests WHERE provider_name='DIPAY'` = 0; pending Dipay invoices = 0. Each query reports `rows_written=0`, `changed_db=false`.
- `docs/DIPAY_INTEGRATION_STATUS.md` documents the callback URL `https://biner.my.id/api/dipay/callback`, but its deployment/version notes are older than active Worker v65. Actual Dipay dashboard callback registration or any other external consumer remains **BELUM DIKETAHUI**.
- Current production config is therefore not provider-configured and has no Dipay invoice records. The public callback route remains in source; do not assume it is removed or that an external provider is registered.

## Existing tests and candidate regression work

- Existing `tests/dipay-callback.test.mjs` covers missing/invalid signature, method handling and provider test event; it did not exercise a valid signed `invoice.paid` sandbox callback against D1.
- Added a local-D1 sandbox callback assertion to existing PR #41 test `tests/gate0-member-noncash-boundary-local-d1.integration.test.mjs`, blob `7bcb5e1edc9ab425cd23a4d93392b70c11952f92`, PR head `9a4df5006075e826b5d28f2b8dae5fe47fb42dce`. It seeds a synthetic invoice and IDR wallet, signs the raw JSON with a synthetic `dps_` key, and asserts first callback is paid/sandbox with no wallet or ledger credit; duplicate callback creates no second sandbox audit. All data is local D1 only.
- First candidate CI #587 failed because two independent integration files concurrently applied migrations to the shared default local D1 (`UNIQUE constraint failed: d1_migrations.name`). The test was folded into the existing local Worker test to avoid an additional Worker instance.
- CI #588 then exposed a consumed Response body assertion and a local Worker socket collision. The response is now read once as text and parsed; the extra Worker/test file was removed. Final candidate head CI #589 is **IN PROGRESS** at evidence capture time; no pass is claimed.
- The deploy job is skipped for pull-request validation by the existing workflow condition. No production deployment was triggered.

## Decision and change boundary

- Callback source contract is mapped. Positive signed sandbox D1 path is **PENDING CI VERIFICATION**. Live credit path is source-visible but not exercised; provider dashboard registration is **BELUM DIKETAHUI**.
- This endpoint remains a legacy external-consumer dependency, not an allowed Koin payment feature. Gate 0 API/external-consumer row remains **PARTIAL / NO-GO** until CI and provider registration/consumer evidence are resolved.
- No production Worker, D1 schema/data, wallet, ledger, deposit, user, role, session, balance, settlement, public/auth page, or secret was changed. D1 queries were SELECT-only; `rows_written=0`, `changed_db=false`.


## CI #589 close-out — 2026-12-13T00:30:36.567+07:00 (Asia/Jakarta)

- PR #41 final head `9a4df5006075e826b5d28f2b8dae5fe47fb42dce`; workflow run #589 / `49004006047` completed **SUCCESS**.
- `npm run check`: PASS. `npm test`: **349/349 PASS**, 0 failed, 0 skipped.
- Target test `Member non-cash guard blocks every legacy money and asset route on local D1`: PASS (`ok 69`). The test now includes a valid HMAC-signed sandbox invoice callback, verifies no IDR wallet/ledger credit, and verifies duplicate callback does not create a second audit row.
- `Deploy existing BINER Worker`: SKIPPED. PR #41 remains open/unmerged; no production deployment.
- Sandbox positive-path QA is closed. Actual Dipay provider dashboard registration remains **BELUM DIKETAHUI**; live IDR credit path was not executed.
