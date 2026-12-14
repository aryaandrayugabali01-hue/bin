export class WinratePolicyError extends Error {
  constructor(message, status = 400, code = 'WINRATE_BAD_REQUEST') {
    super(message);
    this.name = 'WinratePolicyError';
    this.status = status;
    this.code = code;
  }
}

function validateActor(actor) {
  if (!actor || actor.role !== 'admin' || !actor.id) {
    throw new WinratePolicyError('Hanya Admin terautentikasi yang dapat mengubah policy Winrate.', 403, 'FORBIDDEN');
  }
}

function validatePercent(value) {
  const percent = Number(value);
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
    throw new WinratePolicyError('Target Winrate harus integer 0 sampai 100.', 400, 'INVALID_WINRATE_PERCENT');
  }
  return percent;
}

function validateReason(value) {
  const reason = String(value || '').trim();
  if (reason.length < 5 || reason.length > 180) {
    throw new WinratePolicyError('Alasan perubahan wajib 5 sampai 180 karakter.', 400, 'INVALID_POLICY_REASON');
  }
  return reason;
}

function validateIdempotencyKey(value) {
  const key = String(value || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
    throw new WinratePolicyError('Idempotency-Key wajib 16 sampai 128 karakter.', 400, 'INVALID_IDEMPOTENCY_KEY');
  }
  return key;
}

async function digest(value) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function findRequest(db, actorId, operation, key) {
  return db.prepare(`
    SELECT request_hash,request_state,response_json
    FROM koin_idempotency_requests
    WHERE actor_id=? AND operation=? AND idempotency_key=?
    LIMIT 1
  `).bind(actorId, operation, key).first();
}

function replayRequest(existing, requestHash) {
  if (!existing) return null;
  if (existing.request_hash !== requestHash) {
    throw new WinratePolicyError('Idempotency-Key sudah dipakai untuk perubahan policy yang berbeda.', 409, 'IDEMPOTENCY_KEY_REUSED');
  }
  if (existing.request_state === 'COMPLETED' && existing.response_json) {
    let body;
    try { body = JSON.parse(existing.response_json); }
    catch { throw new WinratePolicyError('Hasil perubahan policy sebelumnya tidak dapat dibaca.', 503, 'WINRATE_IDEMPOTENCY_RESULT_INVALID'); }
    return { ...body, replayed: true };
  }
  throw new WinratePolicyError('Perubahan policy dengan kunci ini masih diproses atau perlu rekonsiliasi.', 409, 'IDEMPOTENCY_IN_PROGRESS');
}

async function persistPolicy({ db, actor, operation, key, requestHash, policy, before, now }) {
  const policyId = crypto.randomUUID();
  const auditId = crypto.randomUUID();
  const response = { ok: true, policy: { ...policy, id: policyId, actorUserId: actor.id, effectiveAt: now } };
  const statements = [
    db.prepare(`
      INSERT INTO koin_idempotency_requests(
        actor_id,operation,idempotency_key,request_hash,request_state
      ) VALUES (?,?,?,?,'PROCESSING')
    `).bind(actor.id, operation, key, requestHash),
    db.prepare(`
      INSERT INTO admin_winrate_policy_versions(
        id,scope,target_user_id,policy_version,target_winrate_percent,
        policy_state,distribution_mode,batch_size,effective_at,effective_until,
        actor_user_id,reason,request_id,created_at
      ) VALUES (?,?,?,?,?,?,?,?,?,NULL,?,?,?,?)
    `).bind(
      policyId,policy.scope,policy.targetUserId,policy.policyVersion,
      policy.targetWinratePercent,policy.policyState,
      policy.distributionMode,policy.batchSize,now,actor.id,
      policy.reason,key,now
    ),
    db.prepare(`
      INSERT INTO koin_audit_events(
        id,actor_id,actor_role,action,entity_type,entity_id,target_user_id,
        reason,before_json,after_json,request_id,created_at
      ) VALUES (?,?,'admin',?,?,?,?,?,?,?,?,?)
    `).bind(
      auditId,actor.id,policy.action,'WINRATE_POLICY',policyId,
      policy.targetUserId,policy.reason,JSON.stringify(before||{}),
      JSON.stringify(response.policy),key,now
    ),
    db.prepare(`
      UPDATE koin_idempotency_requests
      SET request_state='COMPLETED',response_json=?,completed_at=?
      WHERE actor_id=? AND operation=? AND idempotency_key=? AND request_state='PROCESSING'
    `).bind(JSON.stringify(response),now,actor.id,operation,key)
  ];

  try {
    const results = await db.batch(statements);
    if (results.length !== 4 || results.some(result => Number(result?.meta?.changes || 0) !== 1)) {
      throw new Error('Atomic Winrate policy batch did not complete every statement.');
    }
  } catch (error) {
    const latest = await findRequest(db, actor.id, operation, key).catch(() => null);
    const replay = replayRequest(latest, requestHash);
    if (replay) return { status: 200, body: replay };
    throw new WinratePolicyError('Policy belum tersimpan. Muat ulang konfigurasi dan ulangi dengan kunci idempotensi yang sama.', 409, 'WINRATE_POLICY_CONFLICT');
  }

  return { status: 201, body: response };
}

