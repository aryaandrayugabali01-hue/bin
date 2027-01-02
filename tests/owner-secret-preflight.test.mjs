import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  fetchOwnerSecretBindings,
  fetchOwnerState,
  resolveOwnerAuthMode,
  OWNER_AUTH_SECRET_NAMES,
  OWNER_STATE_SQL
} from '../scripts/check-owner-secrets.mjs';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
const restoreWorkflow = await readFile(new URL('../.github/workflows/biner-gate0-production-restore.yml', import.meta.url), 'utf8');
const script = await readFile(new URL('../scripts/check-owner-secrets.mjs', import.meta.url), 'utf8');
const uninitialized = {
  ownerCount: 0, ownerGuardCount: 0, activeOwnerCount: 0, guardMatchCount: 0
};
const initialized = {
  ownerCount: 1, ownerGuardCount: 1, activeOwnerCount: 1, guardMatchCount: 1
};
const secret = name => ({ name, type: 'secret_text' });

test('Owner direct-login mode is valid before first claim and after initialization', () => {
  assert.deepEqual(OWNER_AUTH_SECRET_NAMES, [
    'OWNER_USERNAME', 'OWNER_PASSWORD', 'BINER_BOOTSTRAP_KEY'
  ]);
  const pair = [secret('OWNER_USERNAME'), secret('OWNER_PASSWORD')];
  assert.deepEqual(resolveOwnerAuthMode(pair, uninitialized), {
    ok: true, mode: 'DIRECT_CREDENTIALS', missing: [], reason: null
  });
  assert.deepEqual(resolveOwnerAuthMode(pair, initialized), {
    ok: true, mode: 'DIRECT_CREDENTIALS', missing: [], reason: null
  });
});

test('Bootstrap-only mode is valid only while the Owner singleton is uninitialized', () => {
  assert.deepEqual(resolveOwnerAuthMode([secret('BINER_BOOTSTRAP_KEY')], uninitialized), {
    ok: true, mode: 'BOOTSTRAP_KEY', missing: [], reason: null
  });
  assert.deepEqual(resolveOwnerAuthMode([secret('BINER_BOOTSTRAP_KEY')], initialized), {
    ok: false,
    mode: null,
    missing: ['OWNER_USERNAME', 'OWNER_PASSWORD'],
    reason: 'OWNER_REAUTH_CREDENTIALS_REQUIRED'
  });
});

test('Existing Owner without direct credentials cannot pass release preflight', () => {
  assert.equal(
    resolveOwnerAuthMode([secret('BINER_BOOTSTRAP_KEY')], {
      ownerCount: 1, ownerGuardCount: 0, activeOwnerCount: 1, guardMatchCount: 0
    }).reason,
    'OWNER_REAUTH_CREDENTIALS_REQUIRED'
  );
});

test('Partial direct credentials are rejected even when bootstrap key exists', () => {
  const result = resolveOwnerAuthMode([
    secret('OWNER_USERNAME'), secret('BINER_BOOTSTRAP_KEY')
  ], uninitialized);
  assert.deepEqual(result, {
    ok: false, mode: null, missing: ['OWNER_PASSWORD'], reason: 'OWNER_CREDENTIAL_PAIR_INCOMPLETE'
  });
});

test('Both authentication modes prefer direct credentials', () => {
  assert.equal(resolveOwnerAuthMode(OWNER_AUTH_SECRET_NAMES.map(secret), uninitialized).mode, 'DIRECT_CREDENTIALS');
});

test('Owner preflight rejects invalid secret binding types', () => {
  const result = resolveOwnerAuthMode([
    { name: 'OWNER_USERNAME', type: 'secret_key' }, secret('OWNER_PASSWORD')
  ], uninitialized);
  assert.deepEqual(result, {
    ok: false, mode: null, missing: [], reason: 'OWNER_SECRET_TYPE_INVALID', invalid: ['OWNER_USERNAME']
  });
});

