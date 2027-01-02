# Run 525 — Admin Login visual drift investigation

- Timestamp: 2026-12-26T15:41:00+07:00 (Asia/Jakarta)
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Authority SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Repository: `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch: `audit/gate0-v11`; screenshot commit `cb7cc66feaa72c18508262887788061bf90810f8`
- Worker: `biner`, v89 / 100% traffic; D1 binding `DB` → `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`)
- Mode: production read-only inspection; screenshot capture only; no credentials supplied.

## New capture

- URL: `https://biner.my.id/admin/login`
- Viewport: 1440×900, DPR 1, desktop, full-page PNG embedded in SVG
- Wait: 2,500 ms after navigation
- Artifact: `docs/gate0/screenshots/run525-public-admin-login-1440x900.svg`
- PNG bytes: 234684
- PNG SHA-256: `6100f483f1b59d96d67da7693283e43080941d47afecb2feb3fd278700f60bc8`
- Screenshot endpoint succeeded. The screenshot endpoint did not expose an origin HTTP status; Run 523 previously confirmed this route as HTTP 200.

## Comparison and diagnosis

Run 524's archived same-viewport comparison against the Run 465 baseline reported:
- Global SSIM: 0.812664 (threshold ≥ 0.98)
- Local 8×8 SSIM: 0.946654 (threshold ≥ 0.95)
- Normalized RGB MAE: 0.008194
- Exact-pixel ratio: 0.769656
- `/terms` comparison: SSIM 1.000000, exact pixel match.

The fresh Run 525 capture was visually reviewed beside the Run 523 current capture and Run 465 baseline. The page structure, logo, fields, button and footer remain aligned; the fresh capture visually tracks Run 523 more closely than the older Run 465 capture. The older baseline shows small tone/saturation differences, most visible in the orange CTA and dark surfaces.

Rendered HTML inspection returned title `Admin Login | Biner`, 583,591 HTML bytes, 9 keyframe names and 206 `linear-gradient(` occurrences. Animation declarations include `nx-auth-arrive` (0.62s), `nx-user-float` (8.5s infinite), and `nx-user-glint` (8s infinite). The exact selectors active on the Admin Login card and the renderer/browser-version difference between Run 465 and Run 523 are not proven. These are diagnostic leads, not a confirmed root cause.

The audit-only comparison script was extended in commit `0a25dd60876eac45188f28619cdd2cb396e9534d` to emit regional SSIM/MAE, a 5× difference map and a 50/50 overlay. No new workflow run or CI status is recorded for that script commit yet; no test pass is claimed for it.

## Gate 0 result

Public baseline remains PARTIAL / NO-GO. The fresh capture adds evidence but does not close all public routes/viewports or the Admin Login visual threshold. No public/auth source, production Worker, D1, binding, secret, user, balance, ledger, round, settlement, domain or traffic was changed.
