import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
const verifier = await readFile(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url), 'utf8');

test('production snapshot export is read-only and uses supported token names', () => {
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN \|\| secrets\.CF_API_TOKEN \|\| secrets\.CLOUDFLARE_TOKEN/);
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.doesNotMatch(workflow, /CLOUDFLARE_D1_BACKUP_TOKEN/);
});

test('restore target is local only and uses the exact dispatched commit', () => {
  assert.match(workflow, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /wrangler d1 export biner-db --local/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /npm run db:local/);
  assert.match(workflow, /BINER_PRODUCTION_D1_SQL/);
  assert.match(workflow, /BINER_RESTORED_D1_SQL/);
  assert.match(workflow, /Remove production snapshot files from ephemeral runner/);
});

test('restore verifier compares integrity, foreign keys, schema and table content hashes', () => {
  assert.match(verifier, /PRAGMA integrity_check/);
  assert.match(verifier, /PRAGMA foreign_key_check/);
  assert.match(verifier, /schema/);
  assert.match(verifier, /contents/);
  assert.match(verifier, /createHash/);
  assert.match(verifier, /SCHEMA_AND_TABLE_CONTENT_HASHES: PASS/);
  assert.doesNotMatch(verifier, /global-winrate-default-50|0030_koin_canonical_market_reference_symbols|target_winrate_bp/);
});

test('manual production export requires explicit confirmation before the D1 lock', () => {
  assert.match(workflow, /confirm_production_export/);
  assert.match(workflow, /type: boolean/);
  assert.match(workflow, /default: false/);
  assert.match(workflow, /needs: preflight/);
  assert.match(workflow, /CONFIRM_PRODUCTION_EXPORT/);
  assert.match(workflow, /--skip-confirmation/);
});