test('Owner preflight fails closed on missing or inconsistent singleton state', () => {
  assert.equal(resolveOwnerAuthMode([secret('BINER_BOOTSTRAP_KEY')], null).reason, 'OWNER_SINGLETON_STATE_INVALID');
  assert.equal(resolveOwnerAuthMode([secret('BINER_BOOTSTRAP_KEY')], {
    ownerCount: 1, ownerGuardCount: 1, activeOwnerCount: 1, guardMatchCount: 0
  }).reason, 'OWNER_SINGLETON_STATE_INVALID');
  assert.equal(resolveOwnerAuthMode([secret('OWNER_USERNAME'), secret('OWNER_PASSWORD')], {
    ownerCount: 1, ownerGuardCount: 1, activeOwnerCount: 0, guardMatchCount: 1
  }).reason, 'OWNER_ACCOUNT_DISABLED');
});

test('No configured Owner authentication mode fails closed', () => {
  assert.deepEqual(resolveOwnerAuthMode([secret('ADMIN_USERNAME')], uninitialized), {
    ok: false,
    mode: null,
    missing: [...OWNER_AUTH_SECRET_NAMES],
    reason: 'OWNER_AUTH_MODE_NOT_CONFIGURED'
  });
});

test('Secret values are never accessed, copied, or logged', () => {
  const row = { name: 'OWNER_USERNAME', type: 'secret_text' };
  Object.defineProperty(row, 'value', { get() { throw new Error('secret value must not be read'); } });
  assert.equal(resolveOwnerAuthMode([row, secret('OWNER_PASSWORD')], uninitialized).ok, true);
  assert.doesNotMatch(script, /row\.value|secret\.value|\.value\b/);
});

test('Cloudflare secret lookup returns only name and type metadata', async () => {
  let requestUrl = '';
  let requestHeaders = {};
  const bindings = await fetchOwnerSecretBindings({
    accountId: 'account-qa', scriptName: 'biner', token: 'synthetic-token',
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestHeaders = options.headers;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          result: [
            { name: 'OWNER_USERNAME', type: 'secret_text', value: 'must-not-escape' },
            { name: 'OWNER_PASSWORD', type: 'secret_text', value: 'must-not-escape' }
          ]
        })
      };
    }
  });
  assert.match(requestUrl, /accounts\/account-qa\/workers\/scripts\/biner\/secrets$/);
  assert.equal(requestHeaders.Authorization, 'Bearer synthetic-token');
  assert.deepEqual(bindings, [secret('OWNER_USERNAME'), secret('OWNER_PASSWORD')]);
  assert.equal(JSON.stringify(bindings).includes('must-not-escape'), false);
});

test('D1 Owner-state lookup uses one SELECT and verifies zero writes', async () => {
  let requestUrl = '';
  let requestOptions = {};
  const state = await fetchOwnerState({
    accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token',
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          result: [{
            results: [{ owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 }],
            meta: { changed_db: false, rows_written: 0 }
          }]
        })
      };
    }
  });
  assert.match(requestUrl, /accounts\/account-qa\/d1\/database\/database-qa\/query$/);
  assert.equal(requestOptions.method, 'POST');
  assert.deepEqual(JSON.parse(requestOptions.body), { sql: OWNER_STATE_SQL });
  assert.match(OWNER_STATE_SQL, /^SELECT/);
  assert.deepEqual(state, uninitialized);
});

test('D1 Owner-state lookup accepts a SELECT when changed_db is true but rows_written is zero', async () => {
  const state = await fetchOwnerState({
    accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token',
    fetchImpl: async () => ({
      ok: true, status: 200,
      json: async () => ({ success: true, result: [{
        results: [{ owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 }],
        meta: { changed_db: true, rows_written: 0 }
      }] })
    })
  });
  assert.deepEqual(state, uninitialized);
});

test('D1 Owner-state lookup rejects any nonzero rows_written count regardless of changed_db', async () => {
  for (const changedDb of [false, true]) {
    await assert.rejects(fetchOwnerState({
      accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token',
      fetchImpl: async () => ({
        ok: true, status: 200,
        json: async () => ({ success: true, result: [{
          results: [{ owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 }],
          meta: { changed_db: changedDb, rows_written: 1 }
        }] })
      })
    }), /not confirmed read-only/);
  }
});

