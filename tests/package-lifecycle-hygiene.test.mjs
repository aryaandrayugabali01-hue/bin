import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const workflowPaths = [
  '../.github/workflows/deploy.yml',
  '../.github/workflows/biner-gate0-candidate-restore.yml',
  '../.github/workflows/biner-gate0-production-restore.yml',
  '../.github/workflows/biner-v89-artifact-rollback.yml'
];
const workflowSources = await Promise.all(workflowPaths.map(path =>
  readFile(new URL(path, import.meta.url), 'utf8')
));
const workflow = workflowSources[0];

test('CI delegates source packing to npm test exactly once per job', () => {
  for (const source of workflowSources) {
    assert.doesNotMatch(source, /^\\s*run: npm run source:pack\\s*$/m,
      'workflow must not repeat the source pack already performed by npm test');
    assert.doesNotMatch(source, /npm run source:pack/);
  }
  assert.match(packageJson.scripts.test, /^npm run source:pack && node --test tests\\/\\*\\.test\\.mjs$/);
  assert.match(workflow, /run: npm run check && npm test/);
  assert.equal(Object.hasOwn(packageJson.scripts, 'precheck'), false);
  assert.equal(Object.hasOwn(packageJson.scripts, 'pretest'), false);
});
test('local development and production deployment still refresh packed source automatically', () => {
  assert.equal(packageJson.scripts['source:pack'], 'node scripts/pack-source.mjs');
  assert.equal(packageJson.scripts.predev, 'npm run source:pack');
  assert.equal(packageJson.scripts.predeploy, 'npm run source:pack');
  assert.equal(packageJson.scripts['source:restore'], 'npm run source:pack');
  assert.equal(packageJson.scripts.dev, 'wrangler dev');
  assert.equal(packageJson.scripts.deploy, 'wrangler deploy');
});

test('database scripts and application test commands remain intact', () => {
  assert.equal(packageJson.scripts['db:local'], 'wrangler d1 migrations apply biner-db --local');
  assert.equal(packageJson.scripts['db:remote'], 'wrangler d1 migrations apply biner-db --remote');
  assert.equal(packageJson.scripts.check, 'node --check src/index.js && node --check src/ui.js && node --check src/config/catalog.js && node --check src/member-market.js && node --check src/koin-engine.js && node --check src/admin-member-assignment.js');
  assert.equal(packageJson.scripts.test, 'npm run source:pack && node --test tests/*.test.mjs');
});
