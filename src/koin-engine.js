import {
  normalizeKoinRoundDurationSeconds,
  planHouseCounterPosting,
  resolveAdminWinrateRound,
  validateKoinStakeMinor
} from './koin-round-rules.js';

const MAX_MINOR = Number.MAX_SAFE_INTEGER;
// Keep round creation fail-closed until acceptance snapshot, reservation, balanced settlement and recovery are verified.
const KOIN_ROUND_ENGINE_READY = false;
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

export function parseKoinStakeToMinor(value) {
  return validateKoinStakeMinor(parseKoinAmountToMinor(value));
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

function assertKoinAdminWriteReady(env) {
  if (env.KOIN_ADMIN_WRITE_READY !== 'enabled') {
    throw Object.assign(new Error('Mutasi Koin Admin belum diaktifkan sampai Gate 0 GO.'), { status: 503, code: 'KOIN_ADMIN_WRITE_NOT_READY' });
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
  assertKoinAdminWriteReady(env);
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
  const houseLedgerId = makeId();
  const houseLedgerKey = 'house-admin-credit:' + user.id + ':' + ticket.key;
  const availableAfter = availableBefore + amountMinor;
  const responsePayload = {
    ok: true,
    credit: {
      ledgerId, houseLedgerId, targetUserId, amountKoin: formatKoin(amountMinor),
      houseDeltaKoin: '-' + formatKoin(amountMinor),
      availableAfter: formatKoin(availableAfter),
      reservedAfter: formatKoin(reservedBefore),
      totalAfter: formatKoin(availableAfter + reservedBefore),
      reason, createdAt: now
    }
  };
  const envelope = JSON.stringify({ status: 201, payload: responsePayload });
  const guardIds = [makeId(), makeId(), makeId(), makeId(), makeId()];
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
        "INSERT INTO coin_house_ledger(id,event_type,member_user_id,member_ledger_id,reference_type,reference_id,house_delta_minor,actor_user_id,actor_role,reason,idempotency_key) SELECT ?,'ADMIN_CREDIT_ISSUANCE',?,?,'ADMIN_CREDIT',?, ?,?,'admin',?,? WHERE EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND event_type='ADMIN_CREDIT')"
      ).bind(houseLedgerId, targetUserId, ledgerId, ledgerId, -amountMinor, user.id, reason, houseLedgerKey, ledgerId),
      assertLastChange(env, guardIds[2]),
      env.DB.prepare(
        "INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ADMIN_CREDIT','KOIN_ACCOUNT',?,? WHERE EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND event_type='ADMIN_CREDIT') AND EXISTS(SELECT 1 FROM coin_house_ledger WHERE id=? AND event_type='ADMIN_CREDIT_ISSUANCE')"
      ).bind(makeId(), user.id, targetUserId, auditMetadata({ targetUserId, amountKoin: formatKoin(amountMinor), reason, ledgerId, houseLedgerId, houseDeltaKoin: '-' + formatKoin(amountMinor), houseDeltaMinor: -amountMinor, requestId: ticket.key }), ledgerId, houseLedgerId),
      assertLastChange(env, guardIds[3]),
      env.DB.prepare(
        "UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND event_type='ADMIN_CREDIT') AND EXISTS(SELECT 1 FROM coin_house_ledger WHERE id=? AND event_type='ADMIN_CREDIT_ISSUANCE') AND EXISTS(SELECT 1 FROM audit_logs WHERE entity_id=? AND action='KOIN_ADMIN_CREDIT')"
      ).bind(envelope, now, user.id, operation, ticket.key, ledgerId, houseLedgerId, targetUserId),
      assertLastChange(env, guardIds[4]),
      env.DB.prepare('DELETE FROM coin_txn_assertions WHERE id IN (?,?,?,?,?)').bind(...guardIds)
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

function batchStreamKey(policy, userId) {
  const source = policy.source;
  const globalVersion = Number(policy.globalPolicy.version);
  const userVersion = source === 'PER_USER' ? Number(policy.userPolicy.version) : null;
  return {
    scope: source,
    targetUserId: source === 'PER_USER' ? userId : null,
    policyVersion: source === 'PER_USER' ? userVersion : globalVersion,
    globalVersion,
    userVersion
  };
}

async function getStaleBatchRows(env, stream, userId) {
  const result = await env.DB.prepare(
    "SELECT * FROM winrate_batches WHERE status='OPEN' AND ((scope='GLOBAL' AND global_policy_version<>?) OR (scope='PER_USER' AND target_user_id=? AND (global_policy_version<>? OR user_policy_version IS NOT ?)))"
  ).bind(stream.globalVersion, userId, stream.globalVersion, stream.userVersion).all();
  return result.results || [];
}

async function getOpenBatch(env, stream) {
  return env.DB.prepare(
    "SELECT * FROM winrate_batches WHERE scope=? AND target_user_id IS ? AND global_policy_version=? AND user_policy_version IS ? AND status='OPEN' LIMIT 1"
  ).bind(stream.scope, stream.targetUserId, stream.globalVersion, stream.userVersion).first();
}

async function getPreviousBatchRemainder(env, stream) {
  const row = await env.DB.prepare(
    "SELECT remainder_out FROM winrate_batches WHERE scope=? AND target_user_id IS ? AND global_policy_version=? AND user_policy_version IS ? AND status='COMPLETED' ORDER BY created_at DESC,id DESC LIMIT 1"
  ).bind(stream.scope, stream.targetUserId, stream.globalVersion, stream.userVersion).first();
  return Number(row?.remainder_out || 0);
}

async function scheduleKoinRoundAlarm(env, roundId, settleAt) {
  const namespace = env.KOIN_ROUND_ALARM;
  if (!namespace || typeof namespace.idFromName !== 'function' || typeof namespace.get !== 'function') {
    throw Object.assign(new Error('Durable alarm namespace Koin belum tersedia.'), {
      status: 503, code: 'ROUND_SCHEDULER_UNAVAILABLE'
    });
  }
  const stub = namespace.get(namespace.idFromName(roundId));
  const response = await stub.fetch('https://koin-round-alarm/schedule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roundId, settleAt })
  });
  if (!response.ok) {
    throw Object.assign(new Error('Jadwal settlement ronde tidak dapat disimpan.'), {
      status: 503, code: 'ROUND_SCHEDULER_UNAVAILABLE'
    });
  }
}

async function createRound(env, user, request) {
  assertMember(user);
  const body = await readBody(request);
  const symbol = String(body.symbol || '').trim().toUpperCase();
  const direction = String(body.direction || '').trim().toUpperCase();
  let durationSeconds;
  let stakeMinor;
  if (!['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD'].includes(symbol)) return apiFail('Instrumen tidak didukung.', 400, 'INVALID_SYMBOL');
  if (!['NAIK','TURUN'].includes(direction)) return apiFail('Arah ronde harus NAIK atau TURUN.', 400, 'INVALID_DIRECTION');
  try {
    durationSeconds = normalizeKoinRoundDurationSeconds(body.durationSeconds);
    stakeMinor = parseKoinStakeToMinor(body.stakeKoin);
  } catch (error) {
    return apiFail(error.message, error.status || 400, error.code || 'INVALID_ROUND_TERMS');
  }
  if (!KOIN_ROUND_ENGINE_READY) {
    return apiFail('Ronde baru belum aktif sampai snapshot Admin Winrate saat ronde diterima, reservation, settlement house ledger, dan recovery lulus Gate 0.', 503, 'ROUND_ENGINE_NOT_READY');
  }
  const operation = 'koin-round-create';
  const payload = { symbol, direction, stakeMinor, durationSeconds };
  const ticket = await beginIdempotency(env, user.id, operation, request, payload);
  if (ticket.replay) return ticket.replay;

  const policy = await findEffectivePolicy(env, user.id);
  if (!policy.enabled) {
    await releaseIdempotency(env, user.id, operation, ticket.key);
    return apiFail('Winrate Global sedang tidak aktif. Ronde baru belum dapat dimulai.', 409, 'GLOBAL_WINRATE_PAUSED');
  }
  if (!['PROBABILITY','BATCH_QUOTA'].includes(policy.mode)) {
    await releaseIdempotency(env, user.id, operation, ticket.key);
    return apiFail('Mode distribusi Winrate belum valid.', 409, 'INVALID_ACTIVE_POLICY');
  }

  const account = await env.DB.prepare(
    'SELECT available_minor,reserved_minor FROM coin_accounts WHERE user_id=? LIMIT 1'
  ).bind(user.id).first();
  if (!account) {
    await releaseIdempotency(env, user.id, operation, ticket.key);
    return apiFail('Akun Koin belum diprovisikan.', 409, 'KOIN_ACCOUNT_NOT_PROVISIONED');
  }
  const availableBefore = Number(account.available_minor);
  const reservedBefore = Number(account.reserved_minor);
  if (!Number.isSafeInteger(availableBefore) || !Number.isSafeInteger(reservedBefore) || availableBefore < stakeMinor) {
    await releaseIdempotency(env, user.id, operation, ticket.key);
    return apiFail('Saldo Koin tersedia tidak mencukupi.', 409, 'INSUFFICIENT_KOIN');
  }
  if (availableBefore < 0 || reservedBefore < 0 || availableBefore + reservedBefore > MAX_MINOR) {
    await releaseIdempotency(env, user.id, operation, ticket.key);
    return apiFail('Saldo Koin memerlukan rekonsiliasi.', 409, 'KOIN_BALANCE_INVALID');
  }

  const nowMs = Date.now();
  const acceptedAt = new Date(nowMs).toISOString();
  const settleAt = new Date(nowMs + durationSeconds * 1000).toISOString();
  const stream = batchStreamKey(policy, user.id);
  const staleBatches = await getStaleBatchRows(env, stream, user.id);
  let openBatch = null;
  let newBatch = null;
  let batchId = null;
  let quotaTicket = null;
  let winsRemaining = 0;
  let lossesRemaining = 0;
  let decrementWins = 0;
  let decrementLosses = 0;
  let outcomeTicket;
  let isWin;

  if (policy.mode === 'PROBABILITY') {
    const resolved = resolveAdminWinrateRound({
      targetBps: policy.targetBps,
      ticket: randomBelow(10000),
      policySnapshotAtAcceptance: true
    });
    outcomeTicket = resolved.outcomeTicket;
    isWin = resolved.outcome === 'MENANG';
  } else {
    const batchSize = Number(policy.batchSize);
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10000) {
      await releaseIdempotency(env, user.id, operation, ticket.key);
      return apiFail('Ukuran batch Global belum valid.', 409, 'INVALID_BATCH_SIZE');
    }
    openBatch = await getOpenBatch(env, stream);
    if (!openBatch) {
      const remainderIn = await getPreviousBatchRemainder(env, stream);
      const plan = planBatchQuota(policy.targetBps, batchSize, remainderIn);
      batchId = makeId();
      newBatch = {
        id: batchId, scope: stream.scope, targetUserId: stream.targetUserId,
        policyVersion: stream.policyVersion, globalVersion: stream.globalVersion,
        userVersion: stream.userVersion, targetBps: policy.targetBps, batchSize,
        winsPlanned: plan.winsPlanned, lossesPlanned: plan.lossesPlanned,
        winsRemaining: plan.winsPlanned, lossesRemaining: plan.lossesPlanned,
        remainderIn: plan.remainderIn, remainderOut: plan.remainderOut
      };
      winsRemaining = plan.winsPlanned;
      lossesRemaining = plan.lossesPlanned;
    } else {
      batchId = openBatch.id;
      winsRemaining = Number(openBatch.wins_remaining);
      lossesRemaining = Number(openBatch.losses_remaining);
      if (Number(openBatch.target_bps) !== policy.targetBps || Number(openBatch.batch_size) !== batchSize ||
          Number(openBatch.global_policy_version) !== stream.globalVersion ||
          (openBatch.user_policy_version == null ? null : Number(openBatch.user_policy_version)) !== stream.userVersion) {
        await releaseIdempotency(env, user.id, operation, ticket.key);
        return apiFail('Snapshot batch tidak sesuai policy aktif.', 409, 'BATCH_POLICY_MISMATCH');
      }
    }
    const slotsRemaining = winsRemaining + lossesRemaining;
    if (!Number.isInteger(slotsRemaining) || slotsRemaining < 1 || slotsRemaining > 10000) {
      await releaseIdempotency(env, user.id, operation, ticket.key);
      return apiFail('Kuota batch memerlukan rekonsiliasi.', 409, 'BATCH_QUOTA_INVALID');
    }
    quotaTicket = randomBelow(slotsRemaining);
    isWin = quotaTicket < winsRemaining;
    outcomeTicket = quotaTicket;
    decrementWins = isWin ? 1 : 0;
    decrementLosses = isWin ? 0 : 1;
  }

  const roundId = makeId();
  const reserveLedgerId = makeId();
  const factorHundredths = isWin ? 89 + randomBelow(7) : null;
  const profitMinor = isWin ? calculateWinProfitMinor(stakeMinor, factorHundredths) : 0;
  const totalReturnMinor = isWin ? stakeMinor + profitMinor : 0;
  if (totalReturnMinor > MAX_MINOR) {
    await releaseIdempotency(env, user.id, operation, ticket.key);
    return apiFail('Nilai settlement ronde melampaui batas aman.', 409, 'KOIN_SETTLEMENT_LIMIT');
  }

  const effectiveAt = policy.source === 'PER_USER' ? policy.userPolicy.effective_from : policy.globalPolicy.effective_from;
  const policyVersion = stream.policyVersion;
  const responsePayload = {
    ok: true,
    round: {
      id: roundId, symbol, direction, stakeKoin: formatKoin(stakeMinor),
      durationSeconds, acceptedAt, settleAt, technicalStatus: 'ACTIVE',
      policyScope: stream.scope, effectiveWinrate: formatPercent(policy.targetBps),
      globalPolicyVersion: stream.globalVersion, userPolicyVersion: stream.userVersion,
      distributionMode: policy.mode, batchId
    }
  };
  const envelope = JSON.stringify({ status: 201, payload: responsePayload });
  const reserveKey = 'round-reserve:' + roundId;
  const guards = [];
  const statements = [];
  const addGuard = () => {
    const id = makeId();
    guards.push(id);
    statements.push(assertLastChange(env, id));
  };

  try {
    for (const stale of staleBatches) {
      const eventId = makeId();
      statements.push(env.DB.prepare(
        "UPDATE winrate_batches SET status='PARTIAL_CLOSED',closed_at=? WHERE id=? AND status='OPEN'"
      ).bind(acceptedAt, stale.id));
      addGuard();
      statements.push(env.DB.prepare(
        "INSERT INTO winrate_batch_events(id,batch_id,event_type,wins_remaining,losses_remaining,remainder_in,remainder_out,round_id,actor_user_id,details_json) SELECT ?,id,'PARTIAL_CLOSED',wins_remaining,losses_remaining,remainder_in,remainder_out,NULL,?,'{}' FROM winrate_batches WHERE id=? AND status='PARTIAL_CLOSED'"
      ).bind(eventId, user.id, stale.id));
      addGuard();
    }

    if (newBatch) {
      statements.push(env.DB.prepare(
        "INSERT INTO winrate_batches(id,scope,target_user_id,policy_version,global_policy_version,user_policy_version,target_bps,batch_size,wins_planned,losses_planned,wins_remaining,losses_remaining,remainder_in,remainder_out,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,'OPEN')"
      ).bind(
        newBatch.id, newBatch.scope, newBatch.targetUserId, newBatch.policyVersion,
        newBatch.globalVersion, newBatch.userVersion, newBatch.targetBps, newBatch.batchSize,
        newBatch.winsPlanned, newBatch.lossesPlanned, newBatch.winsRemaining,
        newBatch.lossesRemaining, newBatch.remainderIn, newBatch.remainderOut
      ));
      addGuard();
      statements.push(env.DB.prepare(
        "INSERT INTO winrate_batch_events(id,batch_id,event_type,wins_remaining,losses_remaining,remainder_in,remainder_out,round_id,actor_user_id,details_json) VALUES(?,?,'CREATED',?,?,?,?,NULL,?,'{}')"
      ).bind(makeId(), batchId, newBatch.winsRemaining, newBatch.lossesRemaining, newBatch.remainderIn, newBatch.remainderOut, user.id));
      addGuard();
    }

    statements.push(env.DB.prepare(
      "UPDATE coin_accounts SET available_minor=available_minor-?,reserved_minor=reserved_minor+?,updated_at=? WHERE user_id=? AND available_minor>=? AND available_minor=? AND reserved_minor=? AND EXISTS(SELECT 1 FROM users WHERE id=? AND role='user' AND status='ACTIVE') AND EXISTS(SELECT 1 FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING')"
    ).bind(stakeMinor, stakeMinor, acceptedAt, user.id, stakeMinor, availableBefore, reservedBefore, user.id, user.id, operation, ticket.key));
    addGuard();
    statements.push(env.DB.prepare(
      "INSERT INTO coin_ledger(id,user_id,event_type,available_delta_minor,reserved_delta_minor,available_after_minor,reserved_after_minor,reference_type,reference_id,actor_user_id,actor_role,reason,idempotency_key) SELECT ?,?,'ROUND_RESERVE',-?,?,available_minor,reserved_minor,'ROUND',?,?,'user','Modal ronde direservasi.',?,? FROM coin_accounts WHERE user_id=? AND changes()=1"
    ).bind(reserveLedgerId, user.id, stakeMinor, stakeMinor, roundId, user.id, reserveKey, user.id));
    addGuard();

    if (policy.mode === 'BATCH_QUOTA') {
      statements.push(env.DB.prepare(
        "UPDATE winrate_batches SET wins_remaining=wins_remaining-?,losses_remaining=losses_remaining-?,status=CASE WHEN wins_remaining+losses_remaining=1 THEN 'COMPLETED' ELSE 'OPEN' END,closed_at=CASE WHEN wins_remaining+losses_remaining=1 THEN ? ELSE NULL END WHERE id=? AND status='OPEN' AND wins_remaining=? AND losses_remaining=?"
      ).bind(decrementWins, decrementLosses, acceptedAt, batchId, winsRemaining, lossesRemaining));
      addGuard();
      statements.push(env.DB.prepare(
        "INSERT INTO winrate_batch_events(id,batch_id,event_type,wins_remaining,losses_remaining,remainder_in,remainder_out,round_id,actor_user_id,details_json) SELECT ?,id,'SLOT_ASSIGNED',wins_remaining,losses_remaining,remainder_in,remainder_out,?,? ,? FROM winrate_batches WHERE id=?"
      ).bind(makeId(), roundId, user.id, JSON.stringify({ ticket: quotaTicket, outcome: isWin ? 'MENANG' : 'KALAH' }), batchId));
      addGuard();
    }

    const acceptedOutcome = isWin ? 'MENANG' : 'KALAH';
    const policyContextAtOpen = JSON.stringify({
      scope: stream.scope,
      targetUserId: stream.targetUserId,
      effectiveWinrateBps: policy.targetBps,
      policyVersion,
      globalPolicyVersion: stream.globalVersion,
      userPolicyVersion: stream.userVersion,
      distributionMode: policy.mode,
      batchId,
      effectiveAt,
      acceptedAt,
      outcomeTicket,
      acceptedOutcome
    });
    statements.push(env.DB.prepare(
      "INSERT INTO coin_rounds(id,user_id,symbol,direction,stake_minor,duration_seconds,accepted_at,settle_at,technical_status,outcome,accepted_outcome,win_factor_hundredths,profit_minor,total_return_minor,policy_scope,effective_winrate_bps,policy_version,global_policy_version,user_policy_version,distribution_mode,batch_id,policy_effective_at,outcome_ticket,idempotency_key,reserve_ledger_id,decision_mode,policy_context_at_open) VALUES(?,?,?,?,?,?,?,?,'ACTIVE',NULL,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'ADMIN_WINRATE',?)"
    ).bind(
      roundId, user.id, symbol, direction, stakeMinor, durationSeconds, acceptedAt, settleAt,
      acceptedOutcome, factorHundredths, profitMinor, totalReturnMinor,
      stream.scope, policy.targetBps, policyVersion, stream.globalVersion, stream.userVersion,
      policy.mode, batchId, effectiveAt, outcomeTicket, ticket.key, reserveLedgerId,
      policyContextAtOpen
    ));
    addGuard();
    statements.push(env.DB.prepare(
      "UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM coin_rounds WHERE id=? AND reserve_ledger_id=?) AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND event_type='ROUND_RESERVE')"
    ).bind(envelope, acceptedAt, user.id, operation, ticket.key, roundId, reserveLedgerId, reserveLedgerId));
    addGuard();
    statements.push(env.DB.prepare('DELETE FROM coin_txn_assertions WHERE id IN (' + guards.map(() => '?').join(',') + ')').bind(...guards));

    await scheduleKoinRoundAlarm(env, roundId, settleAt);
    const batchResults = await env.DB.batch(statements);
    if (batchResults.some(item => !(item?.meta?.changes > 0))) {
      throw Object.assign(new Error('Ronde tidak tersimpan atomik.'), { status: 409, code: 'ROUND_ATOMIC_WRITE_FAILED' });
    }
    return apiJson(responsePayload, 201);
  } catch (error) {
    await releaseIdempotency(env, user.id, operation, ticket.key).catch(() => {});
    if (error?.code === 'ROUND_SCHEDULER_UNAVAILABLE') {
      return apiFail('Scheduler settlement belum siap. Saldo belum berubah dan ronde tidak dibuat.', 503, 'ROUND_SCHEDULER_UNAVAILABLE');
    }
    if (/idx_winrate_batches_open_scope|UNIQUE constraint failed: winrate_batches/i.test(error?.message || '')) {
      return apiFail('Batch Winrate sedang diambil request lain. Ulangi request dengan Idempotency-Key baru.', 409, 'BATCH_POLICY_CONTENTION');
    }
    throw error;
  }
}

