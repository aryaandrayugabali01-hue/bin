# G0-API-ROUTE-INVENTORY-096 — Worker API route and contract reconciliation

**Audit timestamp:** 2026-12-13T01:26:55+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Source branch:** main  
**Source commit:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source blobs:** src/index.js 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js 69928dc7dc539207d15e042b90d11c15574256d0; src/mou-template.js d2d9c9a76749d58d5f04aab6c5924144733cbbe1.  
**Deployed identity refresh:** Worker biner v65, version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, 100% traffic. Domain biner.my.id.  
**D1:** binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## 1. Method and count reconciliation

A fresh source scan covered routeApi dispatch from src/index.js lines 908–2016. The inventory resolves to:

- 58 normalized route templates.
- 66 route-handler branches in source (GET/POST variants on the same template remain separate branches).
- 68 concrete method/action variants after expanding the two approve/reject path expressions.
- One compatibility rewrite: POST /api/trade/open is normalized to POST /api/trading/open before dispatch. It is not a second handler.
- One shared Admin/Owner namespace role gate applies before the respective handlers. It is not a standalone business endpoint.

This count supersedes earlier shorthand route-pattern counts where the normalization method was not stated.

## 2. Response and dispatch conventions

- json() serializes the endpoint-specific success object, sets application/json and Cache-Control: no-store, then applies the shared response headers.
- fail() returns { ok: false, error: { code, message } } with the supplied HTTP status. Error codes are not centrally enumerated in an OpenAPI document.
- readJson() parses request JSON and maps malformed JSON to HTTP 400. The current main implementation does not impose a shared streaming body-size limit in this helper; the body-limit implementation in PR #42 is candidate-only and not deployed.
- Most unsupported path/method combinations fall through to HTTP 404 / NOT_FOUND. Dipay callback explicitly returns HTTP 405 for non-POST. The legacy position-close POST is intentionally rejected with HTTP 403 / ADMIN_SETTLEMENT_REQUIRED.
- No OPTIONS handler, Access-Control-Allow-* header, explicit Origin/Referer/CSRF-token validation, or general API rate limiter was found in current main. Existing limits are 8 failed auth attempts per 900 seconds and 30 trade-open attempts per user per 60 seconds.
- State-changing legacy operations that call beginIdempotency() require Idempotency-Key (16–128 characters), bind the key to the authenticated actor/operation/request hash, replay completed responses, reject key/payload conflicts, and return an in-progress conflict for PROCESSING. The separate PROCESSING ticket has no verified stale-lease recovery.

## 3. Public, OAuth and authentication route matrix

| Route template | Method(s) | Gate / identity | Request or query contract | Success response / behavior |
|---|---|---|---|---|
| /api/dipay/callback | POST | Public provider callback; HMAC-SHA256 | Raw JSON event and sandbox flag; X-Dipay-Signature; invoice identity/ref/amount/total fields for invoice.paid | Test/ignored/received acknowledgement or invoice settlement result. Sandbox path is verified in isolated local D1 on PR #41; live credit path was not executed. |
| /api/auth/google/start | GET | Public OAuth start | Browser redirect; server generates state, nonce and PKCE context | Redirect to Google authorization endpoint. |
| /api/auth/google/callback | GET | Public OAuth callback | OAuth code/state query | Validated identity, session cookie and redirect; exact browser redirect variants are source-defined. |
| /api/public/mous/:uuid/sign | POST | Public bearer-link workflow; no session | signatureDataUrl, investorName, investorPhone, investorAddress, investmentAmount, tenor | {ok,id,status:'SIGNED',signedAt}; validates pending MOU and signature image. |
| /api/health | GET | Public | None | ok, service, database, mode, realExecution, integrations. |
| /api/config | GET | Public | None | brand, app, assets, leverage options, sandbox, realExecution and integration readiness. |
| /api/market | GET | Public | rates=exchange OR symbol and interval query | Exchange-rate data, symbol market data, or public market snapshot; response shape varies by branch. |
| /api/auth/register | POST | Public; auth-attempt limiter | phone, email, password, displayName | 201 with user identity and Member session cookie; duplicate phone/email return 409. |
| /api/auth/login | POST | Public; auth-attempt limiter | identifier or email/phone plus password | 200 with user identity and Member session cookie; invalid credentials return 401. |
| /api/auth/logout | POST | Cookie-based logout | biner_session cookie; no JSON body | Deletes matching session when present, writes logout audit when actor resolves, clears cookie; returns {ok:true}. |
| /api/auth/me | GET | Member cookie lookup | None | {ok:true,user} or 401 UNAUTHENTICATED. |
| /api/admin/login | GET, POST | GET checks biner_admin_session; POST dedicated Admin login | POST username/password | GET authenticated user or 401; POST uses controlLogin and issues Admin cookie. |
| /api/admin/logout | POST | biner_admin_session cookie | No JSON body | Deletes matching session, audits when actor resolves, clears Admin cookie. |
| /api/owner/login | GET, POST | GET checks biner_owner_session; POST dedicated Owner login | POST username/password | GET authenticated user or 401; POST uses controlLogin and issues Owner cookie. |
| /api/owner/logout | POST | biner_owner_session cookie | No JSON body | Deletes matching session, audits when actor resolves, clears Owner cookie. |

