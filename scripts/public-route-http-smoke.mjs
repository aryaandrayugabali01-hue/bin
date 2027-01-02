import { mkdir, writeFile, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const outputDir = 'artifacts/public-visual-baseline';
await mkdir(outputDir, { recursive: true });

const hosts = [
  { name: 'custom-domain', base: 'https://biner.my.id' },
  { name: 'workers-dev', base: 'https://biner.premiumdigital-id.workers.dev' }
];
const assets = [
  '/coins/bnb.svg', '/coins/btc.svg', '/coins/eth.svg', '/coins/paxg.svg',
  '/coins/sol.svg', '/coins/usdt.svg', '/coins/xrp.svg',
  '/hero/02-alternative-transactions.webp', '/hero/03-expert-support.webp',
  '/hero/1795070629700.webp', '/hero/1795070738028.webp',
  '/hero/biner-landing-cta.svg', '/hero/biner-landing-hero.svg',
  '/hero/biner-landing-promo.svg', '/hero/biner-market-workspace.webp',
  '/run-block/assets/list-hover.svg', '/run-block/assets/list.svg',
  '/brand/biner-favicon.webp', '/brand/biner-logo-dark.webp',
  '/brand/biner-logo-dark-wide.webp', '/brand/biner-logo-light.webp',
  '/brand/biner-logo-light-wide.webp'
];
const routes = [
  ...[
    '/', '/index.html', '/?auth=login', '/?auth=register',
    '/admin', '/owner', '/admin/login', '/owner/login',
    '/privacy', '/privacy-policy', '/terms', '/terms-of-service'
  ].map(path => ({ path, expected: 200, kind: 'page' })),
  { path: '/favicon.svg', expected: 301, kind: 'redirect', locationIncludes: '/brand/biner-favicon.webp' },
  { path: '/manifest.webmanifest', expected: 200, kind: 'manifest' },
  { path: '/api/health', expected: 200, kind: 'api' },
  { path: '/api/ready', expected: 200, kind: 'api' },
  { path: '/api/config', expected: 200, kind: 'api' },
  { path: '/api/market', expected: 200, kind: 'api' },
  // Cloudflare edge may inject or serve robots.txt independently of Worker source.
  // Record it as an observed edge surface, not as an application 404 expectation.
  { path: '/robots.txt', expected: null, kind: 'observe-only' },
  { path: '/sitemap.xml', expected: 404, kind: 'expected-negative' },
  { path: '/favicon.ico', expected: 404, kind: 'expected-negative' },
  { path: '/not-found', expected: 404, kind: 'expected-negative' },
  { path: '/mou/00000000-0000-0000-0000-000000000000', expected: 410, kind: 'retired' },
  ...assets.map(path => ({ path, expected: 200, kind: 'asset' }))
];

const sha256 = value => createHash('sha256').update(value).digest('hex');
const manifest = {
  schema: 'BINER_PUBLIC_HTTP_ROUTE_SMOKE_V2',
  generated_at: new Date().toISOString(),
  git_sha: process.env.GITHUB_SHA || null,
  hosts: hosts.map(item => item.name),
  route_definitions: routes.length,
  total_requests_expected: hosts.length * routes.length,
  gating_requests_expected: hosts.length * routes.filter(route => route.kind !== 'observe-only').length,
  overall_status: 'NO_GO',
  results: []
};
let cursor = 0;
const queue = hosts.flatMap(host => routes.map(route => ({ host, route })));

async function probe(item) {
  const { host, route } = item;
  const url = host.base + route.path;
  const result = {
    host: host.name,
    url,
    path: route.path,
    kind: route.kind,
    expected_status: route.expected,
    http_status: null,
    final_status: null,
    content_type: null,
    location: null,
    title: null,
    body_length: null,
    body_sha256: null,
    body_sample: null,
    api_summary: null,
    cloudflare_challenge: false,
    result: 'NO_GO',
    error: null
  };
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      headers: { 'user-agent': 'BINER-Gate0-public-route-smoke/1.0', 'accept': '*/*' },
      signal: AbortSignal.timeout(25000)
    });
    result.http_status = response.status;
    result.final_status = response.status;
    result.content_type = response.headers.get('content-type');
    result.location = response.headers.get('location');
    let body = '';
    const type = (result.content_type || '').toLowerCase();
    if (type.includes('text/') || type.includes('json') || type.includes('xml') || type.includes('javascript')) {
      body = await response.text();
      result.body_length = body.length;
      result.body_sha256 = sha256(body);
      const title = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      result.title = title ? title[1].replace(/<[^>]+>/g, '').trim().slice(0, 120) : null;
      if (route.kind === 'observe-only') result.body_sample = body.slice(0, 500);
      if (route.kind === 'api') {
        try {
          const payload = JSON.parse(body);
          if (route.path === '/api/config') {
            result.api_summary = {
              ok: payload.ok === true,
              mode: payload.mode || null,
              koinEngine: payload.koin?.engine || null,
              initialProvisioning: payload.koin?.initialProvisioning ?? null,
              provisioning: payload.koin?.provisioning || null,
              minimumPerRound: payload.koin?.minimumPerRound ?? null,
              maximumPerRound: payload.koin?.maximumPerRound ?? null,
              closedLoop: payload.koin?.closedLoop ?? null,
              topUp: payload.koin?.topUp ? {
                enabled: payload.koin.topUp.enabled,
                provider: payload.koin.topUp.provider || null,
                mode: payload.koin.topUp.mode || null,
                configured: payload.koin.topUp.configured,
                schemaReady: payload.koin.topUp.schemaReady,
                ready: payload.koin.topUp.ready
              } : null,
              roundsEnabled: payload.rounds?.enabled ?? null,
              adminWinrateGlobal: payload.adminWinrate?.global || null
            };
          } else if (route.path === '/api/ready') {
            result.api_summary = {
              ok: payload.ok === true,
              readiness: payload.readiness || null,
              checks: payload.checks || null
            };
          } else if (route.path === '/api/health') {
            result.api_summary = {
              ok: payload.ok === true,
              mode: payload.mode || null,
              koinEngine: payload.koinEngine || null,
              adminWinrate: payload.adminWinrate || null
            };
          }
        } catch {
          result.api_summary = { parse_error: true };
        }
      }
      result.cloudflare_challenge = response.status === 403
        && /just a moment|cf-browser-verification|challenge-platform|cloudflare/i.test(body);
    } else {
      const bytes = await response.arrayBuffer();
      result.body_length = bytes.byteLength;
      result.body_sha256 = sha256(Buffer.from(bytes));
    }
    if ([301, 302, 303, 307, 308].includes(response.status) && result.location) {
      if (route.locationIncludes && !result.location.includes(route.locationIncludes)) {
        result.error = 'Redirect location did not match the declared target.';
      } else {
        const redirected = await fetch(new URL(result.location, url), {
          method: 'GET',
          redirect: 'follow',
          headers: { 'user-agent': 'BINER-Gate0-public-route-smoke/1.0', 'accept': '*/*' },
          signal: AbortSignal.timeout(25000)
        });
        result.final_status = redirected.status;
        result.redirect_content_type = redirected.headers.get('content-type');
        await redirected.arrayBuffer();
      }
    }
    if (route.kind === 'observe-only') {
      result.result = 'OBSERVED';
    } else {
      const expectedMatch = result.http_status === route.expected;
      const redirectMatch = route.kind !== 'redirect' || (Boolean(result.location)
        && (!route.locationIncludes || result.location.includes(route.locationIncludes))
        && result.final_status === 200);
      result.result = expectedMatch && redirectMatch && !result.cloudflare_challenge ? 'PASS' : 'NO_GO';
    }
  } catch (error) {
    result.error = String(error?.message || error).replace(/[\r\n]+/g, ' ').slice(0, 280);
  }
  return result;
}

