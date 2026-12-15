import {
  SYMBOLS,DURATIONS,MIN_STAKE_MINOR,MAX_STAKE_MINOR,parseKoinMinor,formatKoinMinor,
  safeInt,beginIdempotency,getEffectivePolicy,randomId,nowIso,secureRandomInt,formatPercent,
  calculateKoinWinMinor,ensureQuotaBatch,publicRound,memberAccount,releaseIdempotency,
  completeIdempotencyStatement,FACTOR_MIN_BP,FACTOR_MAX_BP
} from './koin-engine-core.js';

export function buildPolicyAcceptanceGuard(policy, userId, acceptedAt) {
  const sql = `
    AND EXISTS (
      SELECT 1 FROM koin_policies g
      WHERE g.id=? AND g.scope='GLOBAL' AND g.version=?
        AND g.is_active=1 AND g.is_paused=0 AND g.effective_at<=?
        AND g.version=(SELECT MAX(g2.version) FROM koin_policies g2
          WHERE g2.scope='GLOBAL' AND g2.effective_at<=?)
    )
    AND (
      (?='GLOBAL' AND NOT EXISTS (
        SELECT 1 FROM koin_policies p
        WHERE p.scope='PER_USER' AND p.target_user_id=?
          AND p.version=(SELECT MAX(p2.version) FROM koin_policies p2
            WHERE p2.scope='PER_USER' AND p2.target_user_id=? AND p2.effective_at<=?)
          AND p.is_active=1 AND p.effective_at<=?
      ))
      OR
      (?='PER_USER' AND EXISTS (
        SELECT 1 FROM koin_policies p
        WHERE p.id=? AND p.scope='PER_USER' AND p.target_user_id=?
          AND p.version=? AND p.is_active=1 AND p.effective_at<=?
          AND p.version=(SELECT MAX(p2.version) FROM koin_policies p2
            WHERE p2.scope='PER_USER' AND p2.target_user_id=? AND p2.effective_at<=?)
      ))
    )`;
  return {
    sql,
    bindings: [
      policy.global.id, Number(policy.global.version), acceptedAt, acceptedAt,
      policy.scope, userId, userId, acceptedAt, acceptedAt,
      policy.scope, policy.override?.id || '', userId, Number(policy.userPolicyVersion || 0),
      acceptedAt, userId, acceptedAt
    ]
  };
}

