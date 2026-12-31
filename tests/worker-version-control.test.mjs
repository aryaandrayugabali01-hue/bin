import assert from 'node:assert/strict';
import test from 'node:test';
import {
  captureSchemaAwareWorkerVersion,
  redeployPinnedSchemaAwareVersion
} from '../scripts/worker-version-control.mjs';

const ACCOUNT_ID = '67d2069a9ae076d3ce63a9aca629ea8b';
const SCRIPT_NAME = 'biner';
const TOKEN = 'qa-only-token';
const OLD_VERSION_ID = 'dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b';
const NEW_VERSION_ID = 'a1b2c3d4-e5f6-47a8-9b0c-1d2e3f4a5b6c';
const DEPLOYMENT_ID = 'b1b2c3d4-e5f6-47a8-9b0c-1d2e3f4a5b6c';
const ROLLBACK_DEPLOYMENT_ID = 'c1b2c3d4-e5f6-47a8-9b0c-1d2e3f4a5b6c';

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function success(result) {
  return { success: true, errors: [], messages: [], result };
}

test('captures only the single new Worker version deployed at 100 percent', async () => {
  const calls = [];
  const outputs = [];
  const fetchImpl = async (url, init) => {
    const parsed = new URL(url);
    calls.push({ url: parsed, init });
    if (parsed.pathname.endsWith('/versions')) {
      return jsonResponse(success({
        items: [{ id: NEW_VERSION_ID, number: 90, metadata: { created_on: '2026-12-29T10:00:00Z' } }]
      }));
    }
    if (parsed.pathname.endsWith('/deployments')) {
      return jsonResponse(success({
        deployments: [{
          id: DEPLOYMENT_ID,
          created_on: '2026-12-29T10:00:01Z',
          versions: [{ version_id: NEW_VERSION_ID, percentage: 100 }]
        }]
      }));
    }
    throw new Error('Unexpected API path: ' + parsed.pathname);
  };

  const result = await captureSchemaAwareWorkerVersion({
    token: TOKEN,
    accountId: ACCOUNT_ID,
    scriptName: SCRIPT_NAME,
    preDeployVersionIds: OLD_VERSION_ID,
    snapshotOutcome: 'success',
    deployOutcome: 'success',
    fetchImpl,
    writeOutput: async (name, value) => outputs.push([name, value])
  });

  assert.equal(result.versionId, NEW_VERSION_ID);
  assert.equal(result.deploymentId, DEPLOYMENT_ID);
  assert.deepEqual(outputs.filter(item => item[0] === 'version_id'), [['version_id', NEW_VERSION_ID]]);
  assert.equal(calls.length, 2);
  assert.ok(calls.every(call => call.init.headers.Authorization === 'Bearer ' + TOKEN));
});

test('does not invent a rollback pin when deployment failed before creating a version', async () => {
  const outputs = [];
  const fetchImpl = async () => jsonResponse(success({ items: [] }));
  const result = await captureSchemaAwareWorkerVersion({
    token: TOKEN,
    accountId: ACCOUNT_ID,
    scriptName: SCRIPT_NAME,
    preDeployVersionIds: OLD_VERSION_ID,
    snapshotOutcome: 'success',
    deployOutcome: 'failure',
    fetchImpl,
    writeOutput: async (name, value) => outputs.push([name, value])
  });
  assert.equal(result, null);
  assert.deepEqual(outputs[0], ['version_id', '']);
});

test('blocks D1 migration pinning when successful deployment creates no new version', async () => {
  await assert.rejects(
    captureSchemaAwareWorkerVersion({
      token: TOKEN,
      accountId: ACCOUNT_ID,
      scriptName: SCRIPT_NAME,
      preDeployVersionIds: OLD_VERSION_ID,
      snapshotOutcome: 'success',
      deployOutcome: 'success',
      fetchImpl: async () => jsonResponse(success({ items: [] })),
      writeOutput: async () => {}
    }),
    /Expected exactly one newly uploaded Worker version/
  );
});

test('rejects ambiguous multiple new Worker versions', async () => {
  await assert.rejects(
    captureSchemaAwareWorkerVersion({
      token: TOKEN,
      accountId: ACCOUNT_ID,
      scriptName: SCRIPT_NAME,
      preDeployVersionIds: OLD_VERSION_ID,
      snapshotOutcome: 'success',
      deployOutcome: 'success',
      fetchImpl: async url => {
        const path = new URL(url).pathname;
        if (path.endsWith('/versions')) {
          return jsonResponse(success({
            items: [
              { id: NEW_VERSION_ID, number: 90 },
              { id: ROLLBACK_DEPLOYMENT_ID, number: 91 }
            ]
          }));
        }
        throw new Error('Deployment lookup must not occur for an ambiguous version set.');
      },
      writeOutput: async () => {}
    }),
    /found 2/
  );
});

