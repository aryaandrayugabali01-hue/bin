import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Admin console exposes only Member, Winrate status and audit sections', () => {
  for (const tab of ['dashboard','users','winrate','audit-log']) {
    assert.ok(APP_HTML.includes("['"+tab+"'"), 'missing Admin tab: '+tab);
    assert.ok(APP_HTML.includes('data-admin-panel="'+tab+'"'), 'missing Admin panel: '+tab);
  }
  assert.ok(APP_HTML.includes("api('/api/admin/users')"));
  assert.ok(APP_HTML.includes("api('/api/admin/audit')"));
  assert.ok(APP_HTML.includes('BELUM AKTIF. Penyimpanan policy, snapshot ronde, dan outcome engine belum tersedia.'));
  assert.ok(APP_HTML.includes("if(['dashboard','users','winrate','audit-log'].includes(requested))"));
  assert.doesNotMatch(APP_HTML, /api\('\/api\/admin\/(overview|deposits|withdrawals|positions|trades|accounts)/);
  assert.doesNotMatch(APP_HTML, /admin-adjust-form|Deposit Wallet Lama|Trading Wallet Lama/);
});

test('Admin tabs are restricted and invalid saved tabs fall back to dashboard', () => {
  assert.ok(APP_HTML.includes("const allowed=['dashboard','users','winrate','audit-log']"));
  assert.ok(APP_HTML.includes("state.adminTab=active"));
  assert.ok(APP_HTML.includes("$$('[data-admin-panel]').forEach("));
});
