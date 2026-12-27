import test from 'node:test';
import assert from 'node:assert/strict';
import { expectedPublicRouteStatuses } from '../scripts/gate0-public-route-contract.mjs';

test('public baseline route contract matches the latest observed status matrix', () => {
  const statuses = new Map(expectedPublicRouteStatuses);

  assert.equal(statuses.size, 28);
  for (const [route, status] of expectedPublicRouteStatuses) {
    assert.equal(route.startsWith('/'), true, `route must be absolute: ${route}`);
    assert.equal(Number.isInteger(status), true, `status must be an integer: ${route}`);
  }

  for (const route of [
    '/', '/index.html', '/privacy', '/privacy-policy', '/terms',
    '/terms-of-service', '/admin', '/owner', '/admin/login', '/owner/login',
    '/manifest.webmanifest', '/api/health', '/api/config', '/api/market',
  ]) {
    assert.equal(statuses.get(route), 200, `${route} baseline status`);
  }

  for (const asset of [
    '/brand/biner-logo-dark.webp',
    '/brand/biner-logo-light.webp',
    '/brand/biner-logo-light-wide.webp',
    '/coins/sol.svg',
    '/hero/03-expert-support.webp',
    '/hero/1795070629700.webp',
    '/run-block/assets/list-hover.svg',
  ]) {
    assert.equal(statuses.get(asset), 200, `${asset} static asset status`);
  }

  assert.equal(statuses.get('/favicon.svg'), 301);
  assert.equal(statuses.get('/favicon.ico'), 404);
  assert.equal(statuses.get('/robots.txt'), 200);
  assert.equal(statuses.get('/sitemap.xml'), 404);
  assert.equal(statuses.get('/?auth=login'), 200);
  assert.equal(statuses.get('/?auth=register'), 200);
  assert.equal(statuses.get('/mou/00000000-0000-0000-0000-000000000000'), 410);
});
