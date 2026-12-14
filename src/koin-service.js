import { formatKoinCents, parseKoinCents } from './koin-math.js';

export class KoinServiceError extends Error {
  constructor(message, status = 400, code = 'KOIN_BAD_REQUEST') {
    super(message);
    this.name = 'KoinServiceError';
    this.status = status;
    this.code = code;
  }
}

function safeStoredCents(value, label) {
  const cents = Number(value);
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new KoinServiceError(label + ' tidak valid. Hubungi Admin.', 503, 'KOIN_BALANCE_INVALID');
  }
  return cents;
}

async function sha256Hex(value) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function resolveIdempotentReplay(existing, requestHash) {
  if (!existing) return null;
  if (existing.request_hash !== requestHash) {
    throw new KoinServiceError('Idempotency-Key sudah dipakai untuk data provisioning yang berbeda.', 409, 'IDEMPOTENCY_KEY_REUSED');
  }
  if (existing.request_state === 'COMPLETED' && existing.response_json) {
    let response;
    try { response = JSON.parse(existing.response_json); }
    catch { throw new KoinServiceError('Hasil provisioning sebelumnya tidak dapat dibaca. Periksa audit Admin.', 503, 'KOIN_IDEMPOTENCY_RESULT_INVALID'); }
    return { ...response, replayed: true };
  }
  throw new KoinServiceError('Permintaan provisioning dengan kunci ini masih diproses atau perlu rekonsiliasi.', 409, 'IDEMPOTENCY_IN_PROGRESS');
}

async function findIdempotency(db, actorId, key) {
  return db.prepare(`
    SELECT request_hash,request_state,response_json
    FROM koin_idempotency_requests
    WHERE actor_id=? AND operation='ADMIN_KOIN_PROVISION' AND idempotency_key=?
    LIMIT 1
  `).bind(actorId, key).first();
}

/**
 * Credits a Member through one atomic D1 batch:
 * idempotency ticket -> immutable ledger INSERT (account balance trigger) -> audit -> ticket completion.
 */
export async function adminProvisionKoin({
  db,
  actor,
  targetUserId,
  amount,
  reason,
  idempotencyKey,
  requestId,
  now = new Date().toISOString()
}) {
  if (!actor || actor.role !== 'admin' || !actor.id) {
    throw new KoinServiceError('Hanya Admin terautentikasi yang dapat melakukan provisioning.', 403, 'FORBIDDEN');
  }

  const targetId = String(targetUserId || '').trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(targetId)) {
    throw new KoinServiceError('ID Member tidak valid.', 400, 'INVALID_MEMBER_ID');
  }

  const key = String(idempotencyKey || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
    throw new KoinServiceError('Idempotency-Key wajib 16 sampai 128 karakter.', 400, 'INVALID_IDEMPOTENCY_KEY');
  }

  let amountCents;
  try { amountCents = parseKoinCents(amount); }
  catch {
    throw new KoinServiceError('Nominal harus berupa Koin positif dengan presisi 0.00.', 400, 'INVALID_KOIN_AMOUNT');
  }
  if (amountCents <= 0) {
    throw new KoinServiceError('Nominal provisioning harus lebih besar dari 0.00 Koin.', 400, 'INVALID_KOIN_AMOUNT');
  }

  const auditReason = String(reason || '').trim();
  if (auditReason.length < 5 || auditReason.length > 180) {
    throw new KoinServiceError('Alasan provisioning wajib 5 sampai 180 karakter.', 400, 'INVALID_PROVISION_REASON');
  }

  const canonicalRequest = JSON.stringify({
    targetUserId: targetId,
    amountCents,
    reason: auditReason
  });
  const requestHash = await sha256Hex(canonicalRequest);

  const existing = await findIdempotency(db, actor.id, key);
  const replay = resolveIdempotentReplay(existing, requestHash);
  if (replay) return { status: 200, body: replay };

  const target = await db.prepare(`
    SELECT id,display_name,role,status
    FROM users
    WHERE id=? AND role='user'
    LIMIT 1
  `).bind(targetId).first();
  if (!target) {
    throw new KoinServiceError('Akun Member tidak ditemukan.', 404, 'MEMBER_NOT_FOUND');
  }
  if (target.status !== 'ACTIVE') {
    throw new KoinServiceError('Provisioning hanya dapat diberikan kepada akun Member aktif.', 409, 'MEMBER_NOT_ACTIVE');
  }

  // Existing accounts are created by migration 0023; this zero-only safeguard covers
  // a Member created at the edge of deployment or a recovered partially provisioned account.
  await db.prepare(`
    INSERT OR IGNORE INTO koin_accounts(user_id)
    SELECT id FROM users WHERE id=? AND role='user'
  `).bind(targetId).run();

  const account = await db.prepare(`
    SELECT available_cents,reserved_cents
    FROM koin_accounts
    WHERE user_id=?
    LIMIT 1
  `).bind(targetId).first();
  if (!account) {
    throw new KoinServiceError('Akun Koin Member belum tersedia.', 503, 'KOIN_ACCOUNT_NOT_READY');
  }

  const availableBefore = safeStoredCents(account.available_cents, 'Saldo tersedia');
  const reservedBefore = safeStoredCents(account.reserved_cents, 'Saldo terkunci');
  const availableAfter = availableBefore + amountCents;
  if (!Number.isSafeInteger(availableAfter)) {
    throw new KoinServiceError('Nominal melewati batas presisi saldo yang aman.', 400, 'KOIN_AMOUNT_OUT_OF_RANGE');
  }

  const ledgerId = crypto.randomUUID();
  const auditId = crypto.randomUUID();
  const responseBody = {
    ok: true,
    provision: {
      ledgerId,
      targetUser: { id: target.id, displayName: target.display_name || 'Member' },
      amount: formatKoinCents(amountCents),
      availableBalance: formatKoinCents(availableAfter),
      reservedBalance: formatKoinCents(reservedBefore),
      reason: auditReason,
      createdAt: now
    }
  };

  const statements = [
    db.prepare(`
      INSERT INTO koin_idempotency_requests(
        actor_id,operation,idempotency_key,request_hash,request_state
      ) VALUES (?,'ADMIN_KOIN_PROVISION',?,?,'PROCESSING')
    `).bind(actor.id, key, requestHash),
    db.prepare(`
      INSERT INTO koin_ledger(
        id,user_id,actor_id,actor_role,event_type,
        available_delta_cents,reserved_delta_cents,
        available_before_cents,available_after_cents,
        reserved_before_cents,reserved_after_cents,
        reference_type,reference_id,idempotency_key,reason,metadata_json,created_at
      ) VALUES (?,?,?,'admin','ADMIN_PROVISION_CREDIT',?,0,?,?,?,?,
        'ADMIN_PROVISION',?,?,?,?,?)
    `).bind(
      ledgerId,targetId,actor.id,
      amountCents,availableBefore,availableAfter,
      reservedBefore,reservedBefore,
      key,key,auditReason,JSON.stringify({ requestId: requestId || key, targetUserId: targetId }),now
    ),
    db.prepare(`
      INSERT INTO koin_audit_events(
        id,actor_id,actor_role,action,entity_type,entity_id,target_user_id,
        reason,before_json,after_json,request_id,created_at
      ) VALUES (?,?,'admin','KOIN_ADMIN_PROVISION','KOIN_ACCOUNT',?,?,?,?,?,?,?)
    `).bind(
      auditId,actor.id,targetId,targetId,auditReason,
      JSON.stringify({ availableCents: availableBefore, reservedCents: reservedBefore }),
      JSON.stringify({ availableCents: availableAfter, reservedCents: reservedBefore, amountCents }),
      key,now
    ),
    db.prepare(`
      UPDATE koin_idempotency_requests
      SET request_state='COMPLETED',response_json=?,completed_at=?
      WHERE actor_id=? AND operation='ADMIN_KOIN_PROVISION'
        AND idempotency_key=? AND request_state='PROCESSING'
    `).bind(JSON.stringify(responseBody), now, actor.id, key)
  ];

  try {
    const results = await db.batch(statements);
    if (results.length !== 4 ||
        Number(results[0]?.meta?.changes || 0) !== 1 ||
        Number(results[1]?.meta?.changes || 0) !== 1 ||
        Number(results[2]?.meta?.changes || 0) !== 1 ||
        Number(results[3]?.meta?.changes || 0) !== 1) {
      throw new Error('Atomic Koin provisioning batch did not complete every statement.');
    }
  } catch (error) {
    const latest = await findIdempotency(db, actor.id, key).catch(() => null);
    const duplicate = resolveIdempotentReplay(latest, requestHash);
    if (duplicate) return { status: 200, body: duplicate };
    throw new KoinServiceError('Provisioning tidak tersimpan. Saldo mungkin berubah bersamaan; muat ulang saldo lalu ulangi dengan Idempotency-Key baru.', 409, 'KOIN_TRANSACTION_CONFLICT');
  }

  return { status: 201, body: responseBody };
}

