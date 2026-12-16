# Owner Bootstrap Secret Custody — Gate 0 Controlled Procedure

**Status:** DRAFT / NOT AUTHORIZED FOR PRODUCTION PROVISIONING  
**Applies to:** Existing Worker `biner` only  
**Security candidate:** PR #102  
**Active package:** BINER Member v1.1, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Unresolved authority assignments

The active product package requires credential issuance/reset and account-provisioning audit, but does not identify:

- the designated production Owner account;
- the person authorized to approve Owner bootstrap;
- the primary custodian of `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`;
- the recovery/secondary custodian;
- the credential reset and emergency revocation authority.

All assignments remain **BELUM DIKETAHUI**. No QA fixture, repository owner, GitHub identity, or existing Member account is implicitly designated as production Owner by this document.

## 2. CSPRNG key generation

The candidate adds `scripts/generate-owner-bootstrap-key.mjs`, which uses Node.js `crypto.randomBytes(32)` and returns exactly 32 random bytes encoded as 64 lowercase hexadecimal characters.

Run the generator only on a trusted operator workstation after authority assignments and change approval are recorded. The output is a secret: keep it out of source control, CI output, chat, screenshots, issue comments, terminal recordings, and ordinary log files. Do not run the generator in GitHub Actions.

The server-side format check validates representation only; it cannot prove entropy. Do not treat a 64-character hexadecimal value or a heuristic format check as proof that the key was generated securely.

## 3. Secret provisioning boundary

The required Worker secret binding names are:

- `OWNER_USERNAME`
- `OWNER_PASSWORD`
- `BINER_BOOTSTRAP_KEY`

Provision values only through the approved Cloudflare secret-entry process after the Owner identity, approver, primary/recovery custodians, and reset authority are recorded. Never place secret values in `wrangler.jsonc`, repository files, GitHub Actions variables that are not secret-managed, test fixtures, or audit reports.

Current production v89 does not have these three secret binding names. This document does not add or rotate any production secret.

## 4. Identity binding is a separate blocker

The current security candidate authenticates a Member session and bootstrap key to select the Member row to promote, while `OWNER_USERNAME` is used for subsequent control login. Candidate tests use different values for the configured control username and the promoted Member identity. Whether these identities should be the same or be explicitly separate is **BELUM DIKETAHUI** under the active package.

Do not bootstrap production until the identity relationship is specified, enforced in source, and covered by regression tests. Credential custody alone does not resolve account identity.

## 5. Required evidence before production bootstrap

- [ ] Designated Owner identity and account eligibility approved.
- [ ] Bootstrap approver and primary/recovery custodians recorded.
- [ ] Credential issuance, reset, rotation, and emergency revocation responsibilities assigned.
- [ ] CSPRNG generation procedure reviewed and tested without exposing key material.
- [ ] Owner control username-to-identity relationship explicitly specified and enforced.
- [ ] Independent human security review of PR #102 submitted and resolved.
- [ ] Required secret binding names verified on the exact production Worker version without reading secret values.
- [ ] Gate 0 GO and separate production change-control approval recorded.

Until all items pass, Owner bootstrap remains disabled operationally and production provisioning is not authorized.
