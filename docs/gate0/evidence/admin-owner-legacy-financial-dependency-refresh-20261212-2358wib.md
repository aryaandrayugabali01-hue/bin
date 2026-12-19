# Admin/Owner legacy financial dependency refresh — Gate 0

**Task:** G0-ADMIN-OWNER-LEGACY-FINANCIAL-DEPENDENCY-081  
**Captured:** 2026-12-12T23:58:33+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Source blobs:** `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`.

## 1. Seven-day aggregate telemetry refresh

Cloudflare Workers Observability `cloudflare-workers` dataset, script filter `biner`, read-only `dry:true` calculations. Window: **2026-12-05T23:53:11+07:00 through 2026-12-12T23:53:11+07:00**.

The aggregate grouped path, method, HTTP status, Origin host and Referer host. Only **one Admin/Owner path group** appeared in the refreshed window:

| Path | Method | Status | Origin host | Referer host | Events |
|---|---|---:|---|---|---:|
| `/api/admin/login` | POST | 200 | `https://biner.my.id` | `https://biner.my.id` | 1 |

No Admin/Owner deposits, withdrawals, wallet adjustment, trades/settlement, activity, proof, system, admins or audit API request was observed in this refreshed seven-day window.

The previous 2026-12-12T23:27 WIB snapshot had one same-origin Admin login and 24 no-Origin/no-Referer Admin/Owner GET probes, all HTTP 401. Those 24 probes are not present in the newer rolling window. This is a windowed observation, not proof that private/server-to-server callers do not exist.

No raw IP, cookie, user-agent, request body, account identifier or personal record was retrieved or retained. Referer values were reduced to host only in the output.

## 2. Existing route-to-UI dependency map revalidated

The source-backed map in `admin-owner-legacy-financial-consumer-map-20261212.md` remains consistent with current main:

- Admin UI still consumes legacy deposit/withdrawal listing and review/proof routes, position/trade listing, manual trade settlement, and wallet adjustment.
- Owner UI still consumes activity, system pause/resume, Admin account management and approved proof routes.
- `GET /api/owner/wallets`, `GET /api/admin/audit` and `GET /api/owner/audit` have no literal caller found in current `src/ui.js`; external consumers remain BELUM DIKETAHUI.
- PR #41 head `f82516c6fade3c0f99d3bb12514dc0b16cdfc537` remains open/unmerged; it blocks legacy money/asset routes for Member role only and does not change Admin/Owner route declarations.
- PR #40 head `4e220dcfe4f833aff251d85e1e4a97a3fc6521c4` remains draft/open/unmerged; it adds a target-role predicate to the Admin wallet adjustment candidate but is not deployed.

## 3. Fresh production D1 aggregate

Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`:

- 19 application tables; 22 applied migrations.
- Wallet rows: 18, across six legacy asset labels (three rows each). Aggregate available and locked units are zero for every asset; nonzero-wallet count is zero.
- Ledger rows: 0.
- Deposit requests: 0.
- Withdrawal requests: 0.
- Positions: 0.
- User notifications: 0.
- Audit rows: 10.
- Owner role rows: 0; `owner_guard=0`; active Owner=0.

All database reads were SELECT-only. D1 Studio reported `rows_written=0`; `changed_db=false`.

## 4. Dependency decision

**Current observed use:** one same-origin Admin login only in the refreshed seven-day window; no successful Admin/Owner financial API use observed. Legacy wallet balances, ledger, deposits, withdrawals and positions are currently empty/zero in production.

**Still BELUM DIKETAHUI:** private/non-GitHub or server-to-server consumers outside this telemetry window; ownership of the orphaned Owner wallets and Admin/Owner audit endpoints; whether Admin/Owner financial UI is required for a separate legacy operational purpose.

The routes remain role-gated and separate from the Member-only non-cash boundary candidate, but they still exist in production source. The low/zero observed use is not enough to silently retire them. No route, source, Worker, D1, user, role, session, balance, ledger, settlement, secret or deployment was changed.

**Result:** dependency inventory refreshed; Gate 0 remains **NO-GO** until the legacy financial boundary and remaining release blockers are resolved.

**Next exact task:** `G0-ADMIN-WALLET-ADJUSTMENT-TARGET-ROLE-082` — validate the PR #40 Admin wallet-adjustment target-role predicate against real Wrangler local D1, including attempts to target an Admin/Owner account and proof of zero mutation; keep production read-only.
