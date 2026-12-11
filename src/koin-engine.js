const MAX_MINOR = Number.MAX_SAFE_INTEGER;
const IDEMPOTENCY_TTL_MS = 5 * 60 * 1000;

function apiJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY'
    }
  });
}

function apiFail(message, status = 400, code = 'BAD_REQUEST') {
  return apiJson({ ok: false, error: { code, message } }, status);
}

function makeId() {
  return crypto.randomUUID();
}

function assertLastChange(env, id) {
  return env.DB.prepare(
    'INSERT INTO coin_txn_assertions(id,changed) VALUES(?,changes())'
  ).bind(id);
}

function formatKoin(minor) {
  const value = BigInt(minor);
  return String(value / 100n) + '.' + String(value % 100n).padStart(2, '0');
}

export function parseKoinAmountToMinor(value) {
  const text = String(value ?? '').trim();
  const match = text.match(/^(0|[1-9][0-9]{0,12})(?:\.([0-9]+))?$/);
  if (!match) throw Object.assign(new Error('Nominal Koin harus berupa angka positif.'), { status: 400, code: 'INVALID_KOIN_AMOUNT' });
  const whole = Number(match[1]);
  if (!Number.isSafeInteger(whole)) throw Object.assign(new Error('Nominal Koin melampaui batas.'), { status: 400, code: 'KOIN_AMOUNT_OUT_OF_RANGE' });
  const fraction = match[2] || '';
  const hundredths = Number((fraction + '00').slice(0, 2));
  const extraNonZero = /[1-9]/.test(fraction.slice(2));
  const minor = whole * 100 + hundredths + (extraNonZero ? 1 : 0);
  if (!Number.isSafeInteger(minor) || minor <= 0 || minor > MAX_MINOR) {
    throw Object.assign(new Error('Nominal Koin harus lebih besar dari nol dan berada dalam batas aman.'), { status: 400, code: 'KOIN_AMOUNT_OUT_OF_RANGE' });
  }
  return minor;
}

export function planBatchQuota(targetBps, batchSize, remainderIn = 0) {
  if (!Number.isInteger(targetBps) || targetBps < 0 || targetBps > 10000) throw new RangeError('Winrate basis points must be between 0 and 10000.');
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10000) throw new RangeError('Batch size must be between 1 and 10000.');
  if (!Number.isInteger(remainderIn) || remainderIn < 0 || remainderIn > 9999) throw new RangeError('Quota remainder must be between 0 and 9999.');
  const numerator = targetBps * batchSize + remainderIn;
  const winsPlanned = Math.floor(numerator / 10000);
  return {
    winsPlanned,
    lossesPlanned: batchSize - winsPlanned,
    remainderIn,
    remainderOut: numerator % 10000
  };
}

export function randomBelow(limit) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 0x100000000) throw new RangeError('Random limit must be an integer between 1 and 2^32.');
  if (limit === 1) return 0;
  const range = 0x100000000;
  const ceiling = Math.floor(range / limit) * limit;
  const sample = new Uint32Array(1);
  do { crypto.getRandomValues(sample); } while (sample[0] >= ceiling);
  return sample[0] % limit;
}

export function calculateWinProfitMinor(stakeMinor, factorHundredths) {
  if (!Number.isSafeInteger(stakeMinor) || stakeMinor <= 0 || stakeMinor > MAX_MINOR) throw new RangeError('Stake minor units are invalid.');
  if (!Number.isInteger(factorHundredths) || factorHundredths < 89 || factorHundredths > 95) throw new RangeError('Win factor must be 0.89 through 0.95.');
  const stake = BigInt(stakeMinor);
  const profit = (stake * BigInt(factorHundredths) + 99n) / 100n;
  if (profit > BigInt(MAX_MINOR) || stake + profit > BigInt(MAX_MINOR)) throw new RangeError('Win settlement exceeds the safe Koin balance limit.');
  return Number(profit);
}

