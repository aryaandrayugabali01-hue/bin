import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/index.js';
import { webcrypto } from 'node:crypto';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const MAX_CALLBACK_BYTES = 65536;
const env = {
  DB: {
    prepare() {
      throw new Error('Oversized or dashboard-test Dipay callbacks must not access D1.');
    }
  }
};

function callbackRequest(body, headers = {}) {
  return new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body,
    duplex: 'half'
  });
}

test('Dipay callback rejects a declared oversized raw body before reading it', async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{}'));
    },
    cancel() {
      cancelled = true;
    }
  });
  const response = await app.fetch(callbackRequest(stream, {
    'Content-Length': String(MAX_CALLBACK_BYTES + 1)
  }), env, {});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, 'DIPAY_INVALID_CALLBACK');
  assert.equal(cancelled, true);
});

test('Dipay callback cancels a streamed raw body as soon as it exceeds 64 KiB', async () => {
  let chunk = 0;
  let cancelled = false;
  const stream = new ReadableStream({
    pull(controller) {
      if (chunk === 0) {
        chunk++;
        controller.enqueue(new Uint8Array(MAX_CALLBACK_BYTES));
        return;
      }
      if (chunk === 1) {
        chunk++;
        controller.enqueue(new Uint8Array(1));
        return;
      }
      controller.close();
    },
    cancel() {
      cancelled = true;
    }
  });
  const response = await app.fetch(callbackRequest(stream), env, {});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, 'DIPAY_INVALID_CALLBACK');
  assert.equal(cancelled, true);
});

test('Dipay callback still acknowledges an in-limit dashboard test event without D1 access', async () => {
  const response = await app.fetch(callbackRequest(JSON.stringify({ event: 'test' })), env, {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, received: true, event: 'test' });
});
