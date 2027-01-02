import test from 'node:test';
import assert from 'node:assert/strict';
import { HOSTS, ROUTES, VIEWPORTS, isChallenge, isCapturePass } from '../scripts/gate0-cloudflare-browser-baseline.mjs';

test('Gate 0 browser baseline covers both existing entry hosts', () => {
  assert.deepEqual(HOSTS.map(item => item.name), ['custom-domain', 'workers-dev']);
  assert.equal(HOSTS[0].baseUrl, 'https://biner.my.id');
});

test('Gate 0 browser baseline covers the twelve approved public route probes', () => {
  assert.equal(ROUTES.length, 12);
  assert.deepEqual(ROUTES.map(item => item.path), [
    '/', '/index.html', '/?auth=login', '/?auth=register',
    '/admin', '/owner', '/admin/login', '/owner/login',
    '/privacy', '/privacy-policy', '/terms', '/terms-of-service'
  ]);
});

test('Gate 0 browser baseline keeps the existing desktop and mobile viewport contract', () => {
  assert.deepEqual(VIEWPORTS.map(item => [item.width, item.height, item.deviceScaleFactor]), [
    [1365, 900, 1],
    [390, 844, 2]
  ]);
});

test('Cloudflare managed challenge responses are never counted as a page capture pass', () => {
  assert.equal(isChallenge(403, 'Just a moment...'), true);
  assert.equal(isChallenge(200, 'normal page'), false);
  assert.equal(isChallenge(200, 'Performing security verification'), true);
});

test('A page capture passes only with origin HTTP 200, no challenge, and a screenshot hash', () => {
  assert.equal(isCapturePass({ originStatus: 200, challenge: false, screenshotHash: 'abc123' }), true);
  assert.equal(isCapturePass({ originStatus: 403, challenge: true, screenshotHash: 'abc123' }), false);
  assert.equal(isCapturePass({ originStatus: 200, challenge: false, screenshotHash: null }), false);
});
