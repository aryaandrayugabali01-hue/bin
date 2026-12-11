# BINER v1.1 Gate 0 Execution Progress

## Run 14 — Admin target-role security regression (2026-12-12T04:29:12+07:00)

- **Task ID:** `G0-AUTH-ADMIN-TARGET-ROLE-014`
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Production baseline:** `main` `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; Worker `biner` v65, 100% traffic; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- **QA branch / PR:** `fix/gate0-owner-bootstrap-session-main-current`, PR #40, draft/open/unmerged, head `daddc68a97825d872f3eed6a74a0cb451fd888f6`.
- **Files changed on QA branch:**
  - `src/index.js`: validate legacy Admin wallet-adjust target role before idempotency; repeat Member-role predicate inside atomic UPDATE.
  - `tests/gate0-admin-wallet-target-role.test.mjs`: Admin/Owner rejection, Member success, and target-role race regression using synthetic SQLite.
  - `tests/idempotency-batch-failure.test.mjs`: adapt the existing fake D1 target lookup so batch-failure cleanup remains covered.
- **QA commits:** `b369a0fab461c6455aaa692f01846f35f627622b`, `d235b89f875fc1d079ecf1c34c053761a0b0b4e7`, `41122c39abc18cfa525136593398d2ce006ede96`, `daddc68a97825d872f3eed6a74a0cb451fd888f6`.
- **Command / CI:** GitHub Actions run #534 (`48879634418`), `npm run check && npm test`: **396/396 passed**. Local D1 migrations: 22 applied; export/restore into isolated SQLite: 19 application/migration tables, 0 FK violations. Production deploy job skipped.
- **Production D1 evidence:** SELECT-only snapshot, 22 migrations, 19 application/migration tables, 1 Admin, 3 Members, 0 Owner, 18 legacy wallet rows all owned by Member-role accounts; `rows_written=0`, `changed_db=false`.
- **Files updated on audit branch:** `GATE0_BASELINE.md`, `API_INVENTORY.md`, `AUTH_ISOLATION_AUDIT.md`, `QA_RELEASE_BASELINE.md`, `GATE0_DECISION.md`, and this progress ledger.
- **Blockers:** PR #40 is unmerged; production main still contains the old target-role behavior. Production Owner identity/credential/bootstrap authority, Koin API/schema/outcome engine, external API consumers, historical public pixel comparison, complete Market Reference contract, remote D1 restore and Worker rollback drills remain unresolved.
- **Production impact:** no public/auth source, Worker, D1 schema/data, balance, ledger, round, settlement, user, session or secret changed.
- **Next exact task:** finish historical public-baseline comparison and external API consumer inventory; keep Gate 0 NO-GO until all critical rows are evidenced.

## Run 14 continuation — external API consumer inventory

- **Task ID:** `G0-API-EXTERNAL-CONSUMERS-014B`
- **Search:** owner-scoped GitHub code search for `biner.my.id`, `biner.premiumdigital-id.workers.dev`, and `/api/admin/wallet/adjust`.
- **Finding:** no indexed direct Biner-host references were found outside the BINER repository. A same-path handler exists in `nexus`, but its Wrangler config uses Worker `nexus`, domain `nexustrade.web.id`, and D1 `nexustrade-db`; this is a separate deployment/source copy, not a proven Biner consumer.
- **Status:** repository search narrowed the known set; complete external caller ownership remains BELUM DIKETAHUI because private/unindexed code, third-party clients and live request-owner mapping are not established.
- **Production impact:** none.
- **Next:** continue public baseline historical paired capture feasibility and close remaining route/API error/retry evidence where source/deployment evidence permits.
