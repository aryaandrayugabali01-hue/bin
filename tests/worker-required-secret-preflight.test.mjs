import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  inspectRequiredSecretInventory,
  runRequiredSecretPreflight
} from '../scripts/verify-worker-required-secrets.mjs';

const requiredNames = ['OWNER_USERNAME', 'OWNER_PASSWORD', 'BINER_BOOTSTRAP_KEY'];

test('Wrangler config declares every required Owner secret binding', async () => {
  const config = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.deepEqual(config.secrets?.required, requiredNames);
});

test('complete Cloudflare secret-name inventory passes without reading secret values', () => {
  const inventory = inspectRequiredSecretInventory({
    success: true,
    result: requiredNames.map((name) => ({ name, type: 'secret_text' }))
  }, requiredNames);
  assert.deepEqual(inventory.present, requiredNames);
  assert.deepEqual(inventory.missing, []);
});

test('missing required secret names fail closed with names only', () => {
  const inventory = inspectRequiredSecretInventory({
    success: true,
    result: [{ name: 'OWNER_USERNAME', type: 'secret_text' }]
  }, requiredNames);
  assert.deepEqual(inventory.present, ['OWNER_USERNAME']);
  assert.deepEqual(inventory.missing, ['OWNER_PASSWORD', 'BINER_BOOTSTRAP_KEY']);
});

test('Cloudflare metadata authorization or API failures stop the release preflight', async () => {
  await assert.rejects(
    runRequiredSecretPreflight({
      env: { CLOUDFLARE_API_TOKEN: 'qa-only-token' },
      fetchImpl: async () => ({
        ok: false,
        status: 403,
        json: async () => ({ success: false, errors: [{ code: 10000 }] })
      })
    }),
    /HTTP 403.*D1 migrations were not started/
  );
});

test('missing Worker secret bindings stop preflight before production migration', async () => {
  await assert.rejects(
    runRequiredSecretPreflight({
      env: { CLOUDFLARE_API_TOKEN: 'qa-only-token' },
      fetchImpl: async (url, options) => {
        assert.match(url, /accounts\/67d2069a9ae076d3ce63a9aca629ea8b\/workers\/scripts\/biner\/secrets$/);
        assert.equal(options.method, 'GET');
        assert.equal(options.headers.Authorization, 'Bearer qa-only-token');
        return {
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            result: [{ name: 'OWNER_USERNAME', type: 'secret_text' }]
          })
        };
      }
    }),
    /OWNER_PASSWORD, BINER_BOOTSTRAP_KEY.*D1 migrations were not started/
  );
});

test('deployment workflow verifies Worker secret bindings before applying remote D1 migrations', async () => {
  const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  const tokenGuardIndex = workflow.indexOf('Require Cloudflare API token before production operations');
  const preflightIndex = workflow.indexOf('node scripts/verify-worker-required-secrets.mjs');
  const migrationIndex = workflow.indexOf('run: npm run db:remote');
  const deployIndex = workflow.indexOf('run: npm run deploy');
  assert.ok(tokenGuardIndex >= 0, 'approved production release must fail when the Cloudflare token is missing');
  assert.ok(preflightIndex > tokenGuardIndex, 'token guard must run before secret preflight');
  assert.ok(migrationIndex > preflightIndex, 'secret preflight must execute before remote D1 migration');
  assert.ok(deployIndex > migrationIndex, 'Worker deployment must follow successful migrations');
  assert.match(workflow, /Verify required Worker secret bindings before production D1 migrations/);
  assert.doesNotMatch(workflow, /if: env\.CLOUDFLARE_API_TOKEN != ''/);
  assert.doesNotMatch(workflow, /Report missing Cloudflare token/);
});

test('missing Cloudflare API token fails the release preflight before any production operation', async () => {
  await assert.rejects(
    runRequiredSecretPreflight({ env: {} }),
    /CLOUDFLARE_API_TOKEN is unavailable/
  );
  const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  const tokenGuardIndex = workflow.indexOf('Require Cloudflare API token before production operations');
  const preflightIndex = workflow.indexOf('node scripts/verify-worker-required-secrets.mjs');
  const migrationIndex = workflow.indexOf('run: npm run db:remote');
  assert.ok(tokenGuardIndex >= 0 && tokenGuardIndex < preflightIndex);
  assert.ok(preflightIndex < migrationIndex);
  assert.match(workflow, /exit 1/);
});
