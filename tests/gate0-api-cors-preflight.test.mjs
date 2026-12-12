import assert from 'node:assert/strict';
import test from 'node:test';

// GET/OPTIONS only. Verifies the current same-origin API's cross-origin preflight contract.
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
