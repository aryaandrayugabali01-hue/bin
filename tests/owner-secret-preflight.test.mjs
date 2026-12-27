import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  fetchOwnerSecretBindings,
  fetchOwnerState,
  resolveOwnerAuthMode,
  ownerAuthModeNotice,
  OWNER_AUTH_SECRET_NAMES,
  OWNER_GUARD_SCHEMA_SQL,
  OWNER_STATE_SQL
} from '../scripts/check-owner-secrets.mjs';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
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

test('Bootstrap-only preflight warns that direct credentials must be configured before Owner session expiry', () => {
  const notice = ownerAuthModeNotice('BOOTSTRAP_KEY');
  assert.match(notice, /first Owner claim only/);
  assert.match(notice, /OWNER_USERNAME/);
  assert.match(notice, /OWNER_PASSWORD/);
  assert.match(notice, /four-hour Owner session expires/);
  assert.match(notice, /cannot recover an expired Owner session/);
  assert.equal(ownerAuthModeNotice('DIRECT_CREDENTIALS'), null);
  assert.doesNotMatch(notice, /[a-f0-9]{64}/i, 'notice must not contain a bootstrap-key value');
});

test('Existing Owner without direct credentials cannot pass release preflight', () => {
  assert.equal(
    resolveOwnerAuthMode([secret('BINER_BOOTSTRAP_KEY')], {
      ownerCount: 1, ownerGuardCount: 1, activeOwnerCount: 1, guardMatchCount: 1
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

test('D1 Owner-state lookup probes schema then performs one guarded SELECT and verifies zero writes', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options, sql: JSON.parse(options.body).sql });
    const sql = JSON.parse(options.body).sql;
    const row = sql === OWNER_GUARD_SCHEMA_SQL
      ? { owner_guard_table_count: 1 }
      : { owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 };
    return {
      ok: true, status: 200,
      json: async () => ({ success: true, result: [{
        results: [row], meta: { changed_db: false, rows_written: 0 }
      }] })
    };
  };
  const state = await fetchOwnerState({
    accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token', fetchImpl
  });
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /accounts\/account-qa\/d1\/database\/database-qa\/query$/);
  assert.equal(calls[0].options.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].options.body), { sql: OWNER_GUARD_SCHEMA_SQL });
  assert.deepEqual(JSON.parse(calls[1].options.body), { sql: OWNER_STATE_SQL });
  assert.match(OWNER_GUARD_SCHEMA_SQL, /^SELECT/);
  assert.match(OWNER_STATE_SQL, /^SELECT/);
  assert.deepEqual(state, uninitialized);
});

test('D1 Owner-state lookup rejects changed_db true even when rows_written is zero', async () => {
  await assert.rejects(fetchOwnerState({
    accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token',
    fetchImpl: async () => ({
      ok: true, status: 200,
      json: async () => ({ success: true, result: [{
        results: [{ owner_guard_table_count: 1 }],
        meta: { changed_db: true, rows_written: 0 }
      }] })
    })
  }), /not confirmed read-only/);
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

test('D1 Owner-state lookup rejects missing changed_db metadata', async () => {
  await assert.rejects(fetchOwnerState({
    accountId: 'account-qa', databaseId: 'database-qa', token: 'synthetic-token',
    fetchImpl: async () => ({
      ok: true, status: 200,
      json: async () => ({ success: true, result: [{
        results: [{ owner_guard_table_count: 1 }],
        meta: { rows_written: 0 }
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

test('Production Cloudflare token is scoped away from dependency installation', () => {
  const deployJob = workflow.split('  deploy-production:\n')[1];
  assert.ok(deployJob, 'production deployment job must exist');
  const jobHeader = deployJob.split('    steps:\n')[0];
  assert.match(jobHeader, /CLOUDFLARE_TOKEN_PRESENT:/);
  assert.doesNotMatch(jobHeader, /^\s+CLOUDFLARE_API_TOKEN:/m);

  const step = name => {
    const marker = '      - name: ' + name;
    const start = deployJob.indexOf(marker);
    assert.notEqual(start, -1, 'missing deployment step: ' + name);
    const next = deployJob.indexOf('\n      - name:', start + marker.length);
    return deployJob.slice(start, next < 0 ? deployJob.length : next);
  };
  const install = step('Install dependencies');
  assert.doesNotMatch(install, /CLOUDFLARE_API_TOKEN/);

  for (const name of [
    'Verify Owner authentication mode and singleton state before production D1 migrations',
    'Deploy Worker biner to production',
    'Apply pending D1 production migrations'
  ]) {
    const block = step(name);
    assert.match(block, /if: env\.CLOUDFLARE_TOKEN_PRESENT == 'true'/);
    assert.match(block, /CLOUDFLARE_API_TOKEN:\s*\$\{\{ secrets\./);
  }
});


test('Observed production Owner secret bindings without any Owner binding fail closed', () => {
  const observedProductionBindings = [
    secret('ADMIN_PASSWORD'),
    secret('ADMIN_USERNAME'),
    secret('GOOGLE_CLIENT_ID'),
    secret('GOOGLE_CLIENT_SECRET')
  ];
  assert.deepEqual(
    resolveOwnerAuthMode(observedProductionBindings, uninitialized),
    {
      ok: false,
      mode: null,
      missing: [...OWNER_AUTH_SECRET_NAMES],
      reason: 'OWNER_AUTH_MODE_NOT_CONFIGURED'
    }
  );
});


test('Authorized production release fails closed when Cloudflare token is missing', () => {
  const deployJob = workflow.split('  deploy-production:\n')[1];
  assert.ok(deployJob, 'production deployment job must exist');
  const marker = '      - name: Fail closed when Cloudflare token is missing';
  const start = deployJob.indexOf(marker);
  assert.notEqual(start, -1, 'missing-token release guard must exist');
  const next = deployJob.indexOf('\n      - name:', start + marker.length);
  const block = deployJob.slice(start, next < 0 ? deployJob.length : next);
  assert.match(block, /if: env\.CLOUDFLARE_TOKEN_PRESENT != 'true'/);
  assert.match(block, /::error::Release was authorized/);
  assert.match(block, /exit 1/);
});