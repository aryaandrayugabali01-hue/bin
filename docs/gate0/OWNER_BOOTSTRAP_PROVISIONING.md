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


## Run 165 review clarification — predictable pattern and CSPRNG provenance

- The exact review sample `00112233445566778899aabbccddeeff0112233445566778899aabbccddeeff0` is rejected by the current `isValidBootstrapKeyFormat` delta-sequence guard: its adjacent-byte delta `0x11` repeats 29 times, exceeding the configured maximum of 23.
- Added a runtime regression using that exact sample, in addition to repeated-byte, repeated-block, sequential and malformed keys. It asserts rejection occurs before attempt-budget consumption or Owner promotion.
- Added a source-contract regression that the supported generator is `scripts/generate-owner-bootstrap-secret.mjs`, invoked by `npm run owner:bootstrap-secret`, and uses `crypto.randomBytes(32)` to emit 64 hexadecimal characters.
- This format validator is only a structural filter. It cannot prove that an operator supplied a random secret. The only supported provisioning procedure is the CSPRNG generator above and the existing Worker secret store; manual/pattern-based keys are not acceptable.
- Production Worker settings currently do not show a `BINER_BOOTSTRAP_KEY` secret binding; production Owner count and `owner_guard` remain zero. No secret was created or changed in this run. The P2 remains a release blocker until the key is provisioned through the documented CSPRNG procedure and independently verified under change control.


## Run 178 — privileged retry challenge classification

The browser proof-of-work challenge is explicitly classified as **compute-only anti-automation friction**. It does not establish human identity, account ownership, MFA, or a second authentication factor. The API now labels the challenge with `purpose=anti_automation_compute_friction` and `identityVerified=false`; the Member/Admin/Owner login client checks those fields before solving it. UI copy and function names no longer call it a step-up or identity verification.

Existing identity capability assessment:
- Google OIDC can authenticate an already-linked Member identity.
- The candidate Owner callback accepts a Google identity only when the singleton `owner_guard` points to the same active Owner.
- Google OIDC does not currently establish a linked managed-Admin identity in this candidate. A separate Admin identity-linking flow is **BELUM DIKETAHUI / NOT IMPLEMENTED**.
- No MFA/OTP delivery or WebAuthn enrollment path is evidenced.

This patch resolves the semantic misclassification only. It does not claim that compute friction is an independent identity factor. Independent review must confirm that this explicit boundary is acceptable for the closed portal; otherwise a separately provisioned identity factor is required before privileged post-threshold retries.

## Run 178 — production bootstrap secret provenance

Production CSPRNG provenance remains a release blocker. The source generator proves how to produce 32 bytes with `crypto.randomBytes(32)`; it does not prove that a production Worker secret was set from that output. Required release evidence is a redacted change record containing the existing Worker name, secret binding name, generation timestamp, operator/change identifier, Cloudflare change reference, and a read-only confirmation that the binding name exists. Never include the secret or its value-derived fingerprint in a public report. No secret is provisioned or changed by this PR.
