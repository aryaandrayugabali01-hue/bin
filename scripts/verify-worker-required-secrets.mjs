import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function inspectRequiredSecretInventory(payload, requiredNames) {
  if (!payload || payload.success !== true || !Array.isArray(payload.result)) {
    throw new Error('Cloudflare API did not return a successful Worker secret-name inventory.');
  }
  const configuredNames = new Set(
    payload.result
      .map((item) => (typeof item?.name === 'string' ? item.name : null))
      .filter(Boolean)
  );
  const present = requiredNames.filter((name) => configuredNames.has(name));
  const missing = requiredNames.filter((name) => !configuredNames.has(name));
  return { present, missing };
}

export async function runRequiredSecretPreflight({
  env = process.env,
  fetchImpl = globalThis.fetch,
  configPath = resolve(process.cwd(), 'wrangler.jsonc')
} = {}) {
  const token = String(env.CLOUDFLARE_API_TOKEN || '').trim();
  if (!token) {
    throw new Error('CLOUDFLARE_API_TOKEN is unavailable; required Worker secret names cannot be verified.');
  }

  const config = JSON.parse(await readFile(configPath, 'utf8'));
  const accountId = String(config.account_id || '').trim();
  const scriptName = String(config.name || '').trim();
  const requiredNames = Array.isArray(config.secrets?.required)
    ? config.secrets.required.filter((name) => typeof name === 'string' && name.trim())
    : [];

  if (!accountId || !scriptName || requiredNames.length === 0) {
    throw new Error('wrangler.jsonc must declare account_id, Worker name and non-empty secrets.required.');
  }

  const endpoint = 'https://api.cloudflare.com/client/v4/accounts/' +
    encodeURIComponent(accountId) + '/workers/scripts/' +
    encodeURIComponent(scriptName) + '/secrets';
  const response = await fetchImpl(endpoint, {
    method: 'GET',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json'
    }
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Cloudflare secret metadata response was not valid JSON; D1 migrations were not started.');
  }

  if (!response.ok) {
    throw new Error(
      'Cloudflare secret metadata request failed with HTTP ' + response.status +
      '; required bindings were not verified and D1 migrations were not started.'
    );
  }

  const inventory = inspectRequiredSecretInventory(payload, requiredNames);
  if (inventory.missing.length > 0) {
    throw new Error(
      'Worker "' + scriptName + '" is missing required secret binding names: ' +
      inventory.missing.join(', ') + '. D1 migrations were not started.'
    );
  }

  return { scriptName, requiredNames, present: inventory.present };
}

const invoked = process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (invoked) {
  runRequiredSecretPreflight()
    .then(({ scriptName, present }) => {
      console.log(
        'Verified required Worker secret binding names for ' + scriptName + ': ' +
        present.join(', ') + '. Secret values were not requested.'
      );
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
