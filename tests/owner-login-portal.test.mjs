import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');

test('Owner login remains separate while first-time provisioning requires Member bootstrap', () => {
  assert.doesNotMatch(APP_HTML, /Owner Initialization/);
  assert.doesNotMatch(APP_HTML, /owner-form/);
  assert.match(APP_HTML, /\/api\/owner\/login/);
  assert.match(worker, /biner_owner_session/);
  assert.match(worker, /OWNER_BOOTSTRAP_REQUIRED/);
  assert.match(worker, /isValidBootstrapKeyFormat\(env\.BINER_BOOTSTRAP_KEY\)/);
  assert.doesNotMatch(worker, /OWNER_LOGIN_SEPARATE/);
});