test('D1 Owner-state lookup rejects missing rows_written metadata', async () => {
  await assert.rejects(fetchOwnerState({
    accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token',
    fetchImpl: async () => ({
      ok: true, status: 200,
      json: async () => ({ success: true, result: [{
        results: [{ owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 }],
        meta: { changed_db: false }
      }] })
    })
  }), /not confirmed read-only/);
});

test('Owner preflight fails closed on Cloudflare API errors or malformed responses', async () => {
  await assert.rejects(fetchOwnerSecretBindings({
    accountId: 'account-qa', scriptName: 'biner', token: 'synthetic-token',
    fetchImpl: async () => ({ ok: false, status: 403 })
  }), /HTTP 403/);
  await assert.rejects(fetchOwnerState({
    accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token',
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ success: false }) })
  }), /invalid response/);
});

test('Release workflow checks Owner authentication mode and singleton state before production migration/deploy', () => {
  const preflight = workflow.indexOf('Verify Owner authentication mode and singleton state before production D1 migrations');
  const migration = workflow.indexOf('Apply pending D1 production migrations');
  const deploy = workflow.indexOf('Deploy Worker biner to production');
  assert.notEqual(preflight, -1);
  assert.ok(preflight < migration);
  assert.ok(preflight < deploy);
  assert.match(workflow, /node scripts\/check-owner-secrets\.mjs/);
  assert.match(workflow, /if: env\.CLOUDFLARE_TOKEN_PRESENT == 'true'/);
});



test('Production Cloudflare tokens are scoped to the exact steps that need them', () => {
  const deployJob = workflow.split('  deploy-production:\n')[1];
  assert.ok(deployJob, 'production deployment job must exist');
  const deployHeader = deployJob.split('    steps:\n')[0];
  assert.match(deployHeader, /CLOUDFLARE_TOKEN_PRESENT:/);
  assert.doesNotMatch(deployHeader, /^\s+CLOUDFLARE_API_TOKEN:/m);

  const getStep = (job, name) => {
    const marker = '      - name: ' + name;
    const start = job.indexOf(marker);
    assert.notEqual(start, -1, 'missing step: ' + name);
    const next = job.indexOf('\n      - name:', start + marker.length);
    return job.slice(start, next < 0 ? job.length : next);
  };

  const install = getStep(deployJob, 'Install dependencies');
  assert.doesNotMatch(install, /CLOUDFLARE_API_TOKEN/);
  for (const name of [
    'Verify Owner authentication mode and singleton state before production D1 migrations',
    'Deploy Worker biner to production',
    'Apply pending D1 production migrations'
  ]) {
    const block = getStep(deployJob, name);
    assert.match(block, /if: env\.CLOUDFLARE_TOKEN_PRESENT == 'true'/);
    assert.match(block, /CLOUDFLARE_API_TOKEN:\s*\x24\x7b\x7b\s*secrets\./);
  }

  const restoreJob = restoreWorkflow.split('  restore-and-acceptance:\n')[1];
  assert.ok(restoreJob, 'snapshot restore job must exist');
  const restoreHeader = restoreJob.split('    steps:\n')[0];
  assert.doesNotMatch(restoreHeader, /^\s+CLOUDFLARE_API_TOKEN:/m);
  assert.match(restoreHeader, /if: github\.event_name == 'workflow_dispatch' && inputs\.confirm_export == true && vars\.ALLOW_PRODUCTION_D1_EXPORT == 'true'/);
  const restoreInstall = getStep(restoreJob, 'Install current main dependencies');
  assert.doesNotMatch(restoreInstall, /CLOUDFLARE_API_TOKEN/);
  const exportStep = getStep(restoreJob, 'Export production D1 snapshot (temporarily locks database)');
  assert.match(exportStep, /CLOUDFLARE_API_TOKEN:\s*\x24\x7b\x7b\s*secrets\./);
});
