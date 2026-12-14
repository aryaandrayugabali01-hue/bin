import { calculateKoinSettlement, formatKoinCents, parseKoinCents } from './koin-math.js';
import { getEffectiveWinratePolicy } from './winrate-service.js';

const RNG_VERSION = 'WEB_CRYPTO_UNIFORM_10000_V1';
const PAYOUT_FACTORS = Object.freeze([8900,9000,9100,9200,9300,9400,9500]);
const DURATIONS = new Set([15,30,45,60,300]);
const ROUND_ASSETS = new Set(['PAXG','BTC','ETH','BNB','SOL','XRP']);

export class KoinRoundError extends Error {
  constructor(message, status = 400, code = 'KOIN_ROUND_BAD_REQUEST') {
    super(message);
    this.name = 'KoinRoundError';
    this.status = status;
    this.code = code;
  }
}

function requireCrypto(provider = globalThis.crypto) {
  if (!provider?.getRandomValues || !provider?.subtle?.digest || !provider?.randomUUID) {
    throw new KoinRoundError('Sumber acak kriptografis server tidak tersedia.', 503, 'SECURE_RANDOM_UNAVAILABLE');
  }
  return provider;
}

function randomInteger(maxExclusive, cryptoProvider) {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 0x100000000) {
    throw new TypeError('Batas random integer tidak valid.');
  }
  const range = 0x100000000;
  const limit = Math.floor(range / maxExclusive) * maxExclusive;

  for (let attempt = 0; attempt < 128; attempt += 1) {
    const bytes = cryptoProvider.getRandomValues(new Uint8Array(4));
    const value = bytes[0] * 0x1000000 + bytes[1] * 0x10000 + bytes[2] * 0x100 + bytes[3];
    if (value < limit) {
      return {
        value: value % maxExclusive,
        bytesHex: Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
      };
    }
  }
  throw new KoinRoundError('Sumber acak server gagal menghasilkan sampel yang valid.', 503, 'SECURE_RANDOM_FAILED');
}

