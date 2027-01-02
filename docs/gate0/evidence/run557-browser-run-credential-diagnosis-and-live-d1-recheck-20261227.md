# Run 557 — Browser Run credential diagnosis, canonical root screenshots, and live D1 recheck

**Timestamp:** 2026-12-27T20:30:01+07:00 (Asia/Jakarta)  
**Task ID:** G0-557-VERIFY-CLOUDFLARE-BROWSER-BASELINE-48-CAPTURES-AND-RECONCILE-OWNER-PREFLIGHT-001

## Authority and identity

- Reopened Library package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; exact match. Archive integrity: PASS.
- Repository: `aryaandrayugabali01-hue/bin`; main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; parent HEAD `11ce524c51dba3af2d567824daaeb06cdc5dfe5c`.
- Worker `biner`: version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Browser baseline workflow diagnosis

Downloaded and inspected GitHub Actions artifacts for Browser Rendering runs #2 and #3:

- Run #2: `52108942889`, job `161127171886`, artifact `17977025870`.
- Run #3: `52108949323`, job `161132565754`, artifact `17977377312`.
- Both runs failed before receiving an origin response. All 48 route checks in Run #3 recorded Cloudflare Browser Rendering API HTTP 401, error code 10000, message `Authentication error`; screenshot files were missing and capture result was 0/48.
- This is distinct from the earlier origin HTTP 403 requests that were correlated with Bot Fight Mode. The Browser Rendering workflow failure is an API credential/authentication failure, not a new origin 403.
- Official Cloudflare documentation currently requires `Browser Run - Edit` for Quick Actions; the API spec accepts `Browser Run Write`. The old `/browser-rendering` route is documented as deprecated but remains supported. Sources: https://developers.cloudflare.com/browser-run/quick-actions/ and https://developers.cloudflare.com/api/browser-run/quick-action/methods/content-browser-rendering-deprecated/.
- The connected Cloudflare account session successfully executed Browser Run `/content` against the canonical root (HTTP 200, title `Biner | BINER`) and the screenshot endpoint. Therefore the available Cloudflare connection can perform Browser Run, while the GitHub Actions secret currently supplied to the workflow is rejected with HTTP 401.
- Whether the GitHub secret is invalid/revoked, scoped to another account, or lacks Browser Run permission is **BELUM DIKETAHUI**. Its value was not accessed or printed.
- Required credential remediation: use a valid account API token with Browser Run - Edit / Browser Run Write permission for the GitHub Actions capture step. The GitHub connector does not expose secret-value mutation, so no token was changed.

## New canonical root screenshots

Captured directly through the connected Cloudflare Browser Run API, without changing zone security or application resources:

| File | Viewport | Bytes | SHA-256 |
|---|---:|---:|---|
| `run557-public-root-1365x900.png` | 1365×900, DPR 1 | 31981 | `16c74c8104d26bc160243b4188f0c9a4feea01abb723ddc4845dcc3c7897e330` |
| `run557-public-root-390x844-dpr2.png` | 390×844, DPR 2 | 60316 | `3920b96baeb20ac1eff35431c5ac9d55570437c63f03e1f74bc08bc15e018a24` |

These are two verified root-page captures only. They do not close the full 48-capture matrix or same-viewport visual comparison. Public baseline remains PARTIAL / NO-GO.

## Production D1 and Worker settings recheck

Read-only D1 Studio evidence:

- Latest applied migration: `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- `owner_guard`: 0 rows.
- `admin_user_assignments`: table absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`: each 0 rows.
- Current role/status aggregate: 1 Admin/CLOSED, 3 Member/ACTIVE, 11 Member/CLOSED. The increase from two to three ACTIVE Members since Run 556 is observed; the source/event for this latest delta is BELUM DIKETAHUI.
- Worker settings binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap binding name is present. Secret values were not retrieved.
- D1 table inventory confirms the existing account, policy, Koin, ledger, session and audit tables; no new table was created.
- All D1 statements were SELECT/reporting PRAGMA only; each successful statement reports `rowsWritten=0`. `changed_db=false`.

## Gate 0 result

- Browser API workflow: NO-GO due GitHub Actions Browser Run credential HTTP 401.
- Canonical root screenshot proof: 2/48 route/viewport captures; both SHA-256 verified.
- Full public baseline and visual comparison: NO-GO.
- Owner/auth and production parity: NO-GO.
- Overall Gate 0: **NO-GO**.

## Safety

No public/auth source, production Worker, D1 schema/data, binding, secret, domain, DNS, WAF/Bot Fight setting, account, balance, ledger, round or settlement was changed. No migration, DML, provisioning, payment or production deployment occurred.

## Run 557 addendum — completed browser screenshot matrix and account delta

- Canonical domain: 24/24 HTTP 200 captures.
- workers.dev: 24/24 HTTP 200 captures.
- 48/48 capture entries, 36 unique screenshot artifacts after exact-content deduplication; canonical artifact SHA-256 values remain verified; consolidated manifest at `docs/gate0/screenshots/run557-browser/manifest-run557-48.json`.
- Same-viewport visual comparison and API/asset route matrix remain pending.
- Latest active Member registration matched a password USER_REGISTERED audit event at `2026-12-27T12:40:25.637Z`; three ACTIVE Member rows now each match a registration event.
- Browser Run GitHub workflow API credential still returns 401; connected Cloudflare session completed the 48 captures.
- Overall Gate 0 remains NO-GO.


## Run 557 — representative same-viewport visual comparison (2026-12-27T13:45:07.646Z)

Manual side-by-side review of the saved canonical-domain and workers.dev root screenshots:

- Desktop: 1365×900, DPR 1 — `home-desktop.jpg` vs `workers-dev-home-desktop.jpg`.
- Mobile: 390×844, DPR 2 — `home-mobile.jpg` vs `workers-dev-home-mobile.jpg`.
- The header/logo, hero layout, awards strip, feature row, asset ticker placement, carousel, CTA, footer and overall page geometry match. No structural layout drift was observed.
- Only live market ticker values/percentage changes differ between captures, consistent with their separate capture times.
- This is a qualitative root-page comparison. Numeric pixel/SSIM scoring has not been run, and the other 11 routes have not yet received individual side-by-side visual comparison.
- Public baseline therefore remains PARTIAL / NO-GO despite the 48/48 capture PASS.
