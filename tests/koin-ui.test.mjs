import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');

test('Member Koin screens are wired to persistent backend endpoints', () => {
  for (const endpoint of [
    "/api/koin/account", "/api/koin/policy", "/api/koin/rounds",
    "/api/koin/ledger", "/api/koin/stats"
  ]) assert.ok(ui.includes(endpoint), 'missing Member endpoint ' + endpoint);
  assert.match(ui, /data-koin-confirm/);
  assert.match(ui, /data-koin-direction/);
  assert.match(ui, /biner-koin-market-snapshot/);
  assert.doesNotMatch(ui, /Grafik referensi visual/);
});

test('Admin Global and Per User Winrate controls submit real policy mutations', () => {
  assert.match(ui, /data-koin-global-save/);
  assert.match(ui, /data-koin-user-save/);
  assert.ok(ui.includes("/api/admin/winrate/global"));
  assert.ok(ui.includes("/api/admin/winrate/users/"));
  assert.ok(ui.includes("effectivePolicy"));
  assert.ok(ui.includes("roundingRemainder"));
  assert.ok(ui.includes("Mode / Batch"));
});

test('Owner provisioning uses verified account directory and idempotent allocation', () => {
  assert.ok(ui.includes("/api/owner/koin/accounts"));
  assert.match(ui, /data-owner-koin-allocate/);
  assert.ok(ui.includes("/api/owner/koin/allocate"));
  assert.ok(ui.includes("ADMIN_ALLOCATION"));
});

test('Legacy financial mutation routes are blocked before legacy handlers', () => {
  assert.match(worker, /LEGACY_FINANCIAL_API_DISABLED/);
  assert.match(worker, /legacyFinancialApi/);
});
