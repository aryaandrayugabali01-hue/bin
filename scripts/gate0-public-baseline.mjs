import { chromium, request as playwrightRequest } from 'playwright';
import { PNG } from 'pngjs';
import { createHash } from 'node:crypto';
import { expectedPublicRouteStatuses } from './gate0-public-route-contract.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const baseUrl = 'https://biner.my.id';
const outputDir = path.join('artifacts', `gate0-public-baseline-${new Date().toISOString().replaceAll(':', '').replaceAll('.', '-')}`);
await mkdir(outputDir, { recursive: true });

const expectedStatuses = new Map(expectedPublicRouteStatuses);
// /robots.txt currently returns Cloudflare Content Signals policy (HTTP 200), not the Worker 404 fallback.
const htmlRoutes = ['/', '/index.html', '/privacy', '/privacy-policy', '/terms', '/terms-of-service', '/admin', '/admin/login', '/owner', '/owner/login', '/?auth=login', '/?auth=register'];
const rootViewports = [
  { name: '360x844', width: 360, height: 844 },
  { name: '390x844', width: 390, height: 844 },
  { name: '430x932', width: 430, height: 932 },
  { name: '1440x900', width: 1440, height: 900 },
];
async function waitForVisualStability(page, route = '/') {
  const selectors = {
    '/admin/login': 'input[name="password"]',
    '/owner/login': 'input[name="password"]',
    '/?auth=login': '#auth-identifier',
    '/?auth=register': '#auth-register-email',
  };
  const selector = selectors[route];
  if (selector) await page.waitForSelector(selector, { timeout: 15000 }).catch(() => {});
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    const visibleImages = [...document.images].filter((img) => {
      const rect = img.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    });
    await Promise.all(visibleImages.map((img) => img.decode().catch(() => {})));
  });
  await page.waitForTimeout(120);
}

const results = {
  target: baseUrl,
  capturedAtUtc: new Date().toISOString(),
  capturedAtAsiaJakarta: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta', dateStyle: 'short', timeStyle: 'medium', hour12: false }).format(new Date()).replace(' ', 'T') + '+07:00',
  method: 'Playwright Chromium; direct GET with redirects disabled for HTTP status; reduced-motion viewport-only PNG captures; wait for document.fonts and visible image decode; SHA-256; same-dimension pixel/SSIM comparison against the Run493 baseline.',
  routeChecks: [], screenshots: [], comparisons: [],
};
const api = await playwrightRequest.newContext({ timeout: 30000, ignoreHTTPSErrors: false });
for (const route of expectedStatuses.keys()) {
  try {
    const response = await api.get(new URL(route, baseUrl).toString(), { maxRedirects: 0, maxRetries: 0 });
    const check = { route, status: response.status(), expectedPriorObservedStatus: expectedStatuses.get(route), matchesPriorObservedStatus: response.status() === expectedStatuses.get(route), location: response.headers()['location'] ?? null, contentType: response.headers()['content-type'] ?? null, server: response.headers()['server'] ?? null, cfRay: response.headers()['cf-ray'] ?? null, cfCacheStatus: response.headers()['cf-cache-status'] ?? null };
    if (route === '/robots.txt' && response.status() === 200) check.publicBodySample = (await response.text()).slice(0, 600);
    results.routeChecks.push(check);
  } catch (error) {
    results.routeChecks.push({ route, status: null, expectedPriorObservedStatus: expectedStatuses.get(route), matchesPriorObservedStatus: false, error: String(error?.message ?? error).slice(0, 300) });
  }
}
await api.dispose();

