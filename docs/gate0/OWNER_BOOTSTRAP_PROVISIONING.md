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
- The account counter returns 429 for further invalid credentials after eight failures in the active 15-minute window. It is a failure-recording control, not a pre-hash gate.
- **Remaining security gap:** distributed source IPs can still cause repeated PBKDF2 verification because the account counter is deliberately not allowed to reject a potentially valid password before verification. A step-up challenge or MFA path would be required to gate expensive verification without creating a cross-IP account lockout. No such challenge is currently evidenced in the active auth UI; this P2 remains open for independent security review.

## Acceptance evidence

- Runtime tests verify invalid credentials increment the stable account counter after verification.
- Runtime and local-D1 tests verify valid Member and Owner credentials bypass an active account failure budget from another source IP.
- Local-D1 bootstrap recovery uses an isolated persistence directory; immutable audit rows are not deleted during cleanup.
- Exact-head CI and explicit security re-review must pass before this candidate can be considered for merge.
