import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';

const migrationUrl = new URL('../migrations/', import.meta.url);

async function buildFromMigration0028() {
  const db = new DatabaseSync(':memory:');
  const names = (await readdir(migrationUrl))
    .filter(name => /^\d{4}_.+\.sql$/.test(name))
    .sort();
  assert.ok(names.includes('0028_winrate_multiplier_contract.sql'));
  assert.ok(names.includes('0029_seed_global_winrate_50.sql'));
  assert.ok(names.includes('0030_koin_canonical_market_reference_symbols.sql'));

  const adminId = 'qa-admin-run269';
  const memberId = 'qa-member-run269';
  const legacyRoundId = 'qa-legacy-round-run269';
  let globalPolicy;

  for (const name of names) {
    if (name === '0029_seed_global_winrate_50.sql') {
      const columns = db.prepare('PRAGMA table_info(users)').all().map(row => row.name);
      assert.ok(columns.includes('is_verified'));
      const insertUser = db.prepare(
        'INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified) VALUES(?,?,?,?,?,?,?)'
      );
      insertUser.run(adminId, 'qa-admin-run269@biner.test', 'QA Admin', 'fixture', 'admin', 'ACTIVE', 1);
      insertUser.run(memberId, 'qa-member-run269@biner.test', 'QA Member', 'fixture', 'user', 'ACTIVE', 1);
    }

    if (name === '0030_koin_canonical_market_reference_symbols.sql') {
      globalPolicy = db.prepare(
        "SELECT version,effective_at,target_winrate_bp,distribution_mode FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1"
      ).get();
      assert.ok(globalPolicy, 'migration 0029 should seed Global policy when an active Admin exists');
      const now = new Date().toISOString();
      const endsAt = new Date(Date.now() + 300000).toISOString();
      const snapshot = {
        policy_scope: 'GLOBAL',
        effective_winrate: 50,
        effective_winrate_bp: 5000,
        policy_version: Number(globalPolicy.version),
        global_policy_version: Number(globalPolicy.version),
        user_policy_version: null,
        distribution_mode: 'PROBABILITY',
        payout_rule: {
          mode: 'RANDOM_PER_WIN',
          includes_stake: true,
          min_total_multiplier_bp: 18500,
          max_total_multiplier_bp: 19500
        },
        effective_at: globalPolicy.effective_at,
        global_effective_at: globalPolicy.effective_at,
        resolved_at: now,
        target_user_id: null
      };

      db.prepare(
        'INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at) VALUES(?,?,0,?,?)'
      ).run(memberId, 20000, now, now);

      db.prepare(`INSERT INTO koin_rounds(
        id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,
        policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
        distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
        policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
        starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
      ) VALUES(?,?,?,?,?,15,'RUNNING','MENANG','GLOBAL',5000,?,?,NULL,'PROBABILITY',NULL,NULL,?,?,NULL,?,NULL,0,0,?,?,?,NULL,?,NULL,NULL)`)
        .run(
          legacyRoundId, memberId, 'XAUUSD.vxc', 'NAIK', 10000,
          Number(globalPolicy.version), Number(globalPolicy.version),
          globalPolicy.effective_at, now, JSON.stringify(snapshot),
          'qa-legacy-round-before-0030-run269', now, endsAt, now
        );
    }

    db.exec(await readFile(new URL('../migrations/' + name, import.meta.url), 'utf8'));
  }

  return { db, adminId, memberId, legacyRoundId, globalPolicy };
}

