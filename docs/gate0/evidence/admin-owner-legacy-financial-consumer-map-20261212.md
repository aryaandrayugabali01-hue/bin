# Admin/Owner Legacy Financial Route and Consumer Map

**Task ID:** G0-NONCASH-BOUNDARY-052  
**Captured:** 2026-12-12T17:29:36+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Current main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Source blobs:** `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`.

## 1. Scope and method

This is a read-only source/UI/telemetry inventory. Main source route handlers were inspected around `src/index.js:1492–2009`; Admin/Owner UI consumers around `src/ui.js:4241–4609` and delegated actions around `src/ui.js:4866–4946`. Cloudflare Workers Observability queries used aggregate-only calculations over the seven-day window **2026-12-05 17:29:36 WIB through 2026-12-12 17:29:36 WIB**. Queries used `dry:true`; no raw request headers, cookies, IPs, user agents, request bodies, identities, or personal records were retrieved or retained.

## 2. Route-to-UI consumer matrix

All Admin namespace routes pass through the Admin session cookie and `requireRole(user,['admin'])` at `src/index.js:1506–1507`. Owner namespace routes pass through the distinct Owner session cookie and Owner role gate. The bootstrap route is a separate known routing defect and is tracked under G0-OWNER-BOOTSTRAP-050.

| Current-main route | Role / target source | In-repository UI consumer | Legacy effect / classification |
|---|---|---|---|
| `GET /api/admin/deposits` | Admin session | `adminView()` | Lists legacy deposit requests |
| `GET /api/admin/deposits/:id/proof` | Admin session; ID from path | Admin `data-proof` click action | Reads approved deposit proof |
| `POST /api/admin/deposits/:id/approve` / `reject` | Admin session; request ID from path and target row loaded server-side | Admin `data-review` action | Approval credits legacy wallet and writes ledger/audit; rejection closes pending request |
| `GET /api/admin/withdrawals` | Admin session | `adminView()` | Lists legacy withdrawal requests |
| `GET /api/admin/withdrawals/:id/proof` | Admin session; ID from path | Admin `data-withdrawal-proof` action | Reads payout proof |
| `POST /api/admin/withdrawals/:id/proof` | Admin session; ID from form/path | Admin proof-upload form | Stores proof for approved legacy withdrawal |
| `POST /api/admin/withdrawals/:id/approve` / `reject` | Admin session; request ID from path and target row loaded server-side | Admin `data-review` action | Changes legacy wallet lock/available balance and ledger |
| `GET /api/admin/trades` | Admin session | `adminView()`, `refreshAdminTrades()` | Lists OPEN legacy economic-asset positions |
| `POST /api/admin/trades/:id/settle` | Admin session; target `position.user_id` loaded from DB row selected by position ID; body carries P/L and note | Admin settlement form | Manual USDT P/L settlement, wallet/ledger/notification/audit batch; not a Koin outcome |
| `GET /api/admin/positions` | Admin session | `adminView()` | Reads legacy position monitoring |
| `POST /api/admin/wallet/adjust` | Admin session; `userId` is selected by Admin in request body | Admin adjustment form | Legacy economic wallet/ledger mutation. Current main does not visibly enforce target role in this handler; PR #40 candidate adds target role validation and a repeated role predicate inside the atomic update |
| `GET /api/admin/overview`, `users`, `accounts`, `invites`, `mous` | Admin session | `adminView()` | Admin dashboard/account/MOU reads; not Koin policy APIs |
| `POST /api/admin/users/:id/status` | Admin session; target ID from path, server lookup rejects self and non-User roles | Admin status action | Account status control; not a financial route |
| `GET /api/owner/wallets` | Owner session; global legacy wallet/ledger view | No literal caller found in current `src/ui.js` | Orphaned in-repo UI dependency at this source revision; external consumer BELUM DIKETAHUI |
| `GET /api/owner/activity` | Owner session | `ownerView()` filters/pagination | Global approved legacy deposit/withdrawal activity |
| `GET /api/owner/deposits/:id/proof`, `GET /api/owner/withdrawals/:id/proof` | Owner session; ID from path | Owner proof buttons and modal | Reads approved legacy transaction proof |
| `GET /api/owner/system`, `POST /api/owner/system` | Owner session | `ownerView()`, Owner system form | Legacy whole-system pause/resume with reason/audit; not Admin Winrate GLOBAL policy |
| `GET /api/owner/admins`, `POST /api/owner/admins`, `DELETE /api/owner/admins/:id` | Owner session; target Admin ID from path | `ownerView()`, create/delete Admin controls | Admin account management |
| `GET /api/admin/audit`, `GET /api/owner/audit` | Admin / Owner session respectively | No literal API caller found in current `src/ui.js` | Route exists; UI consumer or external dependency BELUM DIKETAHUI |

