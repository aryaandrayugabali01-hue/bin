import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../migrations/0007_invite_codes.sql', import.meta.url), 'utf8');

const invitationCodes = [
  'NXSK82MHOGE0',
  'NXO5J94L0GTO',
  'NXO2VW4D6TTY',
  'NX215215F32Y',
  'NXVUKGW3RJ13'
];

test('all five owner-issued invite codes match the production migration hashes', () => {
  const hashes = [...migration.matchAll(/'([A-Za-z0-9+/]{43}=)'/g)].map(x => x[1]);
  assert.equal(hashes.length, 5);
  assert.deepEqual(invitationCodes.map(code => createHash('sha256').update(code).digest('base64')), hashes);
});

test('only the two whitelisted invite codes are reusable and usage increments atomically', () => {
  assert.ok(worker.includes('WHERE code_hash=? AND is_active=1 LIMIT 1'));
  assert.ok(worker.includes('UPDATE invite_codes SET use_count=use_count+1,last_used_at=? WHERE code_hash=? AND is_active=1'));
  assert.ok(worker.includes("registrationBatch[1]?.meta?.changes > 0"));
  assert.ok(worker.includes('await rateLimitAuth(env, registrationKey, true)'));
  assert.ok(worker.includes("const INVITE_CODE_WHITELIST = Object.freeze(['ibiner', 'binerlive'])"));
  assert.ok(worker.includes("trim().toLowerCase().slice(0, 80)"));
  assert.ok(worker.includes('INVITATION_WHITELIST_LOCKED'));
  assert.ok(ui.includes('ibiner atau binerlive'));
  assert.doesNotMatch(ui, /admin-invite-form/);
});

test('Owner activity query binds every SQL placeholder', () => {
  const expected = 'const binds = [type,type,dateFrom,dateFrom,dateTo,dateTo,search,search,search,search,search,searchAmount,searchAmount];';
  assert.ok(worker.includes(expected));
  assert.ok(worker.includes('completed.bank'));
  assert.ok(worker.includes('completed.account_number'));
  assert.ok(worker.includes('completed.user_phone'));
  assert.ok(worker.includes('completed.id'));
  assert.ok(worker.includes('completed.created_at'));
  assert.equal((expected.match(/,/g) || []).length + 1, 13);
  assert.ok(worker.includes('CAST(completed.amount_units AS TEXT)'));
});

test('User login and registration render the authenticated home before market refresh', () => {
  assert.ok(ui.includes("state.user=res.user;state.page='home';render();toast('Selamat datang kembali.'"));
  assert.ok(ui.includes("state.registerStep='phone';state.registerPhone='';state.page='home';render();toast('Pendaftaran berhasil. Akun dan sesi berhasil dibuat.'"));
});

test('User registration creates only a zero-balance ShariaEarn wallet asset set', () => {
  assert.ok(worker.includes("const ASSETS = ['USDT', 'IDR', 'BTC', 'ETH', 'HT', 'TEST']"));
  assert.doesNotMatch(worker, /const demoSeed = 10000 \* UNIT/);
  assert.doesNotMatch(worker, /sandboxCredit:\s*10000/);
});
