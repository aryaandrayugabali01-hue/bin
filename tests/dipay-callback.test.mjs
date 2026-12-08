import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/index.js';

const env = {
  DB: {
    prepare() {
      throw new Error('Dipay callback guard must not access the database before signature verification is configured.');
    }
  }
};

test('Dipay callback is fail-closed and cannot change balances while provider verification is unknown', async () => {
  const response = await app.fetch(new Request('https://biner.premiumdigital-id.workers.dev/api/dipay/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'payment.paid',
      data: { reference: 'ATTACKER-CONTROLLED', amount: 999999999, status: 'paid' }
    })
  }), env, {});

  assert.equal(response.status, 503);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'DIPAY_CALLBACK_NOT_CONFIGURED');
  assert.match(body.error.message, /Tidak ada saldo yang diubah/);
});

test('Dipay callback rejects non-POST methods', async () => {
  const response = await app.fetch(new Request('https://biner.premiumdigital-id.workers.dev/api/dipay/callback', {
    method: 'GET'
  }), env, {});

  assert.equal(response.status, 405);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.error.code, 'METHOD_NOT_ALLOWED');
});

test('Dipay connectivity test event is acknowledged without changing balances', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'test' })
  }), env, {});

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.received, true);
  assert.equal(body.event, 'test');
});
