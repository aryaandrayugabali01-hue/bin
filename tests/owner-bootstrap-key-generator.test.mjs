import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { generateOwnerBootstrapKey } from '../scripts/generate-owner-bootstrap-key.mjs';

const generatorSource = await readFile(new URL('../scripts/generate-owner-bootstrap-key.mjs', import.meta.url), 'utf8');

test('Owner bootstrap key generator uses Node crypto CSPRNG rather than Math.random', () => {
  assert.ok(generatorSource.includes("import { randomBytes } from 'node:crypto'"));
  assert.ok(generatorSource.includes("return randomBytes(32).toString('hex');"));
  assert.equal(generatorSource.includes('Math.random'), false);
});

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
