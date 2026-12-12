import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/index.js';

const env = {
  BINER_LEGACY_FEATURES: 'enabled',
  DB: {
    prepare(sql) {
      if (sql.includes('SELECT is_paused FROM system_control')) {
        return { first: async () => ({ is_paused: 0 }) };
      }
      throw new Error('Unauthenticated request reached a protected database query: ' + sql);
    }
  }
};

const cases = [
  { path: '/api/admin/overview', cookie: 'biner_session=user-token', role: 'User' },
  { path: '/api/admin/overview', cookie: 'biner_owner_session=owner-token', role: 'Owner' },
  { path: '/api/owner/system', cookie: 'biner_session=user-token', role: 'User' },
  { path: '/api/owner/system', cookie: 'biner_admin_session=admin-token', role: 'Admin' },
  { path: '/api/admin/login', cookie: 'biner_owner_session=owner-token', role: 'Owner' },
  { path: '/api/owner/login', cookie: 'biner_admin_session=admin-token', role: 'Admin' }
];

test('role-specific API routes reject User, Admin and Owner cookies from other portals', async () => {
  for (const item of cases) {
    const response = await app.fetch(
      new Request('https://biner.web.id' + item.path, {
        method: 'GET',
        headers: { cookie: item.cookie }
      }),
      env,
      {}
    );
    assert.equal(response.status, 401, item.role + ' cookie must not authenticate ' + item.path);
    const body = await response.json();
    assert.equal(body.ok, false);
  }
});

test('role-specific API routes reject direct access without any session cookie', async () => {
  for (const path of ['/api/admin/overview', '/api/admin/audit', '/api/owner/system', '/api/owner/audit']) {
    const response = await app.fetch(new Request('https://biner.web.id' + path), env, {});
    assert.equal(response.status, 401, 'missing session must reject ' + path);
  }
});
