# Gate 0 Evidence — public MOU signature flow

**Task:** `G0-PUBLIC-MOU-POSITIVE-FLOW-110`  
**Captured:** 2026-12-13T03:56:00+07:00 (Asia/Jakarta)  
**Authority package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Source ownership and route contract

- Current main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- Public signing API: `POST /api/public/mous/{uuid}/sign`; route match at line 921. It is a public capability-link route and does not require a Member session.
- Input validation: PNG data URL must be 100–600,000 characters; invalid signature returns HTTP 400 `INVALID_MOU_SIGNATURE` (lines 925–927). Name, phone, address, amount and tenor are validated before persistence.
- Document lookup returns 404 `MOU_NOT_FOUND`; non-pending documents return 409 `MOU_NOT_PENDING` (line 946).
- A conditional update requires `status='PENDING_SIGNATURE'`; a lost race returns 409 `MOU_ALREADY_PROCESSED`. Success writes signature/body hashes and signed metadata, writes `MOU_SIGNED_PUBLIC` audit, and returns HTTP 200 `{ok:true,status:'SIGNED'}` (lines 950–957).
- Public page: `GET /mou/{uuid}`, source match at line 2043. Pending documents render the signing form; signed documents render the saved signature; missing documents return 404 and inactive status returns 410.
- Client: `src/mou-template.js` blob `d2d9c9a76749d58d5f04aab6c5924144733cbbe1`, line 2; submits same-origin POST with credentials to `/api/public/mous/{uuid}/sign`.

## Synthetic CI evidence

- Candidate test: `tests/gate0-mou-public-signing.test.mjs`, blob `5cccbe2dc11faebccfa054f2d52d5c37a56f07dc`.
- Exact candidate PR #40 head: `7b549b1e10045999cd7cf42fd98735a8fec07fc2`.
- Actions #597 / run `49023168432` validation passed 420/420; production deploy skipped.
- CI log confirms:
  - Test 115: valid synthetic signature returns HTTP 200, status SIGNED, stores the final document and signature hashes, and writes one public audit record.
  - Test 116: repeated signing returns HTTP 409 `MOU_NOT_PENDING`; only one update and audit row occur.
  - Test 117: malformed PNG signature returns HTTP 400 `INVALID_MOU_SIGNATURE`; document remains PENDING_SIGNATURE and no update/audit occurs.
- Tests use an isolated synthetic D1 stub. They do not mutate or prove a successful signature against production data.

## Production public baseline

- Existing v65 public smoke evidence (Run 59) covers 38 source-derived URLs: 37 HTTP 200 and one expected 404 for a deliberately invalid MOU UUID; all 22 embedded static assets returned HTTP 200.
- Fresh production read-only query found zero rows in `mou_documents`. Therefore no real positive MOU link is currently available for a live success smoke test; this remains BELUM DIKETAHUI for production.
- Existing current-v65 Home screenshot evidence remains 390×844 with SHA-256 `635e9c2f5a24c61259b4fe71441ce8e2584fa81343d5fc88b6c8492f57686a3c`. Approved historical same-device provenance/pixel diff remains incomplete.

## Decision and impact

Public MOU source flow and synthetic success/replay/invalid-input behavior are verified. Production positive signing remains untested because the production MOU table is empty. Public baseline remains PARTIAL; Gate 0 remains NO-GO.

No public/auth source, route, page, Worker, D1 schema/data, balance, ledger, round, settlement, user, session, secret or deployment was changed.
