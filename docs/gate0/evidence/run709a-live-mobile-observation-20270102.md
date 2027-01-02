# G0-R709A — live mobile observation artifact

**Observed:** 2027-01-02T01:26:20Z to 01:26:57Z (08:26–08:26 WIB)  
**Workflow:** BINER Production Live Observation, run `53229272384`, job `164838394404`.  
**Artifact:** [production-live-observation.zip](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53229272384/artifacts/18437771025)  
**Artifact ID:** `18437771025`; ZIP SHA-256 `ee852f78594aee4e1b374f185b9e0ce8565b6303434168ae4d0efabbd86ea1a5`.

## Mobile browser evidence
- Host: `https://biner.premiumdigital-id.workers.dev/`
- Viewport: 393×852 mobile emulation.
- Root HTTP 200; document readyState `complete`.
- Logo exists; animation `nx-boot-breathe`; splash is hidden after page load; old spinner animation and orbit SVG are absent.
- Page errors: 0; failed requests: 0; one console 401 from an unauthenticated protected API probe.
- Screenshot SHA-256: `4be3493166225c6637fc5f02f7d0da1078d9064ded8aa6d2521174d1ad404f93`.
- Browser JSON SHA-256: `1384e5a53714def4b988628f35281919f9f62400a08c47b2654785b3e4708520`.
- Report JSON SHA-256: `adb3d8c4f1ce835756e8f47a8b14320b4de4a973725322934231de576e26f40f`.

## Live endpoint observations
- workers.dev `/`: 200; `/api/health`: 200; database=true, mode=KOIN_PREVIEW, realExecution=false, legacyFeatures=DISABLED, koinEngine=READY, Admin Winrate=NOT_CONFIGURED.
- workers.dev `/api/ready`: 503 / NOT_READY; topup_schema=false, admin_assignment_schema=false, auth_epoch_schema=false.
- Custom domain `biner.my.id`: all tested routes returned 403 with Cloudflare challenge mitigation. Origin response remains unverified on the custom domain.
- The deployed source observation reports `IDR_PER_KOIN=100` and Top Up QRIS enabled in configuration; Top Up readiness is false because the production schema is missing. No order/payment was created.
- Public landing page content still describes a digital-asset wallet/trading platform and displays market assets. The public page is frozen by BOS instruction; this is recorded as a contract/legal-copy discrepancy, not changed.

## Decision
The mobile boot/loader observation passes for the deployed v95 Worker on workers.dev. This does not pass Member functional acceptance, readiness, market acceptance, Owner auth, custom-domain public baseline, or production parity. Gate 0 remains NO-GO.
