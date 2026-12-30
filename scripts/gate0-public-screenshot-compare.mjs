import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const manifestPath = 'docs/gate0/screenshots/run557-browser/manifest-run557-48.json';
const outDir = path.join(root, 'artifacts', 'gate0-public-screenshot-comparison');
await mkdir(outDir, { recursive: true });

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function decodeJpeg(bytes, file) {
  const decoded = jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true });
  if (!decoded?.data || !decoded.width || !decoded.height) {
    throw new Error(`Unable to decode JPEG screenshot: ${file}`);
  }
  return decoded;
}

function luminance(data, offset) {
  return 0.2126 * data[offset] + 0.7152 * data[offset + 1] + 0.0722 * data[offset + 2];
}

function scoreSsim(sumA, sumB, sumA2, sumB2, sumAB, n) {
  const meanA = sumA / n;
  const meanB = sumB / n;
  const divisor = Math.max(1, n - 1);
  const varianceA = Math.max(0, (sumA2 - (sumA * sumA) / n) / divisor);
  const varianceB = Math.max(0, (sumB2 - (sumB * sumB) / n) / divisor);
  const covariance = (sumAB - (sumA * sumB) / n) / divisor;
  const c1 = (0.01 * 255) ** 2;
  const c2 = (0.03 * 255) ** 2;
  return ((2 * meanA * meanB + c1) * (2 * covariance + c2)) /
    ((meanA ** 2 + meanB ** 2 + c1) * (varianceA + varianceB + c2));
}

function compareImages(baseline, current, baselinePath, currentPath, baselineSha256, currentSha256) {
  if (baseline.width !== current.width || baseline.height !== current.height) {
    return {
      status: 'dimension-mismatch',
      baseline: { width: baseline.width, height: baseline.height },
      current: { width: current.width, height: current.height },
      baselinePath,
      currentPath,
      baselineSha256,
      currentSha256,
    };
  }

  const width = baseline.width;
  const height = baseline.height;
  const pixels = width * height;
  let sumA = 0, sumB = 0, sumA2 = 0, sumB2 = 0, sumAB = 0;
  let absoluteRgbError = 0;
  let exactRgbPixels = 0;

  for (let i = 0; i < pixels; i++) {
    const offset = i * 4;
    const a = luminance(baseline.data, offset);
    const b = luminance(current.data, offset);
    sumA += a;
    sumB += b;
    sumA2 += a * a;
    sumB2 += b * b;
    sumAB += a * b;

    let exact = true;
    for (let channel = 0; channel < 3; channel++) {
      const delta = Math.abs(baseline.data[offset + channel] - current.data[offset + channel]);
      absoluteRgbError += delta;
      if (delta !== 0) exact = false;
    }
    if (exact) exactRgbPixels++;
  }

  const globalSsim = scoreSsim(sumA, sumB, sumA2, sumB2, sumAB, pixels);
  let localSsimTotal = 0;
  let localSsimBlocks = 0;

  for (let y = 0; y < height; y += 8) {
    for (let x = 0; x < width; x += 8) {
      let a = 0, b = 0, a2 = 0, b2 = 0, ab = 0, count = 0;
      for (let yy = y; yy < Math.min(y + 8, height); yy++) {
        for (let xx = x; xx < Math.min(x + 8, width); xx++) {
          const offset = (yy * width + xx) * 4;
          const va = luminance(baseline.data, offset);
          const vb = luminance(current.data, offset);
          a += va; b += vb; a2 += va * va; b2 += vb * vb; ab += va * vb; count++;
        }
      }
      localSsimTotal += scoreSsim(a, b, a2, b2, ab, count);
      localSsimBlocks++;
    }
  }

  const localSsim8x8 = localSsimTotal / localSsimBlocks;
  const maeNormalizedRgb = absoluteRgbError / (pixels * 3 * 255);
  const exactPixelRatio = exactRgbPixels / pixels;
  const threshold = { globalSsimAtLeast: 0.98, localSsim8x8AtLeast: 0.95 };

  return {
    status: 'compared',
    width,
    height,
    baselinePath,
    currentPath,
    baselineSha256,
    currentSha256,
    globalSsim: Number(globalSsim.toFixed(6)),
    localSsim8x8: Number(localSsim8x8.toFixed(6)),
    maeNormalizedRgb: Number(maeNormalizedRgb.toFixed(6)),
    exactPixelRatio: Number(exactPixelRatio.toFixed(6)),
    threshold,
    thresholdPass: globalSsim >= threshold.globalSsimAtLeast &&
      localSsim8x8 >= threshold.localSsim8x8AtLeast,
  };
}