The Admin page fetches `/api/admin/overview`, `deposits`, `withdrawals`, `users`, `positions`, `trades`, `accounts`, `invites`, and `mous` in `adminView()`. Delegated UI handlers invoke deposit/withdrawal review, proof reads/uploads, wallet adjustment, and trade settlement. The Owner page fetches `/api/owner/activity`, `/api/owner/system`, and `/api/owner/admins`; it invokes Owner proof reads, global pause/resume, and Admin create/delete.

## 3. Seven-day aggregate telemetry

Cloudflare Workers Observability dataset `cloudflare-workers`, filtered to script `biner`; all queries were dry/aggregate-only.

- Path+method aggregation returned **112 events across 18 Admin/Owner path-method groups**. This includes GET requests to `/api/admin/login` and `/api/owner/login`; the current source login handlers are POST, so these GETs are not evidence of successful Admin/Owner API use.
- Referer aggregation classified **88 events with Referer host `biner.my.id`** and **24 events without a Referer**.
- Every one of the **24 no-Referer events returned HTTP 401**. They included Admin/Owner overview, user, position, activity, system, deposit/withdrawal, and MOU reads. No successful no-Referer Admin/Owner request was observed in this seven-day sample.
- The Referer-present Admin dashboard reads observed successful HTTP 200 responses for overview, deposits, withdrawals, trades, MOU, users, positions, accounts, and invites. The observed Owner activity/system reads had Referer host `biner.my.id`.
- The grouped Origin value query returned only the explicit Origin `https://biner.my.id` for a POST to `/api/admin/login`; no external Origin value was observed. Header-field absence/empty classification does not prove that no external or server-to-server caller exists.
- Worker architecture and `wrangler.jsonc` show the existing custom-domain/workers.dev entry and D1 binding, with no named incoming service binding or queue. This cannot identify arbitrary HTTP callers.
- The browser API helper uses relative same-origin paths with `credentials:'include'`. No cross-origin API consumer is declared in the source/configuration inspected.

**Interpretation:** observed successful Admin dashboard reads are consistent with the bundled same-origin Admin UI. The no-Referer calls were unauthorized (401) in this window and do not establish a successful server-to-server consumer. Private/non-GitHub integrations, undocumented clients, and future callers remain **BELUM DIKETAHUI**.

## 4. Current candidate scope

PR #41 head `f82516c6fade3c0f99d3bb12514dc0b16cdfc537` remains OPEN/unmerged/undeployed. Its changed-file patches contain no changed `/api/admin/*` or `/api/owner/*` route declarations. It blocks legacy money/asset routes for Member role only and does not retire Admin/Owner legacy control routes. GitHub Actions Biner CI #566 succeeded: `npm run check` PASS; `npm test` 348/348 PASS.

PR #40 remains OPEN/draft/unmerged/undeployed. Its candidate adds a target-role check to Admin wallet adjustment and preserves the role predicate in the atomic wallet update. Production main remains unchanged.

## 5. Fresh read-only production D1 snapshot

D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`:

- 19 application tables; 22 applied migrations.
- Users by role: Admin 1, Member/User 3; no Owner role row.
- `owner_guard`: 0 rows.
- `wallets`: 18 rows; `ledger`: 0 rows.
- `deposit_requests`, `withdrawal_requests`, and `positions`: 0 rows in the grouped status queries.
- Every D1 Studio query reported `rowsWritten=0`; `changed_db=false`.

No personal rows or secret values were read.

## 6. Decision

- **Completed:** current-main Admin/Owner financial route inventory and in-repository UI consumer mapping; seven-day aggregate caller/status attribution; fresh read-only D1 aggregate snapshot.
- **Still BELUM DIKETAHUI:** external private/non-GitHub consumers, any successful server-to-server/no-Referer caller outside this sample, dashboard-level edge CORS/transforms, and consumers of Owner wallets/Admin audit/Owner audit routes.
- **Safety decision:** do not silently retire Admin/Owner routes on this evidence alone. They are legacy economic-asset controls, not Koin services. Their existence prevents claiming that the whole current application is Koin-only; however, they are separately role-gated and are not exposed by the Member-only PR #41 candidate.
- **Gate 0:** NO-GO. No main source, public/auth page, Worker, D1 schema/data, balance, ledger, round, settlement, user, session, or secret was changed.