test('Gate 0: reproduce Koin schema at migration 0028, apply 0029/0030 and record active-ZIP incompatibilities', async () => {
  const { db, adminId, memberId, legacyRoundId, globalPolicy } = await buildFromMigration0028();
  try {
    assert.equal(Number(globalPolicy.target_winrate_bp), 5000);
    assert.equal(globalPolicy.distribution_mode, 'PROBABILITY');

    const legacy = db.prepare(
      'SELECT id,symbol,status,stake_cents FROM koin_rounds WHERE id=?'
    ).get(legacyRoundId);
    assert.deepEqual(
      { id: legacy.id, symbol: legacy.symbol, status: legacy.status, stake: Number(legacy.stake_cents) },
      { id: legacyRoundId, symbol: 'XAUUSD.vxc', status: 'RUNNING', stake: 10000 },
      'migration 0030 must preserve a pre-existing legacy round'
    );
    const legacyAccount = db.prepare(
      'SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?'
    ).get(memberId);
    assert.equal(Number(legacyAccount.available_cents), 10000);
    assert.equal(Number(legacyAccount.reserved_cents), 10000);
    assert.equal(Number(db.prepare(
      "SELECT COUNT(*) AS count FROM koin_ledger WHERE user_id=? AND event_type='ROUND_RESERVED'"
    ).get(memberId).count), 1);

    assert.throws(() => db.prepare(`INSERT INTO koin_policy_versions(
      id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,
      effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
    ) VALUES('qa-batch-policy-run269','GLOBAL',NULL,2,5000,'BATCH_QUOTA',10,1,?,NULL,
      'QA BATCH_QUOTA policy',?,'admin','qa-batch-policy-request-run269',?)`)
      .run(new Date().toISOString(), adminId, new Date().toISOString()),
    /KOIN_GLOBAL_POLICY_WINRATE_ONLY/,
    'active ZIP requires BATCH_QUOTA, but migration 0028 policy trigger rejects it'
    );

    db.prepare(`INSERT INTO koin_policy_batches(
      id,scope_key,policy_scope,target_user_id,global_policy_version,user_policy_version,
      target_winrate_bp,batch_size,quota_wins,quota_remainder_numerator,quota_rounding_adjustment
    ) VALUES('qa-batch-run269','GLOBAL','GLOBAL',NULL,1,NULL,5000,10,5,0,0)`).run();

    const batchSnapshot = {
      policy_scope: 'GLOBAL',
      effective_winrate: 50,
      effective_winrate_bp: 5000,
      policy_version: 1,
      global_policy_version: 1,
      user_policy_version: null,
      distribution_mode: 'BATCH_QUOTA',
      payout_rule: {
        mode: 'RANDOM_PER_WIN',
        includes_stake: true,
        min_total_multiplier_bp: 18500,
        max_total_multiplier_bp: 19500
      },
      effective_at: globalPolicy.effective_at,
      global_effective_at: globalPolicy.effective_at,
      resolved_at: new Date().toISOString(),
      target_user_id: null
    };
    const now = new Date().toISOString();
    const endsAt = new Date(Date.now() + 300000).toISOString();
    assert.throws(() => db.prepare(`INSERT INTO koin_rounds(
      id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,outcome,
      policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
      distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
      policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
      starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
    ) VALUES(?,?,?,?,?,15,'RUNNING','MENANG',NULL,'GLOBAL',5000,1,1,NULL,'BATCH_QUOTA',
      'qa-batch-run269',1,?,?,NULL,?,NULL,0,0,?,?,?,NULL,?,NULL,NULL)`)
      .run(
        'qa-batch-round-run269', memberId, 'BTC/USDT', 'NAIK', 10000,
        globalPolicy.effective_at, now, JSON.stringify(batchSnapshot),
        'qa-batch-round-idempotency-run269', now, endsAt, now
      ),
    /KOIN_ROUND_DISTRIBUTION_MODE_INVALID/,
    'active ZIP requires BATCH_QUOTA rounds, but migration 0028/0030 round trigger rejects them'
    );

    const probabilitySnapshot = {
      ...batchSnapshot,
      distribution_mode: 'PROBABILITY'
    };
    const payoutRoundId = 'qa-payout-88-round-run269';
    const payoutEndsAt = new Date(Date.now() + 300000).toISOString();
    db.prepare(`INSERT INTO koin_rounds(
      id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,outcome,
      policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
      distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
      policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
      starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
    ) VALUES(?,?,?,?,?,15,'RUNNING','MENANG',NULL,'GLOBAL',5000,1,1,NULL,'PROBABILITY',
      NULL,NULL,?,?,NULL,?,NULL,0,0,?,?,?,NULL,?,NULL,NULL)`)
      .run(
        payoutRoundId, memberId, 'BTC/USDT', 'NAIK', 10000,
        globalPolicy.effective_at, now, JSON.stringify(probabilitySnapshot),
        'qa-payout-88-idempotency-run269', now, payoutEndsAt, now
      );

    assert.doesNotThrow(() => db.prepare(`UPDATE koin_rounds
      SET status='SETTLED',outcome='MENANG',win_profit_percent=88,total_multiplier_bp=18800,
          win_amount_cents=8800,total_payout_cents=18800,settled_at=?
      WHERE id=?`).run(new Date(Date.now() + 360000).toISOString(), payoutRoundId),
    'migration 0028/0030 accepts an 0.88 payout although the active ZIP minimum is 0.89');

    const payout = db.prepare(
      'SELECT win_profit_percent,total_multiplier_bp,win_amount_cents,total_payout_cents FROM koin_rounds WHERE id=?'
    ).get(payoutRoundId);
    assert.equal(Number(payout.win_profit_percent), 88);
    assert.equal(Number(payout.total_multiplier_bp), 18800);
    assert.equal(Number(payout.win_amount_cents), 8800);
    assert.equal(Number(payout.total_payout_cents), 18800);

    const stakeTrigger = db.prepare(
      "SELECT sql FROM sqlite_master WHERE type='trigger' AND name='koin_round_validate_stake_bounds'"
    ).get().sql;
    assert.match(stakeTrigger, /NEW\.stake_cents < 10000 OR NEW\.stake_cents > 10000000/);

    const roundTable = db.prepare(
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_rounds'"
    ).get().sql;
    assert.match(roundTable, /'BTC\/USDT','ETH\/USDT','XAU\/USD','EUR\/USD'/);
    assert.match(roundTable, /'XAUUSD\.vxc'/);
  } finally {
    db.close();
  }
});
