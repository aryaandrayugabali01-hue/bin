import { chromium } from 'playwright';
import { mkdir, writeFile, readFile, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const customDomain = String(process.env.PUBLIC_BASE_URL || 'https://biner.my.id').replace(/\/+$/, '');
const hosts = [
  { name: 'custom-domain', baseUrl: customDomain },
  { name: 'workers-dev', baseUrl: 'https://biner.premiumdigital-id.workers.dev' }
];
const outputDir = 'artifacts/public-visual-baseline';
await mkdir(outputDir, { recursive: true });

const routes = [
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
const viewports = [
  { name: 'desktop', width: 1365, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
];
const manifest = {
  schema: 'BINER_PUBLIC_VISUAL_BASELINE_V3',
  generated_at: new Date().toISOString(),
  hosts,
  git_sha: process.env.GITHUB_SHA || null,
  routes_expected: routes.length,
  hosts_expected: hosts.length,
  viewports_expected: viewports.length,
  captures_expected: routes.length * hosts.length * viewports.length,
  viewport_contract: viewports,
  overall_status: 'NO_GO',
  captures: []
};

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}
function cleanError(error) {
  return String(error?.message || error || 'Unknown error').replace(/[\r\n]+/g, ' ').slice(0, 260);
}
function safeName(value) {
  return String(value).replace(/[^a-z0-9-]/gi, '-').toLowerCase();
}
function isChallenge(value) {
  return /just a moment|performing security verification|verify you are human|attention required/i.test(value || '');
}

let browser;
try {
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  for (const host of hosts) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: viewport.deviceScaleFactor,
        isMobile: viewport.isMobile,
        hasTouch: viewport.hasTouch,
        reducedMotion: 'reduce'
      });
      for (const route of routes) {
        const page = await context.newPage();
        page.setDefaultNavigationTimeout(45000);
        page.setDefaultTimeout(10000);
        const consoleErrors = [];
        const pageErrors = [];
        const failedRequests = [];
        const httpErrorResponses = [];
        page.on('response', response => {
          if (response.status() >= 400) {
            httpErrorResponses.push({
              url: response.url().slice(0, 240),
              status: response.status(),
              method: response.request().method()
            });
          }
        });
        page.on('console', message => {
          if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 240));
        });
        page.on('pageerror', error => pageErrors.push(cleanError(error)));
        page.on('requestfailed', request => {
          failedRequests.push({ url: request.url().slice(0, 240), error: request.failure()?.errorText || 'request failed' });
        });

        const url = host.baseUrl + route.path;
        let response = null;
        let navigationError = null;
        try {
          response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
          await page.waitForTimeout(650);
          try {
            await page.locator('#nx-boot-splash').waitFor({ state: 'hidden', timeout: 15000 });
          } catch {}
          await page.waitForTimeout(300);
          await page.evaluate(() => document.fonts && document.fonts.ready);
        } catch (error) {
          navigationError = cleanError(error);
        }

        let title = '';
        let bodyText = '';
        let documentInfo = {};
        try {
          title = await page.title();
          bodyText = await page.locator('body').innerText({ timeout: 4000 });
          documentInfo = await page.evaluate(() => ({
            documentReadyState: document.readyState,
            documentWidth: document.documentElement.scrollWidth,
            documentHeight: document.documentElement.scrollHeight,
            appRootPresent: Boolean(document.querySelector('#app')),
            globalHeaderPresent: Boolean(document.querySelector('.nx-global-header,.top,.nx-public-topbar')),
            mainContentPresent: Boolean(document.querySelector('main')),
            bootSplashPresent: Boolean(document.querySelector('#nx-boot-splash')),
            bootSplashHidden: (() => {
              const splash = document.querySelector('#nx-boot-splash');
              if (!splash) return true;
              const style = getComputedStyle(splash);
              return splash.hidden || splash.classList.contains('is-hidden')
                || style.display === 'none' || style.visibility === 'hidden';
            })()
          }));
        } catch (error) {
          navigationError = navigationError || cleanError(error);
        }

        const screenshotName = safeName(host.name + '-' + viewport.name + '-' + route.name) + '.png';
        const screenshotPath = join(outputDir, screenshotName);
        let screenshotHash = null;
        let screenshotError = null;
        try {
          await page.screenshot({ path: screenshotPath, type: 'png', fullPage: true, animations: 'disabled', timeout: 30000 });
          screenshotHash = sha256(await readFile(screenshotPath));
        } catch (error) {
          screenshotError = cleanError(error);
        }

        const status = response?.status() ?? null;
        const challenge = status === 403 || isChallenge(title + '\n' + bodyText);
        const captureOk = status === 200 && bodyText.trim().length > 20 && Boolean(screenshotHash)
          && !challenge && documentInfo.bootSplashHidden === true;
        manifest.captures.push({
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
          http_status: status,
          title,
          body_text_length: bodyText.length,
          body_text_sha256: sha256(Buffer.from(bodyText)),
          is_cloudflare_challenge: challenge,
          document: documentInfo,
          console_errors: consoleErrors.slice(0, 20),
          page_errors: pageErrors.slice(0, 20),
          failed_requests: failedRequests.slice(0, 20),
          http_error_responses: httpErrorResponses.slice(0, 20),
          navigation_error: navigationError,
          screenshot_file: screenshotHash ? screenshotName : null,
          screenshot_sha256: screenshotHash,
          screenshot_error: screenshotError,
          capture_status: captureOk ? 'PASS' : 'NO_GO'
        });
        await page.close();
      }
      await context.close();
    }
  }
} catch (error) {
  manifest.browser_error = cleanError(error);
} finally {
  if (browser) await browser.close().catch(() => {});
}

