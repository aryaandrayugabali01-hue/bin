import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import {
  getEffectiveWinratePolicy,
  getWinratePolicies,
  setGlobalWinratePolicy,
  setPerUserWinratePolicy,
  WinratePolicyError
} from '../src/winrate-service.js';

const migration = readFileSync(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');
const memberId = '00000000-0000-4000-8000-000000000001';
const adminId = '00000000-0000-4000-8000-000000000002';

class LocalD1 {
  constructor(sqlite) { this.sqlite = sqlite; }
  prepare(sql) {
    const db = this;
    let params = [];
    return {
      bind(...values) { params = values; return this; },
      first() { return db.sqlite.prepare(sql).get(...params) || null; },
      all() { return { results: db.sqlite.prepare(sql).all(...params) }; },
      run() {
        const result = db.sqlite.prepare(sql).run(...params);
        return { meta: { changes: Number(result.changes || 0) } };
      }
    };
  }
  async batch(statements) {
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map(statement => statement.run());
      this.sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }
}

function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  sqlite.exec(
    "CREATE TABLE users(id TEXT PRIMARY KEY, display_name TEXT NOT NULL, role TEXT NOT NULL, status TEXT NOT NULL);" +
    "INSERT INTO users(id,display_name,role,status) VALUES" +
    "('00000000-0000-4000-8000-000000000001','Member Test','user','ACTIVE')," +
    "('00000000-0000-4000-8000-000000000002','Admin Test','admin','ACTIVE');"
  );
  sqlite.exec(migration);
  return new LocalD1(sqlite);
}

const admin = { id: adminId, role: 'admin' };

test('Global Winrate policy is persisted as an immutable version and resolved as default', async () => {
  const db = setup();
  try {
    const created = await setGlobalWinratePolicy({
      db, actor:admin, targetWinratePercent:65, reason:'Set global baseline',
      idempotencyKey:'winrate-global-create-0001',
      now:'2026-12-14T03:00:00.000Z'
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.policy.policyVersion, 1);
    assert.equal(created.body.policy.targetWinratePercent, 65);
    assert.equal(created.body.policy.policyState, 'ACTIVE');
    assert.equal(created.body.policy.distributionMode, 'PROBABILITY');

    const effective = await getEffectiveWinratePolicy(db, memberId);
    assert.deepEqual(effective, {
      allowed:true,
      scope:'GLOBAL',
      targetWinratePercent:65,
      policyVersion:1,
      globalPolicyVersion:1,
      userPolicyId:null,
      userPolicyVersion:null,
      policyEffectiveAt:'2026-12-14T03:00:00.000Z',
      globalPolicyEffectiveAt:'2026-12-14T03:00:00.000Z',
      distributionMode:'PROBABILITY'
    });

    const policies = await getWinratePolicies(db);
    assert.equal(policies.global.version, 1);
    assert.equal(policies.perUser.length, 0);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_audit_events').first().count, 1);
  } finally {
    db.sqlite.close();
  }
});

test('Global pause blocks every Member including those with an active override', async () => {
  const db = setup();
  try {
    await setGlobalWinratePolicy({
      db, actor:admin, targetWinratePercent:60, reason:'Initial global policy',
      idempotencyKey:'winrate-global-pause-0001'
    });
    await setPerUserWinratePolicy({
      db, actor:admin, targetUserId:memberId, targetWinratePercent:20,
      enabled:true, reason:'Member override test', idempotencyKey:'winrate-user-pause-0001'
    });
    await setGlobalWinratePolicy({
      db, actor:admin, targetWinratePercent:60, policyState:'PAUSED',
      reason:'Pause all new rounds', idempotencyKey:'winrate-global-pause-0002'
    });

    assert.deepEqual(await getEffectiveWinratePolicy(db, memberId), {
      allowed:false,
      reason:'GLOBAL_PAUSED',
      globalVersion:2
    });
  } finally {
    db.sqlite.close();
  }
});

test('Per User policy overrides Global and DISABLED returns the Member to Global', async () => {
  const db = setup();
  try {
    await setGlobalWinratePolicy({
      db, actor:admin, targetWinratePercent:70, reason:'Set default global',
      idempotencyKey:'winrate-global-override-0001'
    });
    const active = await setPerUserWinratePolicy({
      db, actor:admin, targetUserId:memberId, targetWinratePercent:25,
      enabled:true, reason:'Apply member override', idempotencyKey:'winrate-user-override-0001'
    });
    assert.equal(active.body.policy.policyVersion, 1);
    const override = await getEffectiveWinratePolicy(db, memberId);
    assert.equal(override.allowed, true);
    assert.equal(override.scope, 'PER_USER');
    assert.equal(override.targetWinratePercent, 25);
    assert.equal(override.globalPolicyVersion, 1);
    assert.equal(override.userPolicyVersion, 1);
    assert.equal(override.policyEffectiveAt, active.body.policy.effectiveAt);

    await setPerUserWinratePolicy({
      db, actor:admin, targetUserId:memberId, targetWinratePercent:25,
      enabled:false, reason:'Disable user override', idempotencyKey:'winrate-user-override-0002'
    });
    const fallback = await getEffectiveWinratePolicy(db, memberId);
    assert.equal(fallback.scope, 'GLOBAL');
    assert.equal(fallback.targetWinratePercent, 70);
    assert.equal(fallback.userPolicyId, null);

    const policies = await getWinratePolicies(db);
    assert.equal(policies.perUser.length, 1);
    assert.equal(policies.perUser[0].state, 'DISABLED');
    assert.equal(policies.perUser[0].version, 2);
  } finally {
    db.sqlite.close();
  }
});

test('Policy idempotency replays the same version and prevents key reuse with a changed target', async () => {
  const db = setup();
  try {
    const args = {
      db, actor:admin, targetWinratePercent:50, reason:'Idempotent global policy',
      idempotencyKey:'winrate-global-idem-0001'
    };
    const first = await setGlobalWinratePolicy(args);
    const replay = await setGlobalWinratePolicy(args);
    assert.equal(first.status, 201);
    assert.equal(replay.status, 200);
    assert.equal(replay.body.replayed, true);
    assert.equal(replay.body.policy.id, first.body.policy.id);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM admin_winrate_policy_versions').first().count, 1);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM koin_audit_events').first().count, 1);

    await assert.rejects(
      setGlobalWinratePolicy({ ...args, targetWinratePercent:55 }),
      error => error instanceof WinratePolicyError && error.code === 'IDEMPOTENCY_KEY_REUSED'
    );
  } finally {
    db.sqlite.close();
  }
});

