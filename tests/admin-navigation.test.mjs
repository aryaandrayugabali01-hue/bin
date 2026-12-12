import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Admin console exposes only Member, Winrate status and audit sections', () => {
  const admin=APP_HTML.slice(APP_HTML.indexOf('async function adminView(){'),APP_HTML.indexOf('function mouDocumentHtml('));
  for (const tab of ['dashboard','users','winrate','audit-log']) {
    assert.ok(admin.includes("['"+tab+"'") || admin.includes("data-admin-panel=\""+tab+"\""), 'missing Admin tab: '+tab);
    assert.ok(admin.includes('data-admin-panel="'+tab+'"'), 'missing Admin panel: '+tab);
  }
  assert.ok(admin.includes("api('/api/admin/users')"));
  assert.ok(admin.includes("api('/api/admin/audit')"));
  assert.ok(admin.includes('BELUM AKTIF'));
  assert.ok(admin.includes("if(['dashboard','users','winrate','audit-log'].includes(active))")===false);
  assert.doesNotMatch(admin, /api\('\/api\/admin\/(overview|deposits|withdrawals|positions|trades|accounts)/);
  assert.doesNotMatch(admin, /admin-adjust-form|Deposit Wallet Lama|Trading Wallet Lama/);
});

test('Admin tabs are restricted and invalid saved tabs fall back to dashboard', () => {
  assert.ok(APP_HTML.includes("const allowed=['dashboard','users','winrate','audit-log']"));
  assert.ok(APP_HTML.includes("state.adminTab=active"));
  assert.ok(APP_HTML.includes("$$('[data-admin-panel]').forEach("));
});
