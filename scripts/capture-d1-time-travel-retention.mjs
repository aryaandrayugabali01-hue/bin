import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function summarizeWorkerPlan(subscriptions) {
  if (!Array.isArray(subscriptions)) return { plan: 'UNKNOWN', retentionDays: null, source: 'SUBSCRIPTION_RESPONSE_INVALID' };
  const candidates = subscriptions.map(subscription => {
    const ratePlan = subscription?.rate_plan || {};
    return {
      name: String(ratePlan.public_name || subscription?.plan_name || ''),
      id: String(ratePlan.id || subscription?.plan_id || ''),
      state: String(subscription?.state || '')
    };
  }).filter(item => /worker/i.test(item.name + ' ' + item.id));

  const paid = candidates.find(item => /worker.*paid|paid.*worker/i.test(item.name + ' ' + item.id));
  if (paid) return { plan: paid.name || paid.id, retentionDays: 30, source: 'CLOUDFLARE_ACCOUNT_SUBSCRIPTION' };
  const free = candidates.find(item => /worker.*free|free.*worker/i.test(item.name + ' ' + item.id));
  if (free) return { plan: free.name || free.id, retentionDays: 7, source: 'CLOUDFLARE_ACCOUNT_SUBSCRIPTION' };
  return {
    plan: candidates.length ? candidates.map(item => item.name || item.id).join('; ') : 'NOT_IDENTIFIED',
    retentionDays: null,
    source: 'PLAN_NOT_IDENTIFIED'
  };
}

async function cloudflareGet(token, path) {
  const response = await fetch('https://api.cloudflare.com/client/v4' + path, {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.success !== true) {
    const codes = Array.isArray(body?.errors) ? body.errors.map(error => error.code).filter(Boolean).join(',') : '';
    throw Object.assign(new Error('Cloudflare read failed.'), { status: response.status, codes });
  }
  return body.result;
}

async function main() {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CF_ACCOUNT_ID;
  const databaseId = process.env.CF_DATABASE_ID;
  if (!token || !accountId || !databaseId) {
    throw new Error('Cloudflare read-only retention capture is missing required configuration.');
  }

  const base = '/accounts/' + encodeURIComponent(accountId);
  const bookmark = await cloudflareGet(token,
    base + '/d1/database/' + encodeURIComponent(databaseId) + '/time_travel/bookmark');

  if (typeof bookmark?.bookmark !== 'string' || !bookmark.bookmark) {
    throw new Error('D1 Time Travel did not return a current bookmark.');
  }

  console.log('D1_TIME_TRAVEL: ENABLED');
  console.log('D1_CURRENT_BOOKMARK: ' + bookmark.bookmark);

  try {
    const subscriptions = await cloudflareGet(token, base + '/subscriptions');
    const plan = summarizeWorkerPlan(subscriptions);
    console.log('CLOUDFLARE_WORKERS_PLAN: ' + plan.plan);
    console.log('D1_BACKUP_RETENTION_DAYS: ' + (plan.retentionDays ?? 'UNKNOWN'));
    console.log('D1_BACKUP_RETENTION_SOURCE: ' + plan.source);
  } catch (error) {
    const status = Number.isFinite(error?.status) ? error.status : 'UNKNOWN';
    const codes = error?.codes ? ' (' + error.codes + ')' : '';
    console.log('CLOUDFLARE_WORKERS_PLAN: UNKNOWN');
    console.log('D1_BACKUP_RETENTION_DAYS: UNKNOWN');
    console.log('D1_BACKUP_RETENTION_SOURCE: SUBSCRIPTION_LOOKUP_UNAVAILABLE_HTTP_' + status + codes);
    console.log('Billing permission may be required to read the account subscription.');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error('D1 Time Travel evidence capture failed: ' + error.message);
    process.exitCode = 1;
  });
}
