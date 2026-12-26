import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import app from '../src/index.js';

const ownerTokenHash = createHash('sha256').update('owner-token').digest('base64');
const adminTokenHash = createHash('sha256').update('admin-token').digest('base64');

const env = {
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
          first: async function () {
            const expectedRole = this.values[2];
            if (this.values[0] === ownerTokenHash && expectedRole === 'owner') return ({
              id: 'qa-owner',
              email: 'owner@biner.test',
              phone: null,
              display_name: 'QA Owner',
              role: 'owner',
              status: 'ACTIVE',
              session_auth_epoch: 0
            });
            if (this.values[0] === adminTokenHash && expectedRole === 'admin') return ({
              id: 'qa-admin',
              email: 'admin@biner.test',
              phone: null,
              display_name: 'QA Admin',
              role: 'admin',
              status: 'ACTIVE',
              session_auth_epoch: 0
            });
            return null;
          }
        };
        return statement;
      }
      throw new Error('Unauthenticated request reached a protected database query: ' + sql);
    }
  }
};

const cases = [
  { path: '/api/admin/users', cookie: 'biner_session=user-token', role: 'User' },
  { path: '/api/admin/users', cookie: 'biner_owner_session=owner-token', role: 'Owner' },
  { path: '/api/admin/koin/overview', cookie: 'biner_owner_session=owner-token', role: 'Owner' },
  { path: '/api/admin/koin/overview', cookie: 'biner_admin_session=owner-token', role: 'Owner token copied into Admin cookie' },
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
    const ownerKoinOperationDenied = item.path === '/api/admin/koin/overview' && item.cookie.startsWith('biner_owner_session=');
    const expectedStatus = ownerKoinOperationDenied ? 403 : 401;
    assert.equal(response.status, expectedStatus, item.role + ' cookie must not authenticate ' + item.path);
    const body = await response.json();
    assert.equal(body.ok, false);
  }
});

test('role-specific API routes reject direct access without any session cookie', async () => {
  for (const path of ['/api/admin/users', '/api/admin/audit', '/api/owner/system', '/api/owner/audit']) {
    const response = await app.fetch(new Request('https://biner.web.id' + path), env, {});
    assert.equal(response.status, 401, 'missing session must reject ' + path);
  }
});

test('Owner token copied into the Admin cookie namespace remains unauthenticated on non-Koin Admin APIs', async () => {
  for (const path of ['/api/admin/users', '/api/admin/audit']) {
    const response = await app.fetch(
      new Request('https://biner.web.id' + path, {
        method: 'GET',
        headers: { cookie: 'biner_admin_session=owner-token' }
      }),
      env,
      {}
    );
    assert.equal(response.status, 401, 'Owner token in the Admin cookie namespace must remain unauthenticated on ' + path);
    const body = await response.json();
    assert.equal(body.ok, false);
  }
});

test('Admin token copied into the Owner cookie namespace remains unauthenticated on Owner APIs', async () => {
  for (const path of ['/api/owner/system', '/api/owner/admins']) {
    const response = await app.fetch(
      new Request('https://biner.web.id' + path, {
        method: 'GET',
        headers: { cookie: 'biner_owner_session=admin-token' }
      }),
      env,
      {}
    );
    assert.equal(response.status, 401, 'Admin token in the Owner cookie namespace must remain unauthenticated on ' + path);
    const body = await response.json();
    assert.equal(body.ok, false);
  }
});

test('Owner session token copied into Admin cookie cannot access Admin Koin overview', async () => {
  const response = await app.fetch(
    new Request('https://biner.web.id/api/admin/koin/overview', {
      method: 'GET',
      headers: { cookie: 'biner_admin_session=owner-token' }
    }),
    env,
    {}
  );
  assert.equal(response.status, 401);
  const body = await response.json();
  assert.equal(body.ok, false);
});


const adminKoinRoutes = [
  { path: '/api/admin/koin/overview', method: 'GET' },
  { path: '/api/admin/koin/policies', method: 'GET' },
  { path: '/api/admin/koin/accounts/00000000-0000-0000-0000-000000000000', method: 'GET' },
  { path: '/api/admin/koin/audit', method: 'GET' },
  { path: '/api/admin/koin/batches', method: 'GET' },
  { path: '/api/admin/koin/policies/global', method: 'POST' },
  { path: '/api/admin/koin/policies/per-user', method: 'POST' },
  { path: '/api/admin/koin/pause', method: 'POST' },
  { path: '/api/admin/koin/accounts/00000000-0000-0000-0000-000000000000/provision', method: 'POST' }
];

const ownerRoutes = [
  { path: '/api/owner/admins', method: 'GET' },
  { path: '/api/owner/system', method: 'GET' },
  { path: '/api/owner/audit', method: 'GET' },
  { path: '/api/owner/admins', method: 'POST' },
  { path: '/api/owner/system', method: 'POST' }
];

const nonKoinAdminRoutes = [
  { path: '/api/admin/users', method: 'GET' },
  { path: '/api/admin/audit', method: 'GET' },
  { path: '/api/admin/invites', method: 'GET' },
  { path: '/api/admin/users/00000000-0000-0000-0000-000000000000/claim', method: 'POST' },
  { path: '/api/admin/users/00000000-0000-0000-0000-000000000000/status', method: 'POST' }
];

async function callProtectedRoute(path, method, cookie) {
  const url = new URL('https://biner.web.id' + path);
  const headers = {
    cookie,
    Origin: url.origin,
    'Sec-Fetch-Site': 'same-origin'
  };
  const init = { method, headers };
  if (method !== 'GET' && method !== 'HEAD') {
    headers['content-type'] = 'application/json';
    init.body = '{}';
  }
  return app.fetch(new Request(url, init), env, {});
}

test('Owner session is denied on every Admin Koin endpoint before route dispatch', async () => {
  for (const route of adminKoinRoutes) {
    const response = await callProtectedRoute(route.path, route.method, 'biner_owner_session=owner-token');
    assert.equal(response.status, 403, 'Owner must be denied on ' + route.method + ' ' + route.path);
    const body = await response.json();
    assert.equal(body.error.code, 'OWNER_ADMIN_OPERATIONS_FORBIDDEN', route.path);
  }
});

test('Member session is denied on every Admin Koin, general Admin and Owner route', async () => {
  const routes = [...adminKoinRoutes, ...nonKoinAdminRoutes, ...ownerRoutes];
  for (const route of routes) {
    const response = await callProtectedRoute(route.path, route.method, 'biner_session=user-token');
    assert.equal(response.status, 401, 'Member must be denied on ' + route.method + ' ' + route.path);
    const body = await response.json();
    assert.equal(body.ok, false, route.path);
  }
});

test('Owner cookie cannot enter general Admin routes and Admin cookie cannot enter Owner routes', async () => {
  for (const route of nonKoinAdminRoutes) {
    const response = await callProtectedRoute(route.path, route.method, 'biner_owner_session=owner-token');
    assert.equal(response.status, 401, 'Owner cookie must not authenticate general Admin route ' + route.path);
  }
  for (const route of ownerRoutes) {
    const response = await callProtectedRoute(route.path, route.method, 'biner_admin_session=admin-token');
    assert.equal(response.status, 401, 'Admin cookie must not authenticate Owner route ' + route.path);
  }
});