function roundToApi(row) {
  const stakeMinor = Number(row.stake_minor);
  const result = {
    id: row.id,
    symbol: row.symbol,
    direction: row.direction,
    stakeKoin: formatKoin(stakeMinor),
    durationSeconds: Number(row.duration_seconds),
    acceptedAt: row.accepted_at,
    settleAt: row.settle_at,
    technicalStatus: row.technical_status,
    settledAt: row.settled_at || null
  };

  // Disclose the immutable acceptance snapshot during the round.
  // Only the terminal game result and payout remain hidden until settlement.
  if (row.policy_scope) result.policyScope = row.policy_scope;
  if (row.effective_winrate_bps != null) {
    result.effectiveWinrate = formatPercent(Number(row.effective_winrate_bps));
  }
  if (row.distribution_mode) result.distributionMode = row.distribution_mode;
  if (row.policy_version != null) result.policyVersion = Number(row.policy_version);
  if (row.global_policy_version != null) result.globalPolicyVersion = Number(row.global_policy_version);
  if (row.user_policy_version != null) result.userPolicyVersion = Number(row.user_policy_version);
  if (row.batch_id) result.batchId = row.batch_id;

  if (row.technical_status === 'SETTLED') {
    result.outcome = row.outcome;
    result.winFactor = row.win_factor_hundredths == null
      ? null
      : '0.' + String(row.win_factor_hundredths).padStart(2, '0');
    result.profitKoin = formatKoin(Number(row.profit_minor));
    result.totalReturnKoin = formatKoin(Number(row.total_return_minor));
    result.lostKoin = row.outcome === 'KALAH' ? formatKoin(stakeMinor) : '0.00';
  } else if (row.technical_status === 'VOID_REFUNDED') {
    result.refundedKoin = formatKoin(stakeMinor);
    if (row.resolver_reason) result.resolverReason = row.resolver_reason;
  }
  return result;
}

