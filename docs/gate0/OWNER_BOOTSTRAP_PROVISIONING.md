# Owner Bootstrap Secret Provisioning — Gate 0 Evidence

Status: preparation only. No Cloudflare secret was created or changed by this document.

## Required generation

Generate the bootstrap key from a cryptographically secure random source:

```bash
npm run owner:bootstrap-secret
```

The command uses Node.js `crypto.randomBytes(32)` and emits exactly 32 random bytes as 64 lowercase hexadecimal characters. Run it in a trusted local environment. Capture the output directly into the existing Cloudflare Worker secret store; never paste it into chat, issue comments, source files, CI logs, or audit reports.

## Existing Worker configuration

- Worker: `biner`
- Secret name: `BINER_BOOTSTRAP_KEY`
- Resource: existing Worker only; no new Worker or account is required.
- Provisioning action: an authorized operator must set the generated value using the existing Cloudflare dashboard or `wrangler secret put BINER_BOOTSTRAP_KEY` while targeting the existing Worker.
- This change only prepares the generator and instructions. It does not set the secret, create an Owner, or change production D1.

## Validation boundary

The Worker validates 64-hex format and rejects obvious low-diversity, repeated-block, and near-constant-delta sequences. These checks are only a guard against malformed or conspicuously structured values; they cannot mathematically prove that a supplied secret was generated randomly. Cryptographic strength comes from the documented CSPRNG provisioning procedure.

## Login abuse controls and remaining risk

- Source-IP throttling is checked before password verification.
- The account failure budget is incremented only after a credential check fails. A correct password is verified even when another source IP has exhausted that account's failure budget, then clears the account counter. This prevents attacker-controlled account lockout.
- After eight failures in the active 15-minute window, the account gate returns a one-time proof challenge before PBKDF2. A valid proof atomically grants one verification attempt; an invalid password re-blocks the account. Multiple unexpired challenges may coexist so another source IP cannot invalidate a legitimate user's in-progress proof.
- **Mitigation added on the non-production PR branch:** after the shared account failure budget reaches eight attempts in the active 15-minute window, Member, managed Admin, Admin, and Owner login return an account-bound, one-time 20-bit proof-of-work challenge before any PBKDF2 password verification. The proof is bound to the account limiter key, expires after 180 seconds, is consumed atomically with the account-budget reset, and grants one verification attempt. A successful password still clears the counters; an invalid password re-blocks the account. A separate per-IP challenge-issuance budget limits challenge creation.
- **Security boundary:** this proof-of-work challenge raises the cost of distributed retries but is not an identity factor or human-verification service. The existing Cloudflare account currently has no Turnstile widget, and no MFA/OTP delivery path is evidenced. Independent security review must decide whether the proof-of-work mitigation is sufficient for this closed account portal or whether a separately provisioned identity challenge is required.

## Acceptance evidence

- Runtime tests verify invalid credentials increment the stable account counter after verification, blocked Member and managed Admin logins require proof, and a challenge is one-time.
- Local-D1 integration verifies Owner and Member login from a new IP requires and consumes the challenge after a distributed failure budget, while successful credentials clear the new IP counter.
- Local-D1 bootstrap recovery uses an isolated persistence directory; immutable audit rows are not deleted during cleanup.
- Exact-head CI and explicit security re-review must pass before this candidate can be considered for merge.
