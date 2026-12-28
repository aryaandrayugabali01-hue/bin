import assert from 'node:assert/strict';
import test from 'node:test';
import { hasRuntimeChanges } from './helpers/deploy-path-filter.mjs';

test('docs, tests, Markdown and non-deployment workflow-only changes do not deploy production', () => {
  assert.equal(hasRuntimeChanges([
    'tests/d1-export-restore-local.integration.test.mjs',
    'tests/helpers/deploy-path-filter.mjs',
    'docs/gate0/GATE0_DECISION.md',
    'README.md',
    '.github/workflows/other.yml'
  ]), false);
});

test('deployment workflow changes trigger the migration-and-deploy pipeline', () => {
  assert.equal(hasRuntimeChanges(['.github/workflows/deploy.yml']), true);
});

test('Worker source, migrations and runtime configuration trigger deployment', () => {
  assert.equal(hasRuntimeChanges([
    'src/index.js',
    'migrations/0023_koin_engine.sql',
    'wrangler.jsonc'
  ]), true);
});

test('package and build-script changes trigger deployment', () => {
  assert.equal(hasRuntimeChanges(['package.json', 'scripts/pack-source.mjs']), true);
});

test('unknown non-document files fail closed and trigger deployment', () => {
  assert.equal(hasRuntimeChanges(['config/new-runtime.json']), true);
});

test('mixed docs and runtime changes still trigger deployment', () => {
  assert.equal(hasRuntimeChanges(['docs/gate0/GATE0_DECISION.md', 'src/ui.js']), true);
});

test('empty change list does not trigger deployment', () => {
  assert.equal(hasRuntimeChanges([]), false);
});

test('normalizes leading relative prefixes and Windows path separators', () => {
  const slash = String.fromCharCode(92);
  assert.equal(hasRuntimeChanges([`.${slash}docs${slash}gate0${slash}decision.md`, `.${slash}tests${slash}qa.test.mjs`]), false);
});