test('rejects a candidate version that is not the latest 100 percent deployment', async () => {
  await assert.rejects(
    captureSchemaAwareWorkerVersion({
      token: TOKEN,
      accountId: ACCOUNT_ID,
      scriptName: SCRIPT_NAME,
      preDeployVersionIds: OLD_VERSION_ID,
      snapshotOutcome: 'success',
      deployOutcome: 'success',
      fetchImpl: async url => {
        const path = new URL(url).pathname;
        if (path.endsWith('/versions')) {
          return jsonResponse(success({ items: [{ id: NEW_VERSION_ID, number: 90 }] }));
        }
        return jsonResponse(success({
          deployments: [{
            id: DEPLOYMENT_ID,
            created_on: '2026-12-29T10:00:01Z',
            versions: [{ version_id: OLD_VERSION_ID, percentage: 100 }]
          }]
        }));
      },
      writeOutput: async () => {}
    }),
    /not the latest 100% deployment/
  );
});

test('re-pins only a version uploaded after the pre-deploy snapshot and verifies it', async () => {
  const calls = [];
  const outputs = [];
  const fetchImpl = async (url, init) => {
    const parsed = new URL(url);
    calls.push({ parsed, init });
    if (init.method === 'GET' && parsed.pathname.endsWith('/versions/' + NEW_VERSION_ID)) {
      return jsonResponse(success({
        id: NEW_VERSION_ID,
        resources: { script: { etag: 'qa-etag' } }
      }));
    }
    if (init.method === 'POST' && parsed.pathname.endsWith('/deployments')) {
      const body = JSON.parse(init.body);
      assert.equal(body.strategy, 'percentage');
      assert.deepEqual(body.versions, [{ version_id: NEW_VERSION_ID, percentage: 100 }]);
      assert.equal(body.annotations['workers/message'].includes('BINER schema-aware'), true);
      assert.equal(parsed.search, '');
      return jsonResponse(success({
        id: ROLLBACK_DEPLOYMENT_ID,
        versions: [{ version_id: NEW_VERSION_ID, percentage: 100 }]
      }));
    }
    if (init.method === 'GET' && parsed.pathname.endsWith('/deployments/' + ROLLBACK_DEPLOYMENT_ID)) {
      return jsonResponse(success({
        id: ROLLBACK_DEPLOYMENT_ID,
        versions: [{ version_id: NEW_VERSION_ID, percentage: 100 }]
      }));
    }
    throw new Error('Unexpected API request: ' + init.method + ' ' + parsed.pathname);
  };

  const result = await redeployPinnedSchemaAwareVersion({
    token: TOKEN,
    accountId: ACCOUNT_ID,
    scriptName: SCRIPT_NAME,
    versionId: NEW_VERSION_ID,
    preDeployVersionIds: OLD_VERSION_ID,
    commitSha: '53d836b6ba83bbe3d2448acc247f0fab680fc382',
    fetchImpl,
    writeOutput: async (name, value) => outputs.push([name, value])
  });

  assert.equal(result.versionId, NEW_VERSION_ID);
  assert.equal(result.deploymentId, ROLLBACK_DEPLOYMENT_ID);
  assert.equal(result.percentage, 100);
  assert.deepEqual(outputs, [['rollback_deployment_id', ROLLBACK_DEPLOYMENT_ID]]);
  assert.equal(calls.length, 3);
  assert.ok(calls.every(call => call.init.headers.Authorization === 'Bearer ' + TOKEN));
});

test('refuses to re-pin a version that existed before the deployment attempt', async () => {
  await assert.rejects(
    redeployPinnedSchemaAwareVersion({
      token: TOKEN,
      accountId: ACCOUNT_ID,
      scriptName: SCRIPT_NAME,
      versionId: OLD_VERSION_ID,
      preDeployVersionIds: OLD_VERSION_ID,
      fetchImpl: async () => { throw new Error('No API call expected.'); },
      writeOutput: async () => {}
    }),
    /uploaded after the pre-deploy snapshot/
  );
});
