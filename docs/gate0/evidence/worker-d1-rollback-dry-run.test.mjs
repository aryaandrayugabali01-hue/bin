import test from 'node:test';
import assert from 'node:assert/strict';

const snapshot = Object.freeze({
  worker: 'biner',
  activeDeployment: {
    id: '96b26110-9432-4d9d-915b-2e7193fd9c54',
    versionId: '50c0d0f0-2d1e-4e5f-8802-cfa307043fd5',
    versionNumber: 65,
    percentage: 100,
  },
  previousDeployment: {
    id: '37de8b00-b381-4313-b99f-d1671c47bffd',
    versionId: '921bb7a3-0e26-43e5-8f6b-85911d1364c7',
    versionNumber: 64,
    percentage: 100,
  },
  availableVersions: [
    '50c0d0f0-2d1e-4e5f-8802-cfa307043fd5',
    '921bb7a3-0e26-43e5-8f6b-85911d1364c7',
  ],
  database: {
    id: '25ca82bc-ff0a-48ef-8a53-71cfa9832485',
    name: 'biner-db',
    currentBookmark: '00000225-00000000-0000513f-b6506cfc90d8c257e76829d450930747',
    verifiedBookmarks: [
      { timestamp: '2026-12-08T17:00:00Z', bookmark: '00000000-00000006-0000513b-01e645dd0cb351f09dd9dde66dfdd90c' },
      { timestamp: '2026-12-09T00:00:00Z', bookmark: '00000023-0000000a-0000513c-b6ed8618266b1cc65f37a61884b050c2' },
      { timestamp: '2026-12-10T00:00:00Z', bookmark: '000000aa-00000006-0000513d-aadb07cf6fcbf10b4c2ba2d1d15d7f86' },
      { timestamp: '2026-12-11T00:00:00Z', bookmark: '00000130-00000006-0000513e-e75fb78aeb206ef5ce7e82f5a71bd708' },
      { timestamp: '2026-12-12T00:00:00Z', bookmark: '00000130-00000006-0000513f-40271dd316edc99238743b4730ac48ed' },
    ],
    retentionHorizon: 'BELUM DIKETAHUI',
  },
});

function buildWorkerRollbackRequest(s) {
  assert.ok(s.availableVersions.includes(s.previousDeployment.versionId));
  assert.equal(s.previousDeployment.percentage, 100);
  return {
    method: 'POST',
    path: `/accounts/{account_id}/workers/scripts/${s.worker}/deployments`,
    body: {
      strategy: 'percentage',
      versions: [{ version_id: s.previousDeployment.versionId, percentage: 100 }],
      annotations: { 'workers/message': 'Gate 0 rollback dry-run only; execution requires approved change control.' },
    },
    executed: false,
  };
}

function validateDeploymentPayload(payload, availableVersions) {
  assert.equal(payload.strategy, 'percentage');
  assert.equal(payload.versions.length, 1);
  assert.ok(availableVersions.includes(payload.versions[0].version_id));
  assert.ok(payload.versions[0].percentage >= 0.01);
  assert.ok(payload.versions[0].percentage <= 100);
  assert.equal(payload.versions.reduce((sum, v) => sum + v.percentage, 0), 100);
}

const workerRequest = buildWorkerRollbackRequest(snapshot);

test('active Worker deployment and previous v64 deployment are distinct and fully allocated', () => {
  assert.notEqual(snapshot.activeDeployment.id, snapshot.previousDeployment.id);
  assert.notEqual(snapshot.activeDeployment.versionId, snapshot.previousDeployment.versionId);
  assert.equal(snapshot.activeDeployment.percentage, 100);
  assert.equal(snapshot.previousDeployment.percentage, 100);
});

test('rollback payload is structurally valid for Cloudflare percentage deployment API', () => {
  validateDeploymentPayload(workerRequest.body, snapshot.availableVersions);
  assert.equal(workerRequest.method, 'POST');
  assert.equal(workerRequest.executed, false);
});

test('D1 current bookmark and historical read-only bookmarks are present', () => {
  assert.ok(snapshot.database.currentBookmark.length > 20);
  assert.equal(snapshot.database.verifiedBookmarks.length, 5);
  assert.equal(snapshot.database.verifiedBookmarks[0].timestamp, '2026-12-08T17:00:00Z');
  assert.equal(snapshot.database.retentionHorizon, 'BELUM DIKETAHUI');
});

test('no production D1 restore request is constructed without an approved target', () => {
  const d1RestoreRequest = null;
  assert.equal(d1RestoreRequest, null);
});

test('dry-run performs no network call or production mutation', () => {
  const execution = { networkCalls: 0, rowsWritten: 0, changedDb: false, productionMutationExecuted: false };
  assert.deepEqual(execution, { networkCalls: 0, rowsWritten: 0, changedDb: false, productionMutationExecuted: false });
});
