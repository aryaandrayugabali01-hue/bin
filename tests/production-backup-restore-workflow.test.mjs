import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
const verifier = await readFile(new URL('../scripts/verify-restored-production-d1.mjs', import.meta.url), 'utf8');

test('snapshot workflow uses supported Cloudflare token fallback and exports production read-only', () => {
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN \|\| secrets\.CF_API_TOKEN \|\| secrets\.CLOUDFLARE_TOKEN/);
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.doesNotMatch(workflow, /CLOUDFLARE_D1_BACKUP_TOKEN/);
});

test('snapshot restore and current migration history run local-only after production export', () => {
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /npm run db:local/);
  assert.match(workflow, /wrangler d1 export biner-db --local/);
  assert.match(workflow, /ref: main/);
  assert.match(workflow, /Remove production snapshot files from ephemeral runner/);
});

test('restored snapshot verifies integrity, foreign keys, migration 0030, Global policy and canonical symbols', () => {
  assert.match(verifier, /PRAGMA integrity_check/);
  assert.match(verifier, /PRAGMA foreign_key_check/);
  assert.match(verifier, /0030_koin_canonical_market_reference_symbols\.sql/);
  assert.match(verifier, /effective_at<=/);
  assert.match(verifier, /target_winrate_bp\), 5000/);
  assert.match(verifier, /BTC\/USDT/);
  assert.match(verifier, /XAU\/USD/);
  assert.match(verifier, /BACKUP_RESTORE_VERIFIED: PASS/);
});

test('run331 restore trigger is scoped to the audit branch and one sentinel path', () => {
  assert.match(workflow, /push:\s*\n\s*branches:\s*\n\s*-\s*audit\/gate0-v11\s*\n\s*paths:\s*\n\s*-\s*docs\/gate0\/evidence\/run331-restore-rehearsal\.trigger/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote/);
  assert.doesNotMatch(workflow, /wrangler d1 migrations apply biner-db --remote/);
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /ref: main/);
});