const passed = manifest.captures.length === manifest.captures_expected
  && manifest.captures.every(item => item.capture_status === 'PASS');
manifest.overall_status = passed ? 'PASS' : 'NO_GO';
manifest.generated_at = new Date().toISOString();
const json = JSON.stringify(manifest, null, 2) + '\n';
await writeFile(join(outputDir, 'manifest.json'), json);

const table = [
  '# BINER Public Visual Baseline',
  '',
  '- Generated: ' + manifest.generated_at,
  '- Git SHA: ' + (manifest.git_sha || 'not provided'),
  '- Result: **' + manifest.overall_status + '**',
  '- Captures: ' + manifest.captures.filter(item => item.capture_status === 'PASS').length + '/' + manifest.captures_expected,
  '- Fixed viewports: desktop 1365×900 DPR 1; mobile 390×844 DPR 2',
  '',
  '| Host | Viewport | Route | HTTP | Title | Screenshot | Challenge | Console errors | Page errors | Result |',
  '|---|---|---|---:|---|---|---|---:|---:|---|',
  ...manifest.captures.map(item => '| ' + item.host + ' | ' + item.viewport + ' | ' + item.path + ' | ' + (item.http_status ?? 'N/A')
    + ' | ' + (item.title || '').replace(/\|/g, '\\|')
    + ' | ' + (item.screenshot_file || 'missing')
    + ' | ' + (item.is_cloudflare_challenge ? 'yes' : 'no')
    + ' | ' + item.console_errors.length
    + ' | ' + item.page_errors.length
    + ' | ' + item.capture_status + ' |'),
  ''
].join('\n') + '\n';
await writeFile(join(outputDir, 'manifest.md'), table);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, table);
console.log('PUBLIC_VISUAL_BASELINE: ' + manifest.overall_status);
console.log('PUBLIC_VISUAL_BASELINE_CAPTURES: ' + manifest.captures.filter(item => item.capture_status === 'PASS').length + '/' + manifest.captures_expected);
console.log('PUBLIC_VISUAL_BASELINE_MANIFEST_SHA256: ' + sha256(json));
