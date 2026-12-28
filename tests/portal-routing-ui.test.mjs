import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('direct /admin and /owner paths are served as control portals', () => {
  assert.match(worker, /pagePath=url\.pathname\.replace/);
  assert.ok(worker.includes("pagePath === '/admin'"));
  assert.ok(worker.includes("pagePath === '/owner'"));
  assert.ok(worker.includes("pagePath === '/admin/login'"));
  assert.ok(worker.includes("pagePath === '/owner/login'"));
});

test('portal identity is inferred from the current route without a role chooser', () => {
  assert.ok(ui.includes('function portalFromPath(pathname,search)'));
  assert.ok(ui.includes("params.has('admin')"));
  assert.ok(ui.includes("params.has('owner')"));
  assert.ok(ui.includes('portal:portalFromPath(location.pathname,location.search)'));
  assert.ok(ui.includes("path==='/admin'||path==='/admin/login'"));
  assert.ok(ui.includes("path==='/owner'||path==='/owner/login'"));
  assert.doesNotMatch(ui, /data-portal=/);
  assert.doesNotMatch(ui, /const portals=/);
  assert.ok(ui.includes('BINER ADMIN PORTAL'));
  assert.ok(ui.includes('BINER OWNER PORTAL'));
});

test('control consoles hide User navigation and provide their own logout controls', () => {
  assert.ok(ui.includes("userArea=Boolean(state.user&&state.user.role==='user'&&state.portal==='user')"));
  assert.ok(ui.includes('id="logout"'));
  assert.ok(ui.includes("exitPortal==='admin'?'/admin':exitPortal==='owner'?'/owner':'/'"));
});

test('Admin and Owner login submit to their dedicated authentication endpoints', () => {
  assert.ok(ui.includes("state.portal==='admin'?'/api/admin/login'"));
  assert.ok(ui.includes("state.portal==='owner'?'/api/owner/login'"));
});

test('query-string aliases route /?admin and /?owner to their control portals', () => {
  assert.ok(ui.includes("params.has('admin')"));
  assert.ok(ui.includes("params.has('owner')"));
  assert.ok(ui.includes('portal:portalFromPath(location.pathname,location.search)'));
});
