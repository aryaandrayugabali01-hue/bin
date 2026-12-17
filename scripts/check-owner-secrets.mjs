import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REQUIRED_OWNER_SECRET_NAMES = Object.freeze([
  'OWNER_USERNAME',
  'OWNER_PASSWORD',
  'BINER_BOOTSTRAP_KEY'
]);

export function missingOwnerSecretNames(secretRows) {
  if (!Array.isArray(secretRows)) {
    throw new TypeError('Cloudflare Worker secret-name response must be an array.');
  }
  const names = new Set(
    secretRows
      .filter(row => row && typeof row.name === 'string')
      .map(row => row.name)
  );
  return REQUIRED_OWNER_SECRET_NAMES.filter(name => !names.has(name));
}

export async function fetchOwnerSecretNames({
  accountId,
  scriptName,
  token,
  fetchImpl = globalThis.fetch
}) {
  if (!token) throw new Error('CLOUDFLARE_API_TOKEN is required for Owner secret preflight.');
  if (!accountId || !scriptName) throw new Error('Worker account or script identity is missing.');
  if (typeof fetchImpl !== 'function') throw new Error('Fetch is unavailable for Owner secret preflight.');

  const url = 'https://api.cloudflare.com/client/v4/accounts/' +
    encodeURIComponent(accountId) + '/workers/scripts/' +
    encodeURIComponent(scriptName) + '/secrets';
  const response = await fetchImpl(url, {
    method: 'GET',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json'
    }
  });
  if (!response || response.ok !== true) {
    const status = response && Number.isFinite(response.status) ? response.status : 'unknown';
    throw new Error('Cloudflare Worker secret-name lookup failed (HTTP ' + status + ').');
  }

  const body = await response.json();
  if (!body || body.success !== true || !Array.isArray(body.result)) {
    throw new Error('Cloudflare Worker secret-name lookup returned an invalid response.');
  }

  return body.result
    .filter(row => row && typeof row.name === 'string')
    .map(row => row.name);
}

async function main() {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const configPath = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'wrangler.jsonc');
  const config = JSON.parse(await readFile(configPath, 'utf8'));
  const names = await fetchOwnerSecretNames({
    accountId: config.account_id,
    scriptName: config.name,
    token
  });
  const missing = missingOwnerSecretNames(names);

  if (missing.length) {
    console.error('Missing required Owner Worker secret names: ' + missing.join(', '));
    process.exitCode = 1;
    return;
  }

  console.log('Required Owner Worker secret names are present.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error('Owner secret preflight failed: ' + error.message);
    process.exitCode = 1;
  });
}
