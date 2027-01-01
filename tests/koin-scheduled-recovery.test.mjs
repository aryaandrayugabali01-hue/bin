import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { settleDueRounds } from '../src/koin-engine.js';

const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const config = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');

test('Worker schedules idempotent Koin due-round settlement recovery', () => {
  assert.match(engine, /export async function settleDueRounds/);
  assert.match(worker, /async scheduled\(_controller, env, ctx\)/);
  assert.match(worker, /ctx\.waitUntil\(settleDueRounds\(env\)/);
  assert.match(config, /"crons": \["\* \* \* \* \*"\]/);
});

test('scheduled settlement does no writes when no round is due', async () => {
  const queries = [];
  const batches = [];
  const DB = {
    prepare(sql) {
      return {
        sql,
        args: [],
        bind(...args) { this.args = args; return this; },
        async all() { queries.push({ sql:this.sql, args:this.args }); return { results:[] }; }
      };
    },
    async batch(statements) { batches.push(statements); return []; }
  };

  const settled = await settleDueRounds({ DB });
  assert.equal(settled, 0);
  assert.equal(queries.length, 1);
  assert.match(queries[0].sql, /WHERE status='RUNNING' AND ends_at<=\?/);
  assert.equal(batches.length, 0);
});
