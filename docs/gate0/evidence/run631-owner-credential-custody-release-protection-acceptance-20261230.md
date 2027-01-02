# Run 631 — Owner Credential Custody and Release Protection Acceptance

**Timestamp:** 2026-12-30T14:31:05+07:00 (Asia/Jakarta)  
**Task ID:** G0-631-OWNER-CREDENTIAL-CUSTODY-AND-PRODUCTION-RELEASE-PROTECTION-ACCEPTANCE-001  
**Mode:** Production read-only; GitHub audit-branch documentation only.

## 1. Authority package integrity

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Archive entries: 65; CRC check: PASS.
- Package manifest: 64 files; every declared byte count and SHA-256 verified — 64/64 PASS.
- Package README: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`, 548 lines; confirmed as highest authority in the package.
- BOS amendments remain controlling: 15 December PROBABILITY-only / BATCH_QUOTA retired / 50.00% Global default / 100.00–50,000.00 Koin; 19 December profit component 0.85–0.95 inclusive, step 0.01, total return 1.85x–1.95x. No IDR value or conversion.

## 2. Fresh infrastructure identity

- Repository: `aryaandrayugabali01-hue/bin`, private; default branch `main`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `b2684fcc55883653550f411d383a6e6eac80f6ee`.
- Worker: `biner`, active version 89; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b); traffic 100%; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 3. Production D1 — read-only findings

- Applied migration count: 28; latest: `0028_winrate_multiplier_contract.sql`.
- Application table count: 23, excluding `d1_migrations` and Cloudflare internal `_cf_KV`.
- Aggregate user status: 1 CLOSED Admin, 4 ACTIVE Member, 11 CLOSED Member; no Owner.
- `owner_guard` table exists, but row count is 0; Owner row count is 0; active Admin row count is 0.
- `admin_user_assignments` table is absent; `users.auth_epoch` column is absent.
- Koin account, Koin ledger, Koin round, Koin policy-version, and enabled Global 50.00% seed row counts are all 0.
- Legacy `koin_policy_batches` table remains in the schema. No UPDATE trigger was found on that legacy table. The active policy INSERT trigger requires `PROBABILITY` and a null batch size; the round INSERT trigger requires `PROBABILITY` and null batch identifiers.
- `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents = 100,000.00 Koin; the 50,000.00 cap is not live.
- `koin_round_probability_only` validates the immutable payout snapshot total-multiplier bounds of 18,500–19,500 basis points, consistent with the 19 December correction.
- All queries were SELECT-only. Each query returned `changed_db=false`, `rows_written=0`, and `changes=0`.

## 4. Owner credential custody

Active Worker secret binding names (metadata only): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; D1 binding `DB`.

Missing Owner binding names:
- `OWNER_USERNAME`
- `OWNER_PASSWORD`
- `BINER_BOOTSTRAP_KEY`

No secret values were read. No secret was created, changed, or deleted.

Current-main `src/index.js` uses `OWNER_USERNAME` + `OWNER_PASSWORD` for direct Owner login and requires `BINER_BOOTSTRAP_KEY` for the first Owner claim when direct Owner credentials are not configured. All three names are absent from deployed Worker settings; therefore current production Owner login/bootstrap is not configured. D1 confirms Owner=0 and owner_guard=0.

## 5. GitHub release protection and candidate PR

- Main branch metadata: `protected=false`.
- Rulesets API returned HTTP 403 with: “Upgrade to GitHub Pro or make this repository public to enable this feature.” Exact account plan is not inferred.
- The environment configuration endpoint was not available through the connected GitHub fetch allowlist; current `production` environment reviewer settings remain **BELUM DIKETAHUI**.
- Official GitHub documentation describes plan restrictions for private-repository environments and required reviewers:
  - https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
  - https://docs.github.com/en/rest/deployments/environments
  - https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- PR #170 remains OPEN / DRAFT / UNMERGED. Current head: `0acfa1cbdfa98558907480fbee969c6940d5558e`; base main: `242fe22363af465aa926dbb27acfd1e89f68d711`. Review submissions: 0; requested reviewers: none.
- Candidate PR workflow adds `environment: production`, verifies that the environment has at least one required reviewer and `prevent_self_review=true` before any production access, and fails closed if the condition is absent. Candidate Owner preflight checks secret binding names and Owner singleton state read-only.
- Candidate exact-head Biner CI run #52618328309 completed SUCCESS; validation job SUCCESS; production deployment job SKIPPED. This does not prove that the environment rule is configured or that the Owner credentials are in custody.
- Audit branch pre-run commit `b2684fcc55883653550f411d383a6e6eac80f6ee` Biner CI run #52695708423 completed SUCCESS.

## 6. Decision

**GATE0_DECISION: NO-GO.**

Critical blockers:
1. Owner direct credentials/bootstrap key are absent from the deployed Worker settings; no Owner exists.
2. Production D1 remains at migration 0028, with no active Admin, assignment table, auth_epoch, Koin accounts/ledger/rounds/policy rows, or Global 50.00% seed.
3. Production stake limit remains 100,000.00 Koin.
4. Main is unprotected; private-repository ruleset capability is denied by the current GitHub API entitlement response; environment reviewer rules are not independently verified.
5. PR #170 remains Draft and has no independent formal review.
6. Market upstream display rights and Koin-specific failure/recovery acceptance remain open from prior evidence.

## 7. Change boundary

No public/auth page, production Worker, D1 schema/data, secrets, bindings, domain, traffic, balance, ledger, round, outcome, settlement, or user was changed. No migration, restore, provisioning, production deployment, or release dispatch was performed.
