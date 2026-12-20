import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';

const migrationsUrl = new URL('../migrations/', import.meta.url);

async function buildRollbackFixture() {
  const db = new DatabaseSync(':memory:');
  const names = (await readdir(migrationsUrl))
    .filter(name => /^\d{4}_.+\.sql$/.test(name))
    .sort();

  assert.ok(names.includes('0028_winrate_multiplier_contract.sql'));
  assert.ok(names.includes('0029_global_winrate_requires_explicit_admin_configuration.sql'));
  assert.ok(names.includes('0030_koin_canonical_market_reference_symbols.sql'));

  const adminId = 'qa-admin-v88-rollback';
  const memberId = 'qa-member-v88-rollback';

  for (const name of names) {
    // Insert synthetic QA users before migration 0029; the active migration is a no-op and the policy below is created only as a local QA fixture.
    // These synthetic users live only in this in-memory test database.
    if (name === '0029_global_winrate_requires_explicit_admin_configuration.sql') {
      const insertUser = db.prepare(
        'INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified) VALUES(?,?,?,?,?,?,?)'
      );
      insertUser.run(adminId, 'qa-admin-v88-rollback@biner.test', 'QA Admin', 'fixture-only', 'admin', 'ACTIVE', 1);
      insertUser.run(memberId, 'qa-member-v88-rollback@biner.test', 'QA Member', 'fixture-only', 'user', 'ACTIVE', 1);
    }
    db.exec(await readFile(new URL('../migrations/' + name, import.meta.url), 'utf8'));
  }

  let globalPolicy = db.prepare(
    "SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1"
  ).get();

  // Keep the test independent of the legacy 50% seed: a future no-seed 0029
  // still gets a synthetic PROBABILITY policy strictly inside this local fixture.
  if (!globalPolicy) {
    const now = new Date().toISOString();
    db.prepare(`INSERT INTO koin_policy_versions(
      id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,
      effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
    ) VALUES(?,'GLOBAL',NULL,1,5000,'PROBABILITY',NULL,1,?,NULL,? ,?,'admin',?,?)`)
      .run(
        'qa-global-policy-v88-rollback',
        now,
        'QA-only rollback fixture',
        adminId,
        'qa-global-policy-request-v88-rollback',
        now
      );
    globalPolicy = db.prepare(
      "SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1"
    ).get();
  }

  assert.ok(globalPolicy);
  assert.equal(globalPolicy.scope, 'GLOBAL');
  assert.equal(globalPolicy.distribution_mode, 'PROBABILITY');
  assert.equal(globalPolicy.batch_size, null);

  const now = new Date().toISOString();
  const endsAt = new Date(Date.now() + 300000).toISOString();
  const settledAt = new Date(Date.now() + 360000).toISOString();
  const roundId = 'qa-round-v88-rollback-compat';
  const stakeCents = 10000;
  const winProfitPercent = 90;
  const totalMultiplierBp = 19000;
  const winAmountCents = 9000;
  const totalPayoutCents = 19000;
  const winrateBp = Number(globalPolicy.target_winrate_bp);
  const policyVersion = Number(globalPolicy.version);

  const snapshot = {
    policy_scope: 'GLOBAL',
    effective_winrate: winrateBp / 100,
    effective_winrate_bp: winrateBp,
    policy_version: policyVersion,
    global_policy_version: policyVersion,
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
    id,user_id,symbol,entry_price,entry_currency,entry_price_koin,entry_fx_to_idr,
    entry_fx_rate_date,entry_fx_source,entry_price_source,entry_price_at,entry_quote_age_seconds,
    direction,stake_cents,duration_seconds,status,planned_outcome,outcome,
    policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
    distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
    policy_snapshot_json,payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
    starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
  ) VALUES(?,?,?,2000,'USD',320000,16000,'2026-12-19','Frankfurter','QA market feed','2026-12-20T00:00:00.000Z',0,?,?,15,'RUNNING','MENANG',NULL,'GLOBAL',?,?,?,NULL,'PROBABILITY',NULL,NULL,?,?,NULL,?,NULL,0,0,?,?,?,NULL,?,NULL,NULL)`)
    .run(
      roundId,
      memberId,
      'XAU/USD',
      'NAIK',
      stakeCents,
      winrateBp,
      policyVersion,
      policyVersion,
      globalPolicy.effective_at,
      now,
      JSON.stringify(snapshot),
      'qa-idempotency-v88-rollback-compat',
      now,
      endsAt,
      now
    );

  return { db, memberId, roundId, settledAt, winProfitPercent, totalMultiplierBp, winAmountCents, totalPayoutCents };
}

test('Gate 0: a pre-0028 Worker settlement cannot be rolled back onto the post-0028 D1 schema', async () => {
  const fixture = await buildRollbackFixture();
  const { db, memberId, roundId, settledAt, winProfitPercent, totalMultiplierBp, winAmountCents, totalPayoutCents } = fixture;

  try {
    const before = db.prepare(
      'SELECT status,outcome,payout_factor_bp,win_profit_percent,total_multiplier_bp FROM koin_rounds WHERE id=?'
    ).get(roundId);
    assert.equal(before.status, 'RUNNING');
    assert.equal(before.outcome, null);
    assert.equal(before.payout_factor_bp, null);
    assert.equal(before.win_profit_percent, null);
    assert.equal(before.total_multiplier_bp, null);

    // Worker v88 source commit ab8c9fb writes payout_factor_bp only
    // (src/koin-engine.js:171-188). Migration 0028 makes that field immutable
    // during settlement and moves the write contract to the two new columns.
    assert.throws(() => db.prepare(`UPDATE koin_rounds SET status='SETTLED',outcome=?,
      payout_factor_bp=?,win_amount_cents=?,total_payout_cents=?,settled_at=?
      WHERE id=? AND status='RUNNING' AND ends_at<=?`)
      .run('MENANG', winProfitPercent, winAmountCents, totalPayoutCents, settledAt, roundId, settledAt),
    /KOIN_ROUND_SNAPSHOT_IMMUTABLE/);

    const afterRejectedRollback = db.prepare(
      'SELECT status,outcome,payout_factor_bp,win_profit_percent,total_multiplier_bp FROM koin_rounds WHERE id=?'
    ).get(roundId);
    assert.equal(afterRejectedRollback.status, 'RUNNING');
    assert.equal(afterRejectedRollback.outcome, null);
    assert.equal(afterRejectedRollback.payout_factor_bp, null);
    assert.equal(afterRejectedRollback.win_profit_percent, null);
    assert.equal(afterRejectedRollback.total_multiplier_bp, null);

    // Worker v89 source commit 2b416884 writes win_profit_percent + total_multiplier_bp.
    const accepted = db.prepare(`UPDATE koin_rounds SET status='SETTLED',outcome=?,
      win_profit_percent=?,total_multiplier_bp=?,win_amount_cents=?,total_payout_cents=?,settled_at=?
      WHERE id=? AND status='RUNNING' AND ends_at<=?`)
      .run('MENANG', winProfitPercent, totalMultiplierBp, winAmountCents, totalPayoutCents, settledAt, roundId, settledAt);
    assert.equal(accepted.changes, 1);

    const settled = db.prepare(
      'SELECT status,outcome,payout_factor_bp,win_profit_percent,total_multiplier_bp FROM koin_rounds WHERE id=?'
    ).get(roundId);
    assert.equal(settled.status, 'SETTLED');
    assert.equal(settled.outcome, 'MENANG');
    assert.equal(settled.payout_factor_bp, null);
    assert.equal(Number(settled.win_profit_percent), 90);
    assert.equal(Number(settled.total_multiplier_bp), 19000);

    const account = db.prepare(
      'SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?'
    ).get(memberId);
    assert.equal(Number(account.available_cents), 29000);
    assert.equal(Number(account.reserved_cents), 0);

    const ledger = db.prepare(
      'SELECT event_type FROM koin_ledger WHERE user_id=? ORDER BY created_at,id'
    ).all(memberId).map(row => row.event_type);
    assert.deepEqual(ledger, ['ROUND_RESERVED', 'ROUND_SETTLED_WIN']);
  } finally {
    db.close();
  }
});
