import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/index.js';

const env = {
  DB: {
    prepare(sql) {
      assert.ok(sql === 'SELECT 1 AS ok' || sql.includes('system_control'));
      return { first: async () => sql.includes('system_control') ? ({ is_paused: 0 }) : ({ ok: 1 }) };
    }
  }
};

test('production health route returns database state, sandbox mode and integration gaps', async () => {
  const response = await app.fetch(new Request('https://biner.web.id/api/health'), env, {});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('X-Frame-Options'), 'DENY');
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.database, true);
  assert.equal(body.mode, 'SANDBOX_TRADING');
  assert.equal(body.realExecution, false);
  assert.equal(body.integrations.brokerExecution, 'NOT_CONFIGURED');
  assert.equal(body.integrations.depositProvider, 'NOT_CONFIGURED');
  assert.equal(body.integrations.payoutProvider, 'NOT_CONFIGURED');
});

test('public config route marks all balances and execution as sandbox-only', async () => {
  const response = await app.fetch(new Request('https://biner.web.id/api/config'), env, {});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const body = await response.json();
  assert.equal(body.app, 'Biner');
  assert.equal(body.sandbox, true);
  assert.equal(body.realExecution, false);
  assert.deepEqual(body.assets, ['USDT', 'IDR', 'BTC', 'ETH', 'HT', 'TEST']);
});
