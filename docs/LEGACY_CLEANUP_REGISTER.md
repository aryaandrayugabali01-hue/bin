# Legacy cleanup register — BINER Member v1.1

## Scope and safety boundary

Cleanup is performed on `qa/gate0-local-d1-migration-check`, never directly on production `main`. Production Worker `biner` and D1 `biner-db` remain unchanged.

Preserve:
- WhatsApp/password and Google authentication, sessions, role separation, Owner/Admin access control, and server-side account ownership.
- Public landing, privacy, terms, favicon, manifest, shared public shell, and public MOU bearer-link/signature flow.
- Existing Worker, D1, domain, deployment workflow, and historical migration sequence.

## Completed cleanup

| Area | Change | Reason |
|---|---|---|
| Generated source copies | Removed `src/index.js.gz.b64` and `src/ui.js.gz.b64` | They duplicated canonical source and were not imported by Wrangler or runtime modules. |
| Packaging script | Removed `scripts/pack-source.mjs` | No runtime consumer; generated stale copies before dev/deploy/CI. |
| Lifecycle hooks | Removed `source:pack`, `source:restore`, `predev`, `predeploy` | Wrangler bundles canonical source directly. |
| CI | Removed source-pack step | Validate canonical files and local D1 directly. |
| Package metadata | Updated project description to BINER Member v1.1 | Removed old wallet/trading product identity. |
| Member startup | Removed `/api/wallet`, `/api/transactions`, and `/api/trading/positions` from authenticated Member refresh; retained session and notification refresh | Member no longer initializes from legacy financial/trading APIs. Legacy Admin/Owner routes remain pending their own dependency review. |
| Baseline tests | Removed prototype assertions that required legacy Member APIs and prohibited future Koin API integration | Keep public/auth/role boundary tests without freezing obsolete runtime contracts. |
| Dipay documentation | Replaced operational instructions with retirement notice | QRIS/deposit is outside v1.1 product scope. |

## Runtime legacy still present; retirement is pending

The current Worker remains a monolithic `src/index.js`. Legacy routes and helper code still include wallet assets, IDR, deposits, withdrawals, exchange, Dipay invoices/callbacks, Long/Short trading, trade quote and Admin settlement. These are not active v1.1 product capabilities, but some existing UI startup, Admin/Owner workflows, tests, and schema history still refer to them.

Retirement order:
1. Remove legacy Member startup calls and UI consumers only after their Koin API replacements are integrated.
2. Remove Member-facing legacy financial/trading routes after proving no public, auth, Admin, Owner, MOU, or operational caller depends on them.
3. Retire Admin legacy transaction/settlement controls and their tests after replacement controls are verified.
4. Preserve old SQL migration files; add forward migrations only for schema retirement after data and rollback impact are proven.
5. Remove now-unreferenced helpers/modules and update tests/docs in the same change set.

## Duplicate/overlap review still required

- Inspect repeated auth/session and role guard helpers before consolidation; do not merge paths with different cookie namespaces or roles.
- Inspect CSS duplication in `src/ui.js`; preserve public shell selectors and validate cascade changes at 360/390/430 px.
- Inspect embedded static asset modules against `public/`; do not regenerate or remove assets without proving route and visual coverage.
- Review legacy tests by behavior. Tests protecting authentication, ownership, public routes, MOU, Admin/Owner and migration history remain mandatory. Tests asserting retired product behavior should be replaced with explicit rejection/absence tests after route retirement.

## Verification criteria

- No duplicate generated runtime source remains.
- `wrangler.jsonc` continues to use `src/index.js` as its sole entrypoint and existing D1 binding.
- Local migrations, syntax checks and complete tests pass.
- Public/legal/MOU routes and auth/session/role regression pass.
- No old Member startup call remains once Koin backend integration is complete.
- No legacy money/trading route remains reachable from v1.1 Member.
- No production deployment or production D1 migration occurs before explicit release gate.
