# Run 485 — deployed-v89, D1, and QA revalidation

**Timestamp:** 2026-12-25T01:27:48.905+07:00 (Asia/Jakarta)  
**Mode:** production read-only + QA evidence review  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive verification:** `sha256sum` matched; `unzip -t` passed with no corrupt entries; 65 ZIP entries.

## 1. Repository and deployed identity

| Item | Observed value |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Main HEAD | `242fe22363af465aa926dbb27acfd1e89f68d711` |
| Audit branch | `audit/gate0-v11` |
| Audit branch relation | 386 commits ahead of main, 0 behind |
| Worker | `biner` |
| Active version | v89, `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| Traffic | 100% to v89 |
| Domain | `https://biner.my.id` |
| D1 | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Binding | `DB` |
| Main CI | Biner CI run `51418185764`, SUCCESS |

The deployed architecture read returned the existing custom domain, D1 binding, and one-minute cron. No resource or traffic mutation was performed.

## 2. Exact deployed Worker artifact and bindings

Read-only Cloudflare Script Content v2 retrieval returned the active `index.js` module:

- Size: **1,204,895 bytes**.
- SHA-256: `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`.
- This matches the previously pinned v89 artifact digest in Gate 0 evidence.
- Active secret binding names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The D1 binding is `DB`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the active version binding metadata. No secret values were read.

The deployed v89 source contains the Owner login/bootstrap code paths, but the required Owner credential/bootstrap bindings are not present in this active version.

## 3. Deployed v89 API and ownership findings

The actual deployed bundle was inspected, not inferred from current-main source.

### Member Koin API paths found

- `GET /api/koin/policy`
- `GET /api/koin/account`
- `POST /api/koin/rounds`
- `GET /api/koin/rounds`
- `GET /api/koin/rounds/:id`
- `GET /api/koin/ledger`

### Admin Koin API paths found

- `GET /api/admin/koin/overview`
- `GET /api/admin/koin/policies`
- `POST /api/admin/koin/policies/global`
- `POST /api/admin/koin/policies/per-user`
- `POST /api/admin/koin/pause`
- `GET /api/admin/koin/audit`
- `GET /api/admin/koin/batches` — legacy read-only batch listing remains in v89; it is not evidence of an active batch policy.

### Session and role enforcement

- v89 `currentUser()` hashes the session cookie, joins `sessions.user_id` to `users.id`, and requires an unexpired session and ACTIVE user. Member ownership is server-derived from the session, not a client-supplied `user_id`.
- v89's session query does **not** enforce `auth_epoch` and does not apply the current-main Owner-guard predicate.
- v89 `handleKoinRequest()` gates Member endpoints by `user.role === 'user'` and Admin Koin endpoints by `admin|owner`. No Admin–Member assignment predicate is present in the deployed handler.
- v89 `startRound()` scopes idempotency lookup, account lookup, policy resolution and round creation to the session-derived `user.id`; it resolves policy server-side and checks global pause/configuration before insert.
- The deployed route inventory also includes legacy `POST /api/dipay/invoices`. Its external consumer and exact relationship to legacy deposit flows are **BELUM DIKETAHUI**; it is not treated as an active Koin Top Up API.

## 4. Production D1 read-only evidence

- Live table inventory: **24 tables**.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- `users` and `sessions` do not contain `auth_epoch`.
- `admin_user_assignments` is absent.
- Owner user count: **0**; `owner_guard` row count: **0**.
- Koin rows: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- `koin_policy_control` has one singleton row and is currently unpaused.
- `koin_accounts` stores `available_cents` and `reserved_cents` as INTEGER fields.

### Trigger-level contract

- Ledger UPDATE/DELETE is blocked by immutable-ledger triggers.
- Policy version UPDATE/DELETE is blocked; policy insert trigger requires PROBABILITY and null batch size.
- Round insert trigger requires PROBABILITY, null batch fields, and a payout snapshot of 1.85x–1.95x including stake.
- Reservation trigger moves stake from available to reserved and writes a reservation ledger event.
- Settlement trigger consumes reserved stake, credits the stored total payout only for MENANG, and writes a settlement ledger event.
- Settlement validation requires the immutable planned outcome and validates the profit component at 85–95 percent with total multiplier 18,500–19,500 bp.
- **Live stake trigger is still 10,000–10,000,000 cents = 100.00–100,000.00 Koin.** The required 50,000.00 Koin maximum is not live.

