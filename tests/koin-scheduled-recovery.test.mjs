import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const workerSource = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const config = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');

test('Worker awaits Koin due-round recovery and exposes failures to Cron', () => {
  assert.match(engine, /export async function settleDueRounds/);
  const scheduled = workerSource.match(/async scheduled\(_controller, env\)\s*\{([\s\S]*?)\n  \},\n  async fetch/);
  assert.ok(scheduled, 'Worker must expose the two-argument scheduled handler');
  assert.match(scheduled[1], /await settleDueRounds\(env\);/);
  assert.match(scheduled[1], /catch\s*\(error\)/);
  assert.match(scheduled[1], /throw error;/);
  assert.doesNotMatch(scheduled[1], /waitUntil/);
  assert.match(config, /"crons": \["\* \* \* \* \*"/);
});

import worker from '../src/index.js';

test('scheduled recovery propagates a D1 read failure to the Cron invocation', async () => {
  const expected = new Error('Synthetic D1 recovery scan failure');
  const env = {
    DB: {
      prepare() {
        return {
          bind() { return this; },
          async all() { throw expected; }
        };
      }
    }
  };
  await assert.rejects(worker.scheduled({}, env), error => error === expected);
});

test('scheduled recovery completes when no due rounds are returned', async () => {
  const env = {
    DB: {
      prepare() {
        return {
          bind() { return this; },
          async all() { return { results: [] }; }
        };
      }
    }
  };
  await assert.doesNotReject(worker.scheduled({}, env));
});
