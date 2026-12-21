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

test('paused application preserves read-only public, Admin and Owner pages', async () => {
  for (const path of ['/', '/index.html', '/admin', '/admin/login', '/owner']) {
    const response = await app.fetch(new Request('https://biner.web.id' + path), env, {});
    assert.equal(response.status, 200, path + ' remains available during PAUSE');
    const html = await response.text();
    assert.match(html, /id="app"/);
    assert.match(html, /<script/);
    assert.match(html, /BINER/i);
  }
});

test('paused application preserves read-only API and blocks business writes', async () => {
  const health = await app.fetch(new Request('https://biner.web.id/api/health'), env, {});
  assert.equal(health.status, 200);
  assert.equal((await health.json()).ok, true);

  const config = await app.fetch(new Request('https://biner.web.id/api/config'), env, {});
  assert.equal(config.status, 200);
  assert.equal((await config.json()).ok, true);

  const mutation = await app.fetch(new Request('https://biner.web.id/api/admin/users/00000000-0000-4000-8000-000000000001/status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'FROZEN' })
  }), env, {});
  assert.equal(mutation.status, 503);
  assert.equal((await mutation.json()).error.code, 'SYSTEM_PAUSED');

  const adminLogin = await app.fetch(new Request('https://biner.web.id/api/admin/login', { method: 'POST' }), env, {});
  assert.notEqual(adminLogin.status, 503, 'Admin login remains reachable during PAUSE');

  const ownerResume = await app.fetch(new Request('https://biner.web.id/api/owner/system', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paused: false, reason: 'Resume check' })
  }), env, {});
  assert.notEqual(ownerResume.status, 503, 'Owner resume route reaches authentication during PAUSE');
});
