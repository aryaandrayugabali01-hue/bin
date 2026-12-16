# Run 209 supplemental — Owner session routing audit

**Timestamp:** 2026-12-15T15:25:00+07:00  
**Source:** current main `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; same blob is present at the active Worker v89 deployment commit.

## Evidence

- `currentUser` reads exactly the cookie name supplied by the caller (lines 82–95); `requireUser` throws 401 when that cookie is absent (lines 96–99).
- Owner login creates `biner_owner_session` (lines 344–386); Admin login creates `biner_admin_session`.
- Generic API routing selects `biner_admin_session` for every `/api/admin/*` path and `biner_owner_session` only for `/api/owner/*` paths (lines 593–596).
- Koin Admin endpoints live under `/api/admin/koin/*`. `handleKoinRequest` allows both roles `admin` and `owner` for those endpoints (current main `src/koin-engine.js` lines 522–525).

## Finding

An Owner logged in with the Owner cookie cannot satisfy `requireUser` for `/api/admin/koin/*`, because the route chooses the Admin cookie. The Koin handler's Owner role allowance is therefore unreachable through the Owner session. Admin-session access is source-verified; Owner Koin Admin access is inconsistent.

Whether Owner is intended to use the Admin Winrate/Koin endpoints or only the separate Owner console is **BELUM DIKETAHUI** from the authoritative ZIP. Do not silently broaden cookie fallback or alter role policy before the Gate 0 contract is resolved. Record this as a route/role ownership blocker requiring explicit mapping and QA.

No authentication code or production data was changed during this audit.
