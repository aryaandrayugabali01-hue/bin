# Authentication route baseline captures

Production Worker: `https://biner.my.id`  
Capture date: 11 December 2026 (Asia/Jakarta).  
Viewports: 390 × 844 CSS px, mobile emulation, full-page JPEG quality 60.

| File | Route | Size | Git blob SHA |
|---|---|---:|---|
| `user-login-390.jpeg` | `/?auth=login` | 42,143 bytes | `f59a3e52f77830aafeffad55d6f2ed334d898ba6` |
| `admin-login-390.jpeg` | `/admin/login` | 9,277 bytes | `72b329452c5e55ba993858bbb15721470b9aac25` |

The images capture the unauthenticated login screens only. No production account was signed in and no account/session was created. Owner login screenshot is not captured. Its source route is mapped in `docs/GATE0_BASELINE.md`; live Owner login provisioning is separately flagged as unverified because the active Worker version did not list Owner credentials/bootstrap secrets and the production `owner_guard` query returned no row.
