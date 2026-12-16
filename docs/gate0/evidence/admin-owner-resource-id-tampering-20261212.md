# Admin/Owner Resource-ID Tampering Verification — Gate 0

**Task ID:** G0-AUTH-ISOLATION-029  
**Inspection time:** 2026-12-12T14:53:06+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Current main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Candidate PR:** #40, branch fix/gate0-owner-bootstrap-session-main-current  
**Candidate head:** 86bac9e33f17d399f910e14cca0d68c5d604b45f  
**Environment:** synthetic SQLite/Worker regression tests in GitHub Actions; production Cloudflare metadata and D1 SELECT-only.

## 1. Verified target-ID regression coverage

The existing candidate suite already covered the task's principal target-ID cases. The run verified the following source/test files rather than adding duplicate assertions:

| Test file | Cases | Verified behavior |
|---|---:|---|
| tests/gate0-admin-owner-target-races.test.mjs | 6 | Owner cannot delete Member/Owner targets; last active Admin is preserved; concurrent deletion preserves one active Admin; Admin status target role is rechecked after lookup; only Member status may be changed; Admin/Owner/self targets are rejected. |
| tests/gate0-admin-owner-target-runtime.test.mjs | 10 | Exact deposit/withdrawal proof target; approved-only Owner proof access; selected Member deposit approve/reject; selected withdrawal proof upload/approve/reject; exact MOU detail and acknowledgement target. |
| tests/gate0-admin-wallet-target-role.test.mjs | 3 | Admin cannot adjust Admin/Owner wallets; Member adjustment creates one ledger/idempotency/audit record; role change between lookup and update prevents the wallet mutation. |
| tests/gate0-extended-ownership.test.mjs | 2 | Member A/B transaction history is separated; wrong-role sessions cannot enter the enumerated Admin/Owner namespaces. |
| tests/gate0-member-owner-isolation.test.mjs | 4 | Member A/B wallet, notification, MOU, position and profile ownership; foreign resource IDs and client-supplied user_id are rejected/ignored. |

These tests use isolated synthetic data and do not access real user records. The Admin/Owner target tests cover the currently identified legacy privileged ID-bearing route families; they do not establish live production authentication.

## 2. Candidate CI and isolated recovery evidence

- GitHub Actions workflow: Biner CI.
- Run #555: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48949576673
- Candidate commit: 86bac9e33f17d399f910e14cca0d68c5d604b45f
- npm run check: PASS.
- npm test: PASS, 412/412, 0 failures.
- Local D1 migrations: PASS.
- Local D1 export and restore into isolated SQLite: PASS, 19 application tables, 22 migrations, 0 foreign-key violations.
- Production deploy job: SKIPPED.

A transient preceding run #554 failed 2 of 419 tests because seven additional duplicate tests introduced during this execution compared Node SQLite null-prototype result objects with plain object literals using deepStrictEqual. Those duplicate tests were removed in commit 86bac9e; the existing dedicated target-race/runtime suite was retained. The final validation is run #555, 412/412 PASS.

## 3. Fresh production identity and data boundary

- Worker: biner; deployment 96b26110-9432-4d9d-915b-2e7193fd9c54; active version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100%; domain biner.my.id.
- D1 binding DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Read-only catalog: 19 application tables plus internal _cf_KV; 22 applied migrations, latest 0022_dipay_qris_invoices.sql.
- Owner aggregate SELECT: owner_guard_rows=0, active_owner_users=0, active_admin_users=1, active_member_users=3.
- Worker secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY names are present. Secret values were not read.
- D1 query metadata: rows_written=0; no production DDL/DML, migration, provisioning, or restore occurred.

## 4. Remaining gaps and decision

1. **Synthetic target-ID coverage: PASS** for the listed legacy privileged endpoints.
2. **Production Owner readiness: NO-GO.** There is no active Owner, no owner_guard row, and no Owner credential/bootstrap binding names. A synthetic Owner session is not production authority.
3. **Koin A/B ownership: BELUM DAPAT DIUJI.** Current production main/D1 has no Koin balance, round, history, statistics, policy, batch, or Winrate resources.
4. **Admin list data minimization: BELUM DIKETAHUI.** Current source /api/admin/users and /api/admin/accounts does not filter role='user' and can include control-account rows when account fields exist. The active package does not specify whether Admin may view Owner control-account profile/bank/account details. This remains an explicit privacy/role-scope question, not an assumed authorization defect.
5. **Live authenticated Admin/Owner routes and external consumers: BELUM DIKETAHUI.** No production privileged request was made.

**Task result:** G0-AUTH-ISOLATION-029 closes the synthetic legacy privileged resource-ID regression coverage. It does not close production Owner readiness or Koin account isolation. Overall Gate 0 remains **NO-GO**.

## 5. Change boundary

Only candidate test cleanup and audit documentation were committed. Public/auth source on main, production Worker, production D1 schema/data, balances, ledger, rounds, settlements, users, sessions, and secret values were not changed. Candidate deployment was skipped.