## 4. Authenticated Member route matrix

The shared protected-route block selects biner_session for non-Admin/non-Owner paths and calls requireUser(). The resolved session user is obtained from the server-side sessions table; inspected Member queries bind user.id. This proves identity derivation for the routes inspected, but current main does not apply a generic role='user' guard to every biner_session route.

| Route template | Method(s) | Gate / ownership | Request or query contract | Success response / behavior |
|---|---|---|---|---|
| /api/dipay/invoices | POST | Member session; session user owns invoice | amount, feeBy, qrisType, referenceNote, optional first bank/account details; Idempotency-Key | 201 invoice object including id, invoiceId, ref, status, amount, total, fee/net, QRIS/pay URL, expiresAt, sandbox and walletCredited:false. Current Worker lacks Dipay keys, so production provider creation is not configured. |
| /api/dipay/invoices/:uuid/status | GET | Member session; SELECT matches invoice id AND user.id | UUID path parameter | {ok:true,invoice}; non-owned/nonexistent invoice returns 404. |
| /api/profile | PATCH | Member session; own user row | name | {ok:true,display_name}. |
| /api/profile/password | POST | Member session; own user row | currentPassword, newPassword | Verifies current password, revokes prior sessions, creates replacement session and returns {ok:true} with cookie. |
| /api/wallet | GET | Member session; wallet query uses user.id | None | wallets, totalIdr, valuationComplete, valuationSource, marketSource, marketAvailable and exchangeRateSource. Legacy economic-wallet API; not Koin. |
| /api/transactions | GET | Member session; each ledger/deposit/withdrawal/exchange/position query uses user.id | None | {ok:true,transactions}; aggregated legacy transaction history. |
| /api/mous | GET | Member session plus explicit role='user' | None | {ok:true,documents}. |
| /api/mous/:id/sign | POST | Member session plus explicit role='user'; SQL binds MOU id and user.id | signatureDataUrl | {ok:true,id,status:'SIGNED',signedAt}; conditional update rejects replay/non-pending state. |
| /api/notifications | GET, POST | Member session; notification SQL filters user.id | GET unread and limit; POST markAllRead or notificationId | GET items/unreadCount; POST marked/count or notificationId/marked. |
| /api/deposits | POST | Member session; user.id from session | asset, amount, method, proofDataUrl, referenceNote, optional bank/accountNumber/accountName; Idempotency-Key for balance-changing path | 201 legacy deposit request. This is an economic/cash route, not Koin. |
| /api/withdrawals | POST | Member session; user.id from session; destination assembled from own bound bank account | asset, amount; Idempotency-Key | 201 legacy withdrawal request and locked-balance workflow. |
| /api/exchange | POST | Member session; user.id from session | fromAsset, toAsset, amount; Idempotency-Key | Exchange result; legacy IDR/asset conversion path. |
| /api/trading/positions | GET | Member session; SQL filters user.id | None | {ok:true,positions} for the session user. |
| /api/trading/open (alias /api/trade/open) | POST | Member session; trade-open limiter and idempotency | symbol, side or direction, quantity, multiplier, optional expectedPrice/expectedMargin; Idempotency-Key | 201 legacy asset position. Rate limit is 30/user/60s. |
| /api/trading/positions/:id/close | POST | Member session | Position UUID in path; body does not settle | Always returns 403 ADMIN_SETTLEMENT_REQUIRED; Admin handles legacy settlement. |

## 5. Admin route matrix