async function markRoundReconciliation(env, round, detail) {
  const now = new Date().toISOString();
  const guardIds = [makeId(), makeId()];
  try {
    await env.DB.batch([
      env.DB.prepare(
        "UPDATE coin_rounds SET technical_status='RECONCILIATION_REQUIRED' WHERE id=? AND technical_status IN ('ACTIVE','PENDING_SETTLEMENT','PROCESSING','DLQ')"
      ).bind(round.id),
      assertLastChange(env, guardIds[0]),
      env.DB.prepare(
        "INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES(?,NULL,'KOIN_ROUND_RECONCILIATION_REQUIRED','COIN_ROUND',?,?)"
      ).bind(makeId(), round.id, auditMetadata({ roundId: round.id, userId: round.user_id, detail, at: now })),
      assertLastChange(env, guardIds[1]),
      env.DB.prepare('DELETE FROM coin_txn_assertions WHERE id IN (?,?)').bind(...guardIds)
    ]);
  } catch (error) {
    const current = await env.DB.prepare('SELECT technical_status FROM coin_rounds WHERE id=?').bind(round.id).first();
    if (['SETTLED','VOID_REFUNDED','RECONCILIATION_REQUIRED'].includes(current?.technical_status)) return;
    throw error;
  }
}

export async function markKoinRoundReconciliation(env, roundId, detail = 'TECHNICAL_RECONCILIATION') {
  const key = String(roundId || '').trim();
  if (!key) throw new TypeError('Round ID wajib diisi.');
  const round = await env.DB.prepare('SELECT * FROM coin_rounds WHERE id=? LIMIT 1').bind(key).first();
  if (!round) return { status: 'NOT_FOUND' };
  if (['SETTLED','VOID_REFUNDED','RECONCILIATION_REQUIRED'].includes(round.technical_status)) {
    return { status: round.technical_status };
  }
  await markRoundReconciliation(env, round, detail);
  const current = await env.DB.prepare('SELECT technical_status FROM coin_rounds WHERE id=? LIMIT 1').bind(key).first();
  return { status: current?.technical_status || 'NOT_FOUND' };
}


