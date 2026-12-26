import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const token = String(process.env.CLOUDFLARE_API_TOKEN || '').trim();
const outputPath = String(process.env.BINER_PRODUCTION_D1_SNAPSHOT || '').trim();
assert.ok(token, 'CLOUDFLARE_API_TOKEN is required for read-only production D1 export');
assert.ok(outputPath, 'BINER_PRODUCTION_D1_SNAPSHOT must define the ephemeral SQL dump path');

const config = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
const accountId = String(config.account_id || '').trim();
const database = (config.d1_databases || []).find(item => item.database_name === 'biner-db');
assert.ok(accountId, 'wrangler.jsonc must define the Cloudflare account ID');
assert.ok(database && database.database_id, 'wrangler.jsonc must define the production biner-db ID');

const endpoint = 'https://api.cloudflare.com/client/v4/accounts/' + accountId +
  '/d1/database/' + database.database_id + '/export';
const headers = {
  Authorization: 'Bearer ' + token,
  'Content-Type': 'application/json',
  Accept: 'application/json'
};

async function requestExport(body, label) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(120000)
      });
      const text = await response.text();
      let payload;
      try { payload = JSON.parse(text); }
      catch { throw new Error(label + ': Cloudflare returned non-JSON HTTP ' + response.status); }

      if (!response.ok || payload.success !== true) {
        const message = (payload.errors || []).map(error => String(error.code) + ': ' + error.message).join('; ')
          || ('HTTP ' + response.status);
        const error = new Error(label + ': ' + message);
        error.retryable = response.status >= 500 || [10001, 7000, 7500].includes(Number(payload.errors?.[0]?.code));
        throw error;
      }
      if (payload.result && payload.result.status === 'error') {
        throw new Error(label + ': ' + (payload.result.error || 'D1 export reported an error'));
      }
      return payload.result;
    } catch (error) {
      lastError = error;
      const retryable = error.retryable === true || error.name === 'TypeError' || error.name === 'AbortError';
      if (!retryable || attempt === 3) break;
      const delayMs = attempt * 5000;
      console.log(label + ': transient export failure on attempt ' + attempt + '; retrying after ' + delayMs + ' ms.');
      await sleep(delayMs);
    }
  }
  throw lastError || new Error(label + ': export request failed');
}

// Read-only D1 SQL export. D1 can be unavailable to queries while the export runs,
// so the bookmark is polled until the operation reaches complete/error.
let state = await requestExport({
  output_format: 'polling',
  dump_options: { compatibility: 'd1' }
}, 'Start D1 export');

assert.ok(state && state.at_bookmark, 'D1 export did not return an export bookmark');
const bookmark = state.at_bookmark;
console.log('D1 export started; bookmark ' + bookmark + '.');

let result = state;
for (let poll = 1; result.status === 'active' && poll <= 300; poll += 1) {
  await sleep(2000);
  result = await requestExport({
    output_format: 'polling',
    current_bookmark: bookmark,
    dump_options: { compatibility: 'd1' }
  }, 'Poll D1 export ' + poll);
  if (poll % 15 === 0 && result.status === 'active') {
    console.log('D1 export is still active after ' + (poll * 2) + ' seconds.');
  }
}

assert.equal(result.status, 'complete',
  'D1 export did not complete within 10 minutes (status: ' + (result.status || 'unknown') + ')');
const signedUrl = String(result.result?.signed_url || '');
assert.ok(signedUrl.startsWith('https://'), 'Completed D1 export did not return a signed download URL');

const download = await fetch(signedUrl, {
  method: 'GET',
  cache: 'no-store',
  signal: AbortSignal.timeout(180000)
});
assert.ok(download.ok, 'Signed D1 snapshot download failed with HTTP ' + download.status);
const bytes = new Uint8Array(await download.arrayBuffer());
assert.ok(bytes.byteLength > 0, 'Downloaded D1 snapshot is empty');

await mkdir(dirname(resolve(outputPath)), { recursive: true });
await writeFile(outputPath, bytes, { mode: 0o600 });
const digest = createHash('sha256').update(bytes).digest('hex');
console.log('PRODUCTION_D1_EXPORT_READ_ONLY: PASS');
console.log('PRODUCTION_D1_EXPORT_FILE: ' + (result.result.filename || 'd1-snapshot.sql'));
console.log('PRODUCTION_D1_EXPORT_BYTES: ' + bytes.byteLength);
console.log('PRODUCTION_D1_EXPORT_SHA256: ' + digest);
console.log('NOTE: the signed URL is intentionally not logged; the SQL dump remains on the ephemeral runner.');
