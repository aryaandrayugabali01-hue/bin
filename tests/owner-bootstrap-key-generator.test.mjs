import assert from 'node:assert/strict';
import test from 'node:test';
import { generateOwnerBootstrapKey } from '../scripts/generate-owner-bootstrap-key.mjs';

test('Owner bootstrap key generator returns exactly 32 bytes as 64 lowercase hex characters', () => {
  const key = generateOwnerBootstrapKey();
  assert.match(key, /^[a-f0-9]{64}$/);
  assert.equal(Buffer.from(key, 'hex').byteLength, 32);
});

test('Owner bootstrap key generator produces independent outputs across repeated calls', () => {
  const generated = Array.from({ length: 128 }, () => generateOwnerBootstrapKey());
  assert.equal(new Set(generated).size, generated.length);
  for (const key of generated) assert.match(key, /^[a-f0-9]{64}$/);
});
