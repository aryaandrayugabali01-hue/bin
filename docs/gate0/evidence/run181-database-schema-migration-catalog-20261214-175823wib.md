# Gate 0 Evidence — Main-branch D1 migration/schema source catalog

**Timestamp:** 2026-12-14T17:58:23+07:00 (Asia/Jakarta)  
**Task:** `G0-DATABASE-SCHEMA-MIGRATION-CATALOG-181`  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package checks:** ZIP integrity PASS; MANIFEST 64/64 SHA-256 and byte-size checks PASS.  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main SHA:** `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`  
**Audit branch before this evidence:** `audit/gate0-v11` at `504a097b1016d37f7a3b7379b07efec4006b5891`  
**Worker config source:** `wrangler.jsonc`, blob `e413ba3f6f7005e860617ee98336f97a177cdfd5`  
**Package config source:** `package.json`, blob `1ea736de9b20ea4923714895b04354ccdd27557a`

## 1. D1 binding in current main source

`wrangler.jsonc` names Worker `biner`, entry `src/index.js`, and D1 binding `DB` -> database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migrations directory `migrations`. This confirms repository configuration only; it does not independently prove current live Cloudflare settings.

## 2. Exact migration file catalog on main

GitHub Contents API for `migrations/` on main returned 22 SQL files. Every listed file was fetched from the raw main path and parsed for CREATE TABLE, CREATE INDEX, CREATE TRIGGER and ALTER TABLE statements. The full filename/blob SHA catalog is:

| Migration | Git blob SHA |
|---|---|
| `0001_initial.sql` | `323546a2a1adb20410d5828ace46b0ea08d99fd9` |
| `0002_idempotency.sql` | `769cc4f0e5883fbb93024c09ed8c61667dae989b` |
| `0003_whatsapp_auth.sql` | `0b694d973db86566955e96a52279567100d8e935` |
| `0004_idr_deposit_proof_trade_settlement.sql` | `b5afeb890fc468c0a141c21009ec5acb968aab26` |
| `0005_system_control.sql` | `2d7abcac45adcb1d1065a760fb367f071dc13c3e` |
| `0006_account_review_audit_immutability.sql` | `5fe91576b2ca41ea6cb88af985b52cdb4c3c95fb` |
| `0007_invite_codes.sql` | `38da05b0981afe1ed1c83d433eafb90c29308f4d` |
| `0008_trade_contract.sql` | `8359bb4d642d58d9ea1471424076012153e2e8b6` |
| `0009_audit_entity_lookup.sql` | `28200893fd458209eb490ad3207fb8af29d2d336` |
| `0010_align_user_wallets_with_shariaearn.sql` | `cc608f59842c01ccebafa119d41c94d6204f4781` |
| `0011_user_notifications.sql` | `66e4e3efa4f9ec2522c0a438300b2aa6be908a15` |
| `0012_trade_open_rate_limit.sql` | `25185776f972198c3534999919cbf9fc0e493296` |
| `0013_withdrawal_payout_proof.sql` | `ab3a4f3958eeab7ac9acf2040a612e6590de17a8` |
| `0014_invitation_whitelist.sql` | `21f9541e2afdce20b98adbcbeb1797684c95cd37` |
| `0015_transaction_notifications.sql` | `2e474c9c617c4a03b4e238cae4c33c2830d2830a` |
| `0016_exchange_notifications.sql` | `331dec0af7285ccb7b76da32aba9cb4b6293cd75` |
| `0017_biner_invitation_whitelist.sql` | `e207a6e23fba7c28c21c93ba9503dcb1058f150a` |
| `0018_mou_digital_signature.sql` | `208013e7e21dd97a97fc7e0bdf604f63d162e351` |
| `0019_mou_investor_fields_signature_image.sql` | `77a0023d91ec3cb64dd92ef5dad947b5d18aac31` |
| `0020_trade_balance_snapshot.sql` | `854c154b9408d84d3c5ee24a6e062034cc82e892` |
| `0021_google_auth_identities.sql` | `0165ec2eddc515b8b77ef1fa4727a9c9dced7240` |
| `0022_dipay_qris_invoices.sql` | `0f90d76d16dc6a8f451952b9e1a71692bcd22908` |

## 3. DDL object inventory derived from the 22 source files

