# Owner bootstrap and role-guard review — Run 51

**Task:** G0-OWNER-BOOTSTRAP-050  
**Captured:** 2026-12-12T16:29:51.823+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Manifest:** 64/64 files verified; 0 missing/hash/size failures. Root README SHA-256: `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.

## Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current `main`: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- Audit branch before this evidence commit: `audit/gate0-v11` at `ff16099adca29268810b11a651d6f84add8748da`
- Worker: `biner`; active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; 100% traffic.
- Domain: `https://biner.my.id`
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`
- Mode: production metadata/read-only; candidate code/tests isolated in PR #40 CI.

## Current-main source defect

Current-main `src/index.js` blob: `3404333204784e93bfa5aaba4bcc00dd12041dae`.

1. The shared API dispatcher selects `biner_owner_session` for every `/api/owner/*` path, including `/api/owner/bootstrap` (source around lines 1092–1093).
2. The bootstrap handler is reached only after `requireUser()` using that selected cookie (around lines 1492–1503).
3. The intended first-time bootstrap actor is an authenticated Member holding `biner_session`; the current dispatcher therefore rejects that Member before the bootstrap handler can validate the bootstrap key. A Member cookie cannot satisfy the Owner session lookup.
4. The current handler also performs owner_guard insert, role promotion, and audit as separate statements rather than one atomic D1 batch. A failure after reserving owner_guard can leave partial bootstrap state.

This is a source-backed defect in current `main`; no production request or mutation was used to reproduce it.

## Existing candidate PR #40

- PR: [#40 — rebase Owner bootstrap session fix onto current main](https://github.com/aryaandrayugabali01-hue/bin/pull/40)
- State: OPEN, DRAFT, unmerged; base `main` at `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Candidate head: `86bac9e33f17d399f910e14cca0d68c5d604b45f`.
- Candidate changes are limited to `.github/workflows/deploy.yml`, `src/index.js`, and tests; no `public/**`, `src/ui.js`, or public/auth page renderer is changed.
- Candidate selects `biner_session` only for `/api/owner/bootstrap`; all other Owner routes still require `biner_owner_session`.
- Candidate restricts bootstrap to an active `user` role, validates the existing `BINER_BOOTSTRAP_KEY`, creates the singleton Owner guard, promotes the Member, writes audit, and creates a separate secure Owner session inside one D1 batch. Failure paths return a conflict/error and rely on D1 batch atomicity.
- Candidate runtime tests use synthetic identities and cover: successful Member bootstrap and separate Owner cookie; recovery when the same Member already owns the guard; rollback on audit/session insertion failure; invalid key; Owner cookie not substituting for Member cookie; Admin-role rejection; existing different Owner guard; and dedicated Owner credential mode.

## CI evidence

GitHub Actions Biner CI run **#555** (run ID `48949576673`) on the exact candidate head completed **SUCCESS**. The `validate` job passed source packing, dependency installation, local application of the existing migrations, local D1 export and isolated SQLite restore, `npm run check`, and `npm test`. The production deploy job was **SKIPPED**. No production deployment or migration occurred.

## Fresh production readiness checks

- Cloudflare Worker settings were read using GET; only binding names/types were retained. Present names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Absent Owner-related binding names: `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, `OWNER_PASSWORD`. Secret values were not read.
- Fresh D1 aggregate (SELECT-only): `owner_guard` rows = 0; active Owner accounts = 0; active Admin accounts = 1; active Member accounts = 3.
- D1 query metadata: `rows_written=0`; `changed_db=false`.

## Decision

- **Code-level Owner bootstrap defect:** verified on current `main`; candidate PR #40 has passing isolated CI.
- **Production Owner readiness:** **NO-GO**. The candidate is not merged/deployed, required Owner secret names are absent, and no Owner account/guard exists. Gate 0 must not provision a production Owner or write secrets as a workaround.
- **Overall Gate 0:** remains **NO-GO** because critical production readiness, non-cash boundary, Koin schema/ledger, policy/outcome, market reference, public baseline and release/rollback evidence are still incomplete.

## Product-authority reconciliation

The active package README and current BOS instruction define Koin as closed-loop non-cash with no Rp/IDR, exchange rate, purchase, cash-out, deposit, withdrawal, payment or active top-up. Older checkpoint notes describing a fixed Rp valuation or Admin manual credit conflict with that active package and are superseded for this scope. They are not implementation requirements.

## Change boundary

This run changed only audit documentation on `audit/gate0-v11`. No main source, public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, or secret value was changed.
