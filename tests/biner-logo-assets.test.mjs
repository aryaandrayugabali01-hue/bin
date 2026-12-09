import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';
import {
  PUBLIC_HEADER_HTML,
  PUBLIC_FOOTER_HTML,
  BINER_BRAND_DARK_HTML,
  BINER_BRAND_LIGHT_HTML,
  PUBLIC_SHELL_CSS
} from '../src/public-shell.js';
import { STATIC_ASSETS_BRAND } from '../src/static-assets-brand.js';

const names = [
  'biner-favicon.webp',
  'biner-logo-dark.webp',
  'biner-logo-light.webp',
  'biner-logo-dark-wide.webp',
  'biner-logo-light-wide.webp'
];

test('five BINER WebP assets are stored and served identically by the Worker', async () => {
  for (const name of names) {
    const path = '/brand/' + name;
    const stored = await readFile(new URL('../public' + path, import.meta.url));
    const entry = STATIC_ASSETS_BRAND[path];
    assert.ok(entry, name + ' is registered');
    const served = Buffer.from(entry.data, 'base64');
    assert.deepEqual(served, stored, name + ' Worker asset matches public file');
    assert.equal(entry.type, 'image/webp', name + ' uses WebP');
  }
});

test('dashboard header uses the dark BINER wordmark on its dark navy surface', () => {
  assert.ok(APP_HTML.includes('class="nx-brand-lockup nx-brand-lockup-dark" src="/brand/biner-logo-dark-wide.webp?v=20261209-06"'));
  assert.ok(APP_HTML.includes('/brand/biner-logo-dark-wide.webp?v=20261209-06'));
  assert.match(APP_HTML, /href="\/brand\/biner-favicon\.webp"/);
  assert.match(APP_HTML, /src="\/brand\/biner-favicon\.webp"/);
  assert.ok(APP_HTML.includes('object-fit:cover;object-position:center'));
  assert.doesNotMatch(APP_HTML, /\/biner-wordmark(?:-dark)?\.svg|\/biner-mark\.svg|href="\/favicon\.svg"/);
});

test('public header and footer use the dark BINER wordmark', () => {
  assert.ok(PUBLIC_HEADER_HTML.includes(BINER_BRAND_DARK_HTML));
  assert.ok(PUBLIC_FOOTER_HTML.includes(BINER_BRAND_DARK_HTML));
  assert.ok(BINER_BRAND_DARK_HTML.includes('/brand/biner-logo-dark-wide.webp?v=20261209-06'));
  assert.ok(PUBLIC_SHELL_CSS.includes('.nx-brand-lockup-dark{object-fit:contain;object-position:center;background:transparent;border-radius:0}'));
  assert.equal(PUBLIC_HEADER_HTML.includes('/brand/biner-logo-light-wide.webp'), false);
  assert.equal(PUBLIC_FOOTER_HTML.includes('/brand/biner-logo-light-wide.webp'), false);
});

test('white authentication card uses the light BINER wordmark', () => {
  assert.ok(BINER_BRAND_LIGHT_HTML.includes('/brand/biner-logo-light-wide.webp?v=20261209-06'));
  assert.ok(APP_HTML.includes('/brand/biner-logo-light-wide.webp?v=20261209-06'));
  assert.match(BINER_BRAND_LIGHT_HTML, /alt="BINER, One Decision, Maximum Potential"/);
  assert.notEqual(BINER_BRAND_DARK_HTML, BINER_BRAND_LIGHT_HTML);
});