const browser = await chromium.launch({ headless: true });
for (const viewport of rootViewports) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1, isMobile: viewport.width < 500, hasTouch: viewport.width < 500, reducedMotion: 'reduce' });
  const page = await context.newPage();
  try {
    const response = await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForVisualStability(page, '/');
    const filename = `root-${viewport.name}.png`;
    const filePath = path.join(outputDir, filename);
    await page.screenshot({ path: filePath, fullPage: false, animations: 'disabled' });
    const bytes = await readFile(filePath);
    results.screenshots.push({ route: '/', viewport: viewport.name, width: viewport.width, height: viewport.height, status: response?.status() ?? null, blockedByEdge: response?.status() === 403, finalUrl: page.url(), title: await page.title(), file: filename, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  } catch (error) {
    results.screenshots.push({ route: '/', viewport: viewport.name, status: null, error: String(error?.message ?? error).slice(0, 300) });
  }
  await context.close();
}
for (const route of htmlRoutes.filter((item) => item !== '/')) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  try {
    const response = await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForVisualStability(page, route);
    const slug = route.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'root';
    const filename = `${slug}-390x844.png`;
    const filePath = path.join(outputDir, filename);
    await page.screenshot({ path: filePath, fullPage: false, animations: 'disabled' });
    const bytes = await readFile(filePath);
    results.screenshots.push({ route, viewport: '390x844', width: 390, height: 844, status: response?.status() ?? null, blockedByEdge: response?.status() === 403, finalUrl: page.url(), title: await page.title(), file: filename, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  } catch (error) {
    results.screenshots.push({ route, viewport: '390x844', status: null, error: String(error?.message ?? error).slice(0, 300) });
  }
  await context.close();
}

for (const route of ['/admin/login', '/owner/login']) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  try {
    const response = await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForVisualStability(page, route);
    const filename = `${route.replaceAll('/', '_').replace(/^_/, '')}-1440x900.png`;
    const filePath = path.join(outputDir, filename);
    await page.screenshot({ path: filePath, fullPage: false, animations: 'disabled' });
    const bytes = await readFile(filePath);
    results.screenshots.push({ route, viewport: '1440x900', width: 1440, height: 900, status: response?.status() ?? null, blockedByEdge: response?.status() === 403, finalUrl: page.url(), title: await page.title(), file: filename, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), reducedMotion: 'reduce', visualStabilityWait: 'document.fonts + visible image decode' });
  } catch (error) {
    results.screenshots.push({ route, viewport: '1440x900', status: null, error: String(error?.message ?? error).slice(0, 300) });
  }
  await context.close();
}

await browser.close();

