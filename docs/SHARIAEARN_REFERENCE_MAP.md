# ShariaEarn++ Reference Map (Pinned)

This file is the stable index for the recovered ShariaEarn++ reference archive. Read this before opening the ZIP again. Re-extract or re-audit the archive only when the SHA-256 below changes or a required source file is missing.

## Archive identity

- File: `ShariaEarn_Production_Recovery_c39628d.zip`
- SHA-256: `0c3c9e781633f549d0eb3171f2a2b21cfcd516b488ae6c78044d92b7e92a12a5`
- Size: 11,267,752 bytes
- Archive entries: 369
- Recovered application source files: 95
- API route source files: 36
- Recovered source root: `recovered-project/src/`

## Authentication source of truth

| Concern | Source file | Confirmed behavior |
|---|---|---|
| User login page | `src/components/views/landing-view.tsx` | Login fields are WhatsApp phone and password |
| Login API | `src/app/api/auth/login/route.ts` | Accepts `phone` and `password`; normalizes the phone; looks up user by phone; verifies password; blocks frozen users; issues session cookie |
| Registration page | `src/components/views/register-view.tsx` | Enter WhatsApp number, press “Konfirmasi” to move directly to password + mandatory invite-code form, then success and automatic login. There is no separate phone-summary confirmation page. |
| Registration API | `src/app/api/auth/register/route.ts` | Accepts `phone`, `password`, `inviteCode`; normalized phone must be at least 10 characters; password minimum is 6; phone uniqueness is checked; invite code is stored as `inviteCodeUsed` |
| Password/session | `src/lib/auth.ts` | PBKDF2-SHA256 password hashes; signed session cookie `se_session`; user session max age 7 days |

### Important implementation nuance

The recovered registration page says it will send a WhatsApp verification code, but the confirmation button only advances the page state. The recovered auth API does not send an OTP and does not expose an OTP verification endpoint. Therefore the reference implements a phone-confirmation UI step, not a verified WhatsApp OTP service. Biner must not claim an OTP was sent or a number was independently verified unless a separate WhatsApp provider is actually configured.

The recovered registration UI requires an invite code. The recovered registration API stores the supplied invite code but does not validate it against an invitation table. Biner parity follows that documented behavior; validation against a real invitation registry remains unimplemented in the reference itself.

## Other recovered feature modules

| Feature | Main source locations |
|---|---|
| App shell and landing | `src/components/app-shell.tsx`, `src/app/page.tsx`, `src/components/views/landing-view.tsx` |
| Wallet and ledger | `src/components/views/home-view.tsx`, `src/components/views/deposit-view.tsx`, `src/components/views/withdraw-view.tsx`, `src/components/views/transactions-view.tsx`, `src/lib/wallet-service.ts` |
| Exchange | `src/components/views/exchange-view.tsx`, `src/app/api/wallet/exchange/route.ts` |
| Trading | `src/components/views/trade-view.tsx`, `src/app/api/trade/open/route.ts` |
| Admin | `src/components/views/admin-view.tsx`, `src/components/admin/`, `src/app/api/admin/` |
| Owner | `src/components/views/owner-view.tsx`, `src/app/owner/page.tsx`, `src/app/api/owner/`, `src/lib/owner-auth.ts` |
| User profile and bank account | `src/components/views/profile-view.tsx`, `src/app/api/user/bind-account/route.ts` |
| Shared auth and data | `src/lib/auth.ts`, `src/lib/db.ts`, `src/lib/types.ts`, `src/lib/api-client.ts` |

## Reuse rule

1. Use this pinned map and the recovered module descriptions for routine implementation.
2. Inspect only the exact listed file when a code-level question cannot be answered from the existing map.
3. Recompute the ZIP SHA-256 only when a new archive is explicitly supplied. Do not repeat a full 369-entry archive audit for every feature.
