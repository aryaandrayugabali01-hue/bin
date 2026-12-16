# Run 171 follow-up — identity-factor source and binding inventory

- Timestamp: 2026-12-14T11:26:15+07:00 (Asia/Jakarta).
- Exact authoritative ZIP rechecked in this run: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64 PASS.
- Repository main: `109877939349191b5951fd765bf57c581642762e`; PR #51 candidate: `5d8ad594784f83d519fa2f7a308cbe7160079c19`; audit branch parent before this follow-up: `94124b5d8cae09b1e9e6e5b3c9f7e010150a6d0f`.

## Source scan

- Candidate `src/index.js`, blob `fab22542884472dcff78583537f4e279e3fe98d7`:
  - Lines 565–636 implement an account-bound, one-time SHA-256 proof-of-work challenge (20 leading zero bits, 180-second expiry) after the login attempt threshold.
  - Lines 710–752 explicitly state registration identifiers are not verified, accept syntactically valid phone/email, create the user, and immediately issue a session with HTTP 201. No OTP/phone/email ownership verification step is present in this handler.
  - Google OIDC token validation checks `email_verified` at line 238, which applies to the Google identity flow, not local password registration.
- Candidate `src/ui.js`, blob `619bdf2d3de14b551178d4ead5c53b059d6f0054`, lines 3372–3373 automatically solves the PoW challenge in the browser and retries login. This is computational abuse friction, not proof of possession/identity.
- Production-main `src/index.js`, blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, contains OAuth PKCE code-challenge handling but no MFA/OTP/TOTP/WebAuthn/passkey/Turnstile identity step. Production main has not received the PR #51 candidate PoW changes.
- Candidate `wrangler.jsonc`, blob `e413ba3f6f7005e860617ee98336f97a177cdfd5`, defines the existing Worker and D1 binding only; no Turnstile or external identity challenge binding/configuration is declared.
- Read-only Cloudflare Worker secret inventory returned names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner/bootstrap, Turnstile, OTP, TOTP or MFA secret name is present. Secret values were not read.
- Worker script-settings GET returned observability/log settings only; no write endpoint was called.

## Finding and boundary

- No existing independent MFA/OTP/TOTP/WebAuthn/passkey/Turnstile path is evidenced in inspected production-main or PR #51 candidate source/configuration.
- The exact-head Codex receipt #7686929225 says no major issues, but it does not explicitly waive the identity-factor/registration-verification residual risk and is not a formal APPROVED review.
- Auth/Owner remains NO-GO: local password registration does not verify phone/email ownership; browser-solved PoW is not an identity factor; production Owner/owner_guard and Owner/bootstrap secret binding remain absent; CSPRNG secret provisioning provenance is not established.
- No auth/public source, production Worker, D1, account, session or secret was changed. No secret value was accessed or written.
