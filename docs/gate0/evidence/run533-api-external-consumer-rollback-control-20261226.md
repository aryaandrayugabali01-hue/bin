# Run 533 — API External Consumers and Rollback Control Inventory

**Task ID:** G0-533-API-EXTERNAL-CONSUMER-AND-ROLLBACK-CONTROL-INVENTORY-001  
**Timestamp:** 2026-12-26T21:25:27+07:00 (Asia/Jakarta)  
**Mode:** source audit + Cloudflare/GitHub metadata reads + production D1 SELECT-only inspection

## 1. Authority and repository identity

- Reopened Library file `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: `unzip -t` PASS; 65 archive entries.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch `audit/gate0-v11` HEAD at run start: `14d7ee12c4f907a7d57726efb8c2e800b096e0b1`.
- Audit branch exact-head Biner CI #3708 / run `51955542652`: validate job SUCCESS; deploy job SKIPPED.

## 2. Current Worker and production D1

Cloudflare architecture read:

- Worker `biner`, active version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`), deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- One-minute scheduled trigger (`* * * * *`) and workers.dev route are present. The architecture scan did not return a named external Worker service or queue relationship. This does not enumerate arbitrary HTTP clients.

Production D1 read-only results:

- 24 application tables; `d1_migrations` ends at migration 0028 (`0028_winrate_multiplier_contract.sql`).
- Role/status aggregate: 1 ACTIVE Admin and 11 ACTIVE Members; no Owner.
- `owner_guard` exists with 0 rows.
- `users.auth_epoch` and `sessions.auth_epoch` absent; `admin_user_assignments` absent.
- Koin trigger `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap.
- The live `koin_policy_batches` table has a no-delete trigger, but the inspected trigger inventory has no batch INSERT/UPDATE retirement guards.
- The D1 migration, role, Owner, auth-generation, assignment and trigger inspections used SELECT statements only. Returned `rows_written=0`; no DDL/DML was issued.

## 3. API inventory and ownership boundaries

Current-main source inspected: `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

| Surface | Current-main methods/routes | Observed contract |
|---|---|---|
| Public/system | GET `/api/health`, `/api/config`, `/api/market` | Public health/config; market is legacy visual/trading feed, not the Koin Member feed |
| Member auth | POST `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`; GET `/api/auth/me`; GET Google start/callback | Session cookie resolves the user server-side |
| Admin/Owner auth | GET/POST `/api/admin/login`; POST `/api/admin/logout`; GET/POST `/api/owner/login`; POST `/api/owner/logout`; POST `/api/owner/bootstrap` | Separate Admin and Owner cookie namespaces; production Owner is not provisioned |
| Member Koin | GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, `/api/koin/rounds/{uuid}`, `/api/koin/ledger`; POST `/api/koin/rounds` | Member round/account/ledger queries bind to session-derived `user.id`; round creation requires idempotency key |
| Member profile/notifications | PATCH `/api/profile`; POST `/api/profile/password`; GET/POST `/api/notifications` | Notification reads/updates are scoped to session-derived user ID |
| Admin Koin | GET `/api/admin/koin/overview`, `/api/admin/koin/policies`, `/api/admin/koin/accounts/{uuid}`, `/api/admin/koin/audit`; POST `/api/admin/koin/policies/global`, `/api/admin/koin/policies/per-user`, `/api/admin/koin/pause`, `/api/admin/koin/accounts/{uuid}/provision`; GET `/api/admin/koin/batches` | Current-main Admin Koin routes are not Admin–Member assignment-scoped; Owner session is accepted by the current-main Koin Admin session resolver; batches endpoint is retired |
| General Admin | GET `/api/admin/users`, `/api/admin/audit`, `/api/admin/invites`; POST `/api/admin/users/{uuid}/status`, `/api/admin/invites` | Current-main user listing/status paths have no assignment predicate; invite POST is locked |
| Owner | GET/POST `/api/owner/admins`, DELETE `/api/owner/admins/{uuid}`, GET/POST `/api/owner/system`, GET `/api/owner/audit` | Owner-only role checks exist in current-main general Owner router |

Retired API surface:

- `isLegacyFinancialApiRoute()` returns HTTP 410 `LEGACY_FEATURE_DISABLED` for legacy wallet, transaction, deposit, withdrawal, exchange, trading, Admin finance, Owner wallet/activity and legacy Dipay invoice/callback routes.
- `DIPAY_CALLBACK_URL` remains a source constant, but `/api/dipay/callback` is classified as disabled and returns 410. It is not evidence of an active Dipay consumer.

Security/side-effect observations:

- Mutating requests reject cross-origin requests using Origin and Fetch Metadata checks. No explicit CORS allowlist or OPTIONS handler was found in the inspected router.
- Authentication, control login and Owner bootstrap have rate limits. A dedicated Koin endpoint rate limiter was not found in current main.
- Round creation and Koin policy/pause/provision operations use idempotency keys. Candidate Admin claim uses an atomic `INSERT OR IGNORE` assignment plus conditional audit.
- Member GET account/round/detail/ledger and Admin GET overview call `settleDueRounds()`; these GET requests can trigger due-round settlement writes. The scheduled Worker trigger also calls `settleDueRounds()` every minute. External clients must not assume every GET is side-effect-free.
- Exact request/response/error schemas for every endpoint, retry semantics and all external consumer contracts remain BELUM DIKETAHUI.

