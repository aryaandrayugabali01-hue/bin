import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('release captures and pins the schema-aware Worker before D1 migrations', () => {
  const preflight = workflow.indexOf('name: Verify Owner authentication mode and singleton state before production D1 migrations');
  const snapshot = workflow.indexOf('name: Capture Worker version inventory before schema-aware deployment');
  const deploy = workflow.indexOf('name: Deploy Worker biner to production');
  const pin = workflow.indexOf('name: Pin exact schema-aware Worker version at 100 percent');
  const migrations = workflow.indexOf('name: Apply pending D1 production migrations');
  assert.ok(preflight >= 0 && snapshot > preflight);
  assert.ok(deploy > snapshot && pin > deploy && migrations > pin);
  assert.match(workflow, /id: worker-version-before/);
  assert.match(workflow, /id: deploy-worker/);
  assert.match(workflow, /id: pin-schema-aware-worker/);
  assert.match(workflow, /node scripts\/worker-version-control\.mjs snapshot/);
  assert.match(workflow, /node scripts\/worker-version-control\.mjs capture/);
});

test('release runs public/API contract smoke after migrations and re-pins the retained version on failure', () => {
  const migrations = workflow.indexOf('name: Apply pending D1 production migrations');
  const smoke = workflow.indexOf('name: Verify production public, health, auth and Koin contract after migrations');
  const rollback = workflow.indexOf('name: Re-pin retained schema-aware Worker after migration or smoke failure');
  assert.ok(migrations >= 0 && smoke > migrations && rollback > smoke);
  const smokeBlock = workflow.slice(smoke, rollback);
  assert.match(smokeBlock, /if: env\.CLOUDFLARE_TOKEN_PRESENT == 'true'/);
  assert.match(workflow, /node scripts\/post-deploy-smoke\.mjs/);
  assert.match(workflow, /if: failure\(\) && env\.CLOUDFLARE_TOKEN_PRESENT == 'true' && steps\.pin-schema-aware-worker\.outputs\.version_id != ''/);
  assert.match(workflow, /BINER_SCHEMA_AWARE_VERSION_ID: \$\{\{ steps\.pin-schema-aware-worker\.outputs\.version_id \}\}/);
  assert.match(workflow, /node scripts\/worker-version-control\.mjs rollback/);
});

test('release keeps the Cloudflare token step-scoped and requires exact 100 percent version pinning', () => {
  assert.match(workflow, /CLOUDFLARE_TOKEN_PRESENT:/);
  assert.match(workflow, /BINER_PRE_DEPLOY_VERSION_IDS: \$\{\{ steps\.worker-version-before\.outputs\.version_ids \}\}/);
  assert.match(workflow, /BINER_DEPLOY_STEP_OUTCOME: \$\{\{ steps\.deploy-worker\.outcome \}\}/);
  assert.match(workflow, /BINER_SNAPSHOT_STEP_OUTCOME: \$\{\{ steps\.worker-version-before\.outcome \}\}/);
  assert.match(workflow, /steps\.pin-schema-aware-worker\.outputs\.version_id/);
});
