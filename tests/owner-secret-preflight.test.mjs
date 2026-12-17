import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  fetchOwnerSecretNames,
  missingOwnerSecretNames,
  REQUIRED_OWNER_SECRET_NAMES
} from '../scripts/check-owner-secrets.mjs';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
const script = await readFile(new URL('../scripts/check-owner-secrets.mjs', import.meta.url), 'utf8');

test('Owner preflight requires all three documented secret names', () => {
  assert.deepEqual(REQUIRED_OWNER_SECRET_NAMES, [
    'OWNER_USERNAME',
    'OWNER_PASSWORD',
    'BINER_BOOTSTRAP_KEY'
  ]);
  assert.deepEqual(
    missingOwnerSecretNames([{ name: 'OWNER_USERNAME' }, { name: 'OWNER_PASSWORD' }]),
    ['BINER_BOOTSTRAP_KEY']
  );
});

test('Owner preflight accepts the complete name set and ignores secret values', () => {
  const rows = REQUIRED_OWNER_SECRET_NAMES.map(name => ({
    name,
    type: 'secret_text',
    value: 'must-not-be-read-or-logged'
  }));
  assert.deepEqual(missingOwnerSecretNames(rows), []);
  assert.doesNotMatch(script, /row\.value|secret\.value|\.value\b/);
});

test('Cloudflare lookup returns names only and never copies secret values', async () => {
  let requestUrl = '';
  let requestHeaders = {};
  const names = await fetchOwnerSecretNames({
    accountId: 'account-qa',
    scriptName: 'biner',
    token: 'synthetic-token',
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestHeaders = options.headers;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          result: REQUIRED_OWNER_SECRET_NAMES.map(name => ({
            name,
            type: 'secret_text',
            value: 'synthetic-value-must-not-escape'
          }))
        })
      };
    }
  });

  assert.match(requestUrl, /accounts\/account-qa\/workers\/scripts\/biner\/secrets$/);
  assert.equal(requestHeaders.Authorization, 'Bearer synthetic-token');
  assert.deepEqual(names, REQUIRED_OWNER_SECRET_NAMES);
  assert.equal(names.some(value => value.includes('synthetic-value')), false);
});

test('Owner preflight fails closed on an API error or malformed response', async () => {
  await assert.rejects(
    fetchOwnerSecretNames({
      accountId: 'account-qa',
      scriptName: 'biner',
      token: 'synthetic-token',
      fetchImpl: async () => ({ ok: false, status: 403 })
    }),
    /HTTP 403/
  );
  await assert.rejects(
    fetchOwnerSecretNames({
      accountId: 'account-qa',
      scriptName: 'biner',
      token: 'synthetic-token',
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ success: false }) })
    }),
    /invalid response/
  );
});

test('release workflow checks Owner secret names before any production D1 migration', () => {
  const preflight = workflow.indexOf('Verify required Owner Worker secret names before production D1 migrations');
  const migration = workflow.indexOf('Apply pending D1 production migrations');
  const deploy = workflow.indexOf('Deploy Worker biner to production');
  assert.notEqual(preflight, -1);
  assert.ok(preflight < migration);
  assert.ok(preflight < deploy);
  assert.match(workflow, /node scripts\/check-owner-secrets\.mjs/);
  assert.match(workflow, /if: env\.CLOUDFLARE_API_TOKEN != ''/);
});