export function roundKoinMinor(value) {
  if (!Number.isSafeInteger(value) || value < 0 || value > MAX_MINOR) throw new RangeError('Nilai Koin minor units tidak valid.');
  return value;
}

function normalizePercent(value) {
  const text = String(value ?? '').trim().replace(',', '.');
  if (!/^(?:0|[1-9][0-9]?|100)(?:\.[0-9]{1,2})?$/.test(text)) {
    throw Object.assign(new Error('Target Winrate harus 0 sampai 100 dengan maksimal dua angka desimal.'), { status: 400, code: 'INVALID_WINRATE' });
  }
  const bps = Math.round(Number(text) * 100);
  if (!Number.isInteger(bps) || bps < 0 || bps > 10000) {
    throw Object.assign(new Error('Target Winrate tidak valid.'), { status: 400, code: 'INVALID_WINRATE' });
  }
  return bps;
}

function formatPercent(bps) {
  return Number(bps / 100).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function readBody(request) {
  try { return await request.json(); }
  catch { throw Object.assign(new Error('Format JSON tidak valid.'), { status: 400, code: 'INVALID_JSON' }); }
}

function parseEffectiveDate(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw Object.assign(new Error('Tanggal efektif tidak valid.'), { status: 400, code: 'INVALID_EFFECTIVE_DATE' });
  return date.toISOString();
}

function assertAdmin(user) {
  if (!user || user.role !== 'admin' || user.status !== 'ACTIVE') {
    throw Object.assign(new Error('Akses khusus Admin aktif.'), { status: 403, code: 'FORBIDDEN' });
  }
}

function assertMember(user) {
  if (!user || user.role !== 'user' || user.status !== 'ACTIVE') {
    throw Object.assign(new Error('Akses khusus Member aktif.'), { status: 403, code: 'FORBIDDEN' });
  }
}

async function releaseIdempotency(env, actorId, operation, key) {
  await env.DB.prepare("DELETE FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'")
    .bind(actorId, operation, key).run();
}

async function beginIdempotency(env, actorId, operation, request, payload) {
  const key = String(request.headers.get('Idempotency-Key') || '').trim();
  if (!/^[A-Za-z0-9._:-]{8,128}$/.test(key)) {
    throw Object.assign(new Error('Header Idempotency-Key wajib berisi 8–128 karakter.'), { status: 400, code: 'IDEMPOTENCY_KEY_REQUIRED' });
  }
  const requestHash = await sha256Hex(JSON.stringify(payload));
  const find = () => env.DB.prepare(
    'SELECT request_hash,status,response_json,created_at FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? LIMIT 1'
  ).bind(actorId, operation, key).first();
  let row = await find();
  if (row && row.request_hash !== requestHash) {
    throw Object.assign(new Error('Idempotency-Key sudah digunakan untuk permintaan berbeda.'), { status: 409, code: 'IDEMPOTENCY_KEY_REUSED' });
  }
  if (row?.status === 'COMPLETED') {
    let envelope;
    try { envelope = JSON.parse(row.response_json || '{}'); } catch { envelope = null; }
    if (!envelope || !envelope.payload) throw Object.assign(new Error('Respons idempotensi tidak dapat dipulihkan.'), { status: 500, code: 'IDEMPOTENCY_RESPONSE_CORRUPT' });
    return { key, replay: apiJson(envelope.payload, Number(envelope.status) || 200) };
  }
  if (row?.status === 'PROCESSING') {
    const createdAt = Date.parse(row.created_at || '');
    if (Number.isFinite(createdAt) && Date.now() - createdAt > IDEMPOTENCY_TTL_MS) {
      await releaseIdempotency(env, actorId, operation, key);
      row = await find();
    } else {
      throw Object.assign(new Error('Permintaan dengan kunci ini masih diproses.'), { status: 409, code: 'IDEMPOTENCY_IN_PROGRESS' });
    }
  }
  if (!row) {
    try {
      await env.DB.prepare(
        "INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status) VALUES(?,?,?,?,'PROCESSING')"
      ).bind(actorId, operation, key, requestHash).run();
    } catch {
      const raced = await find();
      if (raced?.request_hash !== requestHash) throw Object.assign(new Error('Idempotency-Key telah digunakan.'), { status: 409, code: 'IDEMPOTENCY_KEY_REUSED' });
      if (raced?.status === 'COMPLETED') {
        const envelope = JSON.parse(raced.response_json || '{}');
        return { key, replay: apiJson(envelope.payload, Number(envelope.status) || 200) };
      }
      throw Object.assign(new Error('Permintaan dengan kunci ini masih diproses.'), { status: 409, code: 'IDEMPOTENCY_IN_PROGRESS' });
    }
  }
  return { key, replay: null };
}

export async function findEffectivePolicy(env, userId, now = new Date().toISOString()) {
  const global = await env.DB.prepare(
    "SELECT * FROM winrate_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL AND effective_from<=? ORDER BY version DESC LIMIT 1"
  ).bind(now).first();
  if (!global || Number(global.enabled) !== 1 || (global.effective_until && global.effective_until <= now)) return { enabled: false, reason: 'GLOBAL_POLICY_INACTIVE', globalPolicy: global || null, userPolicy: null };
  const override = await env.DB.prepare(
    "SELECT * FROM winrate_policy_versions WHERE scope='PER_USER' AND target_user_id=? AND effective_from<=? ORDER BY version DESC LIMIT 1"
  ).bind(userId, now).first();
  if (override && Number(override.enabled) === 1 && (!override.effective_until || override.effective_until > now)) {
    return {
      enabled: true, source: 'PER_USER', targetBps: Number(override.target_bps),
      globalPolicy: global, userPolicy: override, mode: global.distribution_mode,
      batchSize: global.batch_size == null ? null : Number(global.batch_size)
    };
  }
  return {
    enabled: true, source: 'GLOBAL', targetBps: Number(global.target_bps),
    globalPolicy: global, userPolicy: override || null, mode: global.distribution_mode,
    batchSize: global.batch_size == null ? null : Number(global.batch_size)
  };
}

function auditMetadata(details) {
  return JSON.stringify({ ...details, source: 'KOIN_ENGINE', requestId: details.requestId || null });
}

async function memberSummary(env, user) {
  assertMember(user);
  const row = await env.DB.prepare(
    'SELECT available_minor,reserved_minor,updated_at FROM coin_accounts WHERE user_id=? LIMIT 1'
  ).bind(user.id).first();
  if (!row) return apiFail('Akun Koin belum diprovisikan.', 409, 'KOIN_ACCOUNT_NOT_PROVISIONED');
  const available = Number(row.available_minor);
  const reserved = Number(row.reserved_minor);
  return apiJson({
    ok: true,
    coin: {
      available: formatKoin(available),
      reserved: formatKoin(reserved),
      total: formatKoin(available + reserved),
      updatedAt: row.updated_at
    }
  });
}

async function memberHistory(env, user, url) {
  assertMember(user);
  const limitValue = Number(url.searchParams.get('limit') || 30);
  const offsetValue = Number(url.searchParams.get('offset') || 0);
  const limit = Math.min(100, Math.max(1, Number.isFinite(limitValue) ? Math.trunc(limitValue) : 30));
  const offset = Math.min(10000, Math.max(0, Number.isFinite(offsetValue) ? Math.trunc(offsetValue) : 0));
  const result = await env.DB.prepare(
    'SELECT id,event_type,available_delta_minor,reserved_delta_minor,available_after_minor,reserved_after_minor,reference_type,reference_id,reason,created_at FROM coin_ledger WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?'
  ).bind(user.id, limit, offset).all();
  return apiJson({
    ok: true,
    events: (result.results || []).map(row => ({
      id: row.id, eventType: row.event_type,
      availableDelta: (Number(row.available_delta_minor) < 0 ? '-' : '') + formatKoin(Math.abs(Number(row.available_delta_minor))),
      reservedDelta: (Number(row.reserved_delta_minor) < 0 ? '-' : '') + formatKoin(Math.abs(Number(row.reserved_delta_minor))),
      availableAfter: formatKoin(Number(row.available_after_minor)),
      reservedAfter: formatKoin(Number(row.reserved_after_minor)),
      referenceType: row.reference_type, referenceId: row.reference_id,
      reason: row.reason, createdAt: row.created_at
    }))
  });
}

async function adminCredit(env, user, request) {
  assertAdmin(user);
  const body = await readBody(request);
  const targetUserId = String(body.targetUserId || '').trim();
  const reason = String(body.reason || '').trim().slice(0, 180);
  const amountMinor = parseKoinAmountToMinor(body.amountKoin);
  if (!targetUserId || targetUserId.length > 128) return apiFail('Member tujuan wajib dipilih.', 400, 'TARGET_REQUIRED');
  if (reason.length < 5) return apiFail('Alasan kredit wajib diisi minimal 5 karakter.', 400, 'REASON_REQUIRED');
  const target = await env.DB.prepare("SELECT id,role,status FROM users WHERE id=? LIMIT 1").bind(targetUserId).first();
  if (!target || target.role !== 'user') return apiFail('Akun tujuan bukan Member.', 404, 'MEMBER_NOT_FOUND');
  if (target.status !== 'ACTIVE') return apiFail('Kredit hanya dapat diberikan kepada Member aktif.', 409, 'MEMBER_NOT_ACTIVE');
  const account = await env.DB.prepare('SELECT available_minor,reserved_minor FROM coin_accounts WHERE user_id=? LIMIT 1').bind(targetUserId).first();
  if (!account) return apiFail('Akun Koin Member belum diprovisikan.', 409, 'KOIN_ACCOUNT_NOT_PROVISIONED');
  const availableBefore = Number(account.available_minor);
  const reservedBefore = Number(account.reserved_minor);
  if (!Number.isSafeInteger(availableBefore) || !Number.isSafeInteger(reservedBefore) ||
      availableBefore + amountMinor + reservedBefore > MAX_MINOR) {
    return apiFail('Saldo Koin akan melewati batas aman.', 409, 'KOIN_BALANCE_LIMIT');
  }
  const operation = 'koin-admin-credit';
  const payload = { targetUserId, amountMinor, reason };
  const ticket = await beginIdempotency(env, user.id, operation, request, payload);
  if (ticket.replay) return ticket.replay;
  const now = new Date().toISOString();
  const ledgerId = makeId();
  const ledgerKey = 'admin-credit:' + user.id + ':' + ticket.key;
  const availableAfter = availableBefore + amountMinor;
  const responsePayload = {
    ok: true,
    credit: {
      ledgerId, targetUserId, amountKoin: formatKoin(amountMinor),
      availableAfter: formatKoin(availableAfter),
      reservedAfter: formatKoin(reservedBefore),
      totalAfter: formatKoin(availableAfter + reservedBefore),
      reason, createdAt: now
    }
  };
  const envelope = JSON.stringify({ status: 201, payload: responsePayload });
  const guardIds = [makeId(), makeId(), makeId(), makeId()];
  try {
    const batch = await env.DB.batch([
      env.DB.prepare(
        "UPDATE coin_accounts SET available_minor=available_minor+?,updated_at=? WHERE user_id=? AND available_minor+?+reserved_minor<=? AND available_minor=? AND reserved_minor=? AND EXISTS(SELECT 1 FROM users WHERE id=? AND role='user' AND status='ACTIVE') AND EXISTS(SELECT 1 FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING')"
      ).bind(amountMinor, now, targetUserId, amountMinor, MAX_MINOR, availableBefore, reservedBefore, targetUserId, user.id, operation, ticket.key),
      assertLastChange(env, guardIds[0]),
      env.DB.prepare(
        "INSERT INTO coin_ledger(id,user_id,event_type,available_delta_minor,reserved_delta_minor,available_after_minor,reserved_after_minor,reference_type,reference_id,actor_user_id,actor_role,reason,idempotency_key) SELECT ?,?,'ADMIN_CREDIT',?,0,available_minor,reserved_minor,'ADMIN_CREDIT',?,?,'admin',?,?,? FROM coin_accounts WHERE user_id=? AND changes()=1"
      ).bind(ledgerId, targetUserId, amountMinor, ledgerId, user.id, reason, ledgerKey, targetUserId),
      assertLastChange(env, guardIds[1]),
      env.DB.prepare(
        "INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ADMIN_CREDIT','KOIN_ACCOUNT',?,? WHERE EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND event_type='ADMIN_CREDIT')"
      ).bind(makeId(), user.id, targetUserId, auditMetadata({ targetUserId, amountKoin: formatKoin(amountMinor), reason, ledgerId, requestId: ticket.key }), ledgerId),
      assertLastChange(env, guardIds[2]),
      env.DB.prepare(
        "UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND event_type='ADMIN_CREDIT') AND EXISTS(SELECT 1 FROM audit_logs WHERE entity_id=? AND action='KOIN_ADMIN_CREDIT')"
      ).bind(envelope, now, user.id, operation, ticket.key, ledgerId, targetUserId),
      assertLastChange(env, guardIds[3]),
      env.DB.prepare('DELETE FROM coin_txn_assertions WHERE id IN (?,?,?,?)').bind(...guardIds)
    ]);
    if (batch.some(item => !(item?.meta?.changes > 0))) {
      await releaseIdempotency(env, user.id, operation, ticket.key);
      return apiFail('Kredit tidak dapat diselesaikan secara atomik. Periksa akun dan saldo, lalu coba dengan kunci baru.', 409, 'KOIN_CREDIT_CONFLICT');
    }
    return apiJson(responsePayload, 201);
  } catch (error) {
    await releaseIdempotency(env, user.id, operation, ticket.key).catch(() => {});
    throw error;
  }
}

async function adminGetPolicy(env, url) {
  const scope = String(url.searchParams.get('scope') || 'GLOBAL').toUpperCase();
  if (!['GLOBAL','PER_USER'].includes(scope)) return apiFail('Scope policy tidak valid.', 400, 'INVALID_SCOPE');
  if (scope === 'GLOBAL') {
    const rows = await env.DB.prepare("SELECT * FROM winrate_policy_versions WHERE scope='GLOBAL' ORDER BY version DESC LIMIT 20").all();
    return apiJson({ ok: true, scope, versions: rows.results || [] });
  }
  const targetUserId = String(url.searchParams.get('targetUserId') || '').trim();
  if (!targetUserId) return apiFail('Member target wajib dipilih.', 400, 'TARGET_REQUIRED');
  const target = await env.DB.prepare("SELECT id,display_name,status,is_verified FROM users WHERE id=? AND role='user' LIMIT 1").bind(targetUserId).first();
  if (!target) return apiFail('Member tidak ditemukan.', 404, 'MEMBER_NOT_FOUND');
  const rows = await env.DB.prepare("SELECT * FROM winrate_policy_versions WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 20").bind(targetUserId).all();
  return apiJson({ ok: true, scope, target: { id: target.id, displayName: target.display_name, status: target.status, verified: Number(target.is_verified) === 1 }, versions: rows.results || [] });
}

async function savePolicy(env, user, request) {
  assertAdmin(user);
  const body = await readBody(request);
  const scope = String(body.scope || '').toUpperCase();
  if (!['GLOBAL','PER_USER'].includes(scope)) return apiFail('Scope harus GLOBAL atau PER_USER.', 400, 'INVALID_SCOPE');
  const targetUserId = scope === 'PER_USER' ? String(body.targetUserId || '').trim() : null;
  if (scope === 'PER_USER' && !targetUserId) return apiFail('Member target wajib dipilih.', 400, 'TARGET_REQUIRED');
  if (scope === 'GLOBAL' && body.targetUserId) return apiFail('Global policy tidak menerima target Member.', 400, 'INVALID_TARGET');
  let target;
  if (scope === 'PER_USER') {
    target = await env.DB.prepare("SELECT id,role,status,is_verified FROM users WHERE id=? LIMIT 1").bind(targetUserId).first();
    if (!target || target.role !== 'user') return apiFail('Policy Per User hanya dapat ditetapkan untuk Member.', 404, 'MEMBER_NOT_FOUND');
    if (target.status !== 'ACTIVE' || Number(target.is_verified) !== 1) return apiFail('Policy Per User memerlukan Member aktif dan terverifikasi.', 409, 'MEMBER_NOT_VERIFIED');
  }
  const reason = String(body.reason || '').trim();
  if (reason.length < 5 || reason.length > 180) return apiFail('Alasan perubahan wajib diisi 5–180 karakter.', 400, 'REASON_REQUIRED');
  const targetBps = normalizePercent(body.targetWinrate);
  if (typeof body.enabled !== 'boolean') return apiFail('Status aktif/nonaktif wajib ditentukan secara eksplisit.', 400, 'ENABLED_FLAG_REQUIRED');
  const enabled = body.enabled;
  let distributionMode = null, batchSize = null;
  if (scope === 'GLOBAL') {
    distributionMode = String(body.distributionMode || '').toUpperCase();
    if (!['PROBABILITY','BATCH_QUOTA'].includes(distributionMode)) return apiFail('Mode distribusi Global tidak valid.', 400, 'INVALID_DISTRIBUTION_MODE');
    if (distributionMode === 'BATCH_QUOTA') {
      batchSize = Number(body.batchSize);
      if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10000) return apiFail('Ukuran batch harus 1–10000 ronde.', 400, 'INVALID_BATCH_SIZE');
    } else if (body.batchSize !== undefined && body.batchSize !== null && body.batchSize !== '') {
      return apiFail('Batch size hanya digunakan pada mode BATCH_QUOTA.', 400, 'UNEXPECTED_BATCH_SIZE');
    }
  } else if (body.distributionMode !== undefined || body.batchSize !== undefined) {
    return apiFail('Mode distribusi dan batch size hanya dikonfigurasi pada Global.', 400, 'PER_USER_GLOBAL_INHERITANCE');
  }
  const now = new Date().toISOString();
  const effectiveFrom = parseEffectiveDate(body.effectiveFrom, now);
  const effectiveUntil = parseEffectiveDate(body.effectiveUntil, null);
  if (effectiveUntil && effectiveUntil <= effectiveFrom) return apiFail('Waktu akhir harus setelah waktu mulai.', 400, 'INVALID_EFFECTIVE_WINDOW');
  const operation = 'koin-winrate-policy';
  const payload = { scope, targetUserId, targetBps, distributionMode, batchSize, enabled, effectiveFromInput: body.effectiveFrom ?? null, effectiveUntilInput: body.effectiveUntil ?? null, reason };
  const ticket = await beginIdempotency(env, user.id, operation, request, payload);
  if (ticket.replay) return ticket.replay;
  const previous = scope === 'GLOBAL'
    ? await env.DB.prepare("SELECT * FROM winrate_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first()
    : await env.DB.prepare("SELECT * FROM winrate_policy_versions WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 1").bind(targetUserId).first();
  const version = Number(previous?.version || 0) + 1;
  const policyId = makeId();
  const auditId = makeId();
  const logId = makeId();
  const createdAt = new Date().toISOString();
  const nextPolicy = {
    id: policyId, scope, targetUserId, version, targetWinrate: formatPercent(targetBps),
    targetBps, distributionMode, batchSize, enabled, effectiveFrom, effectiveUntil,
    createdBy: user.id, reason, createdAt
  };
  const responsePayload = { ok: true, policy: nextPolicy };
  const envelope = JSON.stringify({ status: 201, payload: responsePayload });
  const previousJson = JSON.stringify(previous ? {
    version: Number(previous.version), targetBps: Number(previous.target_bps),
    distributionMode: previous.distribution_mode, batchSize: previous.batch_size,
    enabled: Number(previous.enabled) === 1, effectiveFrom: previous.effective_from,
    effectiveUntil: previous.effective_until
  } : {});
  const nextJson = JSON.stringify(nextPolicy);
  const statement = scope === 'GLOBAL'
    ? env.DB.prepare(
      'INSERT INTO winrate_policy_versions(id,scope,target_user_id,version,target_bps,distribution_mode,batch_size,enabled,effective_from,effective_until,actor_user_id,reason) VALUES(?,?,NULL,?,?,?,?,?,?,?,?,?)'
    ).bind(policyId, scope, version, targetBps, distributionMode, batchSize, enabled ? 1 : 0, effectiveFrom, effectiveUntil, user.id, reason)
    : env.DB.prepare(
      'INSERT INTO winrate_policy_versions(id,scope,target_user_id,version,target_bps,distribution_mode,batch_size,enabled,effective_from,effective_until,actor_user_id,reason) VALUES(?,?,?, ?,?,NULL,NULL,?,?,?,?,?)'
    ).bind(policyId, scope, targetUserId, version, targetBps, enabled ? 1 : 0, effectiveFrom, effectiveUntil, user.id, reason);
  const guardIds = [makeId(), makeId(), makeId(), makeId()];
  try {
    const batch = await env.DB.batch([
      statement,
      assertLastChange(env, guardIds[0]),
      env.DB.prepare(
        'INSERT INTO winrate_policy_audit(id,actor_user_id,scope,target_user_id,previous_version,new_version,previous_json,next_json,reason,effective_from,request_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)'
      ).bind(auditId, user.id, scope, targetUserId, previous ? Number(previous.version) : null, version, previousJson, nextJson, reason, effectiveFrom, 'winrate-policy:' + ticket.key),
      assertLastChange(env, guardIds[1]),
      env.DB.prepare(
        'INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES(?,?,?,?,?,?)'
      ).bind(logId, user.id, 'KOIN_WINRATE_POLICY_CREATED', 'WINRATE_POLICY', policyId, auditMetadata({ scope, targetUserId, previousVersion: previous ? Number(previous.version) : null, newVersion: version, reason, requestId: ticket.key })),
      assertLastChange(env, guardIds[2]),
      env.DB.prepare(
        "UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM winrate_policy_versions WHERE id=?) AND EXISTS(SELECT 1 FROM winrate_policy_audit WHERE id=?) AND EXISTS(SELECT 1 FROM audit_logs WHERE id=?)"
      ).bind(envelope, createdAt, user.id, operation, ticket.key, policyId, auditId, logId),
      assertLastChange(env, guardIds[3]),
      env.DB.prepare('DELETE FROM coin_txn_assertions WHERE id IN (?,?,?,?)').bind(...guardIds)
    ]);
    if (batch.some(item => !(item?.meta?.changes > 0))) {
      await releaseIdempotency(env, user.id, operation, ticket.key);
      return apiFail('Policy tidak tersimpan lengkap. Tidak ada status tersimpan yang boleh ditampilkan.', 409, 'POLICY_ATOMIC_WRITE_FAILED');
    }
    return apiJson(responsePayload, 201);
  } catch (error) {
    await releaseIdempotency(env, user.id, operation, ticket.key).catch(() => {});
    throw error;
  }
}

async function pauseGlobal(env, user, request) {
  assertAdmin(user);
  const body = await readBody(request);
  if (typeof body.paused !== 'boolean') return apiFail('Nilai paused harus boolean.', 400, 'PAUSE_FLAG_REQUIRED');
  const previous = await env.DB.prepare("SELECT * FROM winrate_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first();
  if (!previous) return apiFail('Konfigurasi Winrate Global belum tersedia.', 409, 'GLOBAL_POLICY_NOT_CONFIGURED');
  return savePolicy(env, user, new Request(request.url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': request.headers.get('Idempotency-Key') || '' },
    body: JSON.stringify({
      scope: 'GLOBAL',
      targetWinrate: Number(previous.target_bps) / 100,
      distributionMode: previous.distribution_mode,
      batchSize: previous.batch_size,
      enabled: !(body.paused === true || String(body.paused).toLowerCase() === 'true'),
      effectiveFrom: body.effectiveFrom ?? null,
      effectiveUntil: body.effectiveUntil ?? null,
      reason: body.reason
    })
  }), 'pause');
}

export async function handleKoinApi(request, env, user) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();
  try {
    if (path.startsWith('/api/koin/')) {
      assertMember(user);
      if (path === '/api/koin/summary' && method === 'GET') return await memberSummary(env, user);
      if (path === '/api/koin/history' && method === 'GET') return await memberHistory(env, user, url);
      if (path === '/api/koin/winrate/effective' && method === 'GET') {
        const policy = await findEffectivePolicy(env, user.id);
        if (!policy.enabled) return apiJson({ ok: true, enabled: false, reason: policy.reason });
        return apiJson({
          ok: true, enabled: true,
          effectiveWinrate: formatPercent(policy.targetBps),
          source: policy.source,
          effectiveAt: policy.source === 'PER_USER' ? policy.userPolicy.effective_from : policy.globalPolicy.effective_from,
          globalVersion: Number(policy.globalPolicy.version),
          userVersion: policy.source === 'PER_USER' ? Number(policy.userPolicy.version) : null
        });
      }
      if (path === '/api/koin/rounds' && method === 'GET') {
        return apiJson({ ok: true, rounds: [], available: false, reason: 'ROUND_ENGINE_NOT_IMPLEMENTED' }, 501);
      }
      return apiFail('Endpoint Koin tidak ditemukan.', 404, 'NOT_FOUND');
    }
    if (path.startsWith('/api/admin/koin/')) {
      assertAdmin(user);
      if (path === '/api/admin/koin/credit' && method === 'POST') return await adminCredit(env, user, request);
      if (path === '/api/admin/koin/winrate' && method === 'GET') return await adminGetPolicy(env, url);
      if (path === '/api/admin/koin/winrate' && (method === 'PUT' || method === 'POST')) return await savePolicy(env, user, request);
      if (path === '/api/admin/koin/winrate/pause' && method === 'POST') return await pauseGlobal(env, user, request);
      if (path === '/api/admin/koin/winrate/audit' && method === 'GET') {
        const scope = url.searchParams.get('scope');
        if (scope && !['GLOBAL','PER_USER'].includes(String(scope).toUpperCase())) return apiFail('Scope audit tidak valid.', 400, 'INVALID_SCOPE');
        const result = scope
          ? await env.DB.prepare('SELECT * FROM winrate_policy_audit WHERE scope=? ORDER BY created_at DESC LIMIT 200').bind(String(scope).toUpperCase()).all()
          : await env.DB.prepare('SELECT * FROM winrate_policy_audit ORDER BY created_at DESC LIMIT 200').all();
        return apiJson({ ok: true, events: result.results || [] });
      }
      return apiFail('Endpoint Admin Koin tidak ditemukan.', 404, 'NOT_FOUND');
    }
    return null;
  } catch (error) {
    const status = Number(error.status) || 500;
    if (status >= 500) console.error('Koin API failure', error?.stack || error);
    return apiFail(status >= 500 ? 'Terjadi kesalahan server.' : error.message || 'Permintaan Koin gagal.', status, error.code || 'KOIN_ENGINE_FAILED');
  }
}