All /api/admin/* requests use biner_admin_session and pass the Admin role gate before route dispatch. Admin routes are privileged global operations; a path resource ID is not a Member self-service ownership check.

| Route template | Method(s) | Request or query contract | Success response / behavior |
|---|---|---|---|
| /api/admin/trades | GET | None | {ok:true,trades} for OPEN legacy positions. |
| /api/admin/trades/:id/settle | POST | profitLoss, optional note, Idempotency-Key; position target is loaded from path ID in D1 | Legacy settlement result; D1 batch writes position/wallet/ledger/notification/idempotency/audit. |
| /api/admin/mous | GET, POST | POST documentNumber optional | GET documents; POST creates public-signature MOU and returns id/status/documentNumber/bodyHash/shareUrl. |
| /api/admin/mous/:id | GET | MOU UUID | {ok:true,document}; Admin-global lookup joins its user record. |
| /api/admin/mous/:id/acknowledge | POST | MOU UUID; no additional body required | {ok:true,id,status:'SIGNED',adminAcknowledgedAt}. |
| /api/admin/overview | GET | None | {ok:true,stats}. |
| /api/admin/accounts | GET | None | {ok:true,accounts}. |
| /api/admin/users | GET | None | {ok:true,users}. |
| /api/admin/deposits | GET | None | {ok:true,deposits}; includes formatted amount and proofAvailable. |
| /api/admin/deposits/:id/proof | GET | Deposit UUID | {ok:true,proofDataUrl} or 404. |
| /api/admin/withdrawals | GET | None | {ok:true,withdrawals}; includes formatted amount and proofAvailable. |
| /api/admin/withdrawals/:id/proof | GET, POST | POST proofDataUrl; GET withdrawal UUID | POST attaches proof only to approved withdrawal; GET returns status and proofDataUrl. |
| /api/admin/deposits/:id/(approve|reject) | POST | Optional note; Idempotency-Key on approval path | {ok:true,status}; Dipay-managed invoices reject manual approval with 409 DIPAY_MANAGED_DEPOSIT. |
| /api/admin/withdrawals/:id/(approve|reject) | POST | Optional note; Idempotency-Key on balance mutation | {ok:true,status,note}; bank payout remains manual. |
| /api/admin/positions | GET | None | {ok:true,positions}. |
| /api/admin/wallet/adjust | POST | userId, asset, amount, direction ADD/SUBTRACT, note; Idempotency-Key | Legacy wallet/ledger adjustment result. Main uses body userId as Admin-selected target and does not visibly enforce target role='user' in the in-batch update; PR #40 candidate adds this check. Must not be reused for Koin. |
| /api/admin/users/:id/status | POST | status ACTIVE or FROZEN | Updates only a target whose role is user; rejects self and Admin/Owner targets; returns status/changed. |
| /api/admin/invites | GET, POST | GET no body; POST no accepted body | GET returns historical invite data and locked flags; POST returns 403 INVITATION_WHITELIST_LOCKED. |
| /api/admin/audit | GET | None | {ok:true,logs}; current Admin's own activity plus Admin actor entries. |

## 6. Owner route matrix

All /api/owner/* requests select biner_owner_session and require role='owner'. Owner data is intentionally global, not scoped to the Member making a request.

| Route template | Method(s) | Request or query contract | Success response / behavior |
|---|---|---|---|
| /api/owner/bootstrap | POST | bootstrapKey; current main selects Owner cookie before reaching this handler | Intended promotion response is {ok:true,role:'owner',message}; normal Member cookie cannot reach the route in current main. BINER_BOOTSTRAP_KEY is absent in deployed Worker; handler is not production-ready. PR #40 candidate fixes exact bootstrap session routing, atomic guard/audit/session and separate Owner cookie; still draft/unmerged. |
| /api/owner/wallets | GET | None | Global legacy wallet rows and reconciliation summary. |
| /api/owner/activity | GET | type, limit, offset, from, to, search | Global deposit/withdrawal activity plus summary. |
| /api/owner/deposits/:id/proof | GET | Approved deposit UUID | {ok:true,status,proofDataUrl}; Owner view is audited. |
| /api/owner/withdrawals/:id/proof | GET | Approved withdrawal UUID | {ok:true,status,uploadedAt,proofDataUrl}; Owner view is audited. |
| /api/owner/admins | GET, POST | POST username (3–40 allowed characters) and password (10–128) | GET Admin list; POST creates Admin and returns id/username/status/createdAt. |
| /api/owner/admins/:id | DELETE | Admin UUID | Closes an Admin account, removes sessions and protects the last active Admin. |
| /api/owner/system | GET, POST | POST paused and reason (minimum 5 chars when pausing) | GET/POST system pause state and audit metadata. This is legacy global pause, not Koin Winrate GLOBAL policy. |
| /api/owner/audit | GET | None | {ok:true,logs}; global Owner audit view. |

## 7. Session ownership, roles and resource-ID findings

1. requireUser() resolves the selected session cookie by hashing the token and joining sessions.user_id to users. It rejects missing/expired sessions and inactive users. Member-owned queries inspected bind the server-derived user.id.
2. Current main has no common role='user' guard after requireUser() for every biner_session route. Specific MOU routes do call requireRole(user,['user']); other Member endpoints do not. Synthetic current-main reproduction in prior evidence showed an Admin token copied into biner_session could reach GET /api/wallet (HTTP 200). PR #40 adds a common Member-role guard and regression coverage; it remains draft/unmerged.
3. Admin/Owner path prefixes select distinct cookies and a common role gate. Admin/Owner global path IDs are authorized by the privileged role, not by Member ownership.
4. Admin wallet adjustment accepts a target userId in the body. Main does not visibly constrain the target role inside the atomic update. PR #40 candidate adds an in-batch role='user' predicate and race test.
5. Admin trade settlement loads position.user_id from the database row selected by path ID; the client body does not supply a target user_id.
6. Public MOU signing is a bearer-link workflow keyed by UUID and pending-state check; it has no authenticated session. This is a separate public consumer contract.
7. Koin account/balance/round/log/ledger/statistics/Winrate APIs do not exist in current main. Koin owner isolation cannot yet be runtime-tested.

## 8. External consumers and integrations

**Verified in repository/source:**
- The Member/Admin/Owner SPA in src/ui.js uses a same-origin API helper with credentials:'include' and JSON requests. It calls the auth, profile, wallet, transactions, MOU, notification, deposit/withdrawal, Dipay, exchange, market and trading routes.
- The public MOU page uses src/mou-template.js and POSTs /api/public/mous/:uuid/sign with same-origin credentials.
- Google OAuth browser redirects call the Google authorization, token and JWKS endpoints, then return to /api/auth/google/callback.
- Dipay is the only explicit server-to-server webhook integration found in the Worker source: POST /api/dipay/callback, HMAC-SHA256 over raw request body using DIPAY_API_KEY or DIPAY_SANDBOX_API_KEY.
- Worker market-data code references Kraken, Binance and CoinGecko provider paths. These are outbound data providers, not proof of external clients calling Biner's API.
- Cloudflare Worker architecture shows the existing custom domain/workers.dev entry points and no named incoming service binding or queue caller.

**Still BELUM DIKETAHUI:**
- Whether the Dipay provider dashboard currently registers the production callback URL; active Worker v65 has no Dipay key bindings and production D1 has zero Dipay invoices in the latest recorded aggregate snapshot.
- Identity/contracts of arbitrary private, mobile, server-to-server or third-party HTTP clients. GitHub code search and Worker configuration/telemetry cannot prove their absence.
- Full external consumer inventory for Owner-only global wallet/activity/audit and orphaned Admin/Owner routes.
- Complete live request/response schema for every route. This is a source-derived contract matrix, not a published OpenAPI schema or a full authenticated live contract test.

## 9. D1 and runtime evidence for this run

A read-only Cloudflare D1 query selected sqlite_master rows for table/view/trigger DDL on biner-db. Result metadata: rows_read=118, rows_written=0, changes=0, changed_db=false, size_after=319488 bytes, served_by_region=APAC. It returned 18 application tables, d1_migrations, and platform/internal sqlite_sequence and _cf_KV objects. The existing migration table has 22 applied entries per the latest recorded baseline; no Koin wallet/ledger/round/policy/batch table appears in this schema inventory.

No DDL/DML, migration, authenticated mutation, public/auth page edit, Worker deployment, D1 data/schema change, balance/ledger/round/settlement/user/session/secret change was performed.

## 10. Decision

- **Source-level route/method inventory:** COMPLETE for current main at the stated commit.
- **Request/response contracts:** PARTIAL; key fields and success/error shapes are mapped, but full typed schemas and all live variants remain BELUM DIKETAHUI.
- **Session-derived Member owner:** VERIFIED for inspected Member-owned queries; generic Member role guard is NOT VERIFIED and has a source-proven gap.
- **Admin/Owner enforcement:** PARTIAL; namespace role gates exist, but bootstrap and Admin wallet target-role gaps remain candidate-only fixes.
- **External consumers:** PARTIAL; in-repository clients and named integrations mapped, arbitrary external clients/provider dashboard registration remain BELUM DIKETAHUI.
- **API security and live positive-path coverage:** PARTIAL; CORS/CSRF/OPTIONS, broad rate limiting, body ceiling on main, Dipay production configuration and all route runtime contracts are not complete.

**API inventory acceptance:** PARTIAL / NO-GO.  
**Overall Gate 0:** NO-GO. Functional Koin round/ledger/schema/data changes remain blocked by the unresolved critical items above.


## Deployment architecture recheck — 2026-12-13T01:31:05+07:00

Cloudflare Workers architecture GET completed at 2026-12-12T18:31:05.512Z. It reconfirmed Worker biner v65 at 100% traffic, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, the DB binding to biner-db, and the existing domain. Discovery coverage reported complete for deployed bindings, routes, queues, incoming services and deployment; no named incoming service binding or queue caller was returned. This is configuration discovery, not proof that arbitrary external HTTP callers do not exist.
