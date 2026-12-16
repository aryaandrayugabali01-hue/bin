# Gate 0 Evidence — current-main API route/method manifest

**Task:** `G0-API-ROUTE-METHOD-MANIFEST-125`  
**Captured:** 2026-12-13T04:10:00+07:00 (Asia/Jakarta)  
**Source:** main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`, 2,096 lines.

This manifest is source-derived from `routeApi()`. It is not a live HTTP smoke. Role/session categories describe the code path; public capability and provider callbacks are called out separately.

## Public, identity and provider routes

| Method | Route | Session / control | Source |
|---|---|---|---:|
| POST | `/api/dipay/callback` | Public provider callback; Dipay HMAC + invoice binding | 911, 767–790 |
| GET | `/api/auth/google/start` | Public OAuth start | 913 |
| GET | `/api/auth/google/callback` | Public OAuth callback | 917 |
| POST | `/api/public/mous/{uuid}/sign` | Public capability link; one-time pending-state check | 921–957 |
| GET | `/api/health` | Public | 963 |
| GET | `/api/config` | Public | 967 |
| GET | `/api/market` | Public cached market data | 970 |
| POST | `/api/auth/register` | Public; IP/role auth lockout | 991 |
| POST | `/api/auth/login` | Public; IP/role auth lockout | 1033 |
| POST | `/api/auth/logout` | Member cookie | 1056 |
| GET | `/api/auth/me` | Member cookie | 1063 |
| GET/POST | `/api/admin/login` | Admin cookie status / credential login | 1067, 1071 |
| POST | `/api/admin/logout` | Admin cookie | 1072 |
| GET/POST | `/api/owner/login` | Owner cookie status / credential login | 1079, 1083 |
| POST | `/api/owner/logout` | Owner cookie | 1084 |
| POST | `/api/owner/bootstrap` | Current main selects Owner cookie; bootstrap handler expects first Member identity. Misrouted on main. | 1092, 1492–1503 |

## Member-session routes

After session selection, non-admin/non-owner paths use `biner_session`.

| Method | Route | Owner enforcement | Source |
|---|---|---|---:|
| POST | `/api/dipay/invoices` | Member session user | 1095 |
| GET | `/api/dipay/invoices/{uuid}/status` | invoice + `user.id` | 1099–1110 |
| PATCH | `/api/profile` | update `user.id` only | 1111–1117 |
| POST | `/api/profile/password` | password/session updates for `user.id` | 1119 |
| GET | `/api/wallet` | wallets filtered by `user.id` | 1132 |
| GET | `/api/transactions` | ledger filtered by `user.id` | 1170 |
| GET | `/api/mous` | Member-owned MOU | 1229 |
| POST | `/api/mous/{id}/sign` | Member-owned MOU | 1236 |
| GET | `/api/notifications` | notifications filtered by `user.id` | 1257 |
| POST | `/api/notifications` | read state filtered by `user.id` | 1272 |
| POST | `/api/deposits` | Member wallet/deposit | 1288 |
| POST | `/api/withdrawals` | Member wallet/withdrawal | 1322 |
| POST | `/api/exchange` | Member-owned wallets | 1345 |
| GET | `/api/trading/positions` | positions filtered by `user.id` | 1398 |
| POST | `/api/trading/open` (alias `/api/trade/open`) | Member session + per-user rate limit | 908, 1413 |
| POST | `/api/trading/positions/{id}/close` | Explicitly rejected with 403; Admin settlement required | 1490–1491 |

## Admin-session routes

The `/api/admin/*` group has a group-level `requireRole(user,['admin'])` guard at lines 1506–1507.

| Method | Route | Source |
|---|---|---:|
| GET | `/api/admin/trades` | 1631 |
| POST | `/api/admin/trades/{id}/settle` | 1636–1637 |
| GET/POST | `/api/admin/mous` | 1700, 1716 |
| GET | `/api/admin/mous/{uuid}` | 1709–1710 |
| POST | `/api/admin/mous/{path}/acknowledge` | 1736 |
| GET | `/api/admin/overview` | 1746 |
| GET | `/api/admin/accounts` | 1772 |
| GET | `/api/admin/users` | 1780 |
| GET | `/api/admin/deposits` | 1792 |
| GET | `/api/admin/deposits/{id}/proof` | 1796–1797 |
| POST | `/api/admin/deposits/{id}/approve|reject` | 1839–1840 |
| GET | `/api/admin/withdrawals` | 1803 |
| GET/POST | `/api/admin/withdrawals/{id}/proof` | 1813–1814, 1832 |
| POST | `/api/admin/withdrawals/{id}/approve|reject` | 1875–1876 |
| GET | `/api/admin/positions` | 1918 |
| POST | `/api/admin/wallet/adjust` | 1922 |
| POST | `/api/admin/users/{id}/status` | 1958 |
| GET/POST | `/api/admin/invites` | 1959, 1964 |
| GET | `/api/admin/audit` | 2007 |

## Owner-session routes

The `/api/owner/*` group has a group-level `requireRole(user,['owner'])` guard at lines 1506–1507, except the special bootstrap route before that group.

| Method | Route | Source |
|---|---|---:|
| GET | `/api/owner/wallets` | 1508 |
| GET | `/api/owner/activity` | 1537 |
| GET | `/api/owner/deposits/{id}/proof` | 1956 |
| GET | `/api/owner/withdrawals/{id}/proof` | 1957 |
| GET/POST | `/api/owner/admins` | 1968, 1973 |
| DELETE | `/api/owner/admins/{id}` | 1989–1990 |
| GET/POST | `/api/owner/system` | 2005–2006 |
| GET | `/api/owner/audit` | 2008 |

## Coverage conclusions

- Current main has no `/api/koin/*` or `/api/admin/koin/*` route; these exist only in draft PR #38.
- Current main has a source-proven Owner bootstrap session mismatch: path selection chooses Owner cookie before the handler attempts first-owner bootstrap.
- Admin/Owner route groups have explicit group-level role enforcement.
- No explicit OPTIONS/CORS handler exists; unknown methods/paths fall through to 404. No Access-Control-Allow headers are present.
- External callers beyond same-origin UI, Dipay callback and public MOU capability link remain BELUM DIKETAHUI.
- Static route extraction does not prove deployed HTTP status; latest live route smoke remains Run 59 due Browser Rendering 429.
