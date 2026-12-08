# BINER

BINER is a separate application project bootstrapped from the Nexus source baseline.

## Project identity
- Domain target: https://biner.my.id
- Repository: aryaandrayugabali01-hue/bin
- Worker: biner
- Cloudflare D1: biner-db
- D1 database ID: 25ca82bc-ff0a-48ef-8a53-71cfa9832485
- Runtime: Cloudflare Workers + D1

## Current stage
The source baseline has been copied and rebranded. It is **not production-ready as the BINER product**. Its inherited wallet, deposit/withdrawal, and Long/Short simulation flows are scaffolding and must be replaced or explicitly reworked before launch.

The intended initial product boundary is a virtual-balance prediction simulator. It is not configured for real-money deposits, withdrawals, broker execution, or payouts. Any probability settings must be disclosed, applied consistently, versioned, and auditable. Admin controls must not secretly manipulate individual users' outcomes.

## Infrastructure
- D1 and Worker configuration are BINER-specific.
- Nexus production secrets and credentials are not included.
- GitHub Actions is validation-only. Automatic deployment is disabled until the BINER product flow, database schema, and security controls are implemented and reviewed.

## Development
```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run dev
```
SQL migrations are inherited baseline schema, not the final BINER schema. Run `npm run source:pack` to regenerate compressed source snapshots.
