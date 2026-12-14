import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const policy = await readFile(new URL('../src/winrate-service.js', import.meta.url), 'utf8');

test('Admin Winrate routes are nested behind the authenticated Admin role guard', () => {
  const guard = worker.indexOf("if (path.startsWith('/api/admin/') || path.startsWith('/api/owner/'))");
  const end = worker.indexOf("if (path === '/api/admin/users' && method === 'GET')", guard);
  assert.ok(guard >= 0 && end > guard);
  const adminRoutes = worker.slice(guard, end);
  for (const route of [
    "path === '/api/admin/winrate/policies'",
    "path === '/api/admin/winrate/global'",
    "path === '/api/admin/winrate/user'"
  ]) assert.ok(adminRoutes.includes(route), 'missing guarded endpoint ' + route);
  assert.ok(adminRoutes.indexOf("requireRole(user, path.startsWith('/api/admin/') ? ['admin'] : ['owner'])") < adminRoutes.indexOf("path === '/api/admin/winrate/policies'"));
});

test('Global Winrate API accepts only the documented probability mode until quota rounding is finalized', () => {
  assert.match(policy, /mode === 'BATCH_QUOTA'[\s\S]*?BATCH_QUOTA_NOT_READY/);
  assert.match(policy, /mode !== 'PROBABILITY'/);
  assert.match(policy, /targetWinratePercent: percent/);
  assert.match(policy, /policyState: state/);
  assert.match(policy, /GLOBAL_PAUSED/);
});

test('Per User override is resolved only under an active Global policy', () => {
  const start = policy.indexOf('export async function getEffectiveWinratePolicy');
  const end = policy.indexOf('export async function setGlobalWinratePolicy', start);
  const resolver = policy.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.ok(resolver.indexOf("global.policy_state !== 'ACTIVE'") < resolver.indexOf("override && override.policy_state === 'ACTIVE'"));
  assert.match(resolver, /scope:'PER_USER'/);
  assert.match(resolver, /scope:'GLOBAL'/);
  assert.match(resolver, /userPolicyId:null/);
});

test('Winrate policy versions, audit records, and idempotency receipt are committed atomically', () => {
  const start = policy.indexOf('async function persistPolicy');
  const end = policy.indexOf('export async function getWinratePolicies', start);
  const persist = policy.slice(start, end);
  assert.ok(start >= 0 && end > start);
  for (const table of ['koin_idempotency_requests','admin_winrate_policy_versions','koin_audit_events']) {
    assert.ok(persist.includes('INSERT INTO ' + table), 'missing atomic insert ' + table);
  }
  assert.match(persist, /await db\.batch\(statements\)/);
  assert.match(policy, /replayed: true/);
});
