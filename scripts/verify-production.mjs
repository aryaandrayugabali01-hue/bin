import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
const accountId = config.account_id;
const workerName = config.name;
const database = (config.d1_databases || []).find(binding => binding.binding === 'DB');
const apiToken = process.env.CLOUDFLARE_API_TOKEN;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(apiToken, 'CLOUDFLARE_API_TOKEN is unavailable in the release job.');
assert(/^[a-f0-9]{32}$/i.test(accountId || ''), 'Worker account_id is missing or invalid.');
assert(workerName === 'biner', 'Unexpected Worker name in wrangler.jsonc.');
assert(database && database.database_name === 'biner-db', 'Existing D1 DB binding is missing.');
assert(database.database_id === '25ca82bc-ff0a-48ef-8a53-71cfa9832485', 'D1 database ID does not match the approved production database.');

const apiBase = `https://api.cloudflare.com/client/v4/accounts/${accountId}`;
async function cloudflareGet(path) {
  const response = await fetch(apiBase + path, {
    method: 'GET',
    headers: { Authorization: `Bearer ${apiToken}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(20000),
    cache: 'no-store'
  });
  const body = await response.json().catch(() => null);
  assert(response.ok && body?.success === true, `Cloudflare API verification failed for ${path} (HTTP ${response.status}).`);
  return body.result;
}

async function fetchResponse(url) {
  let lastError;
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
        signal: AbortSignal.timeout(15000)
      });
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < 8) await new Promise(resolve => setTimeout(resolve, attempt * 1000));
    }
  }
  throw new Error(`Public HTTP probe could not reach ${url}: ${lastError?.message || 'network error'}`);
}

async function checkHtml(url) {
  const response = await fetchResponse(url);
  assert(response.status === 200, `${url} returned HTTP ${response.status}; expected 200.`);
  assert((response.headers.get('content-type') || '').toLowerCase().includes('text/html'), `${url} did not return HTML.`);
  const html = await response.text();
  assert(html.length > 100 && /BINER|Biner/i.test(html), `${url} returned an empty or unexpected document.`);
  return { url, status: response.status, bytes: html.length };
}

async function checkUnauthenticatedKoin(url) {
  const response = await fetchResponse(url);
  assert(response.status === 401, `${url} returned HTTP ${response.status}; expected authentication to reject it with 401.`);
  const body = await response.json().catch(() => null);
  assert(body?.ok === false && body?.error?.code === 'UNAUTHENTICATED',
    `${url} did not return the expected UNAUTHENTICATED response.`);
  return { url, status: response.status, code: body.error.code };
}

const [settings, scheduleResult] = await Promise.all([
  cloudflareGet(`/workers/scripts/${workerName}/settings`),
  cloudflareGet(`/workers/scripts/${workerName}/schedules`)
]);
const dbBinding = (settings.bindings || []).find(binding => binding.name === 'DB' && binding.type === 'd1');
assert(dbBinding, 'Deployed Worker does not expose the DB D1 binding.');
assert(dbBinding.database_id === database.database_id, 'Deployed Worker DB binding points to a different D1 database.');
const schedules = scheduleResult.schedules || [];
assert(schedules.some(schedule => schedule.cron === '* * * * *'),
  'Deployed Worker is missing the required every-minute settlement Cron trigger.');

const probes = await Promise.all([
  checkHtml('https://biner.my.id/'),
  checkHtml('https://biner.premiumdigital-id.workers.dev/'),
  checkUnauthenticatedKoin('https://biner.my.id/api/koin/summary'),
  checkUnauthenticatedKoin('https://biner.premiumdigital-id.workers.dev/api/koin/summary')
]);

console.log(JSON.stringify({
  ok: true,
  worker: workerName,
  d1Binding: dbBinding.database_id,
  cron: schedules.map(schedule => schedule.cron),
  probes
}, null, 2));
