import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');

test('Owner is provisioned only through its separate login portal in the UI', () => {
  assert.doesNotMatch(APP_HTML, /Owner Initialization/);
  assert.doesNotMatch(APP_HTML, /owner-form/);
  assert.match(APP_HTML, /\/api\/owner\/login/);
  assert.match(worker, /biner_owner_session/);
  assert.match(worker, /OWNER_CREDENTIAL_CONFIGURATION_REQUIRED/);
  assert.match(worker, /OWNER_USERNAME dan OWNER_PASSWORD wajib dikonfigurasi/);
  assert.doesNotMatch(worker, /ensureOwnerControlUser\(env, username, email\)/);
});
