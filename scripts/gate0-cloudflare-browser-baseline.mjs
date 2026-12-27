import { mkdir, writeFile, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

export const HOSTS = [
  { name: 'custom-domain', baseUrl: 'https://biner.my.id' },
  { name: 'workers-dev', baseUrl: 'https://biner.premiumdigital-id.workers.dev' }
];

export const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'index', path: '/index.html' },
  { name: 'member-login', path: '/?auth=login' },
  { name: 'member-register', path: '/?auth=register' },
  { name: 'admin', path: '/admin' },
  { name: 'owner', path: '/owner' },
  { name: 'admin-login', path: '/admin/login' },
  { name: 'owner-login', path: '/owner/login' },
  { name: 'privacy', path: '/privacy' },
  { name: 'privacy-alias', path: '/privacy-policy' },
  { name: 'terms', path: '/terms' },
  { name: 'terms-alias', path: '/terms-of-service' }
];

export const VIEWPORTS = [
  { name: 'desktop', width: 1365, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
];

export function isChallenge(status, body = '') {
  return Number(status) === 403 || /just a moment|performing security verification|verify you are human|challenge-platform|cf-browser-verification/i.test(String(body));
}

export function isCapturePass({ originStatus, challenge, screenshotHash }) {
  return Number(originStatus) === 200 && !challenge && Boolean(screenshotHash);
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function safeName(value) {
  return String(value).replace(/[^a-z0-9-]/gi, '-').toLowerCase();
}

function cleanError(error) {
  return String(error?.message || error || 'Unknown error').replace(/[\r\n]+/g, ' ').slice(0, 500);
}

async function main() {
  const accountId = String(process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
  const token = String(process.env.CLOUDFLARE_API_TOKEN || process.env.CF_API_TOKEN || process.env.CLOUDFLARE_TOKEN || '').trim();
  const baseUrl = String(process.env.PUBLIC_BASE_URL || 'https://biner.my.id').replace(/\/+$/, '');
  const workersDevUrl = String(process.env.WORKERS_DEV_URL || 'https://biner.premiumdigital-id.workers.dev').replace(/\/+$/, '');
  if (!accountId || !token) throw new Error('Cloudflare Browser Rendering credentials are unavailable. No request was sent; token values are never printed.');

  const hosts = [
    { name: 'custom-domain', baseUrl },
    { name: 'workers-dev', baseUrl: workersDevUrl }
  ];
  const outputDir = 'artifacts/gate0-canonical-browser-baseline';
  await mkdir(outputDir, { recursive: true });
  const apiBase = 'https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(accountId) + '/browser-rendering';
  const minIntervalMs = 12000;
  let lastRequestAt = 0;

  async function pace() {
    const wait = minIntervalMs - (Date.now() - lastRequestAt);
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();
  }

  async function apiRequest(endpoint, body, binary = false) {
    for (let attempt = 0; attempt < 4; attempt++) {
      await pace();
      let response;
      try {
        response = await fetch(apiBase + endpoint + '?cacheTTL=0', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + token,
            Accept: binary ? 'image/png' : 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(90000)
        });
      } catch (error) {
        if (attempt === 3) throw new Error('Cloudflare Browser Rendering request failed: ' + cleanError(error));
        await sleep(minIntervalMs);
        continue;
      }

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get('Retry-After')) * 1000;
        await sleep(Math.max(Number.isFinite(retryAfter) ? retryAfter : 0, minIntervalMs));
        if (attempt === 3) throw new Error('Cloudflare Browser Rendering rate limit persisted after four attempts.');
        continue;
      }

      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        throw new Error('Cloudflare Browser Rendering HTTP ' + response.status + ': ' + detail.slice(0, 500));
      }

      if (binary) {
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.toLowerCase().startsWith('image/')) {
          const detail = await response.text().catch(() => '');
          throw new Error('Cloudflare Browser Rendering returned a non-image screenshot response: ' + detail.slice(0, 500));
        }
        const bytes = Buffer.from(await response.arrayBuffer());
        if (!bytes.length) throw new Error('Cloudflare Browser Rendering returned an empty screenshot.');
        return { bytes, rayId: response.headers.get('cf-ray'), contentType };
      }

      const payload = await response.json();
      if (!payload?.success) throw new Error('Cloudflare Browser Rendering content request was not successful: ' + JSON.stringify(payload?.errors || []).slice(0, 500));
      return payload;
    }
    throw new Error('Cloudflare Browser Rendering retry limit exhausted.');
  }

  const manifest = {
    schema: 'BINER_GATE0_CLOUDFLARE_BROWSER_BASELINE_V1',
    generated_at: new Date().toISOString(),
    git_sha: process.env.GITHUB_SHA || null,
    browser_engine: 'Cloudflare Browser Rendering (Puppeteer)',
    hosts,
    routes_expected: ROUTES.length,
    viewports_expected: VIEWPORTS.length,
    captures_expected: hosts.length * ROUTES.length * VIEWPORTS.length,
    viewport_contract: VIEWPORTS,
    overall_status: 'NO_GO',
    route_checks: [],
    captures: []
  };

  for (const host of hosts) {
    for (const route of ROUTES) {
      const url = host.baseUrl + route.path;
      const routeCheck = {
        host: host.name,
        path: route.path,
        url,
        origin_status: null,
        title: null,
        final_url: null,
        challenge: false,
        error: null
      };
      try {
        const content = await apiRequest('/content', {
          url,
          gotoOptions: { waitUntil: 'domcontentloaded', timeout: 45000 },
          waitForTimeout: 1000,
          viewport: { width: 1365, height: 900, deviceScaleFactor: 1 }
        });
        routeCheck.origin_status = Number(content.meta?.status || 0) || null;
        routeCheck.title = content.meta?.title || null;
        routeCheck.final_url = content.meta?.finalUrl || null;
        routeCheck.challenge = isChallenge(routeCheck.origin_status, content.result || '');
      } catch (error) {
        routeCheck.error = cleanError(error);
      }
      manifest.route_checks.push(routeCheck);

      for (const viewport of VIEWPORTS) {
        const screenshotName = safeName(host.name + '-' + viewport.name + '-' + route.name) + '.png';
        const screenshotPath = join(outputDir, screenshotName);
        const capture = {
          host: host.name,
          base_url: host.baseUrl,
          viewport: viewport.name,
          width: viewport.width,
          height: viewport.height,
          deviceScaleFactor: viewport.deviceScaleFactor,
          isMobile: viewport.isMobile,
          route: route.name,
          path: route.path,
          url,
          origin_status: routeCheck.origin_status,
          title: routeCheck.title,
          final_url: routeCheck.final_url,
          is_cloudflare_challenge: routeCheck.challenge,
          screenshot_file: null,
          screenshot_sha256: null,
          screenshot_bytes: 0,
          screenshot_api_ray: null,
          screenshot_content_type: null,
          capture_status: 'NO_GO',
          error: routeCheck.error
        };
        try {
          const shot = await apiRequest('/screenshot', {
            url,
            gotoOptions: { waitUntil: 'domcontentloaded', timeout: 45000 },
            waitForSelector: { selector: 'body', visible: true, timeout: 20000 },
            waitForTimeout: 1200,
            viewport,
            screenshotOptions: { type: 'png', fullPage: true }
          }, true);
          await writeFile(screenshotPath, shot.bytes);
          capture.screenshot_file = screenshotName;
          capture.screenshot_sha256 = sha256(shot.bytes);
          capture.screenshot_bytes = shot.bytes.length;
          capture.screenshot_api_ray = shot.rayId;
          capture.screenshot_content_type = shot.contentType;
          capture.capture_status = isCapturePass({
            originStatus: routeCheck.origin_status,
            challenge: routeCheck.challenge,
            screenshotHash: capture.screenshot_sha256
          }) ? 'PASS' : 'NO_GO';
        } catch (error) {
          capture.error = cleanError(error);
        }
        manifest.captures.push(capture);
      }
    }
  }

  const passed = manifest.captures.length === manifest.captures_expected
    && manifest.captures.every(item => item.capture_status === 'PASS');
  manifest.overall_status = passed ? 'PASS' : 'NO_GO';
  manifest.generated_at = new Date().toISOString();
  const json = JSON.stringify(manifest, null, 2) + '\n';
  await writeFile(join(outputDir, 'manifest.json'), json);

  const rows = [
    '# BINER Gate 0 — Canonical Browser Rendering Baseline',
    '',
    '- Generated: ' + manifest.generated_at,
    '- Git SHA: ' + (manifest.git_sha || 'not provided'),
    '- Browser: ' + manifest.browser_engine,
    '- Result: **' + manifest.overall_status + '**',
    '- Captures: ' + manifest.captures.filter(item => item.capture_status === 'PASS').length + '/' + manifest.captures_expected,
    '- Fixed viewports: desktop 1365×900 DPR 1; mobile 390×844 DPR 2',
    '- Routes: ' + ROUTES.length + ' per host; hosts: ' + hosts.length,
    '',
    '| Host | Viewport | Route | Origin HTTP | Title | Screenshot | SHA-256 | Challenge | Result |',
    '|---|---|---|---:|---|---|---|---|---|',
    ...manifest.captures.map(item => '| ' + item.host + ' | ' + item.viewport + ' | ' + item.path + ' | ' + (item.origin_status ?? 'N/A')
      + ' | ' + (item.title || '').replace(/\|/g, '\\|') + ' | ' + (item.screenshot_file || 'missing')
      + ' | ' + (item.screenshot_sha256 || 'missing') + ' | ' + (item.is_cloudflare_challenge ? 'yes' : 'no')
      + ' | ' + item.capture_status + ' |'),
    '',
    'The workflow uses Cloudflare Browser Rendering only for read-only page navigation and screenshot capture. It does not change zone settings, WAF/Bot Fight Mode, Worker, D1, bindings, secrets, users, balances or application data.',
    ''
  ].join('\n') + '\n';
  await writeFile(join(outputDir, 'manifest.md'), rows);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, rows);
  console.log('PUBLIC_CANONICAL_BROWSER_BASELINE: ' + manifest.overall_status);
  console.log('PUBLIC_CANONICAL_BROWSER_BASELINE_CAPTURES: ' + manifest.captures.filter(item => item.capture_status === 'PASS').length + '/' + manifest.captures_expected);
  console.log('PUBLIC_CANONICAL_BROWSER_BASELINE_MANIFEST_SHA256: ' + sha256(json));
  if (!passed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