test('BATCH_QUOTA is held until the fractional remainder allocation rule is specified', async () => {
  const db = setup();
  try {
    await assert.rejects(
      setGlobalWinratePolicy({
        db, actor:admin, targetWinratePercent:50, distributionMode:'BATCH_QUOTA',
        reason:'Test quota not ready', idempotencyKey:'winrate-global-quota-0001'
      }),
      error => error instanceof WinratePolicyError && error.code === 'BATCH_QUOTA_NOT_READY'
    );
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM admin_winrate_policy_versions').first().count, 0);
  } finally {
    db.sqlite.close();
  }
});

test('Winrate policy rejects non-Admin, invalid percent and inactive targets', async () => {
  const db = setup();
  try {
    await assert.rejects(
      setGlobalWinratePolicy({
        db, actor:{id:memberId,role:'user'}, targetWinratePercent:50,
        reason:'No access test', idempotencyKey:'winrate-global-auth-0001'
      }),
      error => error instanceof WinratePolicyError && error.code === 'FORBIDDEN'
    );
    await assert.rejects(
      setGlobalWinratePolicy({
        db, actor:admin, targetWinratePercent:101,
        reason:'Invalid rate test', idempotencyKey:'winrate-global-auth-0002'
      }),
      error => error instanceof WinratePolicyError && error.code === 'INVALID_WINRATE_PERCENT'
    );
    db.sqlite.prepare("UPDATE users SET status='FROZEN' WHERE id=?").run(memberId);
    await assert.rejects(
      setPerUserWinratePolicy({
        db, actor:admin, targetUserId:memberId, targetWinratePercent:25,
        enabled:true, reason:'Inactive user test', idempotencyKey:'winrate-user-auth-0001'
      }),
      error => error instanceof WinratePolicyError && error.code === 'MEMBER_NOT_ACTIVE'
    );
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM admin_winrate_policy_versions').first().count, 0);
  } finally {
    db.sqlite.close();
  }
});
