import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('CI packages source exactly once before running checks and tests', () => {
  const packSteps = workflow.split('\n').filter(line => line.trim() === 'run: npm run source:pack');
  assert.equal(packSteps.length, 1, 'CI should invoke source:pack in one explicit step');
  assert.match(workflow, /run: npm run check && npm test/);
  assert.equal(Object.hasOwn(packageJson.scripts, 'precheck'), false);
  assert.equal(Object.hasOwn(packageJson.scripts, 'pretest'), false);
});

test('CI applies every pending migration to its isolated local D1 before regression checks', () => {
  const migrationStep = workflow.indexOf('run: npm run db:local');
  const regressionStep = workflow.indexOf('run: npm run check && npm test');
  assert.ok(migrationStep >= 0, 'CI must apply migrations to local D1');
  assert.ok(regressionStep > migrationStep, 'database migration must finish before regression checks');
  assert.equal((workflow.match(/run: npm run db:local/g) || []).length, 1);
  assert.equal(packageJson.scripts['db:local'], 'wrangler d1 migrations apply biner-db --local');
  assert.match(workflow, /pull_request:/);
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
  assert.equal(packageJson.scripts.check, 'node --check src/index.js && node --check src/ui.js');
  assert.equal(packageJson.scripts.test, 'node --test tests/*.test.mjs');
});
