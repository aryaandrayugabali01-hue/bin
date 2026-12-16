# Run 168 — current Worker public/auth screenshot baseline

- Captured: 2026-12-14T01:34:09.805Z UTC / 2026-12-14T08:34:09.805+07:00 Asia/Jakarta.
- Worker: `biner`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`; 100% traffic.
- Domain: `https://biner.my.id`.
- Browser Rendering browser/user-agent: Chrome 152.0.7977.64; DPR 1; JPEG quality 60.
- Captures succeeded: 1/7. Exact HTTP response status is not exposed by the screenshot endpoint and remains **BELUM DIKETAHUI** for these individual captures.

| Capture | Route | Viewport | SHA-256 (decoded JPEG) | Bytes |
|---|---|---:|---|---:|
| `home-390x844` | `/` | 390×844 | `d0d2d82a863603e7b1a461244c43ccaf55168ee1ab594cbef36a46f393de1b0d` | 42252 |

## Failed captures

- `home-1440x1000`: Cloudflare API error: POST /accounts/67d2069a9ae076d3ce63a9aca629ea8b/browser-rendering/screenshot returned HTTP 429 (Ray ID a6997706dd9498ce-SJC).

{
  "success": false,
  "errors": [
    {
      "code": 2001,
      "message": "Rate limit exceeded"
    }
  ]
}

Cloudflare rate limited this request and asks to wait 10 seconds. Do not send it again sooner: it will be refused again and count against the limit.
- `terms-390x844`: Cloudflare API request not sent: POST /accounts/67d2069a9ae076d3ce63a9aca629ea8b/browser-rendering/screenshot.

{
  "success": false,
  "errors": [
    {
      "message": "This request was not sent: Cloudflare rate limited an earlier request in this code and asks to wait 10 more seconds. Do not send it again sooner: it will be refused again and count against the limit."
    }
  ]
}
- `privacy-390x844`: Cloudflare API request not sent: POST /accounts/67d2069a9ae076d3ce63a9aca629ea8b/browser-rendering/screenshot.

{
  "success": false,
  "errors": [
    {
      "message": "This request was not sent: Cloudflare rate limited an earlier request in this code and asks to wait 10 more seconds. Do not send it again sooner: it will be refused again and count against the limit."
    }
  ]
}
- `register-390x844`: Cloudflare API request not sent: POST /accounts/67d2069a9ae076d3ce63a9aca629ea8b/browser-rendering/screenshot.

{
  "success": false,
  "errors": [
    {
      "message": "This request was not sent: Cloudflare rate limited an earlier request in this code and asks to wait 10 more seconds. Do not send it again sooner: it will be refused again and count against the limit."
    }
  ]
}
- `admin-login-390x844`: Cloudflare API request not sent: POST /accounts/67d2069a9ae076d3ce63a9aca629ea8b/browser-rendering/screenshot.

{
  "success": false,
  "errors": [
    {
      "message": "This request was not sent: Cloudflare rate limited an earlier request in this code and asks to wait 10 more seconds. Do not send it again sooner: it will be refused again and count against the limit."
    }
  ]
}
- `owner-login-390x844`: Cloudflare API request not sent: POST /accounts/67d2069a9ae076d3ce63a9aca629ea8b/browser-rendering/screenshot.

{
  "success": false,
  "errors": [
    {
      "message": "This request was not sent: Cloudflare rate limited an earlier request in this code and asks to wait 10 more seconds. Do not send it again sooner: it will be refused again and count against the limit."
    }
  ]
}
## Interpretation

- These captures refresh current visual evidence only. They do not prove historical approved design, route HTTP status, or numerical visual regression.
- Existing full route smoke evidence remains separately recorded in prior run reports; no 200 status is inferred from screenshot success.
- No public/auth source, production Worker, D1, account, session, secret, balance, ledger, round, settlement, or user data was changed.
