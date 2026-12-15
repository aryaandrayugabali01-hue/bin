import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');

test('Member refresh loads only authenticated read-only Koin endpoints', () => {
  for (const endpoint of [
    "api('/api/koin/account')",
    "api('/api/koin/policy')",
    "api('/api/koin/rounds?status=all')",
    "api('/api/koin/ledger?limit=100')"
  ]) assert.ok(ui.includes(endpoint), 'missing Member endpoint: ' + endpoint);
  assert.match(ui, /koinAccount: null|koinAccount:null/);
  assert.match(ui, /koinRounds: \[\]|koinRounds:\[\]/);
  assert.match(ui, /koinLedger: \[\]|koinLedger:\[\]/);
});

test('Member views render server balance, policy state, rounds, settlements and ledger', () => {
  for (const fragment of [
    'state.koinAccount?.account',
    'state.koinPolicy?.configured',
    'state.koinRounds',
    'state.koinLedger',
    'data-koin-round-id',
    'MENANG',
    'KALAH'
  ]) assert.ok(ui.includes(fragment), 'Member view integration missing: ' + fragment);
});

test('Member Arena remains read-only until policy and provisioning are activated', () => {
  assert.match(ui, /data-koin-direction="up" disabled/);
  assert.match(ui, /data-koin-direction="down" disabled/);
  assert.doesNotMatch(ui, /api\('\/api\/koin\/rounds',\s*\{\s*method:\s*'POST'/);
  assert.match(engine, /KOIN_POLICY_NOT_CONFIGURED/);
  assert.match(engine, /KOIN_ACCOUNT_NOT_PROVISIONED/);
});