## 4. External consumers and upstream dependencies

Observed in-repository consumers:

- `src/ui.js` is the known browser client. Its API wrapper calls public/system, auth, Member Koin, profile/notification, Admin and Owner endpoints. It also retains references to some retired legacy routes which now receive 410.
- Worker scheduled execution is an internal consumer of `settleDueRounds()`.
- `src/index.js` calls Google OpenID discovery and Google JWKS endpoints; the OAuth flow uses the configured token endpoint.
- Legacy market data code calls Binance (`data-api.binance.vision`, `api.binance.com`), Kraken (`api.kraken.com`) and CoinGecko (`api.coingecko.com`). This is not a verified implementation of the approved Koin Member four-symbol/five-timeframe feed.

External consumer discovery:

- Cloudflare one-hop architecture returned the custom domain, workers.dev, D1 and cron relationships, but no named service-binding/queue consumer.
- GitHub global search for `biner.my.id` returned only unrelated domain inventory files, not a client integration.
- These checks cannot identify arbitrary third-party HTTP callers, webhook subscribers, mobile builds outside this repository, or API consumers not indexed publicly. **External consumer registry and production request-origin inventory remain BELUM DIKETAHUI.**

## 5. Owner and Admin assignment candidate comparison

PR #170 candidate:

- PR #170 is open, Draft and unmerged at exact HEAD `4b7f0de006789090d0c7df4cf54442cda3c1254f`, base main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Candidate `requireKoinAdminUser()` accepts only Admin session for Koin Admin operations and explicitly denies Owner with `OWNER_ADMIN_OPERATIONS_FORBIDDEN`.
- Candidate `admin_user_assignments` helper validates Admin role and session auth generation, claims a Member atomically, and enforces one active Admin assignment per Member.
- Candidate Admin routes return assigned Members plus an unassigned queue; claim and status operations are constrained to the session-derived Admin and assigned Member. Status changes increment auth generation and revoke Member sessions.
- Candidate PR adds migrations 0035, 0039 and 0040 plus restored-D1 HTTP and rollback compatibility tests. These are candidate-only and not live production contracts.

Formal review and QA:

- PR #170 requested reviewers: 0; formal review submissions: 0; inline review threads: 0.
- Biner CI #3676 / run `51941338508`: SUCCESS, 485 passed, 1 skipped, 0 failed; deploy SKIPPED.
- Snapshot restore #589 / run `51941333244`: SUCCESS, 486/486; production export read-only, restore/migrations only in isolated local D1.
- Candidate QA does not establish independent security approval or production parity.

## 6. Deployment and rollback control inventory

Current-main `.github/workflows/deploy.yml`:

- Production deployment is limited to manual `workflow_dispatch` on `main` and requires `release_authorized=YES`, `approve_d1_migrations=YES`, `approve_worker_deploy=YES`, an exact audit-branch HEAD SHA, backup/restore evidence path, rollback evidence path and change reference.
- The workflow verifies that the submitted SHA equals current `audit/gate0-v11` HEAD and that the referenced decision/evidence files contain exact PASS markers.
- The production job does not reference a GitHub `environment:` protection gate. Main branch API metadata reports `protected=false` with required status checks disabled; repository rulesets API returned an empty list. Thus the YAML inputs are release assertions, not evidence of an independently enforced reviewer approval.
- Current-main deploy job exposes the Cloudflare token at job scope, including the dependency-install step. PR #170 candidate changes this to a non-secret token-presence boolean at job scope and scopes the actual token to Owner preflight, Worker deploy and D1 migration steps; candidate dependency installation receives no token.

Sequence difference:

- Current main applies remote D1 migrations before deploying the Worker.
- PR #170 candidate deploys the schema-aware Worker first, then applies D1 migrations, with the stated intent to prevent v89 from serving the new auth/assignment schema. This sequence is candidate-only and has not been production-accepted.

Rollback compatibility:

- Cloudflare Worker rollback creates a new deployment using the selected Worker version at 100% traffic; associated D1 resources are not reverted by the Worker rollback.
- Candidate test `tests/historic-worker-v89-rollback-compatibility.test.mjs` proves v89 is not safe after migrations 0035/0039: it accepts stale auth-generation sessions and lacks Admin–Member assignment predicates.
- The test rehearses a schema-aware Worker retained before those migrations against an isolated D1 clone after migrations and verifies Owner/Admin/Member and assignment/session-revocation behavior. This is isolated QA evidence, not production rollback approval.
- Production rollback target, retained version availability, and full production rollback rehearsal remain NO-GO.

