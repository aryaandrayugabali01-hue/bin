import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/index.js';

const env = {
  DB: {
    prepare(sql) {
      return {
        first: async () => sql.includes('system_control') ? { is_paused: 1 } : null,
        all: async () => ({ results: [] }),
        run: async () => ({ meta: { changes: 0 } })
      };
    }
  }
};

test('paused application serves a completely blank white document for public and Admin pages', async () => {
  for (const path of ['/', '/index.html', '/admin', '/admin/login']) {
    const response = await app.fetch(new Request('https://biner.web.id' + path), env, {});
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /background:#fff/);
    assert.match(html, /<body><\/body>/);
    assert.doesNotMatch(html, /<script|BINER|Admin Console|SYSTEM_PAUSED/i);
  }
});

test('Owner page remains available while the application is paused', async () => {
  const response = await app.fetch(new Request('https://biner.web.id/owner'), env, {});
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<script/);
  assert.match(html, /BINER/i);
});

test('paused application blocks public, market, and Admin APIs but keeps Owner login reachable', async () => {
  for (const path of ['/api/health', '/api/config', '/api/market', '/api/admin/login']) {
    const response = await app.fetch(new Request('https://biner.web.id' + path), env, {});
    assert.equal(response.status, 503, path + ' must be blocked while paused');
    assert.equal((await response.json()).error.code, 'SYSTEM_PAUSED');
  }
  const ownerLogin = await app.fetch(new Request('https://biner.web.id/api/owner/login'), env, {});
  assert.equal(ownerLogin.status, 401);
  assert.equal((await ownerLogin.json()).error.code, 'UNAUTHENTICATED');
});
