import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const config = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');

test('Worker awaits Koin due-round recovery and exposes failures to Cron', () => {
  assert.match(engine, /export async function settleDueRounds/);
  const scheduled = worker.match(/async scheduled\(_controller, env\)\s*\{([\s\S]*?)\n  \},\n  async fetch/);
  assert.ok(scheduled, 'Worker must expose the two-argument scheduled handler');
  assert.match(scheduled[1], /await settleDueRounds\(env\);/);
  assert.match(scheduled[1], /catch\s*\(error\)/);
  assert.match(scheduled[1], /throw error;/);
  assert.doesNotMatch(scheduled[1], /waitUntil/);
  assert.match(config, /"crons": \["\* \* \* \* \*"/);
});
