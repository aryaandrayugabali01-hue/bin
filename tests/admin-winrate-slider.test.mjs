import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const migration = await readFile(new URL('../migrations/0029_seed_global_winrate_50.sql', import.meta.url), 'utf8');
const adminStart = APP_HTML.indexOf('async function adminView(){');
const adminEnd = APP_HTML.indexOf('async function ownerView(){', adminStart);
const admin = APP_HTML.slice(adminStart, adminEnd);
const globalForm = admin.match(/<form id="admin-koin-global-form"[\\s\\S]*?<\\/form>/)?.[0] || '';
const userForm = admin.match(/<form id="admin-koin-user-form"[\\s\\S]*?<\\/form>/)?.[0] || '';

test('Admin Global Winrate uses a 0–100 percent slider with automatic save on release', () => {
  assert.ok(globalForm, 'Global Winrate form must exist');
  assert.match(globalForm, /type="range" min="0" max="100" step="0\\.01"/);
  assert.match(globalForm, /name="targetWinrate"/);
  assert.match(globalForm, /data-admin-winrate-slider="global"/);
  assert.match(globalForm, /data-admin-winrate-value="global"/);
  assert.match(globalForm, /name="reason" value="Perubahan Winrate Global melalui slider Admin"/);
  assert.doesNotMatch(globalForm, /type="number"|<button/);
  assert.match(admin, /form\\.requestSubmit\\(\\)/);
  assert.match(admin, /: '50\\.00'/);
});

test('Per User Winrate is a separate slider scoped to an active verified Member', () => {
  assert.ok(userForm, 'Per User Winrate form must exist');
  assert.match(userForm, /data-admin-winrate-user-select/);
  assert.match(userForm, /type="range" min="0" max="100" step="0\\.01"/);
  assert.match(userForm, /data-admin-winrate-slider="user"/);
  assert.match(userForm, /name="reason" value="Perubahan Winrate Per User melalui slider Admin"/);
  assert.doesNotMatch(userForm, /type="number"|<button/);
  assert.match(admin, /user\\.status==='ACTIVE'&&Number\\(user\\.is_verified\\)===1/);
  assert.match(admin, /const userSliderDisabled=verifiedMembers\\.length\\?'':' disabled'/);
  assert.match(APP_HTML, /Member ini mengikuti Winrate Global/);
});

test('The default Global policy migration seeds 50.00% once and writes an audit event', () => {
  assert.match(migration, /'GLOBAL',NULL,1,5000,'PROBABILITY'/);
  assert.match(migration, /role IN \\('admin','owner'\\) AND status='ACTIVE'/);
  assert.match(migration, /NOT EXISTS \\([\\s\\S]*?scope='GLOBAL' AND target_user_id IS NULL/);
  assert.match(migration, /INSERT INTO koin_policy_audit/);
  assert.match(migration, /'POLICY_ENABLED'/);
  assert.match(migration, /system-default-global-winrate-50-20261215/);
  assert.match(migration, /audit\\.request_id=policy\\.request_id/);
});

test('Winrate sliders do not expose Admin payout or multiplier configuration', () => {
  assert.match(admin, /PENGALI OTOMATIS SISTEM/);
  assert.match(admin, /1,85x–1,95x/);
  assert.doesNotMatch(globalForm + userForm, /payout|multiplier/i);
});