/**
 * Return a round's complete reservation after a confirmed technical failure.
 * The refund restores Member available balance, releases reserved balance, and
 * appends one Member ledger row. It deliberately creates no house-ledger row.
 */
export async function refundKoinRound(env, roundId, reason = 'TECHNICAL_FAILURE', now = new Date().toISOString()) {
  const roundKey = String(roundId || '').trim();
  if (!roundKey) throw new TypeError('Round ID wajib diisi.');
  const round = await env.DB.prepare(
    'SELECT * FROM coin_rounds WHERE id=? LIMIT 1'
  ).bind(roundKey).first();
  if (!round) return { refunded: false, status: 'NOT_FOUND' };
  if (round.technical_status === 'VOID_REFUNDED' || round.technical_status === 'SETTLED') {
    return { refunded: false, status: round.technical_status };
  }
  if (!['ACTIVE','PENDING_SETTLEMENT','PROCESSING','DLQ','RECONCILIATION_REQUIRED'].includes(round.technical_status)) {
    return { refunded: false, status: round.technical_status };
  }

  const stakeMinor = Number(round.stake_minor);
  const account = await env.DB.prepare(
    'SELECT available_minor,reserved_minor FROM coin_accounts WHERE user_id=? LIMIT 1'
  ).bind(round.user_id).first();
  const reservation = round.reserve_ledger_id
    ? await env.DB.prepare(
        "SELECT id,available_delta_minor,reserved_delta_minor FROM coin_ledger WHERE id=? AND user_id=? AND reference_type='ROUND' AND reference_id=? AND event_type='ROUND_RESERVE' LIMIT 1"
      ).bind(round.reserve_ledger_id, round.user_id, round.id).first()
    : null;
  const availableBefore = Number(account?.available_minor);
  const reservedBefore = Number(account?.reserved_minor);
  if (!account || !reservation ||
      Number(reservation.available_delta_minor) !== -stakeMinor ||
      Number(reservation.reserved_delta_minor) !== stakeMinor ||
      !Number.isSafeInteger(stakeMinor) || stakeMinor <= 0 ||
      !Number.isSafeInteger(availableBefore) || !Number.isSafeInteger(reservedBefore) ||
      reservedBefore < stakeMinor || availableBefore + stakeMinor > MAX_MINOR) {
    await markRoundReconciliation(env, round, 'TECHNICAL_REFUND_RESERVATION_MISMATCH');
    return { refunded: false, status: 'RECONCILIATION_REQUIRED' };
  }

  const safeReason = String(reason || 'TECHNICAL_FAILURE').trim().slice(0, 180) || 'TECHNICAL_FAILURE';
  const ledgerId = makeId();
  const ledgerKey = 'round-refund:' + round.id;
  const guardIds = Array.from({ length: 5 }, () => makeId());
  const audit = auditMetadata({
    roundId: round.id,
    userId: round.user_id,
    reason: safeReason,
    refundedKoin: formatKoin(stakeMinor),
    memberLedgerId: ledgerId,
    houseLedgerMovement: false,
    at: now
  });

  try {
    const batch = await env.DB.batch([
      env.DB.prepare(
        "UPDATE coin_rounds SET technical_status=CASE WHEN technical_status='ACTIVE' THEN 'PENDING_SETTLEMENT' ELSE technical_status END WHERE id=? AND technical_status IN ('ACTIVE','PENDING_SETTLEMENT','PROCESSING','DLQ','RECONCILIATION_REQUIRED')"
      ).bind(round.id),
      assertLastChange(env, guardIds[0]),
      env.DB.prepare(
        "UPDATE coin_accounts SET available_minor=available_minor+?,reserved_minor=reserved_minor-?,updated_at=? WHERE user_id=? AND available_minor=? AND reserved_minor=? AND reserved_minor>=? AND available_minor+?<=? AND EXISTS(SELECT 1 FROM coin_rounds WHERE id=? AND technical_status IN ('PENDING_SETTLEMENT','PROCESSING','DLQ','RECONCILIATION_REQUIRED')) AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND user_id=? AND reference_type='ROUND' AND reference_id=? AND event_type='ROUND_RESERVE' AND available_delta_minor=? AND reserved_delta_minor=?)"
      ).bind(stakeMinor, stakeMinor, now, round.user_id, availableBefore, reservedBefore, stakeMinor, stakeMinor, MAX_MINOR, round.id, round.reserve_ledger_id, round.user_id, round.id, -stakeMinor, stakeMinor),
      assertLastChange(env, guardIds[1]),
      env.DB.prepare(
        "INSERT INTO coin_ledger(id,user_id,event_type,available_delta_minor,reserved_delta_minor,available_after_minor,reserved_after_minor,reference_type,reference_id,actor_user_id,actor_role,reason,idempotency_key) SELECT ?,?,'ROUND_TECHNICAL_REFUND',?, ?,available_minor,reserved_minor,'ROUND',?,NULL,'system',?,? FROM coin_accounts WHERE user_id=? AND changes()=1"
      ).bind(ledgerId, round.user_id, stakeMinor, -stakeMinor, round.id, 'Refund teknis ronde: ' + safeReason, ledgerKey, round.user_id),
      assertLastChange(env, guardIds[2]),
      env.DB.prepare(
        "UPDATE coin_rounds SET technical_status='VOID_REFUNDED',outcome=NULL,win_factor_hundredths=NULL,profit_minor=0,total_return_minor=0,settlement_ledger_id=?,settled_at=?,resolver_version='TECHNICAL_REFUND_V1',resolver_reason=?,resolved_at=? WHERE id=? AND technical_status IN ('PENDING_SETTLEMENT','PROCESSING','DLQ','RECONCILIATION_REQUIRED') AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND user_id=? AND event_type='ROUND_TECHNICAL_REFUND' AND reference_type='ROUND' AND reference_id=?)"
      ).bind(ledgerId, now, safeReason, now, round.id, ledgerId, round.user_id, round.id),
      assertLastChange(env, guardIds[3]),
      env.DB.prepare(
        "INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES(?,NULL,'KOIN_ROUND_TECHNICAL_REFUND','COIN_ROUND',?,?)"
      ).bind(makeId(), round.id, audit),
      assertLastChange(env, guardIds[4]),
      env.DB.prepare('DELETE FROM coin_txn_assertions WHERE id IN (?,?,?,?,?)').bind(...guardIds)
    ]);
    if (batch.some(item => !(item?.meta?.changes > 0))) {
      throw Object.assign(new Error('Refund teknis tidak tersimpan secara atomik.'), {
        status: 409, code: 'ROUND_REFUND_CONFLICT'
      });
    }
    return { refunded: true, status: 'VOID_REFUNDED', refundedKoin: formatKoin(stakeMinor), ledgerId };
  } catch (error) {
    const current = await env.DB.prepare('SELECT technical_status FROM coin_rounds WHERE id=?').bind(round.id).first();
    if (current?.technical_status === 'VOID_REFUNDED') {
      return { refunded: false, status: 'VOID_REFUNDED' };
    }
    if (current?.technical_status === 'SETTLED') return { refunded: false, status: 'SETTLED' };
    if (current?.technical_status === 'RECONCILIATION_REQUIRED') {
      return { refunded: false, status: 'RECONCILIATION_REQUIRED' };
    }
    throw error;
  }
}