All D1 calls were SELECT/PRAGMA/schema reads. Each reported `rowsWritten=0`; aggregate audit metadata is `rows_written=0`, `changed_db=false`.

## 5. QA and review revalidation

| Candidate | Exact evidence | Result | Release boundary |
|---|---|---|---|
| Main `242fe223...` | Biner CI `51418185764` | SUCCESS | No production change in this audit |
| PR #171 | Head `bac86f68f18ff92a20111ab383a43f51368b5d12`; CI `51634650716` | Validate SUCCESS; **426/426 tests passed**; deploy job SKIPPED | Draft, unmerged, no formal review |
| PR #170 | Head `406af69609ba0d32a52e94439fcb9a07d5fc7442`; CI `51587208446`; restore `51587199599` | CI and isolated restore SUCCESS; PR evidence reports **477/477 tests**; deploy SKIPPED | Draft, unmerged; formal review submissions and review threads are empty |

PR #171 only changes `src/ui.js` and `tests/member-koin-ui.test.mjs`. Its regression assertions cover directionless PRATINJAU, direction reset on Batal, exact disclosure copy, close protection while a round request may have been accepted, and logout lock reset. The test file uses source-level assertions; browser interaction/visual acceptance is still separate.

PR #170 remains blocked on a genuine separate human security review. The connected author identity cannot supply an independent approval; no review was fabricated.

## 6. Gate 0 decision

| Area | Run 485 result |
|---|---|
| Baseline identity | PASS for the current snapshot |
| Public baseline | PARTIAL / NO-GO — prior HTTP smoke evidence exists; current screenshot retry remains rate-limited; same-viewport visual comparison is incomplete |
| Frontend | PARTIAL / NO-GO — PR #171 QA regression is green but remains unmerged and browser acceptance is incomplete |
| API / ownership | PARTIAL / NO-GO — Member session ownership is present in v89; auth generation, Owner guard and Admin assignment are absent |
| Database / ledger | NO-GO — migration 0028, zero Koin rows, missing assignment/auth_epoch, and 100,000 Koin live cap |
| Outcome / Admin | PARTIAL / NO-GO — schema triggers exist, but no production Koin policy/round data or live acceptance exists |
| Market Reference | NO-GO — exact four-symbol/five-timeframe provider entitlement, freshness and fallback remain unverified |
| Auth / Owner | NO-GO — no production Owner, no Owner bootstrap bindings, no assignment table or auth_epoch |
| QA / rollback | PARTIAL / NO-GO — QA CI/restore pass; independent review and production parity remain open |

**Overall Gate 0: NO-GO.** No functional round, ledger, provisioning, schema/data migration, production deployment, or traffic shift is authorized by this evidence.

## 7. Change statement and next task

No public page, production Worker, D1 data/schema, binding, secret, domain, traffic, user, balance, ledger, round, or settlement was changed. PR #170 and PR #171 were not merged or deployed.

**Next exact task:** `G0-486-API-EXTERNAL-CONSUMERS-001` — map remaining deployed-v89 API routes to source call sites and repository tests; record external consumers as BELUM DIKETAHUI unless proven. Continue the independent PR #170 security-review blocker, public visual baseline, and Market Reference entitlement/freshness checks in parallel.

## Run 485 supplement — dynamic routes and legacy finance guard

A second pass over the deployed-v89 bundle identified dynamic Koin paths:
- `GET /api/koin/rounds/{uuid}`
- `POST /api/admin/koin/accounts/{uuid}/provision`
- `GET /api/admin/koin/accounts/{uuid}`

The v89 provisioning handler uses the target UUID from the path and an idempotency key, but no Admin–Member assignment enforcement is present.

Clarification on legacy finance endpoints: `POST /api/dipay/invoices`, `POST /api/dipay/callback`, and `GET /api/dipay/invoices/{uuid}/status` are intercepted by `isLegacyFinancialApiRoute()` and return HTTP 410 `LEGACY_FEATURE_DISABLED` before their old handlers. Legacy wallet/deposit/withdrawal/exchange/trading paths are similarly blocked. These paths are not active Koin Top Up APIs. Plain `GET /api/market` remains a separate legacy public snapshot; query variants using `symbol` or `rates` are blocked and it is not the Koin Market Reference API.

External consumers remain BELUM DIKETAHUI. No endpoint was invoked with a mutating request.