export async function getKoinAccount(db, userId) {
  const row = await db.prepare(`
    SELECT available_cents,reserved_cents,updated_at
    FROM koin_accounts WHERE user_id=? LIMIT 1
  `).bind(userId).first();
  if (!row) throw new KoinServiceError('Akun Koin belum tersedia.', 503, 'KOIN_ACCOUNT_NOT_READY');

  const available = safeStoredCents(row.available_cents, 'Saldo tersedia');
  const reserved = safeStoredCents(row.reserved_cents, 'Saldo terkunci');
  const total = available + reserved;
  if (!Number.isSafeInteger(total)) throw new KoinServiceError('Total saldo berada di luar rentang integer aman.', 503, 'KOIN_BALANCE_INVALID');
  return {
    available: formatKoinCents(available),
    reserved: formatKoinCents(reserved),
    total: formatKoinCents(total),
    updatedAt: row.updated_at || null
  };
}

export async function listKoinLedger(db, userId, limit = 30) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new KoinServiceError('limit harus 1 sampai 100.', 400, 'INVALID_KOIN_LEDGER_LIMIT');
  }
  const rows = await db.prepare(`
    SELECT id,event_type,available_delta_cents,reserved_delta_cents,
      available_after_cents,reserved_after_cents,reference_type,reference_id,
      reason,created_at
    FROM koin_ledger WHERE user_id=?
    ORDER BY created_at DESC,id DESC LIMIT ?
  `).bind(userId, limit).all();

  return (rows.results || []).map(row => ({
    id: row.id,
    type: row.event_type,
    availableDelta: formatKoinCents(Number(row.available_delta_cents)),
    reservedDelta: formatKoinCents(Number(row.reserved_delta_cents)),
    availableAfter: formatKoinCents(Number(row.available_after_cents)),
    reservedAfter: formatKoinCents(Number(row.reserved_after_cents)),
    referenceType: row.reference_type,
    referenceId: row.reference_id,
    reason: row.reason || '',
    createdAt: row.created_at
  }));
}
