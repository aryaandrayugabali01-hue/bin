import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const migration = await readFile(new URL('../migrations/0029_global_winrate_requires_explicit_admin_configuration.sql', import.meta.url), 'utf8');
const globalSeedMigration = await readFile(new URL('../migrations/0031_seed_global_winrate_50.sql', import.meta.url), 'utf8');
const adminStart = APP_HTML.indexOf('async function adminView(){');
const adminEnd = APP_HTML.indexOf('async function ownerView(){', adminStart);
const admin = APP_HTML.slice(adminStart, adminEnd);
const globalForm = admin.match(/<form id="admin-koin-global-form"[\s\S]*?<\/form>/)?.[0] || '';
const userForm = admin.match(/<form id="admin-koin-user-form"[\s\S]*?<\/form>/)?.[0] || '';

test('Admin Global Winrate uses a 0–100 percent slider with automatic save on release', () => {
  assert.ok(globalForm, 'Global Winrate form must exist');
  assert.match(globalForm, /type="range" min="0" max="100" step="0\.01"/);
  assert.match(globalForm, /name="targetWinrate"/);
  assert.match(globalForm, /data-admin-winrate-slider="global"/);
  assert.match(globalForm, /data-admin-winrate-value="global"/);
  assert.match(globalForm, /name="reason" value="Perubahan Winrate Global melalui slider Admin"/);
  assert.doesNotMatch(globalForm, /type="number"|<button/);
  assert.match(APP_HTML, /form\.requestSubmit\(\)/);
  assert.match(admin, /globalValueDisplay/);
  assert.match(admin, /globalNeedsExplicitSet/);
  assert.match(admin, /data-unconfigured=/);
});

test('Per User Winrate is a separate slider scoped to an active verified Member', () => {
  assert.ok(userForm, 'Per User Winrate form must exist');
  assert.match(admin, /data-admin-winrate-user-select/);
  assert.match(userForm, /type="range" min="0" max="100" step="0\.01"/);
  assert.match(userForm, /data-admin-winrate-slider="user"/);
  assert.match(userForm, /name="reason" value="Perubahan Winrate Per User melalui slider Admin"/);
  assert.doesNotMatch(userForm, /type="number"|<button/);
  assert.match(admin, /user\.status==='ACTIVE'&&Number\(user\.is_verified\)===1/);
  assert.match(admin, /const userSliderDisabled=verifiedMembers\.length&&currentGlobal&&currentGlobal\.active\?'':' disabled'/);
  assert.match(APP_HTML, /Member ini mengikuti Winrate Global/);
});

test('Global Winrate seeds 50.00% after the first active Admin and keeps the missing-policy UI fail-closed', () => {
  assert.match(migration, /Preserve migration slot 0029/i);
  assert.match(migration, /SELECT 1;/);
  assert.doesNotMatch(migration, /INSERT\s+INTO\s+koin_policy_versions/i);
  assert.doesNotMatch(migration, /INSERT\s+INTO\s+koin_policy_audit/i);

  assert.match(globalSeedMigration, /INSERT\s+INTO\s+koin_policy_versions/i);
  assert.match(globalSeedMigration, /5000,'PROBABILITY'/);
  assert.match(globalSeedMigration, /WHERE role='admin' AND status='ACTIVE'/);
  assert.match(globalSeedMigration, /INSERT\s+INTO\s+koin_policy_audit/i);
  assert.match(globalSeedMigration, /'POLICY_ENABLED'/);

  assert.match(admin, /globalValue=currentGlobal&&currentGlobal\.targetWinrate/);
  assert.match(admin, /globalNeedsExplicitSet=\!\(currentGlobal&&currentGlobal\.active\)/);
  assert.match(admin, /Belum dikonfigurasi/);
  assert.doesNotMatch(admin, /default awal 50\.00%|Default Winrate Global adalah 50\.00%/);
});

test('Per User slider waits until a Global policy is active', () => {
  assert.match(admin, /userSliderDisabled=verifiedMembers\.length&&currentGlobal&&currentGlobal\.active/);
  assert.match(admin, /Winrate Per User tersedia setelah Winrate Global aktif/);
});

test('An unconfigured Global slider saves on the range change event without pointer-only handling', () => {
  assert.equal(APP_HTML.includes('pendingInitialWinrateSlider'), false);
  const sliderMarker = APP_HTML.indexOf("const slider=e.target.closest('[data-admin-winrate-slider]')");
  const inputStart = APP_HTML.lastIndexOf("document.addEventListener('input',e=>{", sliderMarker);
  const inputEnd = APP_HTML.indexOf("document.addEventListener('change',e=>{", sliderMarker);
  assert.ok(inputStart >= 0 && inputEnd > inputStart, 'Winrate input handler must exist');
  const inputHandler = APP_HTML.slice(inputStart, inputEnd);
  assert.equal(inputHandler.includes('dataset.unconfigured'), false, 'typing/dragging must not clear the first-policy state before submit');
  const memberMarker = APP_HTML.indexOf("const memberSelect=e.target.closest('[data-admin-winrate-user-select]')");
  const changeStart = APP_HTML.lastIndexOf("document.addEventListener('change',e=>{", memberMarker);
  const changeEnd = APP_HTML.indexOf('async function pollUserNotifications()', changeStart);
  assert.ok(changeStart >= 0 && changeEnd > changeStart, 'Winrate change handler must exist');
  const changeHandler = APP_HTML.slice(changeStart, changeEnd);
  assert.ok(changeHandler.includes("const slider=e.target.closest('[data-admin-winrate-slider]')"));
  assert.ok(changeHandler.includes('form.requestSubmit()'), 'committed range changes must submit the form for pointer and keyboard input');
});

test('Winrate sliders do not expose Admin payout or multiplier configuration', () => {
  assert.match(admin, /PENGALI OTOMATIS SISTEM/);
  assert.match(admin, /1,85x–1,95x/);
  assert.doesNotMatch(globalForm + userForm, /payout|multiplier/i);
});
