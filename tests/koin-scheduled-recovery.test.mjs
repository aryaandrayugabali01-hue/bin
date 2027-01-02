import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import worker from '../src/index.js';

const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const workerSource = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const config = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');

async function scheduledRecovery(env) {
  let pending;
  await worker.scheduled({}, env, {
    waitUntil(promise) { pending = promise; }
  });
  assert.ok(pending, 'scheduled handler must register its recovery promise with waitUntil');
  return pending;
}

test('Worker schedules Koin due-round recovery and exposes failures to Cron', () => {
  assert.match(engine, /export async function settleDueRounds/);
  assert.match(workerSource, /async scheduled\(_controller, env, ctx\)/);
  assert.match(workerSource, /ctx\.waitUntil\(settleDueRounds\(env\)\.catch/);
  assert.match(workerSource, /throw error;/);
  assert.match(config, /"crons": \["\* \* \* \* \*"/);
});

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
  await assert.rejects(scheduledRecovery(env), error => error === expected);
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
  await assert.doesNotReject(scheduledRecovery(env));
});
