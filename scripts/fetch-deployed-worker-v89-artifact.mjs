import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const EXPECTED_WORKER = 'biner';
const EXPECTED_VERSION_ID = 'dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b';
const EXPECTED_VERSION_NUMBER = 89;
const EXPECTED_MODULE_SHA256 = 'da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7';

function required(name) {
  const value = String(process.env[name] || '').trim();
  assert.ok(value, name + ' is required.');
  return value;
}

async function cloudflareJson(url, token, label) {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json'
    },
    signal: AbortSignal.timeout(30000)
  });
  assert.ok(response.ok, label + ' failed with HTTP ' + response.status + '.');
  const body = await response.json();
  assert.equal(body?.success, true, label + ' did not return success.');
  return body.result;
}

async function main() {
  const token = required('CLOUDFLARE_API_TOKEN');
  const wranglerConfig = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  const accountId = String(process.env.CF_ACCOUNT_ID || wranglerConfig.account_id || '').trim();
  assert.ok(accountId, 'CF_ACCOUNT_ID or wrangler.jsonc account_id is required.');
  const versionId = process.env.CF_WORKER_VERSION_ID || EXPECTED_VERSION_ID;
  const workerName = process.env.CF_WORKER_NAME || EXPECTED_WORKER;
  const artifactPath = resolve(required('BINER_V89_ARTIFACT_PATH'));
  const metadataPath = resolve(required('BINER_V89_ARTIFACT_METADATA_PATH'));

  assert.equal(workerName, EXPECTED_WORKER, 'Unexpected production Worker name.');
  assert.equal(versionId, EXPECTED_VERSION_ID, 'Pinned production Worker v89 version changed; re-audit before continuing.');

  const deploymentsUrl = 'https://api.cloudflare.com/client/v4/accounts/' +
    encodeURIComponent(accountId) + '/workers/scripts/' +
    encodeURIComponent(workerName) + '/deployments?per_page=1&page=1';
  const deploymentResult = await cloudflareJson(deploymentsUrl, token, 'Production Worker deployment lookup');
  const deployment = deploymentResult?.deployments?.[0];
  assert.ok(deployment?.id, 'No active production Worker deployment was returned.');
  assert.equal(deployment.versions?.length, 1, 'Production Worker must have one active version for this proof.');
  assert.equal(deployment.versions[0].version_id, EXPECTED_VERSION_ID,
    'Active production deployment no longer serves the pinned v89 version.');
  assert.equal(Number(deployment.versions[0].percentage), 100,
    'Pinned v89 artifact is not serving 100% of production traffic.');

  const versionUrl = 'https://api.cloudflare.com/client/v4/accounts/' +
    encodeURIComponent(accountId) + '/workers/workers/' +
    encodeURIComponent(workerName) + '/versions/' +
    encodeURIComponent(versionId) + '?include=modules';
  const version = await cloudflareJson(versionUrl, token, 'Deployed Worker version artifact lookup');
  assert.equal(version.id, EXPECTED_VERSION_ID);
  assert.equal(Number(version.number), EXPECTED_VERSION_NUMBER);
  assert.equal(version.modules?.length, 1,
    'The production v89 artifact module manifest changed; inspect before rollback testing.');
  const module = version.modules.find(item => item.name === 'index.js');
  assert.ok(module?.content_base64, 'The deployed Worker artifact did not contain index.js.');

  const bytes = Buffer.from(module.content_base64, 'base64');
  assert.ok(bytes.length > 100000, 'The deployed Worker artifact is unexpectedly small.');
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha256, EXPECTED_MODULE_SHA256,
    'The retrieved Cloudflare v89 artifact does not match the verified deployed module hash.');

  await mkdir(dirname(artifactPath), { recursive: true });
  await writeFile(artifactPath, bytes, { mode: 0o600 });
  const metadata = {
    worker: workerName,
    versionId: version.id,
    versionNumber: Number(version.number),
    createdOn: version.created_on,
    deploymentId: deployment.id,
    trafficPercentage: Number(deployment.versions[0].percentage),
    moduleName: module.name,
    contentType: module.content_type,
    contentBytes: bytes.length,
    moduleSha256: sha256
  };
  await writeFile(metadataPath, JSON.stringify(metadata, null, 2) + '\n', { mode: 0o600 });

  console.log('PRODUCTION_WORKER_ARTIFACT_FETCH: PASS');
  console.log('PRODUCTION_WORKER_VERSION: ' + metadata.versionNumber + ' (' + metadata.versionId + ')');
  console.log('PRODUCTION_WORKER_DEPLOYMENT: ' + metadata.deploymentId + ' at ' + metadata.trafficPercentage + '%');
  console.log('PRODUCTION_WORKER_MODULE_SHA256: ' + metadata.moduleSha256);
  console.log('PRODUCTION_WORKER_MODULE_BYTES: ' + metadata.contentBytes);
  console.log('Only the deployed Worker module and non-secret metadata were written to runner temp storage.');
}

main().catch(error => {
  console.error('Production Worker artifact verification failed: ' + error.message);
  process.exitCode = 1;
});
