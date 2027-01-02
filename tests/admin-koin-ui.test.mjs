import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const uiSource = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const start = uiSource.indexOf('async function adminView(){');
const end = uiSource.indexOf('\nasync function ownerView(){', start);

assert.notEqual(start, -1, 'Admin Winrate view must exist in the active UI source.');
assert.notEqual(end, -1, 'Admin Winrate view must end before the Owner view.');

const adminViewSource = uiSource.slice(start, end);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[char]);

test('Admin Winrate view reads Global 50.00% from the authenticated policy API', async () => {
  const calls = [];
  const context = {
    state: { adminTab: 'winrate' },
    esc: escapeHtml,
    api: async path => {
      calls.push(path);
      if (path === '/api/admin/users') return { users: [], unassigned: [] };
      if (path === '/api/admin/audit') return { logs: [] };
      if (path === '/api/admin/koin/overview') {
        return {
          globalPolicy: { scope: 'GLOBAL', targetWinrate: 50, active: true, version: 1 },
          accounts: { count: 0 },
          rounds: { finished: 0 },
          policyAuditCount: 1
        };
      }
      if (path === '/api/admin/koin/policies') {
        return {
          global: [{
            scope: 'GLOBAL',
            target_winrate_bp: 5000,
            version: 1,
            is_enabled: 1,
            reason: 'Initial Global default',
            created_at: '2026-12-27T00:00:00.000Z'
          }],
          perUser: []
        };
      }
      throw new Error('Unexpected Admin API request: ' + path);
    }
  };

  const html = await vm.runInNewContext(adminViewSource + '\nadminView()', context, { timeout: 1000 });

  assert.match(html, /data-admin-panel="winrate"/);
  assert.match(html, /Winrate Global/);
  assert.match(html, /Winrate Per User/);
  assert.match(html, /data-admin-winrate-value="global">50\.00%<\/output>/);
  assert.match(html, /data-admin-winrate-slider="global"/);
  assert.match(html, /min="0" max="100" step="0\.01" required value="50\.00"/);
  assert.match(html, /WINRATE GLOBAL AKTIF/);
  assert.match(html, /PENGALI OTOMATIS SISTEM/);
  assert.match(html, /1,85x–1,95x/);
  assert.doesNotMatch(html, /name="payoutFactor"|data-admin-payout-factor/i);

  assert.deepEqual(calls.sort(), [
    '/api/admin/audit',
    '/api/admin/koin/overview',
    '/api/admin/koin/policies',
    '/api/admin/users'
  ].sort());
});

test('Admin Winrate screen remains a single combined Global and Per User panel', async () => {
  const context = {
    state: { adminTab: 'winrate' },
    esc: escapeHtml,
    api: async path => {
      if (path === '/api/admin/users') return { users: [], unassigned: [] };
      if (path === '/api/admin/audit') return { logs: [] };
      if (path === '/api/admin/koin/overview') {
        return {
          globalPolicy: { scope: 'GLOBAL', targetWinrate: 50, active: true, version: 1 },
          accounts: { count: 0 },
          rounds: { finished: 0 },
          policyAuditCount: 1
        };
      }
      if (path === '/api/admin/koin/policies') {
        return {
          global: [{ scope: 'GLOBAL', target_winrate_bp: 5000, version: 1, is_enabled: 1 }],
          perUser: []
        };
      }
      throw new Error('Unexpected Admin API request: ' + path);
    }
  };
  const html = await vm.runInNewContext(adminViewSource + '\nadminView()', context, { timeout: 1000 });
  assert.equal((html.match(/data-admin-panel="winrate"/g) || []).length, 1);
  assert.equal((html.match(/data-admin-tab="winrate"/g) || []).length, 2);
});
