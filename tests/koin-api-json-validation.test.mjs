import assert from 'node:assert/strict';
import test from 'node:test';
import { handleKoinRequest } from '../src/koin-engine.js';

const member = { id: '00000000-0000-4000-8000-000000000001', role: 'user' };
const admin = { id: '00000000-0000-4000-8000-000000000002', role: 'admin' };
const cases = [
  { name: 'Member round creation', path: '/api/koin/rounds', user: member },
  { name: 'Global policy update', path: '/api/admin/koin/policies/global', user: admin },
  { name: 'Per User policy update', path: '/api/admin/koin/policies/per-user', user: admin },
  { name: 'Global pause update', path: '/api/admin/koin/pause', user: admin },
  { name: 'manual Member provisioning', path: '/api/admin/koin/accounts/00000000-0000-4000-8000-000000000003/provision', user: admin }
];

for (const item of cases) {
  test(`malformed JSON returns a deterministic 400 for ${item.name}`, async () => {
    const request = new Request('https://biner.my.id' + item.path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'gate0-json-validation-001'
      },
      body: '{invalid-json'
    });
    const response = await handleKoinRequest(request, {}, item.user);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      ok: false,
      error: { code: 'INVALID_JSON', message: 'Body JSON tidak valid.' }
    });
  });
}
