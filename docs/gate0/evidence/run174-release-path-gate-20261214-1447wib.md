# Run 174 addendum — release path gate candidate

- Timestamp: 2026-12-14T14:47:20+07:00 (Asia/Jakarta).
- Main current SHA: 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f. Main commit changed only .github/workflows/biner-gate0-production-restore.yml: production backup restore is now workflow_dispatch-only and uses the dedicated CLOUDFLARE_D1_BACKUP_TOKEN name rather than the Worker deployment token.
- Main CI run #49237068108 (run 877) passed check and 285/285 tests. The existing Worker deploy workflow still ran for this workflow-only main commit, creating Worker biner version 74 (f6cf84d8-7be2-415f-8a84-3b16fd232206), deployment de6a0a11-a099-4822-ad9d-3cd319a75841, 100% traffic. Script ETag remains identical to v71/v72; no Worker source or D1 binding change.
- Release workflow candidate PR #59: branch fix/gate0-release-path-gate-20261214; current head 70223768304d44e9c2e417678544be3908b1a790; OPEN/DRAFT. It adds a fail-closed classifier that ignores tests/, docs/, .github/ and Markdown-only changes; any other changed path triggers deployment. Manual workflow_dispatch on main remains an explicit release path.
- Non-main branch rehearsal run #49237942737 (run 884) executed the candidate workflow itself. Classifier output: runtime_changed=false. npm run check PASS; npm test 292/292 PASS, 0 failures, 0 skipped; production deployment job SKIPPED. The temporary branch-specific push trigger used for the rehearsal was removed from the final PR head.
- The first rehearsal run #49237736538 (run 881) also classified runtime_changed=false and skipped deployment, but one Windows-path test fixture failed. The fixture was corrected in commit 818eff574f24ddff5dd3a0634dc6721f934f1f9b; final rehearsal run 884 passes.
- Local validation: Ruby YAML parse PASS; path classifier tests 7/7 PASS; synthetic git diff returned false for docs/tests/workflow-only and true for src runtime changes.
- Final PR validation run #49238113795 (run 885) is pending at this timestamp. The final PR branch is one main commit behind (main advanced from ee9762 to 4d7076); changed paths do not overlap.
- No merge or production change from PR #59. Main deploy workflow remains unfiltered until this PR is merged. Production Worker v74 remains active at 100%; no D1/users/sessions/secrets/balances/ledger/rounds/settlements changed.

## Decision

- The release-path fix is validated on a non-main push and its deployment job was skipped. PR #59 remains draft/open pending final PR CI and mergeability review.
- Gate 0 remains NO-GO. Next exact task: G0-RELEASE-WORKFLOW-PATH-GATE-CI-176.