async function settleRound(env, roundId, now = new Date().toISOString()) {
  const round = await env.DB.prepare('SELECT * FROM coin_rounds WHERE id=? LIMIT 1').bind(roundId).first();
  if (!round || round.technical_status !== 'ACTIVE' || round.settle_at > now) return;

  const account = await env.DB.prepare(
    'SELECT available_minor,reserved_minor FROM coin_accounts WHERE user_id=? LIMIT 1'
  ).bind(round.user_id).first();
  const stake = Number(round.stake_minor);
  const reservation = round.reserve_ledger_id
    ? await env.DB.prepare(
        "SELECT id,available_delta_minor,reserved_delta_minor FROM coin_ledger WHERE id=? AND user_id=? AND reference_type='ROUND' AND reference_id=? AND event_type='ROUND_RESERVE' LIMIT 1"
      ).bind(round.reserve_ledger_id, round.user_id, round.id).first()
    : null;
  const availableBefore = Number(account?.available_minor);
  const reservedBefore = Number(account?.reserved_minor);
  if (!account || !reservation ||
      Number(reservation.available_delta_minor) !== -stake ||
      Number(reservation.reserved_delta_minor) !== stake ||
      !Number.isSafeInteger(stake) || !Number.isSafeInteger(availableBefore) ||
      !Number.isSafeInteger(reservedBefore) || reservedBefore < stake) {
    await markRoundReconciliation(env, round, 'RESERVATION_MISMATCH');
    return;
  }
  if (!['MENANG','KALAH'].includes(round.accepted_outcome)) {
    await markRoundReconciliation(env, round, 'ACCEPTED_OUTCOME_MISSING_OR_INVALID');
    return;
  }

  const outcome = round.accepted_outcome;
  const won = outcome === 'MENANG';
  const profitMinor = Number(round.profit_minor);
  const creditMinor = won ? Number(round.total_return_minor) : 0;
  let housePosting;
  try {
    housePosting = planHouseCounterPosting({
      outcome,
      stakeMinor: stake,
      profitMinor,
      totalReturnMinor: Number(round.total_return_minor)
    });
  } catch {
    await markRoundReconciliation(env, round, 'HOUSE_COUNTER_POSTING_INVALID');
    return;
  }
  if (housePosting.houseDeltaMinor + housePosting.memberNetDeltaMinor !== 0) {
    await markRoundReconciliation(env, round, 'HOUSE_COUNTER_POSTING_UNBALANCED');
    return;
  }
  if (!Number.isSafeInteger(creditMinor) || creditMinor < 0 ||
      availableBefore + creditMinor + reservedBefore - stake > MAX_MINOR) {
    await markRoundReconciliation(env, round, 'SETTLEMENT_BALANCE_LIMIT');
    return;
  }

  const availableDelta = creditMinor;
  const reservedDelta = -stake;
  const ledgerId = makeId();
  const houseLedgerId = makeId();
  const ledgerKey = 'round-settle:' + round.id;
  const houseLedgerKey = 'house-round-settle:' + round.id;
  const settledAt = now;
  const eventType = won ? 'ROUND_WIN_SETTLEMENT' : 'ROUND_LOSS_SETTLEMENT';
  const houseReason = won
    ? 'Counter-entry profit kemenangan ronde ' + round.id
    : 'Counter-entry modal kalah ronde ' + round.id;
  const signedHouseDelta = (housePosting.houseDeltaMinor < 0 ? '-' : '') +
    formatKoin(Math.abs(housePosting.houseDeltaMinor));
  const audit = auditMetadata({
    roundId: round.id, userId: round.user_id, outcome,
    stakeKoin: formatKoin(stake),
    winFactor: round.win_factor_hundredths == null ? null : '0.' + String(round.win_factor_hundredths).padStart(2, '0'),
    profitKoin: formatKoin(profitMinor),
    totalReturnKoin: formatKoin(Number(round.total_return_minor)),
    policyScope: round.policy_scope,
    effectiveWinrateBps: Number(round.effective_winrate_bps),
    policyVersion: Number(round.policy_version),
    globalPolicyVersion: Number(round.global_policy_version),
    userPolicyVersion: round.user_policy_version == null ? null : Number(round.user_policy_version),
    distributionMode: round.distribution_mode,
    batchId: round.batch_id || null,
    memberLedgerId: ledgerId,
    houseLedgerId,
    houseDeltaKoin: signedHouseDelta
  });
  const guardIds = Array.from({ length: 6 }, () => makeId());

  try {
    const batch = await env.DB.batch([
      env.DB.prepare(
        "UPDATE coin_rounds SET technical_status='PENDING_SETTLEMENT' WHERE id=? AND technical_status='ACTIVE' AND settle_at<=?"
      ).bind(round.id, settledAt),
      assertLastChange(env, guardIds[0]),
      env.DB.prepare(
        "UPDATE coin_accounts SET available_minor=available_minor+?,reserved_minor=reserved_minor-?,updated_at=? WHERE user_id=? AND reserved_minor>=? AND available_minor=? AND reserved_minor=? AND EXISTS(SELECT 1 FROM coin_rounds WHERE id=? AND technical_status='PENDING_SETTLEMENT' AND settle_at<=?) AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND user_id=? AND reference_type='ROUND' AND reference_id=? AND event_type='ROUND_RESERVE' AND available_delta_minor=? AND reserved_delta_minor=?)"
      ).bind(creditMinor, stake, settledAt, round.user_id, stake, availableBefore, reservedBefore, round.id, settledAt, round.reserve_ledger_id, round.user_id, round.id, -stake, stake),
      assertLastChange(env, guardIds[1]),
      env.DB.prepare(
        "INSERT INTO coin_ledger(id,user_id,event_type,available_delta_minor,reserved_delta_minor,available_after_minor,reserved_after_minor,reference_type,reference_id,actor_user_id,actor_role,reason,idempotency_key) SELECT ?,?,?,?, ?,available_minor,reserved_minor,'ROUND',?,NULL,'system',?,? FROM coin_accounts WHERE user_id=? AND changes()=1"
      ).bind(ledgerId, round.user_id, eventType, availableDelta, reservedDelta, round.id, 'Ronde ' + outcome + ' diselesaikan.', ledgerKey, round.user_id),
      assertLastChange(env, guardIds[2]),
      env.DB.prepare(
        "INSERT INTO coin_house_ledger(id,event_type,member_user_id,member_ledger_id,reference_type,reference_id,house_delta_minor,actor_user_id,actor_role,reason,idempotency_key) SELECT ?,?,?,?,'ROUND',?,?,NULL,'system',?,? FROM coin_ledger WHERE id=? AND user_id=? AND reference_type='ROUND' AND reference_id=? AND event_type=?"
      ).bind(
        houseLedgerId, housePosting.eventType, round.user_id, ledgerId,
        round.id, housePosting.houseDeltaMinor, houseReason, houseLedgerKey,
        ledgerId, round.user_id, round.id, eventType
      ),
      assertLastChange(env, guardIds[3]),
      env.DB.prepare(
        "UPDATE coin_rounds SET technical_status='SETTLED',outcome=accepted_outcome,policy_scope_applied=?,policy_target_bps_applied=?,policy_version_applied=?,global_policy_version_applied=?,user_policy_version_applied=?,policy_mode_applied=?,resolver_version='ADMIN_WINRATE_ACCEPTANCE_V1',resolver_reason='ACCEPTANCE_POLICY_SNAPSHOT',resolved_at=?,settlement_ledger_id=?,settled_at=? WHERE id=? AND user_id=? AND technical_status='PENDING_SETTLEMENT' AND settle_at<=? AND EXISTS(SELECT 1 FROM coin_ledger WHERE id=? AND event_type=? AND user_id=? AND reference_id=?) AND EXISTS(SELECT 1 FROM coin_house_ledger WHERE id=? AND member_ledger_id=? AND event_type=? AND reference_type='ROUND' AND reference_id=?)"
      ).bind(
        round.policy_scope, round.effective_winrate_bps, round.policy_version,
        round.global_policy_version, round.user_policy_version, round.distribution_mode,
        settledAt, ledgerId, settledAt, round.id, round.user_id, settledAt,
        ledgerId, eventType, round.user_id, round.id,
        houseLedgerId, ledgerId, housePosting.eventType, round.id
      ),
      assertLastChange(env, guardIds[4]),
      env.DB.prepare(
        "INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES(?,NULL,?,'COIN_ROUND',?,?)"
      ).bind(makeId(), 'KOIN_ROUND_SETTLED', round.id, audit),
      assertLastChange(env, guardIds[5]),
      env.DB.prepare('DELETE FROM coin_txn_assertions WHERE id IN (?,?,?,?,?,?)').bind(...guardIds)
    ]);
    if (batch.some(item => !(item?.meta?.changes > 0))) {
      throw Object.assign(new Error('Settlement dan house counter-entry tidak tersimpan atomik.'), {
        status: 409, code: 'ROUND_SETTLEMENT_CONFLICT'
      });
    }
    return;
  } catch (error) {
    const current = await env.DB.prepare('SELECT technical_status FROM coin_rounds WHERE id=?').bind(round.id).first();
    if (current?.technical_status === 'SETTLED' || current?.technical_status === 'RECONCILIATION_REQUIRED') return;
    throw error;
  }
}

