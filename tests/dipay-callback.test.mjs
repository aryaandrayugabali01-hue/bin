import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/index.js';

const guardedEnv = {
  BINER_LEGACY_FEATURES: 'enabled',
  DB: {
    prepare() {
      throw new Error('Dipay callback must verify the HMAC before any database access.');
    }
  }
};

test('Dipay paid callback fails closed when the mode-specific API key is missing', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'invoice.paid',
      id: 'INV-TEST-1001',
      ref: 'BNR-TEST-1001',
      amount: 2000000,
      total: 2000123,
      status: 'paid',
      sandbox: false
    })
  }), guardedEnv, {});

  assert.equal(response.status, 503);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'DIPAY_CREDENTIALS_MISSING');
});

test('Dipay callback rejects an omitted sandbox flag before database access', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'invoice.paid',
      id: 'INV-TEST-1002',
      ref: 'BNR-TEST-1002',
      amount: 2000000,
      total: 2000123,
      status: 'paid'
    })
  }), guardedEnv, {});

  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'DIPAY_SANDBOX_FLAG_MISSING');
});

test('Dipay callback rejects an invalid HMAC before accessing invoice records', async () => {
  const env = { ...guardedEnv, DIPAY_API_KEY: 'dp_testkey123' };
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Dipay-Signature': '0'.repeat(64)
    },
    body: JSON.stringify({
      event: 'invoice.paid',
      id: 'INV-TEST-1003',
      ref: 'BNR-TEST-1003',
      amount: 2000000,
      total: 2000123,
      status: 'paid',
      sandbox: false
    })
  }), env, {});

  assert.equal(response.status, 401);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'DIPAY_SIGNATURE_INVALID');
});

test('Dipay callback rejects non-POST methods', async () => {
  const response = await app.fetch(new Request('https://biner.premiumdigital-id.workers.dev/api/dipay/callback', {
    method: 'GET'
  }), guardedEnv, {});

  assert.equal(response.status, 405);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'METHOD_NOT_ALLOWED');
});

test('Dipay dashboard connectivity test is acknowledged without database changes', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'test' })
  }), guardedEnv, {});

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.received, true);
  assert.equal(body.event, 'test');
});
