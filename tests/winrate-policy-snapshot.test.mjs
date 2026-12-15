import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getEffectivePolicy, publicRound } from '../src/koin-engine-core.js';
import { buildPolicyAcceptanceGuard } from '../src/koin-engine-rounds.js';

const at = '2026-12-15T00:00:00.000Z';
const memberA = 'a1b2c3d4-1111-4111-8111-111111111111';
const memberB = 'b1c2d3e4-2222-4222-8222-222222222222';

function policy(id, scope, version, winrate, options = {}) {
  return {
    id, scope, version, target_user_id: options.userId || null,
    target_winrate_bp: winrate, distribution_mode: options.mode || 'PROBABILITY',
    batch_size: options.batchSize || 100, is_active: options.active === false ? 0 : 1,
    is_paused: options.paused ? 1 : 0, effective_at: options.effectiveAt || '2026-12-14T00:00:00.000Z'
  };
}

function fakeEnv(rows) {
  const queries = [];
  return {
    queries,
    DB: {
      prepare(sql) {
        return {
          bind(...values) {
            return {
              first: async () => {
                queries.push({ sql, values });
                const global = sql.includes("scope='GLOBAL'");
                const user = sql.includes("scope='PER_USER'");
                const selectedUser = user ? values[0] : null;
                const effectiveAt = global ? values[0] : values[1];
                const candidates = rows.filter(row =>
                  row.scope === (global ? 'GLOBAL' : 'PER_USER')
                  && (global || row.target_user_id === selectedUser)
                  && Date.parse(row.effective_at) <= Date.parse(effectiveAt)
                );
                candidates.sort((a,b) => Number(b.version) - Number(a.version));
                return candidates[0] || null;
              }
            };
          }
        };
      }
    }
  };
}

test('Global is the default policy when a member has no override', async () => {
  const global = policy('global-v3','GLOBAL',3,7200);
  const env = fakeEnv([global]);
  const result = await getEffectivePolicy(env,memberA,at);
  assert.equal(result.scope,'GLOBAL');
  assert.equal(result.effective,7200);
  assert.equal(result.policyId,'global-v3');
  assert.equal(result.globalPolicyEffectiveAt,global.effective_at);
});

test('Per User has priority only for the exact target member and inherits Global distribution settings', async () => {
  const global = policy('global-v3','GLOBAL',3,7200,{mode:'BATCH_QUOTA',batchSize:20});
  const override = policy('member-a-v2','PER_USER',2,8100,{userId:memberA,effectiveAt:'2026-12-14T12:00:00.000Z'});
  const rows = [global,override];
  const a = await getEffectivePolicy(fakeEnv(rows),memberA,at);
  const b = await getEffectivePolicy(fakeEnv(rows),memberB,at);
  assert.equal(a.scope,'PER_USER');
  assert.equal(a.effective,8100);
  assert.equal(a.userPolicyVersion,2);
  assert.equal(a.mode,'BATCH_QUOTA');
  assert.equal(a.batchSize,20);
  assert.equal(b.scope,'GLOBAL');
  assert.equal(b.effective,7200);
});

test('Global pause takes priority over all Per User overrides', async () => {
  const global = policy('global-v4','GLOBAL',4,7200,{paused:true});
  const override = policy('member-a-v2','PER_USER',2,9900,{userId:memberA});
  const result = await getEffectivePolicy(fakeEnv([global,override]),memberA,at);
  assert.equal(result.error,'GLOBAL_PAUSED');
});

test('Inactive latest Per User version falls back to Global instead of reviving an older active override', async () => {
  const global = policy('global-v5','GLOBAL',5,7000);
  const oldOverride = policy('member-a-v1','PER_USER',1,9900,{userId:memberA});
  const disabledOverride = policy('member-a-v2','PER_USER',2,5000,{userId:memberA,active:false});
  const result = await getEffectivePolicy(fakeEnv([global,oldOverride,disabledOverride]),memberA,at);
  assert.equal(result.scope,'GLOBAL');
  assert.equal(result.effective,7000);
  assert.equal(result.userPolicyVersion,null);
});

test('Future policy is not effective yet and a superseded scheduled version cannot reactivate', async () => {
  const oldGlobal = policy('global-v1','GLOBAL',1,5500);
  const scheduled = policy('global-v2','GLOBAL',2,9000,{effectiveAt:'2026-12-16T00:00:00.000Z'});
  const newerImmediate = policy('global-v3','GLOBAL',3,6500,{effectiveAt:'2026-12-14T18:00:00.000Z'});
  const before = await getEffectivePolicy(fakeEnv([oldGlobal,scheduled]),memberA,at);
  const afterSchedule = await getEffectivePolicy(
    fakeEnv([oldGlobal,scheduled,newerImmediate]),memberA,'2026-12-17T00:00:00.000Z'
  );
  assert.equal(before.policyId,'global-v1');
  assert.equal(afterSchedule.policyId,'global-v3');
  assert.equal(afterSchedule.effective,6500);
});

