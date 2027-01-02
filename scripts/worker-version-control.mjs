import { appendFile, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CLOUDFLARE_API_BASE = 'https://api.cloudflare.com/client/v4';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function assertUuid(value, label) {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    throw new Error(label + ' must be a Cloudflare UUID.');
  }
  return value;
}

export function parseVersionIds(value) {
  const values = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  const ids = values.map(item => String(item).trim()).filter(Boolean);
  for (const id of ids) assertUuid(id, 'Worker version ID');
  return [...new Set(ids)];
}

function workerPath(accountId, scriptName) {
  if (!accountId || !/^[a-f0-9]{32}$/i.test(accountId)) {
    throw new Error('Cloudflare account ID is missing or invalid.');
  }
  if (!scriptName || !/^[a-z0-9_][a-z0-9-_]*$/i.test(scriptName)) {
    throw new Error('Worker script name is missing or invalid.');
  }
  return '/accounts/' + encodeURIComponent(accountId) +
    '/workers/scripts/' + encodeURIComponent(scriptName);
}

export async function cloudflareRequest({
  token,
  accountId,
  scriptName,
  path,
  method = 'GET',
  body,
  fetchImpl = globalThis.fetch
}) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new Error('CLOUDFLARE_API_TOKEN is required for Worker version control.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Fetch is unavailable for Worker version control.');
  }
  const url = CLOUDFLARE_API_BASE + workerPath(accountId, scriptName) + path;
  const response = await fetchImpl(url, {
    method,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success !== true) {
    const firstError = Array.isArray(payload?.errors) ? payload.errors[0]?.code : null;
    throw new Error(
      'Cloudflare Worker API ' + method + ' failed (HTTP ' + response.status +
      (firstError ? ', error ' + firstError : '') + ').'
    );
  }
  return payload.result;
}

export async function listWorkerVersions(options) {
  const result = await cloudflareRequest({
    ...options,
    path: '/versions?per_page=100&page=1'
  });
  if (!Array.isArray(result?.items)) {
    throw new Error('Cloudflare Worker version inventory is malformed.');
  }
  return result.items.map(item => ({
    id: assertUuid(item?.id, 'Worker version ID'),
    number: Number(item?.number),
    createdOn: item?.metadata?.created_on ?? null
  }));
}

export async function listWorkerDeployments(options) {
  const result = await cloudflareRequest({
    ...options,
    path: '/deployments?per_page=10&page=1'
  });
  if (!Array.isArray(result?.deployments)) {
    throw new Error('Cloudflare Worker deployment inventory is malformed.');
  }
  return result.deployments;
}

function latestDeployment(deployments) {
  return [...deployments].sort((a, b) =>
    Date.parse(b?.created_on || '') - Date.parse(a?.created_on || '')
  )[0] ?? null;
}

function isPinnedAtFullTraffic(deployment, versionId) {
  return Array.isArray(deployment?.versions) &&
    deployment.versions.length === 1 &&
    deployment.versions[0]?.version_id === versionId &&
    Number(deployment.versions[0]?.percentage) === 100;
}

async function defaultWriteOutput(name, value) {
  const line = name + '=' + String(value ?? '') + '\n';
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, line, 'utf8');
  } else {
    process.stdout.write(line);
  }
}

export async function captureSchemaAwareWorkerVersion({
  token,
  accountId,
  scriptName,
  preDeployVersionIds,
  snapshotOutcome = 'success',
  deployOutcome = 'success',
  fetchImpl = globalThis.fetch,
  writeOutput = defaultWriteOutput
}) {
  if (snapshotOutcome !== 'success') {
    await writeOutput('version_id', '');
    await writeOutput('capture_status', 'snapshot_not_available');
    return null;
  }

  const before = new Set(parseVersionIds(preDeployVersionIds));
  if (before.size === 0) {
    throw new Error('Pre-deploy Worker version inventory is empty; refusing to pin an unproven version.');
  }

  const options = { token, accountId, scriptName, fetchImpl };
  const current = await listWorkerVersions(options);
  const newVersions = current.filter(version => !before.has(version.id));

  if (newVersions.length === 0 && deployOutcome !== 'success') {
    await writeOutput('version_id', '');
    await writeOutput('capture_status', 'deploy_did_not_create_version');
    return null;
  }
  if (newVersions.length !== 1) {
    throw new Error(
      'Expected exactly one newly uploaded Worker version after deploy; found ' +
      newVersions.length + '. D1 migrations remain blocked.'
    );
  }

  const candidate = newVersions[0];
  const deployments = await listWorkerDeployments(options);
  const active = latestDeployment(deployments);
  if (!isPinnedAtFullTraffic(active, candidate.id)) {
    if (deployOutcome !== 'success') {
      await writeOutput('version_id', '');
      await writeOutput('capture_status', 'new_version_not_active_at_100_percent');
      return null;
    }
    throw new Error(
      'The new Worker version is not the latest 100% deployment. D1 migrations remain blocked.'
    );
  }

  await writeOutput('version_id', candidate.id);
  await writeOutput('deployment_id', assertUuid(active.id, 'Worker deployment ID'));
  await writeOutput('version_number', String(candidate.number));
  await writeOutput('capture_status', 'pinned_at_100_percent');
  return {
    versionId: candidate.id,
    deploymentId: active.id,
    versionNumber: candidate.number
  };
}

