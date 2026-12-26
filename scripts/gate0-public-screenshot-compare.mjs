import { PNG } from 'pngjs';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'artifacts', 'gate0-public-screenshot-comparison');
await mkdir(outDir, { recursive: true });

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function readBaselinePngFromSvg(svgPath) {
  const svg = await readFile(path.join(root, svgPath), 'utf8');
  const marker = 'data:image/png;base64,';
  const markerIndex = svg.indexOf(marker);
  if (markerIndex < 0) throw new Error(`No embedded PNG data URI in ${svgPath}`);
  const payloadStart = markerIndex + marker.length;
  const quoteCandidates = [svg.indexOf('"', payloadStart), svg.indexOf("'", payloadStart)].filter((index) => index >= 0);
  const payloadEnd = quoteCandidates.length ? Math.min(...quoteCandidates) : svg.length;
  const payload = svg.slice(payloadStart, payloadEnd).trim();
  if (!payload) throw new Error(`Empty embedded PNG data URI in ${svgPath}`);
  return Buffer.from(payload, 'base64');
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


function regionMetrics(baseline, current) {
  const regions = [
    { name: 'outer-left', x: 0, y: 0, width: 480, height: baseline.height },
    { name: 'outer-right', x: 960, y: 0, width: baseline.width - 960, height: baseline.height },
    { name: 'login-card', x: 480, y: 130, width: 480, height: 620 },
    { name: 'brand-and-title', x: 560, y: 155, width: 320, height: 220 },
    { name: 'form-controls', x: 505, y: 385, width: 430, height: 250 },
    { name: 'footer', x: 505, y: 635, width: 430, height: 120 },
  ];
  return regions.map((region) => {
    const xEnd = Math.min(baseline.width, region.x + region.width);
    const yEnd = Math.min(baseline.height, region.y + region.height);
    let sumA = 0, sumB = 0, sumA2 = 0, sumB2 = 0, sumAB = 0;
    let absoluteRgbError = 0, exactPixels = 0, count = 0;
    for (let y = region.y; y < yEnd; y++) {
      for (let x = region.x; x < xEnd; x++) {
        const offset = (y * baseline.width + x) * 4;
        const a = luminance(baseline.data, offset);
        const b = luminance(current.data, offset);
        sumA += a; sumB += b; sumA2 += a * a; sumB2 += b * b; sumAB += a * b;
        let exact = true;
        for (let channel = 0; channel < 3; channel++) {
          const delta = Math.abs(baseline.data[offset + channel] - current.data[offset + channel]);
          absoluteRgbError += delta;
          if (delta !== 0) exact = false;
        }
        if (exact) exactPixels++;
        count++;
      }
    }
    return {
      name: region.name,
      globalSsim: Number(scoreSsim(sumA, sumB, sumA2, sumB2, sumAB, count).toFixed(6)),
      maeNormalizedRgb: Number((absoluteRgbError / (count * 3 * 255)).toFixed(6)),
      exactPixelRatio: Number((exactPixels / count).toFixed(6)),
      pixels: count,
    };
  });
}

function createVisualArtifacts(baselineBytes, currentBytes) {
  const baseline = PNG.sync.read(baselineBytes);
  const current = PNG.sync.read(currentBytes);
  if (baseline.width !== current.width || baseline.height !== current.height) {
    throw new Error('Cannot create visual artifacts for screenshots with different dimensions.');
  }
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

async function readPngAsset(assetPath) {
  return assetPath.toLowerCase().endsWith('.svg')
    ? readBaselinePngFromSvg(assetPath)
    : readFile(path.join(root, assetPath));
}

function comparePngs(baselineBytes, currentBytes, baselinePath, currentPath) {
  const baseline = PNG.sync.read(baselineBytes);
  const current = PNG.sync.read(currentBytes);
  if (baseline.width !== current.width || baseline.height !== current.height) {
    return {
      status: 'dimension-mismatch',
      baseline: { width: baseline.width, height: baseline.height },
      current: { width: current.width, height: current.height },
      baselinePath,
      currentPath,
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
  const regions = regionMetrics(baseline, current);
  return {
    status: 'compared',
    width,
    height,
    baselinePath,
    currentPath,
    baselinePngSha256: sha256(baselineBytes),
    currentPngSha256: sha256(currentBytes),
    globalSsim: Number(globalSsim.toFixed(6)),
    localSsim8x8: Number(localSsim8x8.toFixed(6)),
    maeNormalizedRgb: Number(maeNormalizedRgb.toFixed(6)),
    exactPixelRatio: Number(exactPixelRatio.toFixed(6)),
    regions,
    threshold: { globalSsimAtLeast: 0.98, localSsim8x8AtLeast: 0.95 },
    thresholdPass: globalSsim >= 0.98 && localSsim8x8 >= 0.95,
  };
}

const pairs = [
  {
    route: '/admin/login',
    viewport: '1440x900',
    baselinePath: 'docs/gate0/screenshots/run465-admin-login-1440x900.svg',
    currentPath: 'docs/gate0/screenshots/run527-public-admin-login-1440x900.svg',
  },
  {
    route: '/owner/login',
    viewport: '1440x900',
    baselinePath: 'docs/gate0/screenshots/run465-owner-login-1440x900.svg',
    currentPath: 'docs/gate0/screenshots/run527-public-owner-login-1440x900.svg',
  },
  {
    route: '/terms',
    viewport: '1440x900',
    baselinePath: 'docs/gate0/screenshots/run465-public-terms-1440x900.svg',
    currentPath: 'docs/gate0/screenshots/run523-public-terms-1440x900.png',
  },
];

const comparisons = [];
for (const pair of pairs) {
  const baselineBytes = await readBaselinePngFromSvg(pair.baselinePath);
  const currentBytes = await readPngAsset(pair.currentPath);
  const metrics = comparePngs(baselineBytes, currentBytes, pair.baselinePath, pair.currentPath);
  const artifacts = createVisualArtifacts(baselineBytes, currentBytes);
  const slug = pair.route.slice(1).replace(/[^a-z0-9-]/gi, '-') || 'root';
  const diffPath = path.join(outDir, slug + '-' + pair.viewport + '-diff-5x.png');
  const overlayPath = path.join(outDir, slug + '-' + pair.viewport + '-overlay.png');
  await writeFile(diffPath, artifacts.diff);
  await writeFile(overlayPath, artifacts.overlay);
  comparisons.push({
    route: pair.route,
    viewport: pair.viewport,
    ...metrics,
    diffArtifact: path.relative(root, diffPath),
    overlayArtifact: path.relative(root, overlayPath),
  });
}

const report = {
  task: 'G0-528-PUBLIC-AUTH-VIEWPORT-AND-SSIM-COVERAGE-001',
  generatedAtUtc: new Date().toISOString(),
  method: 'PNG decode with pngjs; RGB pixel error; global luminance SSIM; mean 8x8 local luminance SSIM. Baseline PNG bytes are extracted from the archived Run465 SVG data URI. No browser navigation or production mutation occurs in this comparison job.',
  comparisons,
};
const jsonPath = path.join(outDir, 'public-screenshot-comparison.json');
const mdPath = path.join(outDir, 'public-screenshot-comparison.md');
await writeFile(jsonPath, JSON.stringify(report, null, 2) + '\n');
const lines = [
  '# Public Screenshot Pixel Comparison — Run 528',
  '',
  `Generated: ${report.generatedAtUtc}`,
  '',
  '| Route | Viewport | Global SSIM | Local SSIM 8×8 | Normalized RGB MAE | Exact pixel ratio | Threshold |',
  '|---|---:|---:|---:|---:|---:|---|',
  ...comparisons.map((item) => `| ${item.route} | ${item.viewport} | ${item.globalSsim} | ${item.localSsim8x8} | ${item.maeNormalizedRgb} | ${item.exactPixelRatio} | ${item.thresholdPass ? 'PASS' : 'REVIEW'} |`),
  '',
  'Thresholds: global SSIM ≥ 0.98 and mean local 8×8 SSIM ≥ 0.95. A REVIEW result is a visual difference requiring human review, not a production test failure.',
  '',
  ...comparisons.flatMap((item) => [
    `### Regional analysis — ${item.route}`,
    '',
    '| Region | SSIM | Normalized RGB MAE | Exact pixel ratio | Pixels |',
    '|---|---:|---:|---:|---:|',
    ...item.regions.map((region) => `| ${region.name} | ${region.globalSsim} | ${region.maeNormalizedRgb} | ${region.exactPixelRatio} | ${region.pixels} |`),
    `- Difference map (5×): \`${item.diffArtifact}\``,
    `- 50/50 overlay: \`${item.overlayArtifact}\``,
    '',
  ]),
  '',
  ...comparisons.flatMap((item) => [
    `## ${item.route} — ${item.viewport}`,
    '',
    `- Baseline: \`${item.baselinePath}\` (${item.baselinePngSha256})`,
    `- Current: \`${item.currentPath}\` (${item.currentPngSha256})`,
    `- Global SSIM: ${item.globalSsim}`,
    `- Local SSIM 8×8: ${item.localSsim8x8}`,
    `- Normalized RGB MAE: ${item.maeNormalizedRgb}`,
    `- Exact pixel ratio: ${item.exactPixelRatio}`,
    `- Threshold: ${item.thresholdPass ? 'PASS' : 'REVIEW'}`,
    '',
  ]),
];
await writeFile(mdPath, lines.join('\n') + '\n');
console.log(JSON.stringify({ jsonPath, mdPath, comparisons }, null, 2));
