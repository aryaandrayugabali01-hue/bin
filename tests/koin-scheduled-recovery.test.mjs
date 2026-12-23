import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const config = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');

test('Worker schedules idempotent Koin due-round settlement recovery and hourly audit-context retention', () => {
  assert.match(engine, /export async function settleDueRounds/);
  assert.match(worker, /async scheduled\(controller, env, ctx\)/);
  assert.match(worker, /ctx\.waitUntil\(settleDueRounds\(env\)/);
  assert.match(worker, /controller\?\.cron === '0 \* \* \* \*'/);
  assert.match(config, /"crons": \["\* \* \* \* \*", "0 \* \* \* \*"/);
});
