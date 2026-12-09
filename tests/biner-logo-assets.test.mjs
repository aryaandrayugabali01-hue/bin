import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';
import { PUBLIC_HEADER_HTML, PUBLIC_FOOTER_HTML, PUBLIC_BRAND_HTML } from '../src/public-shell.js';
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
    assert.equal(stored.subarray(0, 4).toString('ascii'), 'RIFF', name + ' RIFF header');
    assert.equal(stored.subarray(8, 12).toString('ascii'), 'WEBP', name + ' WebP marker');
    assert.ok(stored.byteLength < 20_000, name + ' should remain optimized');
    assert.deepEqual(stored, served, name + ' public and Worker payload must match');
    assert.equal(entry.type, 'image/webp');
  }
});

test('app, login, and loading screens use the new BINER brand assets', () => {
  assert.match(APP_HTML, /href="\/brand\/biner-favicon\.webp"/);
  assert.match(APP_HTML, /src="\/brand\/biner-favicon\.webp"/);
  assert.match(APP_HTML, /class="nx-brand-lockup" src="\/brand\/biner-logo-light-wide\.webp\?v=20261209-05" alt="BINER, One Decision, Maximum Potential"/);
  assert.ok(APP_HTML.includes('object-fit:cover;object-position:center'));
  assert.doesNotMatch(APP_HTML, /\/biner-wordmark(?:-dark)?\.svg|\/biner-mark\.svg|href="\/favicon\.svg"/);
});

test('public header and footer use the same local BINER logo', () => {
  assert.ok(PUBLIC_HEADER_HTML.includes(PUBLIC_BRAND_HTML));
  assert.ok(PUBLIC_FOOTER_HTML.includes(PUBLIC_BRAND_HTML));
  assert.ok(PUBLIC_BRAND_HTML.includes('/brand/biner-logo-light-wide.webp?v=20261209-05'));
  assert.match(PUBLIC_BRAND_HTML, /alt="BINER, One Decision, Maximum Potential"/);
  assert.equal(PUBLIC_BRAND_HTML.includes('/brand/biner-favicon.webp'),false);
});