function createVisualArtifacts(baseline, current) {
  const diff = new PNG({ width: baseline.width, height: baseline.height });
  const overlay = new PNG({ width: baseline.width, height: baseline.height });
  for (let i = 0; i < baseline.width * baseline.height; i++) {
    const offset = i * 4;
    for (let channel = 0; channel < 3; channel++) {
      const a = baseline.data[offset + channel];
      const b = current.data[offset + channel];
      diff.data[offset + channel] = Math.min(255, Math.abs(a - b) * 5);
      overlay.data[offset + channel] = Math.round((a + b) / 2);
    }
    diff.data[offset + 3] = 255;
    overlay.data[offset + 3] = 255;
  }
  return { diff: PNG.sync.write(diff), overlay: PNG.sync.write(overlay) };
}

const manifestBytes = await readFile(path.join(root, manifestPath));
const manifest = JSON.parse(manifestBytes.toString('utf8'));
if (!Array.isArray(manifest.captures) || manifest.captures.length !== 48) {
  throw new Error(`Expected 48 Run557 captures; found ${manifest.captures?.length ?? 'none'}.`);
}

const captureMap = new Map();
for (const capture of manifest.captures) {
  if (capture.status !== 200 || capture.error || !capture.screenshot_file || !capture.sha256) {
    throw new Error(`Run557 capture is not valid for comparison: ${capture.host}/${capture.route}/${capture.viewport}`);
  }
  captureMap.set(`${capture.host}|${capture.route}|${capture.viewport}`, capture);
}

const routes = [...new Set(manifest.captures.map((capture) => capture.route))].sort();
const viewports = [...new Set(manifest.captures.map((capture) => capture.viewport))].sort();
const comparisons = [];

for (const route of routes) {
  for (const viewport of viewports) {
    const baselineCapture = captureMap.get(`custom-domain|${route}|${viewport}`);
    const currentCapture = captureMap.get(`workers-dev|${route}|${viewport}`);
    if (!baselineCapture || !currentCapture) {
      throw new Error(`Missing same-route/viewport host pair: ${route} / ${viewport}`);
    }

    const baselineBytes = await readFile(path.join(root, baselineCapture.screenshot_file));
    const currentBytes = await readFile(path.join(root, currentCapture.screenshot_file));
    const baselineSha256 = sha256(baselineBytes);
    const currentSha256 = sha256(currentBytes);
    if (baselineSha256 !== baselineCapture.sha256 || currentSha256 !== currentCapture.sha256) {
      throw new Error(`Screenshot SHA-256 mismatch in manifest for ${route} / ${viewport}`);
    }

    const baseline = decodeJpeg(baselineBytes, baselineCapture.screenshot_file);
    const current = decodeJpeg(currentBytes, currentCapture.screenshot_file);
    const metrics = compareImages(
      baseline, current,
      baselineCapture.screenshot_file, currentCapture.screenshot_file,
      baselineSha256, currentSha256,
    );
    const artifacts = createVisualArtifacts(baseline, current);
    const slug = `${route}-${viewport}`.replace(/[^a-z0-9-]/gi, '-');
    const diffPath = path.join(outDir, `${slug}-diff-5x.png`);
    const overlayPath = path.join(outDir, `${slug}-overlay.png`);
    await writeFile(diffPath, artifacts.diff);
    await writeFile(overlayPath, artifacts.overlay);
    comparisons.push({
      route,
      viewport,
      baselineHost: 'custom-domain',
      currentHost: 'workers-dev',
      ...metrics,
      diffArtifact: path.relative(root, diffPath),
      overlayArtifact: path.relative(root, overlayPath),
    });
  }
}


