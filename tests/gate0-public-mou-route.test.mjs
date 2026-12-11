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
      signal: AbortSignal.timeout(15000)
    }
  );
  assert.equal(response.status, 404);
  assert.ok(response.headers.get('content-type')?.startsWith('application/json'));
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error?.code, 'MOU_NOT_FOUND');
});