export async function createRound({ request, env, user, body, json, fail }) {
  const symbol = String(body.symbol || '').trim();
  const requestedDirection = String(body.direction || '').trim().toUpperCase();
  const direction = requestedDirection === 'UP' ? 'NAIK' : requestedDirection === 'DOWN' ? 'TURUN' : requestedDirection;
  const duration = safeInt(body.durationSeconds ?? body.duration, 1, 60);
  const stake = parseKoinMinor(body.stake ?? body.amount);
  if (!SYMBOLS.has(symbol)) return fail('Simbol ronde tidak valid.', 400, 'INVALID_SYMBOL');
  if (!['NAIK','TURUN'].includes(direction)) return fail('Arah ronde harus NAIK atau TURUN.', 400, 'INVALID_DIRECTION');
  if (!DURATIONS.has(duration)) return fail('Durasi ronde tidak tersedia.', 400, 'INVALID_DURATION');
  if (!Number.isSafeInteger(stake) || stake < MIN_STAKE_MINOR || stake > MAX_STAKE_MINOR) {
    return fail('Modal ronde harus positif dan menggunakan presisi 0.01 Koin.', 400, 'INVALID_STAKE');
  }
  const payload = { symbol, direction, durationSeconds: duration, stakeMinor: stake };
  const ticket = await beginIdempotency(env, user.id, 'KOIN_ROUND_CREATE', request, payload, json, fail);
  if (ticket.error) return ticket.error;
  if (ticket.replay) {
    const roundId = ticket.replay.round?.id || ticket.replay.roundId;
    const row = roundId ? await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(roundId, user.id).first() : null;
    return json({ ok: true, replayed: true, account: await memberAccount(env,user.id), round: publicRound(row) });
  }

  try {
    const now = nowIso();
    const policy = await getEffectivePolicy(env, user.id, now);
    if (policy.error === 'GLOBAL_PAUSED') {
      await releaseIdempotency(env, user.id, ticket);
      return fail('Pembukaan ronde dijeda oleh Admin secara Global.', 423, 'GLOBAL_POLICY_PAUSED');
    }
    if (policy.error) {
      await releaseIdempotency(env, user.id, ticket);
      return fail('Policy Global belum dikonfigurasi oleh Admin.', 503, 'POLICY_NOT_CONFIGURED');
    }
    const endsAt = new Date(Date.now() + duration * 1000).toISOString();
    const id = randomId();
    const factorBp = secureRandomInt(FACTOR_MIN_BP / 100, FACTOR_MAX_BP / 100) * 100;
    const probabilityWin = secureRandomInt(0, 9999) < Number(policy.effective);
    const plannedOutcome = policy.mode === 'PROBABILITY'
      ? (probabilityWin ? 'MENANG' : 'KALAH') : null;
    const winMinor = plannedOutcome === 'MENANG' ? calculateKoinWinMinor(stake, factorBp) : 0;
    const batch = policy.mode === 'BATCH_QUOTA' ? await ensureQuotaBatch(env, policy) : null;
    const policyGuard = buildPolicyAcceptanceGuard(policy, user.id, now);
    const successBody = {
      ok: true, round: { id, status: 'ACTIVE', stake: formatKoinMinor(stake), symbol, direction,
        durationSeconds: duration, startsAt: now, endsAt,
        policy: { scope: policy.scope, effectiveWinrate: formatPercent(policy.effective),
          version: Number(policy.policyVersion), globalVersion: Number(policy.global.version),
          userVersion: policy.userPolicyVersion == null ? null : Number(policy.userPolicyVersion),
          distributionMode: policy.mode } }
    };
    const insertRound = policy.mode === 'PROBABILITY'
      ? env.DB.prepare(`INSERT INTO koin_rounds
        (id,user_id,symbol,direction,stake_minor,duration_seconds,status,starts_at,ends_at,
         policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
         policy_effective_at,global_policy_effective_at,global_policy_id,user_policy_id,
         distribution_mode,batch_id,batch_slot,planned_outcome,planned_factor_bp,planned_win_minor,idempotency_key)
        SELECT ?,?,?,?,?,?,'ACTIVE',?,?,?,?,?,?,?,?,?,?,?,'PROBABILITY',NULL,NULL,?,?,?,?
        FROM koin_accounts a WHERE a.user_id=? AND a.available_minor>=?${policyGuard.sql}`)
        .bind(id,user.id,symbol,direction,stake,duration,now,endsAt,policy.scope,policy.effective,
          policy.policyVersion,policy.global.version,policy.userPolicyVersion,
          policy.policyEffectiveAt,policy.globalPolicyEffectiveAt,policy.global.id,policy.override?.id||null,
          plannedOutcome,plannedOutcome==='MENANG'?factorBp:null,winMinor,ticket.key,user.id,stake,
          ...policyGuard.bindings)
      : env.DB.prepare(`INSERT INTO koin_rounds
        (id,user_id,symbol,direction,stake_minor,duration_seconds,status,starts_at,ends_at,
         policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
         policy_effective_at,global_policy_effective_at,global_policy_id,user_policy_id,
         distribution_mode,batch_id,batch_slot,planned_outcome,planned_factor_bp,planned_win_minor,idempotency_key)
        SELECT ?,?,?,?,?,?,'ACTIVE',?,?,?,?,?,?,?,?,?,?,?,'BATCH_QUOTA',?,
          (SELECT COUNT(*) FROM koin_rounds WHERE batch_id=?),
          json_extract(?, '$[' || (SELECT COUNT(*) FROM koin_rounds WHERE batch_id=?) || ']'),
          CASE WHEN json_extract(?, '$[' || (SELECT COUNT(*) FROM koin_rounds WHERE batch_id=?) || ']')='MENANG' THEN ? ELSE NULL END,
          CASE WHEN json_extract(?, '$[' || (SELECT COUNT(*) FROM koin_rounds WHERE batch_id=?) || ']')='MENANG' THEN ? ELSE 0 END,
          ?
        FROM koin_accounts a WHERE a.user_id=? AND a.available_minor>=?
          AND (SELECT COUNT(*) FROM koin_rounds WHERE batch_id=?) < ?${policyGuard.sql}`)
        .bind(id,user.id,symbol,direction,stake,duration,now,endsAt,policy.scope,policy.effective,
          policy.policyVersion,policy.global.version,policy.userPolicyVersion,
          policy.policyEffectiveAt,policy.globalPolicyEffectiveAt,policy.global.id,policy.override?.id||null,
          batch.id,batch.id,batch.outcome_slots_json,batch.id,batch.outcome_slots_json,batch.id,factorBp,
          batch.outcome_slots_json,batch.id,winMinor,ticket.key,user.id,stake,batch.id,batch.batch_size,
          ...policyGuard.bindings);
    const statements = [
      insertRound,
      env.DB.prepare(`UPDATE koin_accounts SET available_minor=available_minor-?,reserved_minor=reserved_minor+?,
          version=version+1,updated_at=?
        WHERE user_id=? AND available_minor>=? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND user_id=?)`)
        .bind(stake,stake,now,user.id,stake,id,user.id),
      env.DB.prepare(`INSERT INTO koin_ledger
        (id,user_id,event_type,delta_available_minor,delta_reserved_minor,available_after_minor,reserved_after_minor,
         reference_type,reference_id,actor_user_id,idempotency_key,reason)
        SELECT ?,a.user_id,'ROUND_RESERVATION',?,?,a.available_minor,a.reserved_minor,
          'KOIN_ROUND',?,? ,?,'Reservasi modal ronde'
        FROM koin_accounts a JOIN koin_rounds r ON r.user_id=a.user_id
        WHERE a.user_id=? AND r.id=? AND r.status='ACTIVE'
          AND NOT EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=a.user_id AND idempotency_key=?)`)
        .bind(randomId(),-stake,stake,id,user.id,'reserve:'+id,user.id,id,'reserve:'+id),
      env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
        SELECT ?,?,'KOIN_ROUND_RESERVED','KOIN_ROUND',?,?
        WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE reference_type='KOIN_ROUND' AND reference_id=? AND event_type='ROUND_RESERVATION')`)
        .bind(randomId(),user.id,id,JSON.stringify({stake:formatKoinMinor(stake),symbol,direction,durationSeconds:duration,
          policyScope:policy.scope,winrateBp:policy.effective,policyVersion:policy.policyVersion,
          globalPolicyVersion:policy.global.version,distributionMode:policy.mode,
          policyId:policy.policyId,policyEffectiveAt:policy.policyEffectiveAt,
          globalPolicyId:policy.global.id,globalPolicyEffectiveAt:policy.globalPolicyEffectiveAt,
          userPolicyId:policy.override?.id||null}),id),
      completeIdempotencyStatement(env,user.id,ticket,successBody,
        `EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND user_id=?)`,[id,user.id])
    ];
    const results = await env.DB.batch(statements);
    if (!(Number(results?.[0]?.meta?.changes) > 0)) {
      await releaseIdempotency(env,user.id,ticket);
      const currentPolicy = await getEffectivePolicy(env,user.id,nowIso());
      if (currentPolicy.error === 'GLOBAL_PAUSED') {
        return fail('Pembukaan ronde dijeda oleh Admin secara Global.',423,'GLOBAL_POLICY_PAUSED');
      }
      if (currentPolicy.error || currentPolicy.policyId !== policy.policyId
          || currentPolicy.global.id !== policy.global.id) {
        return fail('Policy berubah saat ronde dikonfirmasi. Periksa policy terbaru lalu ulangi.',409,'POLICY_CHANGED_RETRY');
      }
      const currentBatch = batch ? await env.DB.prepare(`SELECT COUNT(*) AS n FROM koin_rounds WHERE batch_id=?`).bind(batch.id).first() : null;
      if (batch && Number(currentBatch?.n || 0) >= Number(batch.batch_size)) {
        return fail('Slot batch baru saja penuh. Ulangi konfirmasi dengan kunci idempotensi baru.', 409, 'BATCH_FULL_RETRY');
      }
      return fail('Koin tersedia tidak mencukupi untuk modal ronde ini.', 409, 'INSUFFICIENT_KOIN');
    }
    const row = await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(id,user.id).first();
    return json({ ...successBody, round: publicRound(row), account: await memberAccount(env,user.id) }, 201);
  } catch (error) {
    await releaseIdempotency(env,user.id,ticket);
    throw error;
  }
}
export async function settleRound(env, roundId, actorId = null, source = 'SCHEDULED', currentTime = nowIso()) {
  const round = await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=?').bind(roundId).first();
  if (!round) return { settled:false, missing:true };
  if (round.status === 'SETTLED') return { settled:true, alreadySettled:true, outcome:round.final_outcome };
  const existingLedger = await env.DB.prepare(`SELECT id FROM koin_ledger
    WHERE reference_type='KOIN_ROUND' AND reference_id=? AND event_type='ROUND_SETTLEMENT' LIMIT 1`)
    .bind(roundId).first();
  if (existingLedger) {
    const now=nowIso();
    await env.DB.batch([
      env.DB.prepare(`UPDATE koin_rounds SET status='SETTLED',final_outcome=planned_outcome,settled_at=COALESCE(settled_at,?)
        WHERE id=? AND status IN ('ACTIVE','SETTLING','RECONCILIATION_REQUIRED')`).bind(now,roundId),
      env.DB.prepare(`INSERT INTO koin_recovery_events(id,round_id,action,outcome,detail,actor_user_id)
        SELECT ?,?,'SETTLEMENT_FINALIZED',planned_outcome,?,? FROM koin_rounds WHERE id=? AND status='SETTLED'`)
        .bind(randomId(),roundId,'Finalisasi berdasarkan ledger settlement yang sudah ada.',actorId,roundId)
    ]);
    const final = await env.DB.prepare('SELECT final_outcome FROM koin_rounds WHERE id=?').bind(roundId).first();
    return { settled:true, recovered:true, outcome:final?.final_outcome };
  }
  const now=currentTime;
  if (round.status==='ACTIVE' && String(round.ends_at)>now) return {settled:false,notDue:true};
  try {
    await env.DB.batch([
      env.DB.prepare(`UPDATE koin_rounds
        SET status='SETTLING',
            settlement_available_before=COALESCE(settlement_available_before,
              (SELECT available_minor FROM koin_accounts WHERE user_id=koin_rounds.user_id)),
            settlement_reserved_before=COALESCE(settlement_reserved_before,
              (SELECT reserved_minor FROM koin_accounts WHERE user_id=koin_rounds.user_id))
        WHERE id=? AND status IN ('ACTIVE','SETTLING','RECONCILIATION_REQUIRED') AND ends_at<=?`)
        .bind(roundId,now),
      env.DB.prepare(`UPDATE koin_accounts SET
          available_minor=available_minor+CASE WHEN (SELECT planned_outcome FROM koin_rounds WHERE id=? AND status='SETTLING')='MENANG'
            THEN (SELECT stake_minor+planned_win_minor FROM koin_rounds WHERE id=?) ELSE 0 END,
          reserved_minor=reserved_minor-(SELECT stake_minor FROM koin_rounds WHERE id=?),
          version=version+1,updated_at=?
        WHERE user_id=(SELECT user_id FROM koin_rounds WHERE id=? AND status='SETTLING')
          AND available_minor=(SELECT settlement_available_before FROM koin_rounds WHERE id=?)
          AND reserved_minor=(SELECT settlement_reserved_before FROM koin_rounds WHERE id=?)
          AND reserved_minor >= (SELECT stake_minor FROM koin_rounds WHERE id=?)`)
        .bind(roundId,roundId,roundId,now,roundId,roundId,roundId,roundId),
      env.DB.prepare(`INSERT INTO koin_ledger
        (id,user_id,event_type,delta_available_minor,delta_reserved_minor,available_after_minor,reserved_after_minor,
         reference_type,reference_id,actor_user_id,idempotency_key,reason)
        SELECT ?,r.user_id,'ROUND_SETTLEMENT',
          CASE WHEN r.planned_outcome='MENANG' THEN r.stake_minor+r.planned_win_minor ELSE 0 END,
          -r.stake_minor,a.available_minor,a.reserved_minor,'KOIN_ROUND',r.id,?,'settle:'||r.id,
          CASE WHEN r.planned_outcome='MENANG' THEN 'Settlement MENANG' ELSE 'Settlement KALAH' END
        FROM koin_rounds r JOIN koin_accounts a ON a.user_id=r.user_id
        WHERE r.id=? AND r.status='SETTLING'
          AND a.available_minor=r.settlement_available_before+
            CASE WHEN r.planned_outcome='MENANG' THEN r.stake_minor+r.planned_win_minor ELSE 0 END
          AND a.reserved_minor=r.settlement_reserved_before-r.stake_minor
          AND NOT EXISTS(SELECT 1 FROM koin_ledger l WHERE l.reference_type='KOIN_ROUND'
            AND l.reference_id=r.id AND l.event_type='ROUND_SETTLEMENT')`)
        .bind(randomId(),actorId,roundId),
      env.DB.prepare(`UPDATE koin_rounds SET status='SETTLED',final_outcome=planned_outcome,settled_at=?
        WHERE id=? AND status='SETTLING' AND EXISTS(SELECT 1 FROM koin_ledger
          WHERE reference_type='KOIN_ROUND' AND reference_id=? AND event_type='ROUND_SETTLEMENT')`)
        .bind(now,roundId,roundId),
      env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
        SELECT ?,?,'KOIN_ROUND_SETTLED','KOIN_ROUND',?,?
        WHERE EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='SETTLED')`)
        .bind(randomId(),actorId,roundId,JSON.stringify({source}),roundId)
    ]);
  } catch(error) {
    await env.DB.prepare(`UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED'
      WHERE id=? AND status IN ('ACTIVE','SETTLING')`).bind(roundId).run().catch(()=>{});
    await env.DB.prepare(`INSERT INTO koin_recovery_events(id,round_id,action,outcome,detail,actor_user_id)
      VALUES(?,?,'RECONCILIATION_REQUIRED',NULL,?,?)`)
      .bind(randomId(),roundId,String(error?.message||'Settlement exception').slice(0,240),actorId).run().catch(()=>{});
    throw error;
  }
  const final = await env.DB.prepare('SELECT status,final_outcome FROM koin_rounds WHERE id=?').bind(roundId).first();
  if (final?.status !== 'SETTLED') {
    await env.DB.prepare(`UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED'
      WHERE id=? AND status='SETTLING'`).bind(roundId).run();
    await env.DB.prepare(`INSERT INTO koin_recovery_events(id,round_id,action,outcome,detail,actor_user_id)
      VALUES(?,?,'RECONCILIATION_REQUIRED',NULL,'Ledger settlement belum cocok dengan snapshot saldo.',?)`)
      .bind(randomId(),roundId,actorId).run();
    return {settled:false,reconciliationRequired:true};
  }
  return {settled:true,outcome:final.final_outcome};
}
export async function reconcileDueKoinRounds(env, limit = 100, actorId = null, source = 'SCHEDULED', userId = null, currentTime = nowIso()) {
  const boundedLimit=Math.max(1,Math.min(500,Number(limit)||100));
  const dueSql=`SELECT id FROM koin_rounds
    WHERE status IN ('ACTIVE','SETTLING','RECONCILIATION_REQUIRED') AND ends_at<=?
    ORDER BY ends_at ASC LIMIT ?`;
  const rows = userId
    ? await env.DB.prepare(dueSql.replace('WHERE status','WHERE user_id=? AND status'))
        .bind(userId,currentTime,boundedLimit).all()
    : await env.DB.prepare(dueSql).bind(currentTime,boundedLimit).all();
  const results=[];
  for (const row of rows.results || []) {
    try { results.push({id:row.id,...await settleRound(env,row.id,actorId,source,currentTime)}); }
    catch(error) { results.push({id:row.id,settled:false,error:String(error?.message||'recovery failed').slice(0,180)}); }
  }
  return { processed:results.length, settled:results.filter(r=>r.settled&&!r.alreadySettled).length,
    reconciliationRequired:results.filter(r=>r.reconciliationRequired||r.error).length, results };
}
