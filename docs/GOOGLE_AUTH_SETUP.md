# Biner — Google Sign-In Setup

Google is an additional User authentication method. Existing WhatsApp + password registration and login remain supported. Admin and Owner access continue to use their separate credentials.

## OAuth redirect URI

Register this exact Authorized redirect URI in the Google Cloud OAuth client:

`https://biner.my.id/api/auth/google/callback`

No JavaScript origin is required for this server-side authorization-code flow.

## Google Cloud Console

1. Open Google Cloud Console and select the Google Cloud project that will own Biner's OAuth client.
2. Configure the OAuth consent screen. Select the user type appropriate for the intended audience, complete the required application name, support email, contact email, and required branding/verification fields. For an External app left in Testing, add the Google accounts that will test sign-in as test users.
3. Create an OAuth Client ID of type **Web application**.
4. Add the exact Authorized redirect URI above.
5. Copy the Client ID and Client Secret.

Google's authorization-code flow uses a state value to mitigate request forgery and returns an ID token that must be verified server-side. Biner additionally uses PKCE S256 and nonce validation.

## Cloudflare Worker secrets

In Cloudflare Dashboard → Workers & Pages → `biner` → Settings → Variables and Secrets, add:

| Name | Type | Value |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Secret | OAuth Client ID copied from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Secret | OAuth Client Secret copied from Google Cloud Console |
| `GOOGLE_REDIRECT_URI` | Variable or Secret | `https://biner.my.id/api/auth/google/callback` |

The redirect URI defaults to the value above if `GOOGLE_REDIRECT_URI` is omitted. The two Google client credentials are required to activate the login flow. Never put the Client Secret in source code, a public environment variable, GitHub, or the browser.

## Biner implementation

- Start endpoint: `GET /api/auth/google/start`
- Callback endpoint: `GET /api/auth/google/callback`
- Scopes: `openid email profile`
- Grant: authorization code with PKCE S256
- Request validation: state, nonce, and PKCE verifier are stored in Secure, HttpOnly, SameSite=Lax cookies.
- ID token validation: Google discovery metadata, RS256 signature against Google's rotating JWKS, issuer, audience, authorized presenter, expiration, issued-at, nonce, subject, and verified email.
- Google account primary identity: stable Google `sub` claim, not email.
- Account persistence: `auth_identities` table, linked to a normal Biner User and standard wallet rows.
- User role: Google-created accounts are always created as `user`; Google sign-in cannot create Admin or Owner accounts.
- Existing WhatsApp/password accounts are not silently linked based only on matching email. The user can continue using either sign-in method independently until an authenticated account-linking flow is implemented.

## Database

Migration: `0021_google_auth_identities.sql`

The production D1 database `biner-db` has this migration applied and recorded as migration 21. It creates the Google identity mapping table with uniqueness constraints on provider + subject and provider + user.

## Current readiness

- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are installed as Cloudflare `secret_text` bindings on production Worker `biner`; credential values are intentionally not committed to this repository.
- The OAuth client's registered redirect URI matches `https://biner.my.id/api/auth/google/callback`.
- The Cloudflare zone `biner.my.id` is active and its apex hostname is attached to Worker `biner`.
- Production D1 contains the `auth_identities` table, and migration `0021_google_auth_identities.sql` is recorded as applied (migration 21).
- The Google Auth Platform screenshot supplied on 9 December 2026 displays a Testing / test-user access notice. Add the account used for practical testing under Google Auth Platform → Audience → Test users if Google blocks that account. Biner requests only the basic identity scopes `openid email profile`.
- The production browser flow still needs a user-driven Google consent/login test. Cloudflare secret presence and database readiness have been verified, but an external tool cannot complete sign-in on the user's behalf.