export async function runKoinRoundSettlement(env, roundId, now = new Date().toISOString()) {
  if (!KOIN_ROUND_ENGINE_READY) return { status: 'BLOCKED' };
  await settleRound(env, roundId, now);
  const row = await env.DB.prepare(
    'SELECT technical_status FROM coin_rounds WHERE id=? LIMIT 1'
  ).bind(roundId).first();
  return { status: row?.technical_status || 'NOT_FOUND' };
}

async function settleDueRounds(env, { userId = null, limit = 100, now = new Date().toISOString() } = {}) {
  // Keep processing disabled until the accepted snapshot, reservation, paired house ledger and recovery flow are verified.
  if (!KOIN_ROUND_ENGINE_READY) return 0;
  const safeLimit = Math.min(100, Math.max(1, Math.trunc(Number(limit) || 100)));
  const query = userId
    ? env.DB.prepare("SELECT id FROM coin_rounds WHERE user_id=? AND technical_status='ACTIVE' AND settle_at<=? ORDER BY settle_at,id LIMIT ?").bind(userId, now, safeLimit)
    : env.DB.prepare("SELECT id FROM coin_rounds WHERE technical_status='ACTIVE' AND settle_at<=? ORDER BY settle_at,id LIMIT ?").bind(now, safeLimit);
  const result = await query.all();
  let settled = 0;
  for (const item of result.results || []) {
    await settleRound(env, item.id, now);
    settled += 1;
  }
  return settled;
}

