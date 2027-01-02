import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/biner-gate0-candidate-restore.yml', import.meta.url), 'utf8');

test('unified candidate restore is manual-only and requires explicit production export approval', () => {
  assert.match(workflow, /workflow_dispatch:[\\s\\S]*?confirm_export/);
  assert.match(workflow, /CONFIRM_EXPORT:\\s*\\$\\{\\{\\s*inputs[.]confirm_export\\s*\\}\\}/);
  assert.match(workflow, /ALLOW_PRODUCTION_D1_EXPORT:\\s*\\$\\{\\{\\s*vars[.]ALLOW_PRODUCTION_D1_EXPORT\\s*\\}\\}/);
  assert.match(workflow, /test "\\$CONFIRM_EXPORT" = "YES"/);
  assert.match(workflow, /test "\\$ALLOW_PRODUCTION_D1_EXPORT" = "true"/);
  assert.doesNotMatch(workflow, /^\\s*(?:push|pull_request):\\s*$/m);
});

test('restore checks out and verifies the exact triggering candidate commit', () => {
  assert.match(workflow, /ref:\s*\$\{\{\s*github\.sha\s*\}\}/);
  assert.match(workflow, /test "\$\(git rev-parse HEAD\)" = "\$GITHUB_SHA"/);
});

test('production D1 export is read-only and all restore and migration writes are local-only', () => {
  assert.match(workflow, /wrangler d1 export biner-db --remote/);
  assert.match(workflow, /wrangler d1 execute biner-db --local --file/);
  assert.match(workflow, /npm run db:local/);
  assert.match(workflow, /wrangler d1 export biner-db --local/);
  assert.doesNotMatch(workflow, /wrangler d1 execute biner-db --remote|wrangler d1 migrations apply biner-db --remote/);
});

test('candidate restore verifies schema through Top Up migration 0041 and reruns all regressions', async () => {
  assert.match(workflow, /node scripts\/verify-restored-production-d1\.mjs/);
  assert.doesNotMatch(workflow, /npm run source:pack/);
  assert.match(workflow, /npm run check[\s\S]*npm test/);
  const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(packageJson.scripts.test, /^npm run source:pack && node --test/);
  assert.match(workflow, /Remove production snapshot files from ephemeral runner/);
});
