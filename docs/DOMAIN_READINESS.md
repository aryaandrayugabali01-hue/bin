> **HISTORICAL DOMAIN SNAPSHOT — 9 December 2026.** Cloudflare zone/Worker/DNS/TLS facts below are point-in-time observations only and must be re-read before any domain or production operation. Current live Worker/D1 status was not independently reverified in the Revision 6 audit; treat it as BELUM DIKETAHUI until refreshed. See [current checkpoint](BINER_EXECUTION_STATE.md).

# Biner — Domain Readiness

Last checked: 9 December 2026

## Cloudflare resources

- Account: connected Biner Cloudflare account
- Worker: `biner`
- Existing D1 database: `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`)
- Zone: `biner.my.id`
- Zone ID: `14bdf0d7d8a1d0a4cc70618c347eb0d6`
- Zone type: `full`
- Zone status: `active`
- Zone is not paused.

## Nameserver delegation

Cloudflare assigned these authoritative nameservers to the zone:

- `marty.ns.cloudflare.com`
- `sharon.ns.cloudflare.com`

Cloudflare recorded these previous/original nameservers:

- `ns1.idwebhost.id`
- `ns2.idwebhost.id`

The zone is now `active`, and the Cloudflare Workers Custom Domain resource is enabled for `biner.my.id` on Worker `biner`. Cloudflare's zone reports the assigned nameservers. Parent/registrar delegation was the action that moved the zone to active; public resolver checks are still recommended for a final independent DNS confirmation.

### Required registrar action

At the registrar account that currently controls the domain, replace the current nameservers with the exact two Cloudflare nameservers above. The original nameserver metadata points to IDWebHost, but the registrar account and access are not verified from this Cloudflare connection.

Before changing nameservers, export or inspect the existing DNS records at the old DNS host. The new Cloudflare zone currently has no DNS records. A Cloudflare DNS scan returned `total_records_parsed: 0`, and the scan review list is empty. This does not prove that the old host had no records; recreate any required website, email, verification, and other records in Cloudflare before/after cutover as appropriate.

## DNS state observed in Cloudflare

- DNS record: AAAA `biner.my.id` → `100::`, proxied, TTL automatic
- Worker Domain records for `biner.my.id`: 1
- Worker Domain: `biner.my.id` → service `biner`, `enabled: true`
- TLS certificate ID: `f64f715b-313d-4aa6-aadb-e45c9df54e29`

## Worker hostname and TLS

Cloudflare Workers Custom Domains require an active zone and a Worker. Once the zone reaches `active`, attach `biner.my.id` as a Custom Domain to Worker `biner`. Custom Domains create the DNS record and issue the TLS certificate through Cloudflare.

Do not configure a Worker Route for this hostname: Biner's Worker is the origin application, so Custom Domain is the appropriate integration.

Expected application URL after attachment:

`https://biner.my.id`

Configured Dipay callback endpoint (connectivity test only; payment callbacks remain fail-closed):

`https://biner.my.id/api/dipay/callback`

The existing workers.dev callback remains the only currently known endpoint until the custom domain is attached. It currently returns `DIPAY_CALLBACK_NOT_CONFIGURED` (HTTP 503), so do not register either callback as the live payment callback until the Dipay API and signature contract is implemented and verified.

## Completion checklist

- [x] Cloudflare account access verified.
- [x] Existing Worker `biner` verified.
- [x] Cloudflare zone `biner.my.id` created.
- [x] Assigned Cloudflare nameservers recorded.
- [ ] Existing DNS records reviewed/exported from old DNS provider.
- [x] Cloudflare zone status is `active`.
- [x] Custom Domain `biner.my.id` attached to Worker `biner` and enabled.
- [x] Cloudflare DNS record is present.
- [x] TLS certificate resource is assigned to the hostname.
- [ ] Independent public resolver and browser HTTPS smoke test completed.

## References

- Cloudflare Workers Custom Domains: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- Cloudflare Workers Routes: https://developers.cloudflare.com/workers/configuration/routing/routes/