Official references:
- Cloudflare rollback behavior: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- Cloudflare version/deployment behavior: https://developers.cloudflare.com/workers/versions-and-deployments/
- Wrangler rollback command: https://developers.cloudflare.com/workers/wrangler/commands/workers/
- GitHub deployment required reviewers and environment protection: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments

## 7. Run 533 decision and boundary

**API inventory: PARTIAL.** Current-main route/source ownership was mapped and candidate assignment enforcement was compared. External consumers, full endpoint schemas and production traffic-origin inventory remain BELUM DIKETAHUI.

**Rollback/change-control: PARTIAL / NO-GO.** Candidate isolated rollback evidence passes, but v89 is schema-incompatible after auth/assignment migrations; current main lacks an independently enforced environment reviewer gate and branch protection. Formal independent PR review remains absent.

No public/auth source, production Worker, D1 schema/data, balance, ledger, round, settlement, user, Owner, secret, binding, domain, route or traffic was changed. Production D1 inspection was SELECT-only; returned rows_written=0. No DDL, DML, migration, provisioning or deployment was performed.

**Next exact task:** `G0-534-EXTERNAL-API-CONTRACTS-AND-ROUTE-LEVEL-OWNER-ASSIGNMENT-REGRESSION-001` — close exact endpoint response/error schemas and test every Admin/Owner/Koin route against Admin A/B and Owner/Member synthetic identities in isolated restored D1; separately record which external consumer facts remain unavailable.


## 8. Seven-day Worker-specific request-origin and route telemetry

Cloudflare Workers Observability was queried for dataset `cloudflare-workers`, filtered by `$workers.scriptName = biner`, from 2026-12-19T14:33:20Z through 2026-12-26T14:33:20Z. All telemetry queries used `dry=true`; results were not persisted. Only aggregate origin, route, method and response-status values were inspected.

### Observed request origins

- Origin header values on Worker `biner`: `https://biner.my.id` and `https://evil-pulsar.invalid`.
- `https://biner.my.id`: `POST /api/admin/login` returned 429 86 times and 401 34 times; `POST /api/auth/register` returned 409 twice and 201 once.
- `https://evil-pulsar.invalid`: one `GET /` returned 200; no API path was observed for this origin.
- Origin is a caller-supplied request header, not caller authentication.

### Cloudflare Worker subrequest origins

- `cloudflare-browser-rendering-085.workers.dev`: `HEAD /` 200 ×3; `GET /sitemap.xml` 404 ×2; `GET /robots.txt` 404 ×2.
- `favindex.workers.dev`: `GET /` 200 ×1; `GET /brand/biner-favicon.webp` 200 ×1.
- `alexandruparaschiv27.workers.dev`: `GET /` 200 ×1.
- No `/api/*` path was returned for these three CF-Worker origins in the seven-day aggregate. The observed requests are public root/static asset requests, not evidence of external API consumers.

### Public secret-file and debug-path probes

The same Worker-specific seven-day aggregate showed direct probes for `/.env`, `/.env.production`, `/.env.local`, `/.git/config`, `/.git/HEAD`, `/.aws/credentials`, `/backend/.env`, `/auth.json`, `/credentials.json`, `/docker-compose.yml` and `/config/secrets.yml` returning 404. Encoded traversal variants observed in the telemetry also returned 404. `/api/.env` returned 401 ×3 and 404 ×1; `/api/env` returned 401 ×1; `/api/debug/env` returned 401 ×1. No 200 response was returned for the selected secret-file/debug paths.

### Consumer inventory conclusion

No third-party API route consumer was observed through the seven-day Worker-specific Origin or CF-Worker telemetry. Third-party server-to-server clients that omit both headers, traffic outside the retained telemetry window, and external systems not routed through this Worker remain **BELUM DIKETAHUI**. The earlier account-wide telemetry values were intentionally excluded from the BINER conclusion because they included other Workers in the same Cloudflare account.


## 9. Deployed Worker v89 source verification

Cloudflare API read-only retrieval was performed for the exact active deployment and version:

- Deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` reports version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100% traffic.
- Version number 89; created 2026-12-15T04:30:15.055542Z; source `wrangler`; handlers `fetch` and `scheduled`; script ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Binding metadata (names/types only): `DB` D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` secret_text. No Owner credential/bootstrap binding name is present. No secret values were requested or returned.
- Read-only deployed content retrieval returned 2,570,868 bytes with `index.js` and `index.js.map`.
- Deployed bundle contains the legacy `DIPAY_CALLBACK_URL` constant and classifies `/api/dipay/callback` as disabled; it contains `owner_guard`, but no `auth_epoch` or `admin_user_assignments` reference.
- Deployed bundle stake constant is `MAX_ROUND_STAKE_CENTS = 1e5 * 100` (100,000.00 Koin), confirming the live cap mismatch.
- The deployed bundle is therefore not the schema-aware PR #170 candidate. It remains the active v89 runtime and is not a safe rollback target after auth-generation/assignment migrations 0035/0039.

This directly verifies the active production source state; it does not rely on current-main source as a substitute for deployment evidence.
