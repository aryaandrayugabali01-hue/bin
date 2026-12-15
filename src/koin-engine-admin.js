import {
  parseKoinMinor,formatKoinMinor,safeInt,beginIdempotency,randomId,nowIso,memberAccount,
  releaseIdempotency,completeIdempotencyStatement,parseWinrateBp,formatPercent,MAX_SAFE_MINOR
} from './koin-engine-core.js';

export async function provisionKoin({ request, env, admin, body, json, fail }) {
  if (admin.role !== 'admin') return fail('Akses provisioning hanya untuk Admin.', 403, 'FORBIDDEN');
  const userId = String(body.userId || '').trim();
  const amount = parseKoinMinor(body.amount);
  const reason = String(body.reason || '').trim().slice(0,250);
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return fail('ID Member tidak valid.',400,'INVALID_USER');
  if (!Number.isSafeInteger(amount) || amount <= 0) return fail('Jumlah provisioning harus lebih besar dari 0.00 Koin.',400,'INVALID_AMOUNT');
  if (reason.length < 5) return fail('Alasan provisioning minimal 5 karakter.',400,'REASON_REQUIRED');
  const target = await env.DB.prepare(`SELECT id,display_name,status,role FROM users WHERE id=? LIMIT 1`).bind(userId).first();
  if (!target || target.role !== 'user' || target.status !== 'ACTIVE') {
    return fail('Target harus merupakan akun Member aktif.',404,'MEMBER_NOT_ACTIVE');
  }
  const before = await env.DB.prepare(`SELECT available_minor,reserved_minor FROM koin_accounts WHERE user_id=?`).bind(userId).first();
  if (!before) return fail('Akun Koin belum tersedia untuk Member ini.',409,'KOIN_ACCOUNT_MISSING');
  if (Number(before.available_minor) + amount > MAX_SAFE_MINOR) return fail('Saldo melewati batas presisi aman sistem.',400,'BALANCE_LIMIT');
  const payload = { userId, amountMinor: amount, reason };
  const ticket = await beginIdempotency(env,admin.id,'KOIN_ADMIN_PROVISION',request,payload,json,fail);
  if (ticket.error) return ticket.error;
  if (ticket.replay) return json({ ...ticket.replay, replayed:true });
  const ledgerKey = 'admin-provision:' + ticket.key;
  const priorLedger = await env.DB.prepare(`SELECT delta_available_minor,available_after_minor,reason,reference_id
    FROM koin_ledger WHERE user_id=? AND idempotency_key=? AND event_type='ADMIN_PROVISION' LIMIT 1`)
    .bind(userId,ledgerKey).first();
  if (priorLedger) {
    const recoveredResponse = { ok:true, provision:{ userId,
      amount:formatKoinMinor(priorLedger.delta_available_minor), reason:priorLedger.reason,
      availableAfter:formatKoinMinor(priorLedger.available_after_minor) } };
    await env.DB.prepare(`UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=?
      WHERE user_id=? AND operation='KOIN_ADMIN_PROVISION' AND idempotency_key=? AND status='PROCESSING'`)
      .bind(JSON.stringify(recoveredResponse),nowIso(),admin.id,ticket.key).run();
    return json({ ...recoveredResponse, replayed:true, account:await memberAccount(env,userId) });
  }
  if (Number(before.available_minor) + amount > MAX_SAFE_MINOR) return fail('Saldo melewati batas presisi aman sistem.',400,'BALANCE_LIMIT');
  const afterAvailable = Number(before.available_minor) + amount;
  const responseBody = { ok:true, provision:{ userId, amount:formatKoinMinor(amount), reason, availableAfter:formatKoinMinor(afterAvailable) } };
  const eventId = randomId(), referenceId = randomId(), now = nowIso();
  try {
    const results = await env.DB.batch([
      env.DB.prepare(`UPDATE koin_accounts SET available_minor=available_minor+?,version=version+1,updated_at=?
        WHERE user_id=? AND available_minor=? AND reserved_minor=? AND EXISTS
          (SELECT 1 FROM users WHERE id=? AND role='user' AND status='ACTIVE')
          AND NOT EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=? AND idempotency_key=?)`)
        .bind(amount,now,userId,Number(before.available_minor),Number(before.reserved_minor),userId,userId,ledgerKey),
      env.DB.prepare(`INSERT INTO koin_ledger
        (id,user_id,event_type,delta_available_minor,delta_reserved_minor,available_after_minor,reserved_after_minor,
         reference_type,reference_id,actor_user_id,idempotency_key,reason)
        SELECT ?,a.user_id,'ADMIN_PROVISION',?,0,a.available_minor,a.reserved_minor,
          'ADMIN_PROVISION',?,?,?,?
        FROM koin_accounts a WHERE a.user_id=? AND a.available_minor=? AND a.reserved_minor=?
          AND changes()>0
          AND NOT EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=a.user_id AND idempotency_key=?)`)
        .bind(eventId,amount,referenceId,admin.id,ledgerKey,reason,userId,afterAvailable,
          Number(before.reserved_minor),ledgerKey),
      env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
        SELECT ?,?,'KOIN_ADMIN_PROVISIONED','KOIN_ACCOUNT',?,?
        WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE id=? AND event_type='ADMIN_PROVISION')`)
        .bind(randomId(),admin.id,userId,JSON.stringify({targetUserId:userId,memberName:target.display_name,
          amount:formatKoinMinor(amount),reason,ledgerId:eventId,referenceId,availableAfter:formatKoinMinor(afterAvailable)}),eventId),
      completeIdempotencyStatement(env,admin.id,ticket,responseBody,
        `EXISTS(SELECT 1 FROM koin_ledger WHERE id=? AND event_type='ADMIN_PROVISION')`,[eventId])
    ]);
    if (!(Number(results?.[0]?.meta?.changes) > 0) || !(Number(results?.[1]?.meta?.changes) > 0)) {
      await releaseIdempotency(env,admin.id,ticket);
      return fail('Provisioning tidak diterapkan karena saldo akun berubah atau akun tidak lagi aktif. Muat ulang data.',409,'PROVISION_CONFLICT');
    }
    return json({ ...responseBody, account:await memberAccount(env,userId) },201);
  } catch (error) {
    await releaseIdempotency(env,admin.id,ticket);
    throw error;
  }
}
function policyAuditAction(scope, previous, active, paused, effectiveAt, now) {
  if (effectiveAt > now) return 'KOIN_POLICY_SCHEDULED';
  if (!previous) return 'KOIN_POLICY_CREATED';
  if (scope === 'GLOBAL' && paused && Number(previous.is_paused) !== 1) return 'KOIN_POLICY_PAUSED';
  if (scope === 'GLOBAL' && !paused && Number(previous.is_paused) === 1 && active) return 'KOIN_POLICY_RESUMED';
  if (!active && Number(previous.is_active) === 1) return 'KOIN_POLICY_DEACTIVATED';
  if (active && Number(previous.is_active) !== 1) return 'KOIN_POLICY_ACTIVATED';
  return 'KOIN_POLICY_UPDATED';
}
export async function updatePolicy({ request, env, admin, body, json, fail }) {
  if (admin.role !== 'admin') return fail('Akses konfigurasi Winrate hanya untuk Admin.',403,'FORBIDDEN');
  const scope = String(body.scope || '').trim().toUpperCase();
  const targetUserId = scope === 'PER_USER' ? String(body.userId || '').trim() : null;
  const reason = String(body.reason || '').trim().slice(0,250);
  const winrate = parseWinrateBp(body.winrate ?? body.targetWinrate);
  if (!['GLOBAL','PER_USER'].includes(scope)) return fail('Scope harus GLOBAL atau PER_USER.',400,'INVALID_SCOPE');
  if (scope==='PER_USER' && !/^[0-9a-f-]{36}$/i.test(targetUserId)) return fail('Target Member tidak valid.',400,'INVALID_USER');
  if (winrate===null) return fail('Target winrate harus 0.00 sampai 100.00 persen.',400,'INVALID_WINRATE');
  if (reason.length < 5) return fail('Alasan perubahan policy minimal 5 karakter.',400,'REASON_REQUIRED');
  if (scope==='PER_USER') {
    const target = await env.DB.prepare(`SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' LIMIT 1`).bind(targetUserId).first();
    if (!target) return fail('Target harus merupakan akun Member aktif.',404,'MEMBER_NOT_ACTIVE');
  }
  const mode = scope === 'GLOBAL' ? String(body.distributionMode || 'PROBABILITY').toUpperCase() : 'INHERIT_GLOBAL';
  const batchSize = scope === 'GLOBAL' ? (body.batchSize === undefined ? 100 : safeInt(body.batchSize,2,1000)) : null;
  if (scope==='GLOBAL' && !['PROBABILITY','BATCH_QUOTA'].includes(mode)) return fail('Mode distribusi tidak valid.',400,'INVALID_DISTRIBUTION_MODE');
  if (scope==='GLOBAL' && batchSize===null) return fail('Ukuran batch harus 2 sampai 1000.',400,'INVALID_BATCH_SIZE');
  const active = body.active === undefined ? true : body.active === true;
  const paused = scope==='GLOBAL' && body.paused === true;
  if (paused && !active) return fail('Policy Global tidak dapat sekaligus PAUSED dan INACTIVE.',400,'INVALID_POLICY_STATUS');
  let effectiveAt = nowIso();
  if (body.effectiveAt !== undefined && body.effectiveAt !== null && body.effectiveAt !== '') {
    const parsedEffectiveAt = Date.parse(body.effectiveAt);
    if (!Number.isFinite(parsedEffectiveAt)) return fail('Waktu efektif tidak valid.',400,'INVALID_EFFECTIVE_AT');
    effectiveAt = new Date(parsedEffectiveAt).toISOString();
  }
  const payload = { scope,targetUserId,winrate,mode,batchSize,active,paused,effectiveAt,reason };
  const ticket = await beginIdempotency(env,admin.id,'KOIN_POLICY_UPDATE',request,payload,json,fail);
  if (ticket.error) return ticket.error;
  if (ticket.replay) return json({ ...ticket.replay, replayed:true });
  const previous = scope==='GLOBAL'
    ? await env.DB.prepare(`SELECT * FROM koin_policies WHERE scope='GLOBAL' ORDER BY version DESC LIMIT 1`).first()
    : await env.DB.prepare(`SELECT * FROM koin_policies WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 1`).bind(targetUserId).first();
  const versionRow = scope==='GLOBAL'
    ? await env.DB.prepare(`SELECT COALESCE(MAX(version),0) AS v FROM koin_policies WHERE scope='GLOBAL'`).first()
    : await env.DB.prepare(`SELECT COALESCE(MAX(version),0) AS v FROM koin_policies WHERE scope='PER_USER' AND target_user_id=?`).bind(targetUserId).first();
  const version = Number(versionRow?.v || 0)+1;
  const policyId = randomId(), now=nowIso();
  const previousValue = previous ? { winrateBp:Number(previous.target_winrate_bp), active:Number(previous.is_active)===1,
    paused:Number(previous.is_paused)===1, mode:previous.distribution_mode, batchSize:Number(previous.batch_size), version:Number(previous.version) } : null;
  const latestGlobal = scope==='PER_USER'
    ? await env.DB.prepare(`SELECT distribution_mode,batch_size FROM koin_policies
        WHERE scope='GLOBAL' AND effective_at<=? ORDER BY version DESC LIMIT 1`).bind(nowIso()).first()
    : null;
  const distributionMode = scope==='GLOBAL' ? mode : (latestGlobal?.distribution_mode || 'PROBABILITY');
  const finalBatchSize = scope==='GLOBAL' ? batchSize : (Number(latestGlobal?.batch_size)||100);
  const dbWinrate = winrate;
  const responseBody = {ok:true,policy:{id:policyId,scope,userId:targetUserId,version,
    winrate:formatPercent(dbWinrate),winrateBp:dbWinrate,distributionMode,batchSize:finalBatchSize,
    active,paused,effectiveAt,reason}};
  try {
    const result = await env.DB.batch([
      env.DB.prepare(`INSERT INTO koin_policies
        (id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_active,is_paused,
         effective_at,actor_user_id,reason)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(policyId,scope,targetUserId,version,dbWinrate,distributionMode,finalBatchSize,active?1:0,
          paused?1:0,effectiveAt,admin.id,reason),
      env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
        SELECT ?,?,?, 'KOIN_POLICY',?,?
        WHERE EXISTS(SELECT 1 FROM koin_policies WHERE id=?)`)
        .bind(randomId(),admin.id,policyAuditAction(scope,previous,active,paused,effectiveAt,now),policyId,
          JSON.stringify({scope,targetUserId,previous:previousValue,
            next:{id:policyId,winrateBp:dbWinrate,active,paused,distributionMode,batchSize:finalBatchSize,effectiveAt,version},
            reason,actorRole:admin.role,actorId:admin.id,policyId,requestId:ticket.key}),policyId),
      completeIdempotencyStatement(env,admin.id,ticket,responseBody,
        `EXISTS(SELECT 1 FROM koin_policies WHERE id=?)`,[policyId])
    ]);
    if (!(Number(result?.[0]?.meta?.changes)>0)) {
      await releaseIdempotency(env,admin.id,ticket);
      return fail('Policy tidak tersimpan.',409,'POLICY_SAVE_FAILED');
    }
    return json(responseBody,201);
  } catch(error) {
    await releaseIdempotency(env,admin.id,ticket);
    throw error;
  }
}