const run648BaselinePath = 'docs/gate0/screenshots/run493-public-root-390x844-viewport.png';
const run648CurrentPath = 'docs/gate0/screenshots/run648-browser/root-390x844.png';
const run648BaselineBytes = await readFile(path.join(root, run648BaselinePath));
const run648CurrentBytes = await readFile(path.join(root, run648CurrentPath));
const run648Baseline = PNG.sync.read(run648BaselineBytes);
const run648Current = PNG.sync.read(run648CurrentBytes);
const run648BaselineSha256 = sha256(run648BaselineBytes);
const run648CurrentSha256 = sha256(run648CurrentBytes);
const run648Metrics = compareImages(
  run648Baseline, run648Current,
  run648BaselinePath, run648CurrentPath,
  run648BaselineSha256, run648CurrentSha256,
);
const run648Artifacts = createVisualArtifacts(run648Baseline, run648Current);
const run648DiffPath = path.join(outDir, 'run648-root-390x844-diff-5x.png');
const run648OverlayPath = path.join(outDir, 'run648-root-390x844-overlay.png');
await writeFile(run648DiffPath, run648Artifacts.diff);
await writeFile(run648OverlayPath, run648Artifacts.overlay);
comparisons.push({
  route: '/',
  viewport: '390x844',
  baselineHost: 'Run493 approved public baseline',
  currentHost: 'Run648 Cloudflare Browser Rendering',
  ...run648Metrics,
  diffArtifact: path.relative(root, run648DiffPath),
  overlayArtifact: path.relative(root, run648OverlayPath),
});


const run648DesktopBaselinePath = 'docs/gate0/screenshots/run493-public-root-1440x900-viewport.png';
const run648DesktopCurrentPath = 'docs/gate0/screenshots/run648-browser/root-1440x900.png';
const run648DesktopBaselineBytes = await readFile(path.join(root, run648DesktopBaselinePath));
const run648DesktopCurrentBytes = await readFile(path.join(root, run648DesktopCurrentPath));
const run648DesktopBaseline = PNG.sync.read(run648DesktopBaselineBytes);
const run648DesktopCurrent = PNG.sync.read(run648DesktopCurrentBytes);
const run648DesktopMetrics = compareImages(
  run648DesktopBaseline, run648DesktopCurrent,
  run648DesktopBaselinePath, run648DesktopCurrentPath,
  sha256(run648DesktopBaselineBytes), sha256(run648DesktopCurrentBytes),
);
const run648DesktopArtifacts = createVisualArtifacts(run648DesktopBaseline, run648DesktopCurrent);
const run648DesktopDiffPath = path.join(outDir, 'run648-root-1440x900-diff-5x.png');
const run648DesktopOverlayPath = path.join(outDir, 'run648-root-1440x900-overlay.png');
await writeFile(run648DesktopDiffPath, run648DesktopArtifacts.diff);
await writeFile(run648DesktopOverlayPath, run648DesktopArtifacts.overlay);
comparisons.push({
  route: '/',
  viewport: '1440x900',
  baselineHost: 'Run493 approved public baseline',
  currentHost: 'Run648 Cloudflare Browser Rendering',
  ...run648DesktopMetrics,
  diffArtifact: path.relative(root, run648DesktopDiffPath),
  overlayArtifact: path.relative(root, run648DesktopOverlayPath),
});