export async function runKoinSettlementSweep(env, controller = null) {
  const enabled = KOIN_ROUND_ENGINE_READY;
  const settled = enabled
    ? await settleDueRounds(env, { limit: 100, now: controller?.scheduledTime ? new Date(controller.scheduledTime).toISOString() : new Date().toISOString() })
    : 0;
  console.log(JSON.stringify({
    event: 'koin_settlement_sweep',
    settled,
    blocked: !enabled,
    reason: enabled ? null : 'ROUND_ENGINE_NOT_READY',
    cron: controller?.cron || null,
    at: new Date().toISOString()
  }));
  return settled;
}

async function listMemberRounds(env, user, url) {
  assertMember(user);
  await settleDueRounds(env, { userId: user.id, limit: 50 });
  const limitValue = Number(url.searchParams.get('limit') || 30);
  const limit = Math.min(100, Math.max(1, Number.isFinite(limitValue) ? Math.trunc(limitValue) : 30));
  const rows = await env.DB.prepare(
    'SELECT * FROM coin_rounds WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT ?'
  ).bind(user.id, limit).all();
  return apiJson({ ok: true, rounds: (rows.results || []).map(roundToApi) });
}

async function getMemberRound(env, user, roundId) {
  assertMember(user);
  await settleDueRounds(env, { userId: user.id, limit: 50 });
  const row = await env.DB.prepare(
    'SELECT * FROM coin_rounds WHERE id=? AND user_id=? LIMIT 1'
  ).bind(roundId, user.id).first();
  if (!row) return apiFail('Ronde tidak ditemukan.', 404, 'ROUND_NOT_FOUND');
  return apiJson({ ok: true, round: roundToApi(row) });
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
  assertKoinAdminWriteReady(env);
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
  assertKoinAdminWriteReady(env);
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
      if (path === '/api/koin/rounds' && method === 'GET') return await listMemberRounds(env, user, url);
      if (path === '/api/koin/rounds' && method === 'POST') return await createRound(env, user, request);
      const roundMatch = path.match(/^\/api\/koin\/rounds\/([A-Za-z0-9-]{8,128})$/);
      if (roundMatch && method === 'GET') return await getMemberRound(env, user, roundMatch[1]);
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
