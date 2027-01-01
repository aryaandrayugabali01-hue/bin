# Run 683 — live read-only production inventory audit (2027-01-01, WIB)

**Method:** GitHub Actions run of `BINER Gate 0 Production Snapshot Restore` on the exact
candidate `arena/02e8dc21-bin`; the workflow's Cloudflare credential performs **read-only**
GET/POST-SELECT calls only. The report is published as a PR #176 comment and to the job summary.
No Cloudflare resource was mutated.

## Live facts observed (read-only)

| Fact | Observed value | Source |
|---|---|---|
| Worker secret **names** | `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `GET /accounts/{acct}/workers/scripts/biner/secrets` HTTP 200 |
| Worker binding names | same four + `DB` | `GET .../settings` HTTP 200 |
| Recent Worker deploy versions | `dbe2fa7d…` (2026-12-15T04:30:16Z), `e24e7101…`, `ef5783cc…` | `GET .../deployments` HTTP 200 |
| D1 migration head query | **HTTP 403** — credential lacks D1 query permission | `POST /d1/database/{id}/query` |
| Owner custody / schema presence query | **HTTP 403** | same endpoint |
| Stake trigger query | **HTTP 403** | same endpoint |

## Interpretation
1. **Owner custody is absent in production** — no `OWNER_USERNAME`, `OWNER_PASSWORD` or
   `BINER_BOOTSTRAP_KEY` binding exists on Worker `biner`; only legacy `ADMIN_USERNAME` /
   `ADMIN_PASSWORD` and Google OAuth names are present. G0-8 remains **BLOCKED**.
2. **No Dipay/Top Up secrets exist in production** — no `DIPAY_*` binding is present, so the
   AC-1 Top Up feature is coded and locally accepted but **not configured in production**.
   B-19 (Dipay readiness) remains **BELUM DIKETAHUI**.
3. **Production Worker has not been deployed since 2026-12-15** (latest version `dbe2fa7d…`),
   consistent with production still being Worker v89 / D1 `0028`-era.
4. The CI Cloudflare credential **can read Worker-level metadata but receives 403 on D1 query**.
   The snapshot export path (`/d1/database/{id}/export`) previously succeeded, so D1 read via
   export works while `/query` does not; D1 facts in this run therefore stay **BELUM DIKETAHUI**
   from the audit endpoint (the separate export/restore rehearsal is the D1-evidence path).
5. The legacy `ADMIN_USERNAME` / `ADMIN_PASSWORD` bindings are exactly what the v1.1 Owner-only
   control-login design retires; they must be replaced by Owner-provisioned Admin accounts during
   the approved G0-8 step, not by deploying a token in Git.

## Follow-up finding — CI Cloudflare credential is stale (2027-01-01, later run)
- `GET /user/tokens/verify` → **HTTP 401 `Invalid API Token`**.
- `POST /d1/database/.../export` → **`10000: Authentication error`** (`export-production-d1-snapshot.mjs`).
- `GET .../workers/scripts/biner/secrets` and `/settings` and `/deployments` → HTTP 200.
  The Worker reads still work, so the repository secret (`CLOUDFLARE_API_TOKEN` / `CF_API_TOKEN` /
  `CLOUDFLARE_TOKEN` chain) is partially functional and cannot read D1 at all now.
- Consequence: the production snapshot restore rehearsal (G0-9/G0-10/G0-4 evidence) depends on that
  credential; the last successful export was 2027-01-01 06:15 UTC (run `53099265658`).
  Until the secret is replaced with a fresh token that has **D1 Read + Workers Scripts Read**
  (or the export path is re-run with a working token), all live D1 facts stay **BELUM DIKETAHUI**
  and G0-4/G0-9/G0-10 cannot be re-verified.
- The token supplied in chat is not used in the repository; the sandbox has no TLS egress to
  `api.cloudflare.com` (HTTP 000, `SSL_ERROR_SYSCALL`) and `gh secret set` returns HTTP 403.

## Still required for Gate 0 GO
- Cloudflare API token with **D1 read** scope (or run the restore/export path) to re-establish
  live D1 facts (`d1_migrations`, Owner rows, schema presence, stake trigger).
- Owner credentials provisioned as Worker secrets through the Cloudflare dashboard (never in Git/chat).
- Dipay live/sandbox credentials and registered callback URL (B-19).
- Twelve-symbol provider acceptance evidence (G0-6).
- Independent security review and protected `production` environment (G0-3/G0-11).
- Production D1 migration to `0041` via approved change control, then smoke (G0-12).

`BINER_FULL_STACK_PRODUCTION_READY = NO-GO` remains.
