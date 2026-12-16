# Gate 0 Evidence — Owner Security P2 Remediation

**Timestamp:** 2026-12-14T17:31:06+07:00 (Asia/Jakarta)  
**Task:** `G0-OWNER-SECURITY-P2-REMEDIATION-178`  
**Product authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`

## Source identity

- ZIP reopened from Library; SHA-256 matched exactly.
- `unzip -t`: PASS.
- `MANIFEST.json`: 64/64 package files matched byte size and SHA-256.
- Current `main`: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Existing audit branch before this report: `audit/gate0-v11` at `ffa4152fcac1cfc36bd5af3ce40ed9dd744c5822`.
- PR #51 remains open and unmerged. Its base SHA is `109877939349191b5951fd765bf57c581642762e`, so it is not based on current main.
- PR #51 candidate head after this work: `3f64903993c168d199123b91452986a61c79c6fc`.

## Exact-head security findings inspected

The independent review on PR #51 head `26f7988d703a1c1d80f547a6013278b84db911d4` returned two P2 findings:

1. The browser automatically solves a public 20-bit SHA-256 proof-of-work challenge after the account failure threshold. It is compute friction, not MFA, human verification, or proof of account ownership.
2. A source generator using `crypto.randomBytes(32)` proves the generation method, not that a value was actually provisioned to the production Worker. The production CSPRNG provenance therefore remains unproven.

These findings apply to the unmerged PR #51 candidate. Current main `5dfa1a2` does not contain the candidate's `loginWithStepUp` / proof-of-work implementation; no auth change was made to main.

## Non-production remediation committed to PR #51

Commit: `3f64903993c168d199123b91452986a61c79c6fc`

Files changed:
- `src/ui.js`
- `src/index.js`
- `tests/source.test.mjs`
- `tests/auth-runtime.test.mjs`
- `tests/owner-control-login-singleton-runtime.test.mjs`
- `docs/gate0/OWNER_BOOTSTRAP_PROVISIONING.md`

Changes:
- Renamed the browser helpers from `solveLoginChallenge` / `loginWithStepUp` to `solveAntiAutomationChallenge` / `loginWithComputeChallenge`.
- Reworded the UI and API message to say explicitly that the challenge is compute-only and is not identity verification.
- Added challenge contract fields `purpose=anti_automation_compute_friction` and `identityVerified=false`.
- The client rejects a challenge response unless those exact purpose/boundary fields are present.
- Added source and runtime assertions for the challenge purpose and identity boundary.
- Documented existing Google OIDC capability: linked Member and guarded Owner are supported in this candidate; managed-Admin identity linking, MFA/OTP and WebAuthn are not implemented/evidenced.

**Disposition of P2 #1:** semantic misclassification is addressed in the non-production candidate. No independent identity factor was added. Independent re-review is still required before this can be treated as closed; compute friction must not be described as identity step-up.

## P2 #2 — still blocked by production release boundary

- The generator source uses CSPRNG, but production provenance cannot be inferred from source or format validation.
- Last verified production snapshot (Run 176): no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding names; Owner count 0; `owner_guard` count 0.
- A fresh Cloudflare control-plane read was unavailable in this execution, so current live presence is **BELUM DIKETAHUI** at this timestamp.
- No production secret was set, read, rotated or changed. No Owner was provisioned. The required post-Gate-0 release record must attest generation via `crypto.randomBytes(32)`, provisioning to the existing Worker, and read-only binding-name presence without exposing the secret.

**Disposition of P2 #2:** OPEN / RELEASE BLOCKER.

## Validation and release boundary

- GitHub Actions run `49266634272` for the exact PR #51 head was **IN PROGRESS** at evidence capture. Source packing and dependency installation had completed; source/regression validation was still running. No test pass is claimed here.
- PR #51 is not merged. No production deployment was triggered by this audit action.
- Current main, public pages, production Worker, D1, balances, ledger, rounds, settlements, users, sessions and secrets were not changed.
- No production DDL/DML, migration, provisioning, backup restore or traffic shift was performed.

## Gate 0 decision

**GATE 0 remains NO-GO.** The candidate's compute-challenge classification awaits CI and independent re-review. Production CSPRNG secret provenance, Owner readiness, Koin backend/schema/ledger/outcome, complete account-isolation evidence, and remaining public/API/recovery evidence remain open.


## Run 178 exact-head CI completion

- GitHub Actions run `49266634272`: SUCCESS.
- `npm run source:pack`: PASS.
- `npm run check`: PASS.
- `npm test`: PASS, **346/346**, 0 failures, 0 skipped.
- Production Worker deployment: SKIPPED.
- PR #51 exact head: `3f64903993c168d199123b91452986a61c79c6fc`.
- Independent review requested via PR comment `7695784606`; pending.


## Run 178 follow-up — latest candidate and review availability (2026-12-14T17:41:14+07:00)

- Latest PR #51 head: `7e295b7a303249c000d8f09ddce7a1f4c0c7d651`; new Actions run `49267510289` was pending at capture.
- The earlier implementation head `3f64903993c168d199123b91452986a61c79c6fc` passed Actions `49266634272`: source pack PASS, check PASS, 346/346 tests, deploy skipped.
- PR #60 audit-only docs/test head `2ba72068ac2e9e78f887cf951425630ac912dbf1` passed Actions `49267142852`: source pack PASS, check PASS, 300/300 tests, deploy skipped.
- Independent Codex security review request returned a usage-limit notice. No independent review result exists.
- Production CSPRNG secret provenance and Owner provisioning remain unverified; no production secret or identity was changed.


## Run 178 final CI completion (2026-12-14T17:43:15+07:00)

- PR #51 latest head `7e295b7a303249c000d8f09ddce7a1f4c0c7d651`: Actions `49267510289` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **346/346**, 0 failed, 0 skipped; deploy SKIPPED.
- PR #60 audit branch head `15934b821e2c552cc0e9e35962c27d181cff4a8b`: Actions `49267666025` SUCCESS; source pack PASS; check PASS; tests 300/300; deploy SKIPPED.
- Independent review request returned usage-limit response `7695789009`; no independent review result.
- P2 #1 candidate semantics and regression tests pass CI; independent acceptance pending. P2 #2 production secret provenance remains open.
