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

## Recovery and throttling

Member and control login gate password verification on an account-scoped short exponential backoff before reading the stored password hash. The delay rises from 1 second to a maximum of 60 seconds and resets after a 15-minute idle window. This is a verification backoff, not a 15-minute account lockout. IP throttling remains separate. A correct credential can authenticate after the account cooldown expires, including from another source IP.

## Acceptance evidence

- Runtime tests reject the known sequential 64-hex sample.
- Runtime tests verify a blocked account cooldown prevents password-hash access.
- Local-D1 integration verifies a correct synthetic Member can log in from another IP after cooldown expiry.
- Exact-head CI and explicit security re-review must pass before this candidate can be considered for merge.