export async function getWinratePolicies(db) {
  const global = await db.prepare(`
    SELECT id,scope,target_user_id,policy_version,target_winrate_percent,
      policy_state,distribution_mode,batch_size,effective_at,actor_user_id,
      reason,created_at
    FROM admin_winrate_policy_versions
    WHERE scope='GLOBAL'
    ORDER BY policy_version DESC
    LIMIT 1
  `).first();

  const users = await db.prepare(`
    SELECT p.id,p.scope,p.target_user_id,u.display_name,u.status,
      p.policy_version,p.target_winrate_percent,p.policy_state,
      p.effective_at,p.actor_user_id,p.reason,p.created_at
    FROM admin_winrate_policy_versions p
    JOIN users u ON u.id=p.target_user_id
    WHERE p.scope='PER_USER'
      AND p.policy_version=(
        SELECT MAX(latest.policy_version)
        FROM admin_winrate_policy_versions latest
        WHERE latest.scope='PER_USER'
          AND latest.target_user_id=p.target_user_id
      )
    ORDER BY u.display_name COLLATE NOCASE
  `).all();

  return {
    global: global ? {
      id:global.id,
      version:Number(global.policy_version),
      targetWinratePercent:Number(global.target_winrate_percent),
      state:global.policy_state,
      mode:global.distribution_mode,
      batchSize:global.batch_size===null?null:Number(global.batch_size),
      effectiveAt:global.effective_at,
      actorUserId:global.actor_user_id,
      reason:global.reason,
      createdAt:global.created_at
    } : null,
    perUser: (users.results||[]).map(row => ({
      id:row.id,
      userId:row.target_user_id,
      displayName:row.display_name,
      userStatus:row.status,
      version:Number(row.policy_version),
      targetWinratePercent:Number(row.target_winrate_percent),
      state:row.policy_state,
      effectiveAt:row.effective_at,
      actorUserId:row.actor_user_id,
      reason:row.reason,
      createdAt:row.created_at
    }))
  };
}

export async function getEffectiveWinratePolicy(db, userId) {
  const global = await db.prepare(`
    SELECT id,policy_version,target_winrate_percent,policy_state,distribution_mode,effective_at
    FROM admin_winrate_policy_versions
    WHERE scope='GLOBAL'
    ORDER BY policy_version DESC
    LIMIT 1
  `).first();

  if (!global) return { allowed:false, reason:'GLOBAL_NOT_CONFIGURED' };
  if (global.policy_state !== 'ACTIVE') return { allowed:false, reason:'GLOBAL_PAUSED', globalVersion:Number(global.policy_version) };

  const override = await db.prepare(`
    SELECT id,policy_version,target_winrate_percent,policy_state,effective_at
    FROM admin_winrate_policy_versions
    WHERE scope='PER_USER' AND target_user_id=?
    ORDER BY policy_version DESC
    LIMIT 1
  `).bind(userId).first();

  if (override && override.policy_state === 'ACTIVE') {
    return {
      allowed:true,
      scope:'PER_USER',
      targetWinratePercent:Number(override.target_winrate_percent),
      policyVersion:Number(override.policy_version),
      userPolicyId:override.id,
      userPolicyVersion:Number(override.policy_version),
      policyEffectiveAt:override.effective_at,
      globalPolicyEffectiveAt:global.effective_at,
      globalPolicyVersion:Number(global.policy_version),
      distributionMode:global.distribution_mode
    };
  }

  return {
    allowed:true,
    scope:'GLOBAL',
    targetWinratePercent:Number(global.target_winrate_percent),
    policyVersion:Number(global.policy_version),
    globalPolicyVersion:Number(global.policy_version),
    userPolicyId:null,
    userPolicyVersion:null,
    policyEffectiveAt:global.effective_at,
    globalPolicyEffectiveAt:global.effective_at,
    distributionMode:global.distribution_mode
  };
}