**Application tables created (18):**
`users`, `sessions`, `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `positions`, `audit_logs`, `owner_guard`, `auth_attempts`, `idempotency_requests`, `system_control`, `invite_codes`, `user_notifications`, `trade_open_rate_limits`, `mou_documents`, `auth_identities`.

**Explicit named indexes declared (23):**
- `idx_sessions_user`, `idx_sessions_expiry`, `idx_ledger_user_created`, `idx_ledger_reference`, `idx_deposits_status`, `idx_withdrawals_status`, `idx_exchange_user_created`, `idx_positions_user_status`, `idx_positions_status`, `idx_audit_created`, `idx_audit_actor`
- `idx_idempotency_created`, `users_phone_unique`, `idx_audit_entity_action_created`
- `idx_user_notifications_user_read_created`, `idx_user_notifications_reference`
- `idx_mou_documents_user_created`, `idx_mou_documents_status_created`, `idx_mou_documents_admin_response`
- `idx_auth_identities_user_provider`
- `idx_deposits_provider_invoice`, `idx_deposits_provider_ref`, `idx_deposits_provider_status`

**Distinct named triggers created/replaced (15):**
- `ledger_no_update`, `ledger_no_delete`
- `deposit_first_pending_not_verified`, `deposit_approval_verifies_bound_account`, `audit_logs_no_update`, `audit_logs_no_delete`
- `invite_codes_whitelist_insert`, `invite_codes_whitelist_activate` (redefined by migration 0017; not additional final trigger names)
- `deposit_notification_created`, `deposit_notification_approved`, `deposit_notification_rejected`
- `withdrawal_notification_created`, `withdrawal_notification_approved`, `withdrawal_notification_rejected`
- `exchange_notification_created`

There are 46 ALTER TABLE statements across migrations 0003, 0004, 0008, 0013, 0019, 0020 and 0022. The source declares 23 explicit indexes; the prior production `sqlite_master` snapshot reported 46 index objects, which also includes SQLite autoindexes. The counts describe different catalog layers and must not be treated as a one-to-one mismatch.

## 4. Reconciliation with the last verified production D1 snapshot

The last recorded live SELECT-only snapshot is Run 176 at `2026-12-14T15:31:33+07:00` in `DATABASE_LEDGER_MAP.md`:
- 18 application tables; 21 `sqlite_master` table objects including `d1_migrations`, `_cf_KV`, and `sqlite_sequence`.
- 22 applied migration rows, latest `0022_dipay_qris_invoices.sql`.
- 46 index objects and 15 trigger objects.
- No Koin account, Koin ledger, reservation, round, policy, batch or outcome tables.
- Existing 18 wallet rows are legacy asset wallets; legacy ledger and positions are empty in that snapshot.

**Fresh production applied-state verification in this run: BELUM DIKETAHUI.** The scheduled non-interactive Cloudflare read-only query did not execute; no current `d1_migrations` result was returned. Therefore the 22-applied statement above remains the last verified historical snapshot, not a newly revalidated live fact.

## 5. Koin implications and write boundary

The source migration chain remains a legacy asset wallet/trading schema. No migration filename or DDL object introduces Koin balances, Koin ledger, reservations, round lifecycle, immutable policy snapshots, winrate batches, or Koin settlement. Koin storage units, reservation semantics, balance source, recovery and idempotent settlement remain **BELUM DIKETAHUI / NOT IMPLEMENTED IN CURRENT SCHEMA**.

This run issued no D1 SQL, DDL, DML, migration, export, restore, provisioning, or production write. Production rows written: 0; database changed: false.

## 6. Verification references

- Main branch commit: `https://github.com/aryaandrayugabali01-hue/bin/commit/5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`
- Wrangler config: `https://github.com/aryaandrayugabali01-hue/bin/blob/main/wrangler.jsonc`
- Migration directory: `https://github.com/aryaandrayugabali01-hue/bin/tree/main/migrations`
- Prior live D1 evidence: `docs/gate0/DATABASE_LEDGER_MAP.md`, Run 176.
- Audit CI before this report: Actions run `49269273113`, audit branch head `504a097b1016d37f7a3b7379b07efec4006b5891`, validation PASS, 300/300 tests, production Worker deploy SKIPPED.


## 7. Exact-head CI closeout

- Audit commit: `35588782c8cb42ef2116f33520c3bcbba96a96c3`.
- GitHub Actions run #901 / `49271307862`: SUCCESS; validation job `151589990429`.
- Source pack PASS; dependencies PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failures; runtime change classifier `runtime_changed=false`; production Worker deploy SKIPPED.
- The CI result validates the exact commit containing this migration catalog. No production deployment or D1 operation was run.
