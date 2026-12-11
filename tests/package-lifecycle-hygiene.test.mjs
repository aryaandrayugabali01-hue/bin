import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, access } from 'node:fs/promises';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('canonical Worker modules are source files; stale generated gzip copies are absent', async () => {
  for (const path of ['../src/index.js.gz.b64', '../src/ui.js.gz.b64', '../scripts/pack-source.mjs']) {
    await assert.rejects(access(new URL(path, import.meta.url)), { code: 'ENOENT' }, path + ' must not remain as a duplicate source artifact');
  }
  assert.equal(packageJson.scripts['source:pack'], undefined);
  assert.equal(packageJson.scripts['source:restore'], undefined);
  assert.equal(packageJson.scripts.predev, undefined);
  assert.equal(packageJson.scripts.predeploy, undefined);
  assert.doesNotMatch(workflow, /source:pack|pack-source/);
});

test('CI validates the canonical source and local D1 before regression checks', () => {
  const migrationStep = workflow.indexOf('run: npm run db:local');
  const regressionStep = workflow.indexOf('run: npm run check && npm test');
  assert.ok(migrationStep >= 0, 'CI must apply migrations to isolated local D1');
  assert.ok(regressionStep > migrationStep, 'migration must finish before regression checks');
  assert.match(workflow, /pull_request:/);
  assert.equal(packageJson.scripts['db:local'], 'wrangler d1 migrations apply biner-db --local');
  assert.equal(packageJson.scripts.check, 'node --check src/index.js && node --check src/ui.js');
  assert.equal(packageJson.scripts.test, 'node --test tests/*.test.mjs');
});

test('local development and deployment use the canonical Worker entrypoint directly', () => {
  assert.equal(packageJson.scripts.dev, 'wrangler dev');
  assert.equal(packageJson.scripts.deploy, 'wrangler deploy');
});
