import assert from 'node:assert/strict';
import test from 'node:test';
import { runPostDeploySmoke } from '../scripts/post-deploy-smoke.mjs';

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function healthyConfig() {
  return {
    koin: {
      closedLoop: true,
      initialProvisioning: 0,
      provisioning: 'ADMIN_MANUAL',
      maximumPerRound: 50000,
      topUp: 'DISABLED'
    },
    payout: {
      minimumTotalMultiplier: 1.85,
      maximumTotalMultiplier: 1.95,
      step: 0.01,
      includesStake: true,
      adminConfigurable: false
    }
  };
}

test('post-deploy smoke accepts public, health, approved Koin contract and unauthenticated boundaries', async () => {
  const fetchImpl = async input => {
    const path = new URL(input).pathname;
    if (path === '/') return new Response('<!doctype html>', { status: 200 });
    if (path === '/api/health') {
      return jsonResponse({
        ok: true,
        service: 'BINER',
        database: true,
        realExecution: false,
        legacyFeatures: 'DISABLED'
      });
    }
    if (path === '/api/config') return jsonResponse(healthyConfig());
    if (path === '/api/auth/me') {
      return jsonResponse({ error: { code: 'UNAUTHENTICATED' } }, 401);
    }
    throw new Error('Unexpected route: ' + path);
  };

  const result = await runPostDeploySmoke({ fetchImpl, timeoutMs: 1000 });
  assert.equal(result.ok, true);
  assert.equal(result.checks.length, 4);
  assert.equal(result.checks[2].koinCap, 50000);
});

test('post-deploy smoke treats an explicit GLOBAL pause as a fail-closed service state', async () => {
  const paused = jsonResponse({ error: { code: 'SYSTEM_PAUSED' } }, 503);
  const fetchImpl = async input => {
    const path = new URL(input).pathname;
    if (path === '/') return new Response('<!doctype html>', { status: 200 });
    return paused;
  };
  const result = await runPostDeploySmoke({ fetchImpl, timeoutMs: 1000 });
  assert.equal(result.ok, true);
  assert.equal(result.checks.filter(check => check.expected === 'SYSTEM_PAUSED').length, 3);
});

test('post-deploy smoke rejects an obsolete Koin stake cap', async () => {
  const fetchImpl = async input => {
    const path = new URL(input).pathname;
    if (path === '/') return new Response('<!doctype html>', { status: 200 });
    if (path === '/api/health') {
      return jsonResponse({ ok: true, service: 'BINER', database: true, realExecution: false, legacyFeatures: 'DISABLED' });
    }
    if (path === '/api/config') {
      const config = healthyConfig();
      config.koin.maximumPerRound = 100000;
      return jsonResponse(config);
    }
    return jsonResponse({ error: { code: 'UNAUTHENTICATED' } }, 401);
  };
  await assert.rejects(runPostDeploySmoke({ fetchImpl, timeoutMs: 1000 }), /Koin configuration/);
});

test('post-deploy smoke rejects an authenticated response without a session cookie', async () => {
  const fetchImpl = async input => {
    const path = new URL(input).pathname;
    if (path === '/') return new Response('<!doctype html>', { status: 200 });
    if (path === '/api/health') {
      return jsonResponse({ ok: true, service: 'BINER', database: true, realExecution: false, legacyFeatures: 'DISABLED' });
    }
    if (path === '/api/config') return jsonResponse(healthyConfig());
    return jsonResponse({ ok: true, user: { role: 'admin' } }, 200);
  };
  await assert.rejects(runPostDeploySmoke({ fetchImpl, timeoutMs: 1000 }), /fail closed with HTTP 401/);
});

test('post-deploy smoke rejects a broken public route', async () => {
  const fetchImpl = async () => new Response('not found', { status: 404 });
  await assert.rejects(runPostDeploySmoke({ fetchImpl, timeoutMs: 1000 }), /Public home route/);
});
