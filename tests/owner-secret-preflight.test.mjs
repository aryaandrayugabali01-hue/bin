import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  fetchOwnerSecretNames,
  resolveOwnerAuthMode,
  OWNER_AUTH_SECRET_NAMES
} from '../scripts/check-owner-secrets.mjs';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
const script = await readFile(new URL('../scripts/check-owner-secrets.mjs', import.meta.url), 'utf8');

test('Owner direct-login mode accepts the credential pair without a bootstrap key', () => {
  assert.deepEqual(OWNER_AUTH_SECRET_NAMES, [
    'OWNER_USERNAME',
    'OWNER_PASSWORD',
    'BINER_BOOTSTRAP_KEY'
  ]);
  assert.deepEqual(
    resolveOwnerAuthMode([{ name: 'OWNER_USERNAME' }, { name: 'OWNER_PASSWORD' }]),
    { ok: true, mode: 'DIRECT_CREDENTIALS', missing: [], reason: null }
  );
});

test('Owner bootstrap mode accepts only the bootstrap key when direct credentials are absent', () => {
  assert.deepEqual(
    resolveOwnerAuthMode([{ name: 'BINER_BOOTSTRAP_KEY' }]),
    { ok: true, mode: 'BOOTSTRAP_KEY', missing: [], reason: null }
  );
});

test('Owner preflight rejects a partial direct-credential pair even if a bootstrap key exists', () => {
  assert.deepEqual(
    resolveOwnerAuthMode([{ name: 'OWNER_USERNAME' }, { name: 'BINER_BOOTSTRAP_KEY' }]),
    {
      ok: false,
      mode: null,
      missing: ['OWNER_PASSWORD'],
      reason: 'OWNER_CREDENTIAL_PAIR_INCOMPLETE'
    }
  );
  assert.deepEqual(
    resolveOwnerAuthMode([{ name: 'OWNER_PASSWORD' }]),
    {
      ok: false,
      mode: null,
      missing: ['OWNER_USERNAME'],
      reason: 'OWNER_CREDENTIAL_PAIR_INCOMPLETE'
    }
  );
});

test('Owner preflight fails closed when neither supported authentication mode is configured', () => {
  assert.deepEqual(
    resolveOwnerAuthMode([{ name: 'ADMIN_USERNAME' }, { name: 'ADMIN_PASSWORD' }]),
    {
      ok: false,
      mode: null,
      missing: ['OWNER_USERNAME', 'OWNER_PASSWORD', 'BINER_BOOTSTRAP_KEY'],
      reason: 'OWNER_AUTH_MODE_NOT_CONFIGURED'
    }
  );
});

test('When both modes are named, direct login takes precedence exactly as the runtime does', () => {
  assert.equal(
    resolveOwnerAuthMode(OWNER_AUTH_SECRET_NAMES.map(name => ({ name }))).mode,
    'DIRECT_CREDENTIALS'
  );
});

test('Owner secret-name preflight ignores secret values entirely', () => {
  const row = { name: 'OWNER_USERNAME' };
  Object.defineProperty(row, 'value', {
    get() { throw new Error('secret value must never be read'); }
  });
  assert.equal(resolveOwnerAuthMode([row, { name: 'OWNER_PASSWORD' }]).ok, true);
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
          result: OWNER_AUTH_SECRET_NAMES.map(name => ({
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
  assert.deepEqual(names, OWNER_AUTH_SECRET_NAMES);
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