function luminance(data, offset) { return 0.2126 * data[offset] + 0.7152 * data[offset + 1] + 0.0722 * data[offset + 2]; }
function ssim(valuesA, valuesB) {
  const n = valuesA.length;
  if (!n) return null;
  let meanA = 0, meanB = 0;
  for (let i = 0; i < n; i++) { meanA += valuesA[i]; meanB += valuesB[i]; }
  meanA /= n; meanB /= n;
  let varianceA = 0, varianceB = 0, covariance = 0;
  for (let i = 0; i < n; i++) { const da = valuesA[i] - meanA, db = valuesB[i] - meanB; varianceA += da * da; varianceB += db * db; covariance += da * db; }
  const divisor = Math.max(1, n - 1);
  varianceA /= divisor; varianceB /= divisor; covariance /= divisor;
  const c1 = (0.01 * 255) ** 2, c2 = (0.03 * 255) ** 2;
  return ((2 * meanA * meanB + c1) * (2 * covariance + c2)) / ((meanA ** 2 + meanB ** 2 + c1) * (varianceA + varianceB + c2));
}
async function compareToBaseline(currentFile, baselinePath, viewportName, screenshotStatus) {
  if (screenshotStatus !== 200) return { viewport: viewportName, status: 'blocked', reason: 'screenshot navigation returned HTTP ' + screenshotStatus + '; do not compare the Cloudflare challenge page with the site baseline' };
  try {
    const rawUrl = `https://raw.githubusercontent.com/aryaandrayugabali01-hue/bin/audit/gate0-v11/${baselinePath}`;
    const response = await fetch(rawUrl, { redirect: 'error' });
    if (!response.ok) throw new Error(`baseline HTTP ${response.status}`);
    const baselineBytes = Buffer.from(await response.arrayBuffer());
    const currentBytes = await readFile(currentFile);
    const oldPng = PNG.sync.read(baselineBytes), newPng = PNG.sync.read(currentBytes);
    if (oldPng.width !== newPng.width || oldPng.height !== newPng.height) return { viewport: viewportName, status: 'dimension-mismatch', baseline: [oldPng.width, oldPng.height], current: [newPng.width, newPng.height] };
    const count = oldPng.width * oldPng.height, grayA = new Array(count), grayB = new Array(count);
    let absoluteError = 0, exactPixels = 0;
    for (let i = 0; i < count; i++) {
      const offset = i * 4, a = luminance(oldPng.data, offset), b = luminance(newPng.data, offset);
      grayA[i] = a; grayB[i] = b;
      let exact = true;
      for (let c = 0; c < 3; c++) { const delta = Math.abs(oldPng.data[offset + c] - newPng.data[offset + c]); absoluteError += delta; if (delta !== 0) exact = false; }
      if (exact) exactPixels++;
    }
    let localTotal = 0, localCount = 0;
    for (let y = 0; y < oldPng.height; y += 8) for (let x = 0; x < oldPng.width; x += 8) {
      const a = [], b = [];
      for (let yy = y; yy < Math.min(y + 8, oldPng.height); yy++) for (let xx = x; xx < Math.min(x + 8, oldPng.width); xx++) { const i = yy * oldPng.width + xx; a.push(grayA[i]); b.push(grayB[i]); }
      localTotal += ssim(a, b); localCount++;
    }
    const global = ssim(grayA, grayB), local = localTotal / localCount;
    return { viewport: viewportName, status: 'compared', width: oldPng.width, height: oldPng.height, baselinePath, baselineSha256: createHash('sha256').update(baselineBytes).digest('hex'), currentSha256: createHash('sha256').update(currentBytes).digest('hex'), maeNormalizedRgb: Number((absoluteError / (count * 3 * 255)).toFixed(6)), exactPixelRatio: Number((exactPixels / count).toFixed(6)), globalSsim: Number(global.toFixed(6)), localSsim8x8: Number(local.toFixed(6)), threshold: { globalSsimAtLeast: 0.98, localSsim8x8AtLeast: 0.95 }, thresholdPass: global >= 0.98 && local >= 0.95 };
  } catch (error) {
    return { viewport: viewportName, status: 'comparison-unavailable', error: String(error?.message ?? error).slice(0, 300) };
  }
}
const root390 = results.screenshots.find((item) => item.route === '/' && item.viewport === '390x844');
const root1440 = results.screenshots.find((item) => item.route === '/' && item.viewport === '1440x900');
if (root390?.file) results.comparisons.push(await compareToBaseline(path.join(outputDir, root390.file), 'docs/gate0/screenshots/run493-public-root-390x844-viewport.png', '390x844', root390.status));
if (root1440?.file) results.comparisons.push(await compareToBaseline(path.join(outputDir, root1440.file), 'docs/gate0/screenshots/run493-public-root-1440x900-viewport.png', '1440x900', root1440.status));
results.routeCheckSummary = { checked: results.routeChecks.length, matchedPriorObservedStatus: results.routeChecks.filter((item) => item.matchesPriorObservedStatus).length, mismatches: results.routeChecks.filter((item) => !item.matchesPriorObservedStatus) };
results.screenshotSummary = { captured: results.screenshots.filter((item) => item.file).length, blockedByEdge: results.screenshots.filter((item) => item.blockedByEdge).length, failed: results.screenshots.filter((item) => !item.file || item.status !== 200) };
results.comparisonSummary = { compared: results.comparisons.filter((item) => item.status === 'compared').length, failed: results.comparisons.filter((item) => item.status !== 'compared' || !item.thresholdPass) };
await writeFile(path.join(outputDir, 'public-baseline.json'), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify({ outputDir, routeCheckSummary: results.routeCheckSummary, screenshotSummary: results.screenshotSummary, comparisonSummary: results.comparisonSummary, comparisons: results.comparisons }, null, 2));
if (results.routeCheckSummary.mismatches.length > 0 || results.screenshotSummary.failed.length > 0 || results.comparisonSummary.failed.length > 0) process.exitCode = 1;
