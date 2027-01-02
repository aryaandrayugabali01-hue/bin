import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

const browserScript = APP_HTML.match(/<script>([\\s\\S]*?)<\\/script>/)?.[1] || '';

test('BINER boot splash uses a logo-only breathing fade', () => {
  assert.ok(APP_HTML.includes('nx-boot-breathe'), 'logo breathing animation must be present');
  assert.ok(APP_HTML.includes('class="nx-boot-logo"'), 'official BINER logo must be present');
  assert.ok(!APP_HTML.includes('MEMUAT BINER'), 'logo-only loader must not render a caption');
  assert.ok(browserScript.includes('BOOT_SPLASH_MIN_VISIBLE_MS=1200'), 'loader must remain visible long enough for the logo fade');
  assert.ok(browserScript.includes(',$$=(s,r=document)'), 'browser query-all helper must be declared correctly');
  assert.ok(!APP_HTML.includes('nx-boot-loader'), 'rotating SVG loader must be removed');
  assert.ok(!APP_HTML.includes('nx-boot-spin'), 'rotating keyframes must be removed');
  assert.ok(!browserScript.includes('stopHeroCarousel'), 'removed hero carousel controller must not be called during render');
});

test('browser runtime receives a serialized market catalog', () => {
  assert.ok(browserScript.includes('const MEMBER_MARKET_SYMBOLS = Object.freeze(['));
  assert.ok(!/\\bIMMUTABLE_INSTRUMENTS\\b/.test(browserScript),
    'Worker-only catalog import must not leak as an undefined browser global');
  assert.ok(browserScript.includes('XAGUSD') && browserScript.includes('LTCUSD'),
    'serialized market master must include the first and last canonical symbols');
});

test('generated inline browser runtime is syntactically valid', () => {
  assert.ok(browserScript.length > 1000, 'main browser runtime must be present');
  assert.doesNotThrow(() => new Function(browserScript));
});
