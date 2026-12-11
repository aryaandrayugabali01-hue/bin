import assert from 'node:assert/strict';
import test from 'node:test';

// Gate 0 read-only production probe. Runs only on GitHub Actions runners;
// it sends GET requests and never signs in or mutates application state.
const productionAssets = [
  ['/brand/biner-favicon.webp', 'image/webp'],
  ['/brand/biner-logo-dark.webp', 'image/webp'],
  ['/brand/biner-logo-dark-wide.webp', 'image/webp'],
  ['/brand/biner-logo-light.webp', 'image/webp'],
  ['/brand/biner-logo-light-wide.webp', 'image/webp'],
  ['/coins/bnb.svg', 'image/svg+xml'],
  ['/coins/btc.svg', 'image/svg+xml'],
  ['/coins/eth.svg', 'image/svg+xml'],
  ['/coins/paxg.svg', 'image/svg+xml'],
  ['/coins/sol.svg', 'image/svg+xml'],
  ['/coins/usdt.svg', 'image/svg+xml'],
  ['/coins/xrp.svg', 'image/svg+xml'],
  ['/hero/02-alternative-transactions.webp', 'image/webp'],
  ['/hero/03-expert-support.webp', 'image/webp'],
  ['/hero/1795070629700.webp', 'image/webp'],
  ['/hero/1795070738028.webp', 'image/webp'],
  ['/hero/biner-landing-cta.svg', 'image/svg+xml'],
  ['/hero/biner-landing-hero.svg', 'image/svg+xml'],
  ['/hero/biner-landing-promo.svg', 'image/svg+xml'],
  ['/hero/biner-market-workspace.webp', 'image/webp'],
  ['/run-block/assets/list-hover.svg', 'image/svg+xml'],
  ['/run-block/assets/list.svg', 'image/svg+xml']
];

test('all 22 embedded production static assets return their expected media type', async t => {
  if (process.env.GITHUB_ACTIONS !== 'true') {
    t.skip('read-only production HTTP probe runs only on GitHub Actions');
    return;
  }

  for (const [path, expectedType] of productionAssets) {
    const response = await fetch(new URL(path, 'https://biner.my.id'), {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(15000)
    });
    assert.equal(response.status, 200, path);
    assert.ok(response.headers.get('content-type')?.startsWith(expectedType), path);
    const body = await response.arrayBuffer();
    assert.ok(body.byteLength > 0, path);
  }
});

test('legacy API does not advertise cross-origin CORS access', async t => {
  if (process.env.GITHUB_ACTIONS !== 'true') {
    t.skip('read-only production HTTP probe runs only on GitHub Actions');
    return;
  }

  const response = await fetch('https://biner.my.id/api/health', {
    method: 'OPTIONS',
    redirect: 'manual',
    cache: 'no-store',
    headers: {
      'Origin': 'https://gate0.invalid',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'content-type'
    },
    signal: AbortSignal.timeout(15000)
  });
  console.log('Gate 0 CORS preflight', JSON.stringify({
    status: response.status,
    allowOrigin: response.headers.get('access-control-allow-origin'),
    allowMethods: response.headers.get('access-control-allow-methods'),
    allowHeaders: response.headers.get('access-control-allow-headers'),
    cfRay: response.headers.get('cf-ray')
  }));
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});
