import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

const browserScript = APP_HTML.match(/<script>([\\s\\S]*?)<\\/script>/)?.[1] || '';

test('public and auth render paths do not call a missing hero carousel controller', () => {
  assert.doesNotMatch(browserScript, /\\bstopHeroCarousel\\s*\\(/);
});