export async function redeployPinnedSchemaAwareVersion({
  token,
  accountId,
  scriptName,
  versionId,
  preDeployVersionIds,
  commitSha = '',
  fetchImpl = globalThis.fetch,
  writeOutput = defaultWriteOutput
}) {
  const pinnedId = assertUuid(versionId, 'Schema-aware Worker version ID');
  const before = new Set(parseVersionIds(preDeployVersionIds));
  if (before.size === 0 || before.has(pinnedId)) {
    throw new Error(
      'Rollback pin must identify a version uploaded after the pre-deploy snapshot; refusing an old Worker version.'
    );
  }

  const options = { token, accountId, scriptName, fetchImpl };
  const version = await cloudflareRequest({
    ...options,
    path: '/versions/' + encodeURIComponent(pinnedId)
  });
  if (version?.id !== pinnedId || !version?.resources?.script) {
    throw new Error('Pinned schema-aware Worker version is unavailable or incomplete.');
  }

  const message = 'BINER schema-aware Worker pin reasserted after release acceptance failure' +
    (commitSha ? ' (' + String(commitSha).slice(0, 40) + ')' : '');
  const created = await cloudflareRequest({
    ...options,
    method: 'POST',
    path: '/deployments',
    body: {
      strategy: 'percentage',
      versions: [{ version_id: pinnedId, percentage: 100 }],
      annotations: { 'workers/message': message }
    }
  });

  const deploymentId = assertUuid(created?.id, 'Rollback deployment ID');
  if (!isPinnedAtFullTraffic(created, pinnedId)) {
    throw new Error('Cloudflare did not confirm the schema-aware version at 100% traffic.');
  }

  const verified = await cloudflareRequest({
    ...options,
    path: '/deployments/' + encodeURIComponent(deploymentId)
  });
  if (!isPinnedAtFullTraffic(verified, pinnedId)) {
    throw new Error('Read-after-write verification did not confirm the schema-aware rollback pin.');
  }

  await writeOutput('rollback_deployment_id', deploymentId);
  process.stdout.write(
    'WORKER_ROLLBACK_VERIFIED: PASS version=' + pinnedId +
    ' deployment=' + deploymentId + ' traffic=100%\n'
  );
  return { versionId: pinnedId, deploymentId, percentage: 100 };
}

async function loadWorkerIdentity() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const config = JSON.parse(await readFile(resolve(root, 'wrangler.jsonc'), 'utf8'));
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || config.account_id;
  const scriptName = process.env.BINER_WORKER_NAME || config.name;
  return { accountId, scriptName };
}

async function main() {
  const mode = process.argv[2];
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const { accountId, scriptName } = await loadWorkerIdentity();
  const options = { token, accountId, scriptName };

  if (mode === 'snapshot') {
    const versions = await listWorkerVersions(options);
    if (versions.length === 0) throw new Error('No existing Worker versions were found.');
    await defaultWriteOutput('version_ids', versions.map(item => item.id).join(','));
    await defaultWriteOutput('snapshot_count', String(versions.length));
    process.stdout.write('WORKER_VERSION_SNAPSHOT: PASS count=' + versions.length + '\n');
    return;
  }

  if (mode === 'capture') {
    const captured = await captureSchemaAwareWorkerVersion({
      ...options,
      preDeployVersionIds: process.env.BINER_PRE_DEPLOY_VERSION_IDS,
      snapshotOutcome: process.env.BINER_SNAPSHOT_STEP_OUTCOME,
      deployOutcome: process.env.BINER_DEPLOY_STEP_OUTCOME
    });
    if (captured) {
      process.stdout.write(
        'SCHEMA_AWARE_WORKER_PIN: PASS version=' + captured.versionId +
        ' deployment=' + captured.deploymentId + ' traffic=100%\n'
      );
    }
    return;
  }

  if (mode === 'rollback') {
    await redeployPinnedSchemaAwareVersion({
      ...options,
      versionId: process.env.BINER_SCHEMA_AWARE_VERSION_ID,
      preDeployVersionIds: process.env.BINER_PRE_DEPLOY_VERSION_IDS,
      commitSha: process.env.GITHUB_SHA || ''
    });
    return;
  }

  throw new Error('Usage: node scripts/worker-version-control.mjs <snapshot|capture|rollback>');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error('Worker version control failed: ' + error.message);
    process.exitCode = 1;
  });
}
