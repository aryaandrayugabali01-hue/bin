# Gate 0 — Admin Winrate source and screen audit (Run 145)

**Task:** G0-ADMIN-WINRATE-SOURCE-AND-SCREEN-AUDIT-160 — CLOSED  
**Timestamp:** 2026-12-13T11:37:20+07:00 (Asia/Jakarta)  
**Main:** 109877939349191b5951fd765bf57c581642762e  
**Sources:** src/ui.js bd414ee9187e4690a13b92da92634bc5d75a82a8; src/index.js 7223896e43dfb229afc0d0d1e7d84a41874dbd18.  
**Authoritative design:** 00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md and mockups 24, 25, 26.  
**Mode:** source/schema audit only; no writes or deployment.

## 1. Required Admin screens versus current UI

The authoritative package defines three distinct Admin Winrate screens:
- 24_Admin_Winrate_Global.png
- 25_Admin_Winrate_Per_User.png
- 26_Admin_Winrate_Audit_Log.png

Current main implements one Admin tab named Winrate inside adminView(). It contains:
- one disabled Global numeric input;
- one disabled Per User text input;
- a static BELUM AKTIF notice;
- no save/confirm action;
- no Global/Per User sub-tabs;
- no policy preview, target-versus-actual separation, batch configuration, effective-time schedule, policy status/version, reason, actor, or policy audit history.

The current dashboard shows Koin Engine and Winrate as BELUM and states no policy/snapshot/outcome engine is available. CSS class remnants for winrate preview do not constitute a working screen or control.

## 2. Backend/API and role enforcement

- adminView() fetches only /api/admin/users and /api/admin/audit.
- No /api/admin/winrate or policy endpoint is present in src/index.js or called by the UI.
- Current backend source contains zero references to BATCH_QUOTA, PROBABILITY, policy_version, effective_at, batch_id, or /api/admin/winrate.
- The only adminWinrate references are health/config response flags explicitly set to NOT_CONFIGURED.
- Existing Admin users/audit routes use the biner_admin_session and requireRole(user,['admin']). No Winrate-specific route/permission/audit path exists because no policy endpoint exists.
- Current D1 schema has no Koin, round, Winrate, policy, or reservation tables.

## 3. Required policy semantics not implemented

No active source implementation was found for:
- GLOBAL default policy and PER_USER override/precedence;
- Global pause blocking all new rounds;
- PROBABILITY or isolated BATCH_QUOTA distribution;
- batch randomization, partial/rounding remainder records;
- policy version/effective time/status/actor/reason;
- immutable policy snapshot on accepted rounds;
- append-only policy audit trail;
- server-side outcome selection and round invariance;
- Member effective-winrate disclosure.

## Decision

**Admin Winrate implementation: NO-GO / NOT IMPLEMENTED.** Current Admin page is a disabled placeholder, not the three required functional screens. Admin role enforcement exists for current users/audit routes but cannot be validated for a Winrate API that does not exist.

No source code, schema, data, account, secret, Worker, or production resource was changed.
