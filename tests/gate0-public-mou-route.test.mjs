import assert from 'node:assert/strict';
import test from 'node:test';

// Synthetic invalid UUID only. GET-only, no authentication, no PII and no writes.
test('public MOU route returns documented 404 for a synthetic nonexistent UUID', async t => {
  if (process.env.GITHUB_ACTIONS !== 'true') {
    t.skip('read-only production HTTP probe runs only on GitHub Actions');
    return;
  }

  const response = await fetch(
    'https://biner.my.id/mou/00000000-0000-4000-8000-000000000001',
    {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
      headers: {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8'
      },
      signal: AbortSignal.timeout(15000)
    }
  );
  const responseBody = await response.text();
  const diagnostics = JSON.stringify({
    status: response.status,
    finalUrl: response.url,
    server: response.headers.get('server'),
    cfRay: response.headers.get('cf-ray'),
    contentType: response.headers.get('content-type'),
    bodyPreview: responseBody.slice(0, 400)
  });
  assert.equal(response.status, 404, diagnostics);
  assert.ok(response.headers.get('content-type')?.startsWith('application/json'), diagnostics);
  const body = JSON.parse(responseBody);
  assert.equal(body.ok, false, diagnostics);
  assert.equal(body.error?.code, 'MOU_NOT_FOUND', diagnostics);
});