async function hashTicket(cryptoProvider, value) {
  const bytes = new Uint8Array(await cryptoProvider.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function digest(value, cryptoProvider) {
  return hashTicket(cryptoProvider, value);
}

function idempotencyKey(value) {
  const key = String(value || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
    throw new KoinRoundError('Idempotency-Key wajib 16 sampai 128 karakter.', 400, 'INVALID_IDEMPOTENCY_KEY');
  }
  return key;
}

function safeCents(value, name) {
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new KoinRoundError(name + ' tidak valid.', 503, 'KOIN_BALANCE_INVALID');
  }
  return amount;
}

function roundView(row) {
  const stake = Number(row.stake_cents);
  const winValue = Number(row.win_value_cents || 0);
  const payout = Number(row.payout_cents || 0);
  return {
    id: row.id,
    assetSymbol: row.asset_symbol,
    direction: row.direction,
    stake: formatKoinCents(stake),
    durationSeconds: Number(row.duration_seconds),
    state: row.round_state,
    outcome: row.outcome || null,
    winValue: formatKoinCents(winValue),
    payout: formatKoinCents(payout),
    payoutFactor: row.payout_factor_basis_points === null ? null : (Number(row.payout_factor_basis_points) / 10000).toFixed(2),
    policyScope: row.policy_scope,
    effectiveWinratePercent: Number(row.effective_winrate_percent),
    policyVersion: Number(row.policy_version),
    globalPolicyVersion: Number(row.global_policy_version),
    userPolicyVersion: row.user_policy_version === null ? null : Number(row.user_policy_version),
    policyEffectiveAt: row.policy_effective_at,
    startedAt: row.created_at,
    endsAt: row.ends_at,
    settledAt: row.settled_at || null
  };
}

function resolveReplay(row, requestHash) {
  if (!row) return null;
  if (row.request_hash !== requestHash) {
    throw new KoinRoundError('Idempotency-Key sudah digunakan untuk data ronde yang berbeda.', 409, 'IDEMPOTENCY_KEY_REUSED');
  }
  if (row.request_state === 'COMPLETED' && row.response_json) {
    let response;
    try { response = JSON.parse(row.response_json); }
    catch { throw new KoinRoundError('Receipt ronde sebelumnya tidak dapat dibaca. Periksa status ronde.', 503, 'ROUND_RECEIPT_INVALID'); }
    return { ...response, replayed: true };
  }
  throw new KoinRoundError('Permintaan ronde dengan kunci ini masih diproses atau perlu rekonsiliasi.', 409, 'IDEMPOTENCY_IN_PROGRESS');
}

async function findRequest(db, userId, key) {
  return db.prepare(`
    SELECT request_hash,request_state,response_json
    FROM koin_idempotency_requests
    WHERE actor_id=? AND operation='KOIN_ROUND_CREATE' AND idempotency_key=?
    LIMIT 1
  `).bind(userId, key).first();
}

function marketReference(snapshot, assetSymbol, nowMs) {
  const item = Array.isArray(snapshot?.markets)
    ? snapshot.markets.find(row => row && (row.base === assetSymbol || row.symbol === assetSymbol || row.symbol === assetSymbol + 'USDT'))
    : null;
  if (!item || !Number.isFinite(Number(item.price)) || Number(item.price) <= 0) {
    return {
      status:'UNAVAILABLE',
      source:snapshot?.source || null,
      assetSymbol,
      price:null,
      updatedAt:snapshot?.updatedAt || null,
      reason:'Market reference tidak tersedia saat ronde diterima.'
    };
  }
  const timestamp = Date.parse(item.updatedAt || snapshot.updatedAt || '');
  const stale = Boolean(snapshot.stale) || !Number.isFinite(timestamp) || nowMs - timestamp > 60000;
  return {
    status:stale?'STALE':'FRESH',
    source:String(item.source || snapshot.source || 'UNKNOWN'),
    assetSymbol,
    marketSymbol:String(item.symbol || assetSymbol),
    price:String(item.price),
    updatedAt:item.updatedAt || snapshot.updatedAt || null
  };
}

function policyConditionSql() {
  return `
    AND EXISTS (
      SELECT 1 FROM admin_winrate_policy_versions g
      WHERE g.scope='GLOBAL' AND g.policy_version=?
        AND g.policy_state='ACTIVE'
        AND g.policy_version=(SELECT MAX(g2.policy_version) FROM admin_winrate_policy_versions g2 WHERE g2.scope='GLOBAL')
        AND g.effective_at<=? AND (g.effective_until IS NULL OR g.effective_until>?)
    )
    AND (
      (?='GLOBAL' AND NOT EXISTS (
        SELECT 1 FROM admin_winrate_policy_versions p
        WHERE p.scope='PER_USER' AND p.target_user_id=?
          AND p.policy_version=(SELECT MAX(p2.policy_version) FROM admin_winrate_policy_versions p2 WHERE p2.scope='PER_USER' AND p2.target_user_id=?)
          AND p.policy_state='ACTIVE' AND p.effective_at<=? AND (p.effective_until IS NULL OR p.effective_until>?)
      ))
      OR
      (?='PER_USER' AND EXISTS (
        SELECT 1 FROM admin_winrate_policy_versions p
        WHERE p.scope='PER_USER' AND p.target_user_id=? AND p.policy_version=?
          AND p.policy_state='ACTIVE'
          AND p.policy_version=(SELECT MAX(p2.policy_version) FROM admin_winrate_policy_versions p2 WHERE p2.scope='PER_USER' AND p2.target_user_id=?)
          AND p.effective_at<=? AND (p.effective_until IS NULL OR p.effective_until>?)
      ))
    )
    AND EXISTS (SELECT 1 FROM users u WHERE u.id=? AND u.role='user' AND u.status='ACTIVE')
  `;
}

export async function createKoinRound({
  db,
  actor,
  assetSymbol,
  direction,
  amount,
  durationSeconds,
  idempotencyKey: rawKey,
  marketSnapshot = null,
  now = new Date().toISOString(),
  cryptoProvider = globalThis.crypto
}) {
  if (!actor?.id || actor.role !== 'user') {
    throw new KoinRoundError('Hanya akun Member yang dapat membuat ronde.', 403, 'FORBIDDEN');
  }

  const key = idempotencyKey(rawKey);
  const symbol = String(assetSymbol || '').trim().toUpperCase();
  if (!ROUND_ASSETS.has(symbol)) {
    throw new KoinRoundError('Simbol aset tidak didukung.', 400, 'UNSUPPORTED_ROUND_ASSET');
  }

  const side = String(direction || '').trim().toUpperCase();
  if (!['NAIK','TURUN'].includes(side)) {
    throw new KoinRoundError('Arah ronde hanya NAIK atau TURUN.', 400, 'INVALID_ROUND_DIRECTION');
  }

  const duration = Number(durationSeconds);
  if (!Number.isInteger(duration) || !DURATIONS.has(duration)) {
    throw new KoinRoundError('Durasi ronde tidak didukung.', 400, 'INVALID_ROUND_DURATION');
  }

  let stakeCents;
  try { stakeCents = parseKoinCents(amount); }
  catch { throw new KoinRoundError('Modal harus berupa Koin dengan presisi dua desimal.', 400, 'INVALID_ROUND_STAKE'); }
  if (stakeCents < 10000 || stakeCents > 5000000) {
    throw new KoinRoundError('Modal ronde harus antara 100.00 dan 50,000.00 Koin.', 400, 'ROUND_STAKE_OUT_OF_RANGE');
  }

  const nowMs = Date.parse(now);
  if (!Number.isFinite(nowMs)) throw new KoinRoundError('Waktu server tidak valid.', 503, 'SERVER_TIME_INVALID');
  const startAt = new Date(nowMs).toISOString();
  const endsAt = new Date(nowMs + duration * 1000).toISOString();
  const requestPayload = { assetSymbol:symbol,direction:side,stakeCents,durationSeconds:duration };
  const cryptoApi = requireCrypto(cryptoProvider);
  const requestHash = await digest(JSON.stringify(requestPayload), cryptoApi);
  const existing = resolveReplay(await findRequest(db, actor.id, key), requestHash);
  if (existing) return { status:200, body:existing };

  const member = await db.prepare(`
    SELECT id,role,status FROM users WHERE id=? LIMIT 1
  `).bind(actor.id).first();
  if (!member || member.role !== 'user' || member.status !== 'ACTIVE') {
    throw new KoinRoundError('Akun Member tidak aktif.', 403, 'MEMBER_NOT_ACTIVE');
  }

  const policy = await getEffectiveWinratePolicy(db, actor.id);
  if (!policy.allowed) {
    throw new KoinRoundError(
      policy.reason === 'GLOBAL_PAUSED' ? 'Global Winrate sedang dijeda. Ronde baru untuk semua Member dihentikan.' : 'Policy Winrate Global belum dikonfigurasi.',
      409,
      policy.reason === 'GLOBAL_PAUSED' ? 'GLOBAL_WINRATE_PAUSED' : 'GLOBAL_WINRATE_NOT_CONFIGURED'
    );
  }
  if (policy.distributionMode !== 'PROBABILITY') {
    throw new KoinRoundError('Mode distribusi policy ini belum tersedia untuk pembuatan ronde.', 409, 'WINRATE_DISTRIBUTION_NOT_READY');
  }
  if (!policy.policyEffectiveAt || !policy.globalPolicyEffectiveAt) {
    throw new KoinRoundError('Waktu efektif policy belum tersedia.', 503, 'WINRATE_POLICY_SNAPSHOT_INVALID');
  }

  const account = await db.prepare(`
    SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=? LIMIT 1
  `).bind(actor.id).first();
  if (!account) throw new KoinRoundError('Akun Koin belum tersedia.', 503, 'KOIN_ACCOUNT_NOT_READY');

  const availableBefore = safeCents(account.available_cents, 'Saldo tersedia');
  const reservedBefore = safeCents(account.reserved_cents, 'Saldo terkunci');
  if (availableBefore < stakeCents) {
    throw new KoinRoundError('Saldo Koin tersedia tidak mencukupi.', 409, 'INSUFFICIENT_KOIN');
  }
  if (!Number.isSafeInteger(reservedBefore + stakeCents)) {
    throw new KoinRoundError('Saldo terkunci melewati rentang integer aman.', 409, 'KOIN_BALANCE_OUT_OF_RANGE');
  }

  const draw = randomInteger(10000, cryptoApi);
  const plannedOutcome = draw.value < policy.targetWinratePercent * 100 ? 'MENANG' : 'KALAH';
  const factor = plannedOutcome === 'MENANG' ? randomInteger(PAYOUT_FACTORS.length, cryptoApi) : null;
  const plannedFactor = factor === null ? null : PAYOUT_FACTORS[factor.value];
  const roundId = cryptoApi.randomUUID();
  const ticketContext = JSON.stringify({
    version:RNG_VERSION,
    roundId,
    userId:actor.id,
    target:policy.targetWinratePercent,
    scope:policy.scope,
    policyVersion:policy.policyVersion,
    globalPolicyVersion:policy.globalPolicyVersion,
    draw:draw.value,
    outcome:plannedOutcome,
    payoutFactorBasisPoints:plannedFactor,
    entropy:[draw.bytesHex,factor?.bytesHex||null]
  });
  const ticketHash = await hashTicket(cryptoApi, ticketContext);
  const reference = marketReference(marketSnapshot, symbol, nowMs);
  const responseBody = {
    ok:true,
    round:{
      id:roundId,
      assetSymbol:symbol,
      direction:side,
      stake:formatKoinCents(stakeCents),
      durationSeconds:duration,
      state:'ACTIVE',
      outcome:null,
      policyScope:policy.scope,
      effectiveWinratePercent:policy.targetWinratePercent,
      policyVersion:policy.policyVersion,
      globalPolicyVersion:policy.globalPolicyVersion,
      userPolicyVersion:policy.userPolicyVersion,
      policyEffectiveAt:policy.policyEffectiveAt,
      marketReference:reference,
      startedAt:startAt,
      endsAt
    }
  };

  const reservationId = cryptoApi.randomUUID();
  const ledgerId = cryptoApi.randomUUID();
  const eventId = cryptoApi.randomUUID();
  const availableAfter = availableBefore - stakeCents;
  const reservedAfter = reservedBefore + stakeCents;
  const policyCondition = policyConditionSql();

  const roundColumns = `
    id,user_id,request_id,asset_symbol,direction,stake_cents,duration_seconds,
    round_state,outcome,planned_outcome,outcome_draw_basis_points,rng_algorithm,
    planned_payout_factor_basis_points,policy_scope,effective_winrate_percent,
    policy_version,global_policy_version,user_policy_version,policy_effective_at,
    distribution_mode,batch_id,batch_slot_number,outcome_ticket_hash,
    payout_factor_basis_points,win_value_cents,payout_cents,market_reference_json,
    created_at,ends_at,settled_at,settlement_ledger_id
  `;
  const roundValues = `
    VALUES (?,?,?,?,?,?,?,'ACTIVE',NULL,?,?,?,?,?,?,?,?,?,?,'PROBABILITY',NULL,NULL,?,NULL,0,0,?,?,?,NULL,NULL)
  `;
  const roundParams = [
    roundId,actor.id,key,symbol,side,stakeCents,duration,
    plannedOutcome,draw.value,RNG_VERSION,plannedFactor,
    policy.scope,policy.targetWinratePercent,policy.policyVersion,
    policy.globalPolicyVersion,policy.userPolicyVersion,
    policy.policyEffectiveAt,ticketHash,JSON.stringify(reference),startAt,endsAt,
    policy.globalPolicyVersion,startAt,startAt,
    policy.scope,actor.id,actor.id,startAt,startAt,
    policy.scope,actor.id,policy.userPolicyVersion,actor.id,startAt,startAt,
    actor.id
  ];
  const roundInsert = `
    INSERT INTO koin_rounds (${roundColumns})
    SELECT ${roundValues.trim().replace(/^VALUES\s*\(/,'').replace(/\)\s*$/,'')}
    WHERE 1=1 ${policyCondition}
  `;

  const statements = [
    db.prepare(`
      INSERT INTO koin_idempotency_requests(
        actor_id,operation,idempotency_key,request_hash,request_state,created_at
      ) VALUES (?,'KOIN_ROUND_CREATE',?,?,'PROCESSING',?)
    `).bind(actor.id,key,requestHash,startAt),
    db.prepare(roundInsert).bind(...roundParams),
    db.prepare(`
      INSERT INTO koin_reservations(id,round_id,user_id,amount_cents,reservation_state,created_at)
      VALUES (?,?,?,?,'RESERVED',?)
    `).bind(reservationId,roundId,actor.id,stakeCents,startAt),
    db.prepare(`
      INSERT INTO koin_ledger(
        id,user_id,actor_id,actor_role,event_type,
        available_delta_cents,reserved_delta_cents,
        available_before_cents,available_after_cents,
        reserved_before_cents,reserved_after_cents,
        reference_type,reference_id,idempotency_key,reason,metadata_json,created_at
      )
      SELECT ?,?,?,'member','ROUND_RESERVATION',?,?,?,?,?,?,'ROUND',?,?,'',?,?
      WHERE EXISTS (SELECT 1 FROM koin_reservations WHERE id=? AND round_id=? AND reservation_state='RESERVED')
    `).bind(
      ledgerId,actor.id,actor.id,-stakeCents,stakeCents,availableBefore,availableAfter,
      reservedBefore,reservedAfter,roundId,roundId+':reserve',
      JSON.stringify({ durationSeconds:duration,assetSymbol:symbol,direction:side }),startAt,
      reservationId,roundId
    ),
    db.prepare(`
      INSERT INTO koin_round_events(id,round_id,event_type,from_state,to_state,actor_id,metadata_json,created_at)
      VALUES (?,?,'ROUND_ACCEPTED',NULL,'ACTIVE',?,?,?)
    `).bind(eventId,roundId,actor.id,JSON.stringify({ reservationId,ledgerId,policyScope:policy.scope,policyVersion:policy.policyVersion }),startAt),
    db.prepare(`
      UPDATE koin_idempotency_requests
      SET request_state='COMPLETED',response_json=?,completed_at=?
      WHERE actor_id=? AND operation='KOIN_ROUND_CREATE'
        AND idempotency_key=? AND request_state='PROCESSING'
    `).bind(JSON.stringify(responseBody),startAt,actor.id,key)
  ];

  try {
    const results = await db.batch(statements);
    if (results.length !== 6 || results.some(result => Number(result?.meta?.changes || 0) !== 1)) {
      throw new Error('Atomic Koin round creation batch did not complete every statement.');
    }
  } catch (error) {
    const latest = await findRequest(db,actor.id,key).catch(()=>null);
    const replay = resolveReplay(latest,requestHash);
    if (replay) return { status:200,body:replay };
    throw new KoinRoundError('Ronde belum diterima. Periksa saldo dan policy, lalu ulangi permintaan dengan Idempotency-Key yang sama.',409,'ROUND_CREATE_CONFLICT');
  }

  return { status:201,body:responseBody };
}

async function markReconciliationRequired(db, row, now, reason) {
  if (row.round_state === 'SETTLED') return;
  if (!['ACTIVE','RECONCILIATION_REQUIRED'].includes(row.round_state)) return;
  if (row.round_state === 'RECONCILIATION_REQUIRED') return;
  const eventId = crypto.randomUUID();
  await db.batch([
    db.prepare(`
      UPDATE koin_rounds SET round_state='RECONCILIATION_REQUIRED'
      WHERE id=? AND round_state='ACTIVE'
    `).bind(row.id),
    db.prepare(`
      INSERT INTO koin_round_events(id,round_id,event_type,from_state,to_state,actor_id,metadata_json,created_at)
      SELECT ?,?,'RECONCILIATION_REQUIRED','ACTIVE','RECONCILIATION_REQUIRED','system',?,?
      WHERE EXISTS (SELECT 1 FROM koin_rounds WHERE id=? AND round_state='RECONCILIATION_REQUIRED')
        AND NOT EXISTS (SELECT 1 FROM koin_round_events WHERE round_id=? AND event_type='RECONCILIATION_REQUIRED')
    `).bind(eventId,row.id,JSON.stringify({ reason:String(reason||'Settlement needs review').slice(0,240) }),now,row.id,row.id)
  ]);
}

async function loadRound(db, userId, roundId) {
  return db.prepare(`
    SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1
  `).bind(roundId,userId).first();
}

export async function settleKoinRound({ db, userId, roundId, now = new Date().toISOString() }) {
  const nowMs = Date.parse(now);
  if (!Number.isFinite(nowMs)) throw new KoinRoundError('Waktu server tidak valid.',503,'SERVER_TIME_INVALID');
  let row = await loadRound(db,userId,roundId);
  if (!row) throw new KoinRoundError('Ronde tidak ditemukan.',404,'ROUND_NOT_FOUND');
  if (row.round_state === 'SETTLED') return { ...roundView(row), replayed:true };
  if (Date.parse(row.ends_at) > nowMs) return roundView(row);
  if (!['ACTIVE','RECONCILIATION_REQUIRED'].includes(row.round_state)) {
    throw new KoinRoundError('Status ronde tidak dapat diselesaikan.',409,'ROUND_STATE_INVALID');
  }

  const reservation = await db.prepare(`
    SELECT id,amount_cents,reservation_state
    FROM koin_reservations WHERE round_id=? LIMIT 1
  `).bind(row.id).first();
  const account = await db.prepare(`
    SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=? LIMIT 1
  `).bind(userId).first();

  if (!reservation || reservation.reservation_state !== 'RESERVED' ||
      Number(reservation.amount_cents) !== Number(row.stake_cents) || !account) {
    await markReconciliationRequired(db,row,now,'Reservation or Koin account does not match the accepted round.');
    row = await loadRound(db,userId,roundId);
    return roundView(row);
  }

  const availableBefore = safeCents(account.available_cents,'Saldo tersedia');
  const reservedBefore = safeCents(account.reserved_cents,'Saldo terkunci');
  const stakeCents = Number(row.stake_cents);
  if (reservedBefore < stakeCents) {
    await markReconciliationRequired(db,row,now,'Reserved Koin is below the accepted stake.');
    row = await loadRound(db,userId,roundId);
    return roundView(row);
  }

  const factor = row.planned_payout_factor_basis_points === null
    ? null
    : (Number(row.planned_payout_factor_basis_points) / 10000).toFixed(2);
  const settlement = calculateKoinSettlement(stakeCents,row.planned_outcome,factor);
  const won = row.planned_outcome === 'MENANG';
  const availableDelta = won ? settlement.payoutCents : 0;
  const availableAfter = availableBefore + availableDelta;
  const reservedAfter = reservedBefore - stakeCents;
  if (!Number.isSafeInteger(availableAfter) || !Number.isSafeInteger(reservedAfter) || reservedAfter < 0) {
    await markReconciliationRequired(db,row,now,'Settlement balance is outside the safe integer range.');
    row = await loadRound(db,userId,roundId);
    return roundView(row);
  }

  const ledgerId = crypto.randomUUID();
  const eventId = crypto.randomUUID();
  const reservationState = won ? 'RELEASED' : 'CONSUMED';
  const eventType = won ? 'ROUND_SETTLEMENT_WIN' : 'ROUND_SETTLEMENT_LOSS';
  const statements = [
    db.prepare(`
      INSERT INTO koin_ledger(
        id,user_id,actor_id,actor_role,event_type,
        available_delta_cents,reserved_delta_cents,
        available_before_cents,available_after_cents,
        reserved_before_cents,reserved_after_cents,
        reference_type,reference_id,idempotency_key,reason,metadata_json,created_at
      ) VALUES (?,?,?,'system',?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).bind(
      ledgerId,userId,'system',eventType,availableDelta,-stakeCents,
      availableBefore,availableAfter,reservedBefore,reservedAfter,
      'ROUND',row.id,row.id+':settle','',
      JSON.stringify({ outcome:row.planned_outcome,plannedPayoutFactorBasisPoints:row.planned_payout_factor_basis_points,policyScope:row.policy_scope,policyVersion:row.policy_version }),
      now
    ),
    db.prepare(`
      UPDATE koin_reservations
      SET reservation_state=?,terminal_ledger_id=?,settled_at=?
      WHERE id=? AND reservation_state='RESERVED'
    `).bind(reservationState,ledgerId,now,reservation.id),
    db.prepare(`
      UPDATE koin_rounds
      SET round_state='SETTLED',outcome=?,payout_factor_basis_points=?,
        win_value_cents=?,payout_cents=?,settled_at=?,settlement_ledger_id=?
      WHERE id=? AND user_id=? AND round_state IN ('ACTIVE','RECONCILIATION_REQUIRED')
    `).bind(
      row.planned_outcome,won?row.planned_payout_factor_basis_points:null,
      settlement.winValueCents,settlement.payoutCents,now,ledgerId,row.id,userId
    ),
    db.prepare(`
      INSERT INTO koin_round_events(id,round_id,event_type,from_state,to_state,actor_id,metadata_json,created_at)
      VALUES (?,?,'ROUND_SETTLED',?, 'SETTLED','system',?,?)
    `).bind(
      eventId,row.id,row.round_state,
      JSON.stringify({ outcome:row.planned_outcome,winValueCents:settlement.winValueCents,payoutCents:settlement.payoutCents,ledgerId }),
      now
    )
  ];

  try {
    const results = await db.batch(statements);
    if (results.length !== 4 || results.some(result => Number(result?.meta?.changes || 0) !== 1)) {
      throw new Error('Atomic Koin settlement batch did not complete every statement.');
    }
  } catch (error) {
    const latest = await loadRound(db,userId,roundId).catch(()=>null);
    if (latest?.round_state === 'SETTLED') return { ...roundView(latest),replayed:true };
    await markReconciliationRequired(db,latest||row,now,error?.message||'Atomic settlement failed').catch(()=>{});
    const recovered = await loadRound(db,userId,roundId).catch(()=>latest);
    return roundView(recovered||row);
  }

  row = await loadRound(db,userId,roundId);
  return roundView(row);
}

export async function recoverDueKoinRounds({ db, userId, now = new Date().toISOString(), limit = 20 }) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new KoinRoundError('limit pemulihan harus 1 sampai 100.',400,'INVALID_RECOVERY_LIMIT');
  }
  const rows = await db.prepare(`
    SELECT id FROM koin_rounds
    WHERE user_id=? AND round_state IN ('ACTIVE','RECONCILIATION_REQUIRED') AND ends_at<=?
    ORDER BY ends_at ASC,id ASC LIMIT ?
  `).bind(userId,now,limit).all();

  const recovered = [];
  for (const row of rows.results||[]) {
    recovered.push(await settleKoinRound({db,userId,roundId:row.id,now}));
  }
  return recovered;
}

export async function listKoinRounds({ db, userId, now = new Date().toISOString(), limit = 30 }) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new KoinRoundError('limit ronde harus 1 sampai 100.',400,'INVALID_ROUND_LIMIT');
  }
  const recovered = await recoverDueKoinRounds({db,userId,now,limit:100});
  const rows = await db.prepare(`
    SELECT * FROM koin_rounds WHERE user_id=?
    ORDER BY created_at DESC,id DESC LIMIT ?
  `).bind(userId,limit).all();
  return { rounds:(rows.results||[]).map(roundView),recovered };
}

export async function getKoinRound({ db, userId, roundId, now = new Date().toISOString() }) {
  await recoverDueKoinRounds({db,userId,now,limit:100});
  const row = await loadRound(db,userId,roundId);
  if (!row) throw new KoinRoundError('Ronde tidak ditemukan.',404,'ROUND_NOT_FOUND');
  return roundView(row);
}
