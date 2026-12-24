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
  { path: '/api/admin/users', cookie: 'biner_session=user-token', role: 'User' },
  { path: '/api/admin/users', cookie: 'biner_owner_session=owner-token', role: 'Owner' },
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


function envForSessionRole(role) {
  return {
    BINER_LEGACY_FEATURES: 'enabled',
    DB: {
      prepare(sql) {
        if (sql.includes('SELECT is_paused FROM system_control')) {
          return { first: async () => ({ is_paused: 0 }) };
        }
        if (sql.includes('FROM sessions s JOIN users u')) {
          const statement = {
            values: [],
            bind(...values) { this.values = values; return this; },
            first: async () => ({
              id: 'qa-' + role,
              email: 'qa-' + role + '@biner.test',
              phone: null,
              display_name: 'QA ' + role,
              role,
              status: 'ACTIVE',
              is_verified: 1
            })
          };
          return statement;
        }
        throw new Error('Unexpected DB access for role-isolation test: ' + sql);
      }
    }
  };
}

test('Admin API rejects a User or Owner session copied into the Admin cookie namespace', async () => {
  for (const role of ['user', 'owner']) {
    const response = await app.fetch(
      new Request('https://biner.my.id/api/admin/users', {
        headers: { cookie: 'biner_admin_session=borrowed-token' }
      }),
      envForSessionRole(role),
      {}
    );
    assert.equal(response.status, 403, role + ' token must not gain Admin API access');
    const body = await response.json();
    assert.equal(body.error.code, 'FORBIDDEN');
  }
});

test('Owner session cannot access Admin Koin API, including by copying its token into Admin cookie', async () => {
  const normalOwnerCookie = await app.fetch(
    new Request('https://biner.my.id/api/admin/koin/overview', {
      headers: { cookie: 'biner_owner_session=owner-token' }
    }),
    envForSessionRole('owner'),
    {}
  );
  assert.equal(normalOwnerCookie.status, 401);

  const copiedOwnerCookie = await app.fetch(
    new Request('https://biner.my.id/api/admin/koin/overview', {
      headers: { cookie: 'biner_admin_session=owner-token' }
    }),
    envForSessionRole('owner'),
    {}
  );
  assert.equal(copiedOwnerCookie.status, 403);
  const body = await copiedOwnerCookie.json();
  assert.equal(body.error.code, 'FORBIDDEN');
});

test('role-specific API routes reject direct access without any session cookie', async () => {
  for (const path of ['/api/admin/users', '/api/admin/audit', '/api/owner/system', '/api/owner/audit']) {
    const response = await app.fetch(new Request('https://biner.web.id' + path), env, {});
    assert.equal(response.status, 401, 'missing session must reject ' + path);
  }
});
