import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('CI packages source exactly once before running checks and tests', () => {
  const packSteps = [...workflow.matchAll(/^\s*run: npm run source:pack\s*$/gm)];
  assert.equal(packSteps.length, 1, 'CI should invoke source:pack in one explicit step');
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
  assert.equal(packageJson.scripts.check, 'node --check src/index.js && node --check src/ui.js && node --check src/koin-engine.js && node --check src/admin-member-assignment.js');
  assert.equal(packageJson.scripts.test, 'npm run source:pack && node --test --test-concurrency=1 tests/*.test.mjs');
});

test('production release deploys the schema-aware Worker before auth and assignment migrations', () => {
  const preflight = workflow.indexOf('name: Verify Owner authentication mode and singleton state before production D1 migrations');
  const deploy = workflow.indexOf('name: Deploy Worker biner to production');
  const migrations = workflow.indexOf('name: Apply pending D1 production migrations');
  assert.ok(preflight >= 0 && deploy >= 0 && migrations >= 0);
  assert.ok(preflight < deploy, 'Owner secret/singleton preflight must pass before Worker deployment');
  assert.ok(deploy < migrations, 'the new Worker must be active before auth_epoch/assignment D1 migrations');
  assert.match(workflow, /fails closed for Admin\/Owner/);
});