const passed = comparisons.filter((item) => item.status === 'compared' && item.thresholdPass).length;
const reviewed = comparisons.filter((item) => item.status === 'compared' && !item.thresholdPass).length;
const failed = comparisons.filter((item) => item.status !== 'compared').length;
const report = {
  task: 'G0-648-PUBLIC-ROOT-BASELINE-SSIM-COMPARISON',
  generatedAtUtc: new Date().toISOString(),
  comparisonType: 'Run557 cross-host parity plus Run648 current public custom-domain screenshot against the approved Run493 baseline; dynamic ticker differences require human review.',
  sourceManifest: manifestPath,
  sourceManifestSha256: sha256(manifestBytes),
  method: 'JPEG screenshots decoded with jpeg-js; same route and viewport are compared at the same pixel dimensions. Metrics: global luminance SSIM, mean local 8x8 luminance SSIM, normalized RGB mean absolute error, and exact RGB pixel ratio. Diff images amplify per-channel RGB error 5x; overlays blend the two captures 50/50. Dynamic ticker values can produce localized differences and require human review.',
  thresholds: { globalSsimAtLeast: 0.98, localSsim8x8AtLeast: 0.95 },
  summary: { compared: comparisons.length, pass: passed, review: reviewed, failed },
  routes,
  viewports,
  comparisons,
};
await writeFile(path.join(outDir, 'public-screenshot-comparison.json'), JSON.stringify(report, null, 2) + '\n');

const lines = [
  '# Public Screenshot Numeric Comparison — Run557 Cross-Host and Run648 Baseline',
  '',
  `Generated: ${report.generatedAtUtc}`,
  `Manifest SHA-256: ${report.sourceManifestSha256}`,
  '',
  'This is a cross-host parity comparison, not a before/after change comparison.',
  '',
  '| Route | Viewport | Global SSIM | Local SSIM 8×8 | Normalized RGB MAE | Exact pixel ratio | Result |',
  '|---|---|---:|---:|---:|---:|---|',
  ...comparisons.map((item) => `| ${item.route} | ${item.viewport} | ${item.globalSsim ?? 'n/a'} | ${item.localSsim8x8 ?? 'n/a'} | ${item.maeNormalizedRgb ?? 'n/a'} | ${item.exactPixelRatio ?? 'n/a'} | ${item.thresholdPass ? 'PASS' : item.status === 'compared' ? 'REVIEW' : 'FAIL'} |`),
  '',
  `Summary: ${passed} PASS, ${reviewed} REVIEW, ${failed} FAIL across ${comparisons.length} route/viewport pairs.`,
  '',
  'Thresholds: global SSIM ≥ 0.98 and mean local 8×8 SSIM ≥ 0.95. REVIEW indicates a measurable visual difference and requires human review; it is not a production test failure.',
  '',
  ...comparisons.flatMap((item) => [
    `## ${item.route} — ${item.viewport}`,
    '',
    `- ${item.baselineHost}: \`${item.baselinePath}\` (${item.baselineSha256})`,
    `- ${item.currentHost}: \`${item.currentPath}\` (${item.currentSha256})`,
    `- Global SSIM: ${item.globalSsim ?? 'n/a'}`,
    `- Local SSIM 8×8: ${item.localSsim8x8 ?? 'n/a'}`,
    `- Normalized RGB MAE: ${item.maeNormalizedRgb ?? 'n/a'}`,
    `- Exact pixel ratio: ${item.exactPixelRatio ?? 'n/a'}`,
    `- Diff: \`${item.diffArtifact}\``,
    `- Overlay: \`${item.overlayArtifact}\``,
    '',
  ]),
];
await writeFile(path.join(outDir, 'public-screenshot-comparison.md'), lines.join('\n') + '\n');
console.log(JSON.stringify({ summary: report.summary, sourceManifestSha256: report.sourceManifestSha256, run648BaselineComparisons: comparisons.filter((item) => item.baselineHost === 'Run493 approved public baseline'), output: outDir }, null, 2));