test('Inactive Global policy closes round acceptance', async () => {
  const result = await getEffectivePolicy(fakeEnv([
    policy('global-v4','GLOBAL',4,7000,{active:false})
  ]),memberA,at);
  assert.equal(result.error,'POLICY_NOT_CONFIGURED');
});

test('Round public response includes the frozen policy versions, IDs and effective timestamps', () => {
  const result = publicRound({
    id:'round-1',symbol:'XAUUSD.vxc',direction:'NAIK',stake_minor:10000,duration_seconds:30,
    status:'ACTIVE',starts_at:at,ends_at:'2026-12-15T00:00:30.000Z',
    policy_scope:'PER_USER',effective_winrate_bp:8100,policy_version:2,global_policy_version:3,
    user_policy_version:2,distribution_mode:'BATCH_QUOTA',policy_effective_at:'2026-12-14T12:00:00.000Z',
    global_policy_effective_at:'2026-12-14T00:00:00.000Z',global_policy_id:'global-v3',user_policy_id:'member-a-v2'
  });
  assert.equal(result.policy.scope,'PER_USER');
  assert.equal(result.policy.effectiveAt,'2026-12-14T12:00:00.000Z');
  assert.equal(result.policy.globalEffectiveAt,'2026-12-14T00:00:00.000Z');
  assert.equal(result.policy.globalPolicyId,'global-v3');
  assert.equal(result.policy.userPolicyId,'member-a-v2');
});

test('Round acceptance guard atomically validates Global pause/version and the selected member override', () => {
  const global = policy('global-v3','GLOBAL',3,7200);
  const override = policy('member-a-v2','PER_USER',2,8100,{userId:memberA});
  const snapshot = {
    global,override,scope:'PER_USER',userPolicyVersion:2,
    policyId:override.id
  };
  const guard = buildPolicyAcceptanceGuard(snapshot,memberA,at);
  assert.equal((guard.sql.match(/\?/g)||[]).length,guard.bindings.length);
  assert.equal(guard.bindings.length,16);
  assert.match(guard.sql,/g\.is_active=1 AND g\.is_paused=0/);
  assert.match(guard.sql,/p\.is_active=1/);
  assert.match(guard.sql,/MAX\(p2\.version\)/);
  assert.equal(guard.bindings[0],global.id);
  assert.equal(guard.bindings[9],'PER_USER');
  assert.equal(guard.bindings[10],override.id);
});

test('Snapshot metadata is mandatory on new rounds and immutable after insertion', async () => {
  const migration = await readFile(new URL('../migrations/0024_winrate_round_policy_snapshot.sql',import.meta.url),'utf8');
  assert.match(migration,/policy_effective_at TEXT/);
  assert.match(migration,/global_policy_effective_at TEXT/);
  assert.match(migration,/global_policy_id TEXT REFERENCES koin_policies/);
  assert.match(migration,/user_policy_id TEXT REFERENCES koin_policies/);
  assert.match(migration,/koin_round_policy_snapshot_required/);
  assert.match(migration,/DROP TRIGGER IF EXISTS koin_round_terms_immutable/);
  assert.match(migration,/policy_effective_at,global_policy_effective_at,global_policy_id,user_policy_id/);
  assert.match(migration,/koin_policy_audit_logs_no_update/);
  assert.match(migration,/koin_policy_audit_logs_no_delete/);
});

test('Admin policy endpoint exposes version history and explicit immutable audit actions', async () => {
  const admin = await readFile(new URL('../src/koin-engine-admin.js',import.meta.url),'utf8');
  const api = await readFile(new URL('../src/koin-engine.js',import.meta.url),'utf8');
  assert.match(admin,/KOIN_POLICY_CREATED/);
  assert.match(admin,/KOIN_POLICY_PAUSED/);
  assert.match(admin,/KOIN_POLICY_RESUMED/);
  assert.match(admin,/KOIN_POLICY_SCHEDULED/);
  assert.match(admin,/INSERT INTO audit_logs/);
  assert.match(admin,/previous:previousValue/);
  assert.match(admin,/reason,actorRole:admin\.role/);
  assert.match(api,/api\/admin\/koin\/policies/);
  assert.match(api,/effectiveAt:global\.effective_at/);
});
