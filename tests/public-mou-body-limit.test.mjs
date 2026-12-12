import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const MAX_PUBLIC_MOU_BODY_BYTES = 700 * 1024;
const MOU_URL = 'https://biner.my.id/api/public/mous/00000000-0000-4000-8000-000000000000/sign';
const env = {
  DB: {
    prepare() {
      throw new Error('MOU body validation must reject before accessing D1 in these tests.');
    }
  }
};

async function submit(body, headers = { 'Content-Type': 'application/json' }) {
  const request = new Request(MOU_URL, { method: 'POST', headers, body });
  return app.fetch(request, env, {});
}

test('public MOU signing rejects an oversized streamed JSON body before D1 access', async () => {
  const body = JSON.stringify({
    signatureDataUrl: 'x'.repeat(100),
    padding: 'x'.repeat(MAX_PUBLIC_MOU_BODY_BYTES)
  });
  assert.ok(Buffer.byteLength(body) > MAX_PUBLIC_MOU_BODY_BYTES);
  const response = await submit(body);
  assert.equal(response.status, 413);
  const payload = await response.json();
  assert.equal(payload.error.code, 'PAYLOAD_TOO_LARGE');
});

test('public MOU signing rejects a declared oversized body before reading its payload', async () => {
  const response = await submit('{}', {
    'Content-Type': 'application/json',
    'Content-Length': String(MAX_PUBLIC_MOU_BODY_BYTES + 1)
  });
  assert.equal(response.status, 413);
  const payload = await response.json();
  assert.equal(payload.error.code, 'PAYLOAD_TOO_LARGE');
});

test('public MOU signing still parses an in-limit JSON body and validates the signature field', async () => {
  const response = await submit(JSON.stringify({ signatureDataUrl: 'x'.repeat(100) }));
  assert.equal(response.status, 400);
  const payload = await response.json();
  assert.equal(payload.error.code, 'INVALID_MOU_SIGNATURE');
});

test('public MOU signing preserves the malformed JSON 400 response', async () => {
  const response = await submit('{');
  assert.equal(response.status, 400);
  const payload = await response.json();
  assert.equal(payload.error.code, 'REQUEST_FAILED');
});