async function worker() {
  while (cursor < queue.length) {
    const item = queue[cursor++];
    manifest.results.push(await probe(item));
  }
}
await Promise.all(Array.from({ length: 4 }, () => worker()));
manifest.results.sort((a, b) => a.host.localeCompare(b.host) || a.path.localeCompare(b.path));
const gatingResults = manifest.results.filter(item => item.kind !== 'observe-only');
manifest.overall_status = gatingResults.length === manifest.gating_requests_expected
  && gatingResults.every(item => item.result === 'PASS') ? 'PASS' : 'NO_GO';
manifest.generated_at = new Date().toISOString();

const json = JSON.stringify(manifest, null, 2) + '\n';
await writeFile(join(outputDir, 'http-route-smoke.json'), json);
const rows = [
  '# BINER Public HTTP Route Smoke',
  '',
  '- Generated: ' + manifest.generated_at,
  '- Git SHA: ' + (manifest.git_sha || 'not provided'),
  '- Hosts: ' + hosts.map(x => x.base).join(', '),
  '- Route templates per host: ' + routes.length,
  '- Gating requests: ' + gatingResults.filter(x => x.result === 'PASS').length + '/' + manifest.gating_requests_expected + ' PASS',
  '- Observe-only edge responses: ' + manifest.results.filter(x => x.result === 'OBSERVED').length,
  '- Overall: **' + manifest.overall_status + '**',
  '',
  '| Host | Method | Route | Expected | HTTP | Final | Content type | Result |',
  '|---|---|---|---:|---:|---:|---|---|',
  ...manifest.results.map(x => '| ' + x.host + ' | GET | ' + x.path + ' | ' + (x.expected_status ?? 'observe')
    + ' | ' + (x.http_status ?? 'N/A') + ' | ' + (x.final_status ?? 'N/A')
    + ' | ' + (x.content_type || 'N/A') + ' | ' + x.result + ' |'),
  '',
  '## Edge-only observations',
  ...manifest.results.filter(x => x.kind === 'observe-only').map(x => '- ' + x.host + ' ' + x.path + ': HTTP '
    + (x.http_status ?? 'N/A') + '; ' + (x.content_type || 'unknown') + '; body sample: '
    + JSON.stringify(x.body_sample || x.error || '').slice(0, 540)),
  ''
].join('\n') + '\n';
await writeFile(join(outputDir, 'http-route-smoke.md'), rows);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, rows);
console.log('PUBLIC_HTTP_ROUTE_SMOKE: ' + manifest.overall_status);
console.log('PUBLIC_HTTP_ROUTE_SMOKE_PASS: ' + gatingResults.filter(x => x.result === 'PASS').length + '/' + manifest.gating_requests_expected);
console.log('PUBLIC_HTTP_ROUTE_SMOKE_OBSERVED: ' + manifest.results.filter(x => x.result === 'OBSERVED').length);
console.log('PUBLIC_HTTP_ROUTE_SMOKE_MANIFEST_SHA256: ' + sha256(json));
if (manifest.overall_status !== 'PASS') process.exitCode = 1;
