import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Admin navigation exposes the active Member, Global Winrate, Per User and MOU workspaces', () => {
  for (const tab of ['dashboard','users','winrate-user','winrate','mou']) {
    assert.ok(APP_HTML.includes('data-admin-tab="'+tab+'"') || APP_HTML.includes("['"+tab+"'"), 'missing Admin navigation '+tab);
  }
  for (const panel of ['dashboard','users','winrate','winrate-user','winrate-analytics','audit-log','mou']) {
    assert.ok(APP_HTML.includes('data-admin-panel="'+panel+'"') || APP_HTML.includes("data-admin-panel=\\"'+panel+'\\""), 'missing Admin panel '+panel);
  }
  assert.ok(APP_HTML.includes('class="nx-admin-bottom"'));
  assert.ok(APP_HTML.includes('data-admin-more-toggle'));
  assert.ok(APP_HTML.includes('function applyAdminTab()'));
  assert.ok(APP_HTML.includes('panel.style.display=panel.dataset.adminPanel===active'));
});

test('Admin pages use the shared accessible navigation selectors', () => {
  assert.ok(APP_HTML.includes("const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];"));
  assert.ok(APP_HTML.includes("$$('[data-admin-panel]').forEach("));
  assert.ok(APP_HTML.includes("$$('[data-admin-tab]').forEach("));
});

test('Koin Admin controls are connected to persisted Global and Per User policy APIs', () => {
  assert.ok(APP_HTML.includes('id="admin-koin-global-form"'));
  assert.ok(APP_HTML.includes('id="admin-koin-user-form"'));
  assert.ok(APP_HTML.includes("api('/api/admin/koin/policies')"));
  assert.ok(APP_HTML.includes("api('/api/admin/koin/analytics')"));
  assert.ok(APP_HTML.includes("api('/api/admin/koin/audit')"));
  assert.ok(APP_HTML.includes("api('/api/admin/koin/reconciliation')"));
  assert.ok(APP_HTML.includes("state.adminTab='winrate'"));
});
