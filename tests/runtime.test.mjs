import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import app from '../src/index.js';

const completeSecrets = Object.freeze({
  ADMIN_USERNAME: 'test-admin',
  ADMIN_PASSWORD: 'test-admin-password',
  GOOGLE_CLIENT_ID: 'test-google-client-id',
  GOOGLE_CLIENT_SECRET: 'test-google-client-secret',
  OWNER_USERNAME: 'test-owner',
  OWNER_PASSWORD: 'test-owner-password'
});

function makeEnv({
  databaseAvailable = true,
  koinTableCount = 8,
  activeGlobalPolicy = 1,
  secrets = {}
} = {}) {
  return {
    ...completeSecrets,
    ...secrets,
    DB: {
      prepare(sql) {
        return {
          first: async () => {
            if (sql === 'SELECT 1 AS ok') {
              if (!databaseAvailable) throw new Error('D1 unavailable');
              return { ok: 1 };
            }
            if (sql.includes('sqlite_master')) return { koin_table_count: koinTableCount };
            if (sql.includes('FROM koin_policy_versions')) return { active_global_policy: activeGlobalPolicy };
            if (sql.includes('system_control')) {
              return { is_paused: 0, koin_table_count: 0, active_global_policy: 0 };
            }
            throw new Error('Unexpected SQL in runtime test: ' + sql);
          }
        };
      }
    }
  };
}

test('health route validates D1, Koin schema, active policy and configured secrets', async () => {
  const response = await app.fetch(
    new Request('https://biner.my.id/api/health'),
    makeEnv(),
    {}
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('X-Frame-Options'), 'DENY');

  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.database, true);
  assert.equal(body.secrets, 'CONFIGURED');
  assert.equal(body.mode, 'KOIN_BACKEND');
  assert.equal(body.koinEngine, 'READY');
  assert.equal(body.adminWinrate, 'CONFIGURED');
  assert.equal(body.realExecution, false);
  assert.equal(body.legacyFeatures, 'DISABLED');
  assert.equal(JSON.stringify(body).includes('test-owner-password'), false);
});

test('health route returns 503 when an Owner credential pair is incomplete', async () => {
  const response = await app.fetch(
    new Request('https://biner.my.id/api/health'),
    makeEnv({ secrets: { OWNER_PASSWORD: '' } }),
    {}
  );
  assert.equal(response.status, 503);

  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.database, true);
  assert.equal(body.secrets, 'INCOMPLETE');
  assert.equal(JSON.stringify(body).includes('OWNER_PASSWORD'), false);
});

test('health route returns 503 when D1 connectivity fails', async () => {
  const response = await app.fetch(
    new Request('https://biner.my.id/api/health'),
    makeEnv({ databaseAvailable: false }),
    {}
  );
  assert.equal(response.status, 503);

  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(body.database, false);
});

test('health route remains not-ready when Koin tables or the active Global policy are absent', async () => {
  for (const options of [
    { koinTableCount: 7, activeGlobalPolicy: 1 },
    { koinTableCount: 8, activeGlobalPolicy: 0 }
  ]) {
    const response = await app.fetch(
      new Request('https://biner.my.id/api/health'),
      makeEnv(options),
      {}
    );
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.ok, false);
  }
});

test('settlement Cron configuration and scheduled handler remain connected', async () => {
  const [wrangler, source] = await Promise.all([
    readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'),
    readFile(new URL('../src/index.js', import.meta.url), 'utf8')
  ]);
  assert.match(wrangler, /"triggers"\s*:\s*\{\s*"crons"\s*:\s*\["\* \* \* \* \*"\]\s*\}/);
  assert.match(source, /async scheduled\(_controller, env, ctx\)/);
  assert.match(source, /ctx\.waitUntil\(settleDueRounds\(env\)/);
});

test('public config exposes approved Koin limits and keeps rounds disabled until backend completion', async () => {
  const response = await app.fetch(
    new Request('https://biner.my.id/api/config'),
    makeEnv({ koinTableCount: 0, activeGlobalPolicy: 0 }),
    {}
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const body = await response.json();
  assert.equal(body.app, 'BINER Member v1.1');
  assert.equal(body.mode, 'KOIN_PREVIEW');
  assert.equal(body.realExecution, false);
  assert.equal(body.legacyFeatures, 'DISABLED');
  assert.equal(body.koin.initialProvisioning, 0);
  assert.equal(body.koin.provisioning, 'ADMIN_MANUAL');
  assert.equal(body.koin.precision, 2);
  assert.equal(body.koin.minimumPerRound, 100);
  assert.equal(body.koin.maximumPerRound, 50000);
  assert.deepEqual(body.rounds.durationsSeconds, [15, 30, 45, 60, 300]);
  assert.equal(body.rounds.enabled, false);
  assert.equal(body.adminWinrate.global, 'NOT_CONFIGURED');
});