export async function setGlobalWinratePolicy({ db, actor, targetWinratePercent, policyState='ACTIVE', distributionMode='PROBABILITY', reason, idempotencyKey, now=new Date().toISOString() }) {
  validateActor(actor);
  const percent = validatePercent(targetWinratePercent);
  const state = String(policyState||'').toUpperCase();
  if (!['ACTIVE','PAUSED'].includes(state)) {
    throw new WinratePolicyError('Status Global hanya ACTIVE atau PAUSED.', 400, 'INVALID_GLOBAL_POLICY_STATE');
  }
  const mode = String(distributionMode||'').toUpperCase();
  if (mode === 'BATCH_QUOTA') {
    throw new WinratePolicyError('BATCH_QUOTA belum dapat diaktifkan karena aturan alokasi sisa kuota belum ditetapkan.', 409, 'BATCH_QUOTA_NOT_READY');
  }
  if (mode !== 'PROBABILITY') {
    throw new WinratePolicyError('Mode distribusi yang tersedia untuk implementasi ini adalah PROBABILITY.', 400, 'INVALID_WINRATE_MODE');
  }
  const auditReason = validateReason(reason);
  const key = validateIdempotencyKey(idempotencyKey);
  const operation = 'ADMIN_WINRATE_GLOBAL_POLICY';
  const requestHash = await digest(JSON.stringify({ percent,state,mode,reason:auditReason }));
  const existing = await findRequest(db, actor.id, operation, key);
  const replay = replayRequest(existing, requestHash);
  if (replay) return { status:200, body:replay };

  const before = await db.prepare(`
    SELECT policy_version,target_winrate_percent,policy_state,distribution_mode
    FROM admin_winrate_policy_versions
    WHERE scope='GLOBAL'
    ORDER BY policy_version DESC LIMIT 1
  `).first();
  const max = await db.prepare(`
    SELECT COALESCE(MAX(policy_version),0) AS current_version
    FROM admin_winrate_policy_versions WHERE scope='GLOBAL'
  `).first();
  const policy = {
    scope:'GLOBAL',
    targetUserId:null,
    policyVersion:Number(max?.current_version||0)+1,
    targetWinratePercent:percent,
    policyState:state,
    distributionMode:mode,
    batchSize:null,
    reason:auditReason,
    action:'ADMIN_WINRATE_GLOBAL_POLICY_UPDATED'
  };
  return persistPolicy({ db,actor,operation,key,requestHash,policy,before,now });
}

export async function setPerUserWinratePolicy({ db, actor, targetUserId, targetWinratePercent, enabled=true, reason, idempotencyKey, now=new Date().toISOString() }) {
  validateActor(actor);
  const userId = String(targetUserId||'').trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
    throw new WinratePolicyError('ID Member tidak valid.', 400, 'INVALID_MEMBER_ID');
  }
  const percent = validatePercent(targetWinratePercent);
  if (typeof enabled !== 'boolean') {
    throw new WinratePolicyError('Status override Per User harus boolean.', 400, 'INVALID_USER_POLICY_STATE');
  }
  const state = enabled?'ACTIVE':'DISABLED';
  const auditReason = validateReason(reason);
  const key = validateIdempotencyKey(idempotencyKey);
  const target = await db.prepare(`
    SELECT id,display_name,status
    FROM users WHERE id=? AND role='user' LIMIT 1
  `).bind(userId).first();
  if (!target) throw new WinratePolicyError('Akun Member tidak ditemukan.', 404, 'MEMBER_NOT_FOUND');
  if (target.status !== 'ACTIVE') throw new WinratePolicyError('Policy Per User hanya dapat diubah untuk Member aktif.', 409, 'MEMBER_NOT_ACTIVE');

  const operation = 'ADMIN_WINRATE_PER_USER_POLICY';
  const requestHash = await digest(JSON.stringify({ userId,percent,state,reason:auditReason }));
  const existing = await findRequest(db, actor.id, operation, key);
  const replay = replayRequest(existing, requestHash);
  if (replay) return { status:200, body:replay };

  const before = await db.prepare(`
    SELECT policy_version,target_winrate_percent,policy_state
    FROM admin_winrate_policy_versions
    WHERE scope='PER_USER' AND target_user_id=?
    ORDER BY policy_version DESC LIMIT 1
  `).bind(userId).first();
  const max = await db.prepare(`
    SELECT COALESCE(MAX(policy_version),0) AS current_version
    FROM admin_winrate_policy_versions
    WHERE scope='PER_USER' AND target_user_id=?
  `).bind(userId).first();
  const policy = {
    scope:'PER_USER',
    targetUserId:userId,
    displayName:target.display_name,
    policyVersion:Number(max?.current_version||0)+1,
    targetWinratePercent:percent,
    policyState:state,
    distributionMode:null,
    batchSize:null,
    reason:auditReason,
    action:enabled?'ADMIN_WINRATE_PER_USER_ENABLED':'ADMIN_WINRATE_PER_USER_DISABLED'
  };
  return persistPolicy({ db,actor,operation,key,requestHash,policy,before,now });
}
