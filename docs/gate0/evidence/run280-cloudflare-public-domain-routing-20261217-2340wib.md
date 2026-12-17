# Run 280D — Cloudflare public-domain routing inspection

Timestamp: 2026-12-17T23:40:00+07:00 (Asia/Jakarta)

Read-only Cloudflare API evidence:
- Zone biner.my.id: ID 14bdf0d7d8a1d0a4cc70618c347eb0d6, status active, not paused.
- Workers custom-domain record: ID 85cc90f0dbe7ecd9e6dbc8a6c86e87d91f981c8b, hostname biner.my.id, service biner, environment production, enabled=true, previews_enabled=false.
- The zone Workers Routes endpoint returns an empty list. This is consistent with the domain being attached through the Workers custom-domain mechanism rather than a zone route.
- DNS record for biner.my.id includes a proxied AAAA record 100:: with origin_worker_id matching the custom-domain record. A TXT Google Search Console verification record is also present.
- Domain ownership and routing are therefore configured to the existing Worker biner. No DNS, route, custom-domain or Worker settings were changed.

Public HTTP limitation:
- Direct web retrieval of /, /privacy and /terms returned internal access errors in this run. This is not a valid HTTP status and does not prove the routes are unavailable.
- No fresh browser screenshot or route-level HTTP status was captured. Prior baseline artifacts remain the only screenshot evidence. PUBLIC_BASELINE remains PARTIAL.
