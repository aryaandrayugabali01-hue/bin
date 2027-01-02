import { isSupportedKoinSymbol } from './config/catalog.js';

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
function errorReply(message, status = 400, code = 'BAD_REQUEST') {
  return reply({ ok: false, error: { code, message } }, status);
}
async function readKoinJson(request) {
  try {
    return await request.json();
  } catch {
    throw Object.assign(new Error('Body JSON tidak valid.'), { status: 400, code: 'INVALID_JSON' });
  }
}
function assignedMemberNotFound(){return errorReply('Member tidak ditemukan atau tidak ditangani Admin ini.',404,'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');}
function uuid() { return crypto.randomUUID(); }
function isoNow() { return new Date().toISOString(); }
function validIdempotencyKey(request) {
  const key = String(request.headers.get('Idempotency-Key') || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
    throw Object.assign(new Error('Idempotency-Key wajib 16–128 karakter.'), { status: 400, code: 'INVALID_IDEMPOTENCY_KEY' });
  }
  return key;
}
function parseKoinCents(value) {
  const input = String(value ?? '').trim();
  const match = input.match(/^(\d+)(?:\.(\d+))?$/);
  if (!match) throw Object.assign(new Error('Nominal Koin harus berupa angka positif.'), { status: 400, code: 'INVALID_KOIN_AMOUNT' });
  const whole = BigInt(match[1]);
  const decimals = match[2] || '';
  const firstTwo = (decimals + '00').slice(0, 2);
  let cents = whole * 100n + BigInt(firstTwo);
  if (decimals.length > 2 && /[1-9]/.test(decimals.slice(2))) cents += 1n;
  if (cents <= 0n || cents > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw Object.assign(new Error('Nominal Koin di luar batas sistem.'), { status: 400, code: 'KOIN_AMOUNT_OUT_OF_RANGE' });
  }
  return Number(cents);
}
function formatKoin(cents) {
  const amount = Number(cents || 0);
  const absolute = Math.abs(amount);
  return (amount < 0 ? '-' : '') + Math.floor(absolute / 100).toString() + '.' + String(absolute % 100).padStart(2, '0');
}
function toBasisPoints(value) {
  const input = String(value ?? '').trim();
  const match = input.match(/^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/);
  if (!match) throw Object.assign(new Error('Target Winrate harus 0–100 dengan maksimal dua angka desimal.'), { status: 400, code: 'INVALID_WINRATE' });
  const number = Number(input);
  if (!Number.isFinite(number) || number < 0 || number > 100) {
    throw Object.assign(new Error('Target Winrate harus 0–100.'), { status: 400, code: 'INVALID_WINRATE' });
  }
  return Math.round(number * 100);
}
function parseEffectiveAt(value, fallback = isoNow()) {
  const date = value == null || value === '' ? new Date(fallback) : new Date(String(value));
  if (!Number.isFinite(date.getTime())) {
    throw Object.assign(new Error('Waktu efektif harus berupa tanggal ISO yang valid.'), { status: 400, code: 'INVALID_EFFECTIVE_AT' });
  }
  return date.toISOString();
}

// Fence privileged writes against a session revoked after currentUser() resolved it.
// The predicate is evaluated by the same SQL statement/transaction as the protected
// write, so a successful Owner freeze cannot be followed by a stale Admin mutation.
function currentPrivilegedActorPredicate(alias = 'actor') {
  return `${alias}.id=? AND ${alias}.role=? AND ${alias}.status='ACTIVE'
    AND ${alias}.auth_epoch=?
    AND (${alias}.role<>'owner' OR (
      EXISTS (SELECT 1 FROM owner_guard g WHERE g.singleton_id=1 AND g.owner_user_id=${alias}.id)
      AND (SELECT COUNT(*) FROM users owner_identity WHERE owner_identity.role='owner')=1
    ))`;
}
function currentPrivilegedActorBindings(user) {
  const epoch = Number(user?.sessionAuthEpoch);
  return [user?.id || '', user?.role || '', Number.isSafeInteger(epoch) && epoch >= 0 ? epoch : -1];
}
function stalePrivilegedSessionReply() {
  return errorReply('Sesi Admin tidak lagi aktif. Silakan login kembali.', 401, 'SESSION_GENERATION_CHANGED');
}
function secureRandomInt(maxExclusive) {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 0x100000000) {
    throw new RangeError('Batas bilangan acak tidak valid.');
  }
  if (maxExclusive === 1) return 0;
  const range = 0x100000000;
  const limit = Math.floor(range / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % maxExclusive;
}
function publicRound(row) {
  if (!row) return null;
  let snapshot = {};
  try { snapshot = JSON.parse(row.policy_snapshot_json || '{}'); } catch { snapshot = {}; }
  return {
    id: row.id,
    symbol: row.symbol,
    direction: row.direction,
    stake: formatKoin(row.stake_cents),
    durationSeconds: row.duration_seconds,
    status: row.status,
    outcome: row.outcome || null,
    policy: {
      scope: row.policy_scope,
      effectiveWinrate: Number(row.effective_winrate_bp) / 100,
      version: row.policy_version,
      globalVersion: row.global_policy_version,
      userVersion: row.user_policy_version,
      distributionMode: row.distribution_mode,
      batchId: row.batch_id,
      batchPosition: row.batch_position,
      effectiveAt: row.policy_effective_at,
      resolvedAt: row.policy_resolved_at,
      snapshot
    },
    winProfitPercent: row.win_profit_percent == null ? null : Number(row.win_profit_percent),
    payoutMultiplier: row.total_multiplier_bp == null ? null : Number(row.total_multiplier_bp) / 10000,
    winAmount: formatKoin(row.win_amount_cents),
    totalPayout: formatKoin(row.total_payout_cents),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    settledAt: row.settled_at,
    createdAt: row.created_at
  };
}
async function currentPolicyRow(env, scope, userId, now) {
  if (scope === 'GLOBAL') {
    return env.DB.prepare(`SELECT * FROM koin_policy_versions
      WHERE scope='GLOBAL' AND target_user_id IS NULL AND effective_at<=?
      ORDER BY effective_at DESC, version DESC LIMIT 1`).bind(now).first();
  }
  return env.DB.prepare(`SELECT * FROM koin_policy_versions
    WHERE scope='PER_USER' AND target_user_id=? AND effective_at<=?
    ORDER BY effective_at DESC, version DESC LIMIT 1`).bind(userId, now).first();
}
async function resolvePolicy(env,userId,now=isoNow()){
  const [control,system]=await Promise.all([
    env.DB.prepare('SELECT is_paused,reason,updated_at FROM koin_policy_control WHERE singleton_id=1').first(),
    env.DB.prepare('SELECT is_paused,reason FROM system_control WHERE singleton_id=1').first()
  ]);
  if(!control||!system)return {configured:false,paused:true,reason:'SYSTEM_CONTROL_UNAVAILABLE',pauseReason:'Kontrol sistem tidak tersedia.',policy:null};
  if(Number(system.is_paused||0)===1)return {configured:false,paused:true,pauseReason:system.reason||'Aktivitas dijeda oleh Owner.',policy:null};
  if(Number(control.is_paused||0)===1)return {configured:false,paused:true,pauseReason:control.reason||'',policy:null};
  const global = await currentPolicyRow(env, 'GLOBAL', null, now);
  if (!global || Number(global.is_enabled) !== 1 || (global.expires_at && global.expires_at <= now)) {
    return { configured: false, paused: false, reason: 'GLOBAL_POLICY_NOT_ACTIVE', policy: null };
  }
  // Historical non-probability global rows may remain for audit compatibility,
  // but they must never be reinterpreted as active PROBABILITY policy for new rounds.
  if (global.distribution_mode !== 'PROBABILITY' || global.batch_size != null) {
    return { configured: false, paused: false, reason: 'GLOBAL_POLICY_MODE_RETIRED', policy: null };
  }
  const userPolicy = await currentPolicyRow(env, 'PER_USER', userId, now);
  const useUser = Boolean(userPolicy && Number(userPolicy.is_enabled) === 1 && (!userPolicy.expires_at || userPolicy.expires_at > now));
  const selected = useUser ? userPolicy : global;
  return {
    configured: true,
    paused: false,
    policy: {
      scope: useUser ? 'PER_USER' : 'GLOBAL',
      targetUserId: useUser ? userId : null,
      effectiveWinrateBp: Number(selected.target_winrate_bp),
      policyVersion: Number(selected.version),
      globalPolicyVersion: Number(global.version),
      userPolicyVersion: useUser ? Number(userPolicy.version) : null,
      // Outcome distribution is always per-round probability; Admin configures only Winrate.
      distributionMode: 'PROBABILITY',
      batchSize: null,
      effectiveAt: selected.effective_at,
      globalEffectiveAt: global.effective_at,
      globalExpiresAt: global.expires_at || null,
      userExpiresAt: useUser ? userPolicy.expires_at : null
    }
  };
}
async function accountSummary(env, userId) {
  const account = await env.DB.prepare(`SELECT available_cents,reserved_cents,created_at,updated_at
    FROM koin_accounts WHERE user_id=? LIMIT 1`).bind(userId).first();
  const available = Number(account?.available_cents || 0);
  const reserved = Number(account?.reserved_cents || 0);
  return {
    provisioned: Boolean(account),
    total: formatKoin(available + reserved),
    available: formatKoin(available),
    inUse: formatKoin(reserved),
    totalCents: available + reserved,
    availableCents: available,
    reservedCents: reserved,
    createdAt: account?.created_at || null,
    updatedAt: account?.updated_at || null
  };
}
export async function loadAssignedAdminMemberDetail(env, adminId, memberId) {
  if (!adminId || !memberId) return null;
  // Authorization and account/ledger retrieval share one SQLite read statement.
  // A separate assignment pre-check followed by unscoped reads creates a release race.
  const result = await env.DB.prepare(`SELECT
      u.id,u.display_name,u.status,u.is_verified,
      account.available_cents AS account_available_cents,
      account.reserved_cents AS account_reserved_cents,
      account.created_at AS account_created_at,
      account.updated_at AS account_updated_at,
      ledger.event_type AS ledger_event_type,
      ledger.delta_available_cents AS ledger_delta_available_cents,
      ledger.delta_reserved_cents AS ledger_delta_reserved_cents,
      ledger.reference_id AS ledger_reference_id,
      ledger.actor_user_id AS ledger_actor_user_id,
      ledger.note AS ledger_note,
      ledger.created_at AS ledger_created_at
    FROM users u
    LEFT JOIN koin_accounts account ON account.user_id=u.id
    LEFT JOIN koin_ledger ledger ON ledger.user_id=u.id
    WHERE u.id=? AND u.role='user'
      AND EXISTS (
        SELECT 1 FROM admin_user_assignments assigned
        WHERE assigned.user_id=u.id AND assigned.admin_id=? AND assigned.status='ACTIVE'
      )
    ORDER BY ledger.created_at DESC
    LIMIT 50`).bind(memberId,adminId).all();
  const rows = result?.results || [];
  if (!rows.length) return null;
  const first = rows[0];
  const available = Number(first.account_available_cents || 0);
  const reserved = Number(first.account_reserved_cents || 0);
  const provisioned = first.account_available_cents !== null && first.account_available_cents !== undefined;
  return {
    user: { id:first.id, display_name:first.display_name, status:first.status, is_verified:first.is_verified },
    account: {
      provisioned,
      total: formatKoin(available + reserved),
      available: formatKoin(available),
      inUse: formatKoin(reserved),
      totalCents: available + reserved,
      availableCents: available,
      reservedCents: reserved,
      createdAt: first.account_created_at || null,
      updatedAt: first.account_updated_at || null
    },
    ledger: rows.filter(row => row.ledger_event_type != null).map(row => ({
      event_type:row.ledger_event_type,
      delta_available_cents:row.ledger_delta_available_cents,
      delta_reserved_cents:row.ledger_delta_reserved_cents,
      reference_id:row.ledger_reference_id,
      actor_user_id:row.ledger_actor_user_id,
      note:row.ledger_note,
      created_at:row.ledger_created_at
    }))
  };
}

export async function settleDueRounds(env, userId = null) {
  const now = isoNow();
  const query = userId
    ? env.DB.prepare(`SELECT id,user_id,stake_cents,planned_outcome FROM koin_rounds
        WHERE status='RUNNING' AND ends_at<=? AND user_id=? ORDER BY ends_at LIMIT 100`).bind(now, userId)
    : env.DB.prepare(`SELECT id,user_id,stake_cents,planned_outcome FROM koin_rounds
        WHERE status='RUNNING' AND ends_at<=? ORDER BY ends_at LIMIT 100`).bind(now);
  const due = await query.all();
  const settlementStatements = [];
  for (const row of (due.results || [])) {
    // The profit component is random from 85% to 95%; total return is 1.85x to 1.95x including stake.
    const winProfitPercent = row.planned_outcome === 'MENANG' ? randomWinProfitPercent() : null;
    const totalMultiplierBp = winProfitPercent == null ? null : 10000 + winProfitPercent * 100;
    const winAmount = winProfitPercent == null ? 0 : Number((BigInt(row.stake_cents) * BigInt(winProfitPercent) + 99n) / 100n);
    const total = winProfitPercent == null ? 0 : Number(row.stake_cents) + winAmount;
    // The conditional state transition is the concurrency guard. D1 executes the settlement batch atomically.
    settlementStatements.push(env.DB.prepare(`UPDATE koin_rounds SET status='SETTLED',outcome=?,
      win_profit_percent=?,total_multiplier_bp=?,win_amount_cents=?,total_payout_cents=?,settled_at=?
      WHERE id=? AND status='RUNNING' AND ends_at<=?`)
      .bind(row.planned_outcome, winProfitPercent, totalMultiplierBp, winAmount, total, now, row.id, now));
  }
  if (!settlementStatements.length) return 0;
  const results = await env.DB.batch(settlementStatements);
  return (results || []).reduce((count, result) => count + Number(result?.meta?.changes || 0), 0);
}
const MIN_WIN_PROFIT_PERCENT = 85;
const MAX_WIN_PROFIT_PERCENT = 95;
const MIN_TOTAL_MULTIPLIER_BP = 18500;
const MAX_TOTAL_MULTIPLIER_BP = 19500;

function randomWinProfitPercent() {
  return MIN_WIN_PROFIT_PERCENT + secureRandomInt(MAX_WIN_PROFIT_PERCENT - MIN_WIN_PROFIT_PERCENT + 1);
}

// Approved per-round stake bounds: 100.00–50,000.00 Koin (integer hundredths).
const MIN_ROUND_STAKE_CENTS = 100 * 100;
const MAX_ROUND_STAKE_CENTS = 50000 * 100;

export function validateRoundInput(body) {
  const symbol = String(body?.symbol ?? '').trim().toUpperCase();
  const suppliedDirection = String(body?.direction ?? '').trim().toUpperCase();
  const direction = suppliedDirection === 'UP' ? 'NAIK' : suppliedDirection === 'DOWN' ? 'TURUN' : suppliedDirection;
  const duration = Number(body?.durationSeconds ?? body?.duration);
  if (!isSupportedKoinSymbol(symbol)) throw Object.assign(new Error('Grafik referensi tidak dikenal.'), { status: 400, code: 'INVALID_SYMBOL' });
  if (!['NAIK','TURUN'].includes(direction)) throw Object.assign(new Error('Arah ronde harus UP/DOWN (NAIK/TURUN).'), { status: 400, code: 'INVALID_DIRECTION' });
  if (![15,30,45,60,300].includes(duration)) throw Object.assign(new Error('Durasi ronde tidak didukung.'), { status: 400, code: 'INVALID_DURATION' });
  // The five-minute Hybrid Resolution Feed has not passed runtime feed acceptance. Fail closed.
  if (duration === 300) throw Object.assign(new Error('Resolusi ronde 5 menit belum lulus validasi feed.'), { status: 503, code: 'MARKET_RESOLUTION_NOT_READY' });
  const stakeCents = parseKoinCents(body?.stake ?? body?.amount ?? body?.koin);
  if (stakeCents < MIN_ROUND_STAKE_CENTS || stakeCents > MAX_ROUND_STAKE_CENTS) {
    throw Object.assign(new Error('Modal ronde harus antara 100,00 dan 50.000,00 Koin.'), {
      status: 400, code: 'KOIN_STAKE_OUT_OF_RANGE'
    });
  }
  return { symbol, direction, duration, stakeCents };
}
async function startRound(env, user, request, body) {
  const idem = validIdempotencyKey(request);
  const input = validateRoundInput(body);
  const actorEpoch = Number(user?.sessionAuthEpoch);
  if (!Number.isSafeInteger(actorEpoch) || actorEpoch < 0) {
    return errorReply('Sesi akun tidak lagi aktif. Silakan login kembali.',401,'SESSION_GENERATION_CHANGED');
  }
  const findExisting = () => env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id, idem).first();
  const existingReply = async (row) => {
    const samePayload = row.symbol === input.symbol && row.direction === input.direction
      && Number(row.stake_cents) === input.stakeCents && Number(row.duration_seconds) === input.duration;
    if (!samePayload) return errorReply('Idempotency-Key sudah digunakan untuk parameter ronde yang berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    return reply({ ok: true, round: publicRound(row), account: await accountSummary(env, user.id), replayed: true });
  };
  const old = await findExisting();
  if (old) return existingReply(old);

  const resolved = await resolvePolicy(env, user.id);
  if (resolved.paused) return errorReply('Pembukaan ronde sedang dijeda oleh Admin.', 503, 'KOIN_POLICY_PAUSED');
  if (!resolved.configured || !resolved.policy) return errorReply('Winrate Global belum dikonfigurasi atau tidak sedang efektif.', 503, 'KOIN_POLICY_NOT_CONFIGURED');
  const policy = resolved.policy;
  const account = await accountSummary(env, user.id);
  if (!account.provisioned) return errorReply('Akun Koin belum menerima provisioning Admin.', 409, 'KOIN_ACCOUNT_NOT_PROVISIONED');
  if (input.stakeCents > account.availableCents) return errorReply('Koin tersedia tidak mencukupi.', 409, 'INSUFFICIENT_KOIN');

  const now = isoNow();
  const end = new Date(Date.now() + input.duration * 1000).toISOString();
  const id = uuid();
  const policySnapshot = {
    policy_scope: policy.scope,
    effective_winrate: policy.effectiveWinrateBp / 100,
    effective_winrate_bp: policy.effectiveWinrateBp,
    policy_version: policy.policyVersion,
    global_policy_version: policy.globalPolicyVersion,
    user_policy_version: policy.userPolicyVersion,
    distribution_mode: 'PROBABILITY',
    payout_rule: {
      mode: 'RANDOM_PER_WIN',
      includes_stake: true,
      min_total_multiplier_bp: MIN_TOTAL_MULTIPLIER_BP,
      max_total_multiplier_bp: MAX_TOTAL_MULTIPLIER_BP
    },
    effective_at: policy.effectiveAt,
    global_effective_at: policy.globalEffectiveAt,
    resolved_at: now,
    target_user_id: policy.targetUserId
  };
  const outcome = secureRandomInt(10000) < policy.effectiveWinrateBp ? 'MENANG' : 'KALAH';
  try {
    const result = await env.DB.prepare(`INSERT INTO koin_rounds(
      id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,
      policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
      distribution_mode,policy_effective_at,policy_resolved_at,target_user_id,policy_snapshot_json,
      idempotency_key,starts_at,ends_at,created_at
    ) SELECT ?,?,?,?,?,?,'RUNNING',?,?,?,?,?,?,? ,?,?,?,?,?,?,?,?
    WHERE EXISTS (
      SELECT 1 FROM koin_policy_control
      WHERE singleton_id=1 AND is_paused=0
    )
    AND EXISTS (
      SELECT 1 FROM system_control
      WHERE singleton_id=1 AND is_paused=0
    )
    AND EXISTS (
      SELECT 1 FROM users member
      WHERE member.id=? AND member.role='user' AND member.status='ACTIVE' AND member.auth_epoch=?
    )`)
      .bind(id,user.id,input.symbol,input.direction,input.stakeCents,input.duration,outcome,
        policy.scope,policy.effectiveWinrateBp,policy.policyVersion,policy.globalPolicyVersion,
        policy.userPolicyVersion,'PROBABILITY',policy.effectiveAt,now,policy.targetUserId,
        JSON.stringify(policySnapshot),idem,now,end,now,user.id,actorEpoch).run();
    if(!(result.meta?.changes>0)){
      const actorStillCurrent = await env.DB.prepare("SELECT 1 AS ok FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND auth_epoch=? LIMIT 1")
        .bind(user.id,actorEpoch).first();
      if (!actorStillCurrent) return errorReply('Sesi akun tidak lagi aktif. Silakan login kembali.',401,'SESSION_GENERATION_CHANGED');
      const [control,system]=await Promise.all([
        env.DB.prepare('SELECT is_paused,reason,updated_at FROM koin_policy_control WHERE singleton_id=1').first(),
        env.DB.prepare('SELECT is_paused,reason FROM system_control WHERE singleton_id=1').first()
      ]);
      if(!control||!system)return errorReply('Kontrol kebijakan global tidak tersedia. Pembukaan ronde ditolak.',503,'KOIN_POLICY_CONTROL_UNAVAILABLE');
      if(Number(control.is_paused||0)===1||Number(system.is_paused||0)===1)return errorReply('Pembukaan ronde sedang dijeda oleh Owner atau Admin.',503,'KOIN_POLICY_PAUSED');
      throw Object.assign(new Error('Ronde tidak berhasil dibuat.'),{status:503,code:'ROUND_CREATE_FAILED'});
    }
  } catch (error) {
    if (String(error).toUpperCase().includes('UNIQUE') || String(error).toUpperCase().includes('IDEMPOTENCY')) {
      const raced = await findExisting();
      if (raced) return existingReply(raced);
    }
    throw error;
  }
  const created = await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(id,user.id).first();
  return reply({ ok: true, round: publicRound(created), account: await accountSummary(env,user.id) }, 201);
}
export function jakartaDayRange(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('Tanggal statistik tidak valid');
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const startMs = Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)) - 7 * 60 * 60 * 1000;
  return {
    start: new Date(startMs).toISOString(),
    end: new Date(startMs + 24 * 60 * 60 * 1000).toISOString()
  };
}
async function memberHandler(request, env, user, path, method, url) {
  if (path === '/api/koin/policy' && method === 'GET') {
    const result = await resolvePolicy(env,user.id);
    if (!result.configured) return reply({ ok:true, configured:false, paused:Boolean(result.paused), reason:result.reason||null, pauseReason:result.pauseReason||null, policy:null });
    const p = result.policy;
    return reply({ ok:true, configured:true, paused:false, policy:{ scope:p.scope, source:p.scope,
      effectiveWinrate:p.effectiveWinrateBp/100, effectiveWinrateBp:p.effectiveWinrateBp,
      policyVersion:p.policyVersion, globalPolicyVersion:p.globalPolicyVersion,
      userPolicyVersion:p.userPolicyVersion, effectiveAt:p.effectiveAt } });
  }
  if (path === '/api/koin/account' && method === 'GET') {
    await settleDueRounds(env,user.id);
    const range = jakartaDayRange(new Date());
    const [account, rounds] = await Promise.all([
      accountSummary(env,user.id),
      env.DB.prepare(`SELECT COUNT(*) AS total,
        SUM(CASE WHEN status='RUNNING' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status='SETTLED' THEN 1 ELSE 0 END) AS finished,
        SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,
        SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,
        SUM(CASE WHEN created_at>=? AND created_at<? THEN 1 ELSE 0 END) AS opened_today,
        SUM(CASE WHEN status='SETTLED' AND settled_at>=? AND settled_at<? THEN 1 ELSE 0 END) AS settled_today,
        SUM(CASE WHEN status='SETTLED' AND outcome='MENANG' AND settled_at>=? AND settled_at<? THEN 1 ELSE 0 END) AS wins_today,
        SUM(CASE WHEN status='SETTLED' AND outcome='KALAH' AND settled_at>=? AND settled_at<? THEN 1 ELSE 0 END) AS losses_today
        FROM koin_rounds WHERE user_id=?`).bind(
          range.start,range.end,range.start,range.end,range.start,range.end,range.start,range.end,user.id
        ).first()
    ]);
    const finishedToday = Number(rounds?.settled_today||0);
    const winsToday = Number(rounds?.wins_today||0);
    return reply({
      ok:true,
      account,
      rounds:{
        total:Number(rounds?.total||0),active:Number(rounds?.active||0),finished:Number(rounds?.finished||0),
        wins:Number(rounds?.wins||0),losses:Number(rounds?.losses||0),
        winrate:Number(rounds?.finished||0)?Number((Number(rounds.wins||0)/Number(rounds.finished||0)*100).toFixed(2)):null,
        today:{
          start:range.start,end:range.end,opened:Number(rounds?.opened_today||0),finished:finishedToday,
          wins:winsToday,losses:Number(rounds?.losses_today||0),
          winrate:finishedToday?Number((winsToday/finishedToday*100).toFixed(2)):null
        }
      }
    });
  }
  if (path === '/api/koin/rounds' && method === 'POST') return startRound(env,user,request,await readKoinJson(request));
  if (path === '/api/koin/rounds' && method === 'GET') {
    await settleDueRounds(env,user.id);
    const status = String(url.searchParams.get('status')||'all').toLowerCase();
    if (!['all','active','finished'].includes(status)) return errorReply('Filter status tidak valid.',400,'INVALID_ROUND_FILTER');
    const rows = await env.DB.prepare(`SELECT * FROM koin_rounds WHERE user_id=?
      AND (?='all' OR (?='active' AND status='RUNNING') OR (?='finished' AND status='SETTLED'))
      ORDER BY created_at DESC LIMIT 100`).bind(user.id,status,status,status).all();
    return reply({ok:true,rounds:(rows.results||[]).map(publicRound)});
  }
  const roundMatch = path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
  if (roundMatch && method === 'GET') {
    await settleDueRounds(env,user.id);
    const row = await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(roundMatch[1],user.id).first();
    if (!row) return errorReply('Ronde tidak ditemukan.',404,'ROUND_NOT_FOUND');
    return reply({ok:true,round:publicRound(row)});
  }
  if (path === '/api/koin/ledger' && method === 'GET') {
    await settleDueRounds(env,user.id);
    const limit = Number(url.searchParams.get('limit')||50);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) return errorReply('limit harus 1–100.',400,'INVALID_LIMIT');
    const rows = await env.DB.prepare('SELECT id,event_type,delta_available_cents,delta_reserved_cents,balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,note,created_at FROM koin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT ?').bind(user.id,limit).all();
    return reply({ok:true,ledger:(rows.results||[]).map(row=>({...row,
      deltaAvailable:formatKoin(row.delta_available_cents),deltaReserved:formatKoin(row.delta_reserved_cents),
      availableAfter:formatKoin(row.balance_available_after_cents),reservedAfter:formatKoin(row.balance_reserved_after_cents)}))});
  }
  return null;
}
async function insertPolicy(env, user, request, body, scope) {
  const requestId = validIdempotencyKey(request);
  const reason = String(body.reason||'').trim().slice(0,1000);
  if (reason.length < 5) return errorReply('Alasan perubahan wajib minimal 5 karakter.',400,'POLICY_REASON_REQUIRED');
  const unsupportedFields = ['payout','payoutMultiplier','payoutFactor','distributionMode','mode','batchSize'];
  if (unsupportedFields.some(key => Object.prototype.hasOwnProperty.call(body,key))) {
    return errorReply('Admin hanya dapat mengatur persentase Winrate. Multiplier kemenangan ditentukan otomatis oleh sistem.',400,'UNSUPPORTED_POLICY_FIELD');
  }
  const target = scope === 'PER_USER' ? String(body.userId||body.targetUserId||'').trim() : null;
  const targetBp = toBasisPoints(body.targetWinrate ?? body.winrate);
  const enabled = body.enabled === false || String(body.enabled).toLowerCase()==='false' ? 0 : 1;
  if(scope==='PER_USER'){
    const targetUser=await env.DB.prepare(`SELECT u.id,u.is_verified FROM users u WHERE u.id=? AND u.role='user' AND u.status='ACTIVE'
      AND EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=u.id AND a.admin_id=? AND a.status='ACTIVE') LIMIT 1`).bind(target,user.id).first();
    if(!targetUser)return assignedMemberNotFound();
    if(Number(targetUser.is_verified)!==1)return errorReply('Target Member belum terverifikasi.',404,'TARGET_USER_NOT_VERIFIED');
  }
  const existingRequest=await env.DB.prepare('SELECT * FROM koin_policy_versions WHERE actor_user_id=? AND request_id=? LIMIT 1').bind(user.id,requestId).first();
  const effectiveAt = Object.prototype.hasOwnProperty.call(body,'effectiveAt')
    ? parseEffectiveAt(body.effectiveAt)
    : existingRequest?.effective_at || isoNow();
  const expiresAt = Object.prototype.hasOwnProperty.call(body,'expiresAt')
    ? (body.expiresAt == null || body.expiresAt === '' ? null : parseEffectiveAt(body.expiresAt))
    : (existingRequest?.expires_at || null);
  if (expiresAt && expiresAt <= effectiveAt) return errorReply('Waktu akhir harus setelah waktu efektif.',400,'INVALID_POLICY_SCHEDULE');
  const mode = scope === 'GLOBAL' ? 'PROBABILITY' : null;
  const batchSize = null;
  if (existingRequest) {
    const samePayload = existingRequest.scope === scope && existingRequest.target_user_id === target
      && Number(existingRequest.target_winrate_bp) === targetBp
      && existingRequest.distribution_mode === mode
      && existingRequest.batch_size == null
      && Number(existingRequest.is_enabled) === enabled
      && existingRequest.effective_at === effectiveAt && existingRequest.expires_at === expiresAt
      && existingRequest.reason === reason;
    if (!samePayload) return errorReply('Idempotency-Key sudah digunakan untuk perubahan policy yang berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    return reply({ok:true,replayed:true,policy:{id:existingRequest.id,scope:existingRequest.scope,targetUserId:existingRequest.target_user_id,version:Number(existingRequest.version),targetWinrate:Number(existingRequest.target_winrate_bp)/100,enabled:Boolean(existingRequest.is_enabled),effectiveAt:existingRequest.effective_at,expiresAt:existingRequest.expires_at,reason:existingRequest.reason}});
  }
  if (scope === 'PER_USER') {
    const targetUser = await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND is_verified=1 LIMIT 1").bind(target).first();
    if (!targetUser) return errorReply('Target harus merupakan akun Member aktif yang sudah terverifikasi.',404,'TARGET_USER_NOT_VERIFIED');
  }
  const latest = scope === 'GLOBAL'
    ? await env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first()
    : await env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 1").bind(target).first();
  const version = Number(latest?.version||0)+1;
  const previousEffective = await currentPolicyRow(env,scope,target,isoNow());
  const id = uuid(), now = isoNow();
  const after = {id,scope,targetUserId:target,version,targetWinrate:targetBp/100,enabled:Boolean(enabled),effectiveAt,expiresAt,reason,actorUserId:user.id,actorRole:user.role,createdAt:now};
  const before = previousEffective ? {
    id:previousEffective.id,scope:previousEffective.scope,targetUserId:previousEffective.target_user_id,
    version:Number(previousEffective.version),targetWinrate:Number(previousEffective.target_winrate_bp)/100,
    enabled:Boolean(previousEffective.is_enabled),effectiveAt:previousEffective.effective_at,expiresAt:previousEffective.expires_at
  } : null;
  const eventType = enabled ? (latest ? 'POLICY_CREATED' : 'POLICY_ENABLED') : 'POLICY_DISABLED';
  const actorPredicate = currentPrivilegedActorPredicate('actor');
  const actorBindings = currentPrivilegedActorBindings(user);
  const insert = env.DB.prepare(`INSERT INTO koin_policy_versions(
    id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,
    effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
  ) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?
    WHERE EXISTS (SELECT 1 FROM users actor WHERE ${actorPredicate})`).bind(id,scope,target,version,targetBp,mode,batchSize,enabled,
    effectiveAt,expiresAt,reason,user.id,user.role,requestId,now,...actorBindings);
  const audit = env.DB.prepare(`INSERT INTO koin_policy_audit(
    id,event_type,actor_user_id,actor_role,scope,target_user_id,version_before,version_after,
    before_json,after_json,reason,effective_at,request_id,created_at
  ) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE changes()=1`).bind(uuid(),eventType,user.id,user.role,scope,target,
    latest ? Number(latest.version) : null,version,JSON.stringify(before||{}),JSON.stringify(after),reason,effectiveAt,requestId,now);
  let results;
  try { results = await env.DB.batch([insert,audit]); }
  catch (error) {
    if (String(error).toUpperCase().includes('UNIQUE')) return errorReply('Idempotency-Key sudah pernah dipakai untuk perubahan policy.',409,'POLICY_REQUEST_REPLAY');
    throw error;
  }
  if (Number(results[0]?.meta?.changes || 0) !== 1) return stalePrivilegedSessionReply();
  return reply({ok:true,policy:after,previous:before},201);
}
async function adminHandler(request, env, user, path, method, url) {
  if (path === '/api/admin/koin/overview' && method === 'GET') {
    const [control, global, accounts, rounds, audit] = await Promise.all([
      env.DB.prepare('SELECT is_paused,reason,updated_by,updated_at FROM koin_policy_control WHERE singleton_id=1').first(),
      currentPolicyRow(env,'GLOBAL',null,isoNow()),
      env.DB.prepare(`SELECT COUNT(*) AS accounts,COALESCE(SUM(a.available_cents),0) AS available,COALESCE(SUM(a.reserved_cents),0) AS reserved
        FROM koin_accounts a WHERE EXISTS(SELECT 1 FROM admin_user_assignments x WHERE x.user_id=a.user_id AND x.admin_id=? AND x.status='ACTIVE')`).bind(user.id).first(),
      env.DB.prepare(`SELECT COUNT(*) AS total,SUM(CASE WHEN r.status='RUNNING' THEN 1 ELSE 0 END) AS active,SUM(CASE WHEN r.status='SETTLED' THEN 1 ELSE 0 END) AS finished,
        SUM(CASE WHEN r.outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN r.outcome='KALAH' THEN 1 ELSE 0 END) AS losses
        FROM koin_rounds r WHERE EXISTS(SELECT 1 FROM admin_user_assignments x WHERE x.user_id=r.user_id AND x.admin_id=? AND x.status='ACTIVE')`).bind(user.id).first(),
      env.DB.prepare(`SELECT COUNT(*) AS count FROM koin_policy_audit p WHERE p.scope='GLOBAL' OR (p.scope='PER_USER' AND EXISTS(
        SELECT 1 FROM admin_user_assignments x WHERE x.user_id=p.target_user_id AND x.admin_id=? AND x.status='ACTIVE'))`).bind(user.id).first()
    ]);
    return reply({ok:true,control:{paused:Number(control?.is_paused||0)===1,reason:control?.reason||'',updatedBy:control?.updated_by||null,updatedAt:control?.updated_at||null},
      globalPolicy:global?{version:Number(global.version),targetWinrate:Number(global.target_winrate_bp)/100,enabled:Boolean(global.is_enabled),
        active:Boolean(Number(global.is_enabled)===1&&(!global.expires_at||global.expires_at>isoNow())),effectiveAt:global.effective_at,expiresAt:global.expires_at}:null,
      accounts:{count:Number(accounts?.accounts||0),available:formatKoin(accounts?.available||0),reserved:formatKoin(accounts?.reserved||0)},
      rounds:{total:Number(rounds?.total||0),active:Number(rounds?.active||0),finished:Number(rounds?.finished||0),wins:Number(rounds?.wins||0),losses:Number(rounds?.losses||0),
        actualWinrate:Number(rounds?.finished||0)?Number((Number(rounds.wins||0)/Number(rounds.finished||0)*100).toFixed(2)):null},
      policyAuditCount:Number(audit?.count||0)});
  }
    if(path==='/api/admin/koin/policies'&&method==='GET'){
    const [globalRows,userRows]=await Promise.all([
      env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' ORDER BY version DESC LIMIT 100").all(),
      env.DB.prepare(`SELECT p.*,u.display_name AS target_user_name FROM koin_policy_versions p LEFT JOIN users u ON u.id=p.target_user_id
        WHERE p.scope='PER_USER' AND EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=p.target_user_id AND a.admin_id=? AND a.status='ACTIVE')
        ORDER BY p.created_at DESC LIMIT 100`).bind(user.id).all()
    ]);
    const publicPolicy=row=>({id:row.id,scope:row.scope,target_user_id:row.target_user_id,target_user_name:row.target_user_name||null,
      version:Number(row.version),target_winrate_bp:Number(row.target_winrate_bp),is_enabled:Boolean(row.is_enabled),effective_at:row.effective_at,
      expires_at:row.expires_at,reason:row.reason,actor_user_id:row.actor_user_id,created_at:row.created_at});
    return reply({ok:true,global:(globalRows.results||[]).map(publicPolicy),perUser:(userRows.results||[]).map(publicPolicy)});
  }
    if (path === '/api/admin/koin/policies/global' && method === 'POST') return insertPolicy(env,user,request,await readKoinJson(request),'GLOBAL');
  if (path === '/api/admin/koin/policies/per-user' && method === 'POST') return insertPolicy(env,user,request,await readKoinJson(request),'PER_USER');
  if (path === '/api/admin/koin/pause' && method === 'POST') {
    const requestId = validIdempotencyKey(request);
    const body = await readKoinJson(request);
    const paused = body.paused === true || String(body.paused).toLowerCase()==='true';
    const reason = String(body.reason||'').trim().slice(0,1000);
    if (reason.length < 5) return errorReply('Alasan perubahan status pause wajib minimal 5 karakter.',400,'POLICY_REASON_REQUIRED');
    const previous = await env.DB.prepare('SELECT is_paused,reason,updated_at FROM koin_policy_control WHERE singleton_id=1').first();
    const now = isoNow();
    const after = {paused,reason:paused?reason:'',updatedBy:user.id,updatedAt:now};
    const actorPredicate = currentPrivilegedActorPredicate('actor');
    const actorBindings = currentPrivilegedActorBindings(user);
    const update = env.DB.prepare(`UPDATE koin_policy_control SET is_paused=?,reason=?,updated_by=?,updated_at=?
      WHERE singleton_id=1 AND EXISTS (SELECT 1 FROM users actor WHERE ${actorPredicate})`)
      .bind(paused?1:0,paused?reason:'',user.id,now,...actorBindings);
    const audit = env.DB.prepare(`INSERT INTO koin_policy_audit(
      id,event_type,actor_user_id,actor_role,scope,target_user_id,version_before,version_after,
      before_json,after_json,reason,effective_at,request_id,created_at
    ) SELECT ?,?,?,?, 'GLOBAL',NULL,NULL,NULL,?,?,?,?,?,? WHERE changes()=1`).bind(uuid(),paused?'GLOBAL_PAUSED':'GLOBAL_RESUMED',user.id,user.role,
      JSON.stringify({paused:Number(previous?.is_paused||0)===1,reason:previous?.reason||''}),JSON.stringify(after),
      reason||'Global pause control changed',now,requestId,now);
    let results;
    try { results = await env.DB.batch([update,audit]); }
    catch (error) { if (String(error).toUpperCase().includes('UNIQUE')) return errorReply('Idempotency-Key sudah pernah digunakan.',409,'POLICY_REQUEST_REPLAY'); throw error; }
    if (Number(results[0]?.meta?.changes || 0) !== 1) return stalePrivilegedSessionReply();
    return reply({ok:true,control:after});
  }
  const provision = path.match(new RegExp('^/api/admin/koin/accounts/([0-9a-f-]{36})/provision$', 'i'));
  if (provision && method === 'POST') {
    const requestId = validIdempotencyKey(request);
    const body = await readKoinJson(request);
    const amountCents = parseKoinCents(body.amountKoin ?? body.amount);
    const reason = String(body.reason||'').trim().slice(0,1000);
    if (reason.length < 5) return errorReply('Alasan provisioning wajib minimal 5 karakter.',400,'PROVISION_REASON_REQUIRED');
    const targetId = provision[1];
    const existing = await env.DB.prepare('SELECT * FROM koin_admin_operations WHERE actor_user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,requestId).first();
    const replayProvision = async operation => {
      const samePayload = operation.operation_type === 'PROVISION'
        && operation.target_user_id === targetId
        && Number(operation.amount_cents) === amountCents
        && operation.reason === reason;
      if (!samePayload) return errorReply('Idempotency-Key sudah digunakan untuk provisioning dengan parameter berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
      const target = await env.DB.prepare(`SELECT u.id,u.display_name FROM users u WHERE u.id=? AND u.role='user'
        AND EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=u.id AND a.admin_id=? AND a.status='ACTIVE') LIMIT 1`).bind(targetId,user.id).first();
      if(!target)return assignedMemberNotFound();
      return reply({ok:true,replayed:true,operationId:operation.id,targetUserId:target.id,targetUserName:target.display_name,
        amountKoin:formatKoin(amountCents),account:await accountSummary(env,target.id)});
    };
    if (existing) return replayProvision(existing);
    const target = await env.DB.prepare(`SELECT u.id,u.display_name FROM users u WHERE u.id=? AND u.role='user' AND u.status='ACTIVE'
      AND EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=u.id AND a.admin_id=? AND a.status='ACTIVE') LIMIT 1`).bind(targetId,user.id).first();
    if(!target)return assignedMemberNotFound();
    const opId = uuid(), now = isoNow();
    try {
      const actorPredicate = currentPrivilegedActorPredicate('actor');
      const actorBindings = currentPrivilegedActorBindings(user);
      await env.DB.prepare(`INSERT INTO koin_admin_operations(
        id,operation_type,target_user_id,amount_cents,reason,actor_user_id,actor_role,idempotency_key,created_at
      ) SELECT ?, 'PROVISION', ?, ?, ?, actor.id, actor.role, ?, ?
        FROM users actor WHERE ${actorPredicate}`).bind(
          opId,target.id,amountCents,reason,requestId,now,...actorBindings
        ).run();

      // D1 meta.changes is not the parent-row acceptance signal for this
      // trigger-backed insert. Confirm the exact append-only operation row.
      // Its AFTER INSERT trigger also provisions the Koin account and ledger.
      const persistedOperation = await env.DB.prepare(`SELECT id FROM koin_admin_operations
        WHERE id=? AND operation_type='PROVISION' AND target_user_id=?
          AND actor_user_id=? AND actor_role='admin' AND idempotency_key=?
        LIMIT 1`).bind(opId,target.id,user.id,requestId).first();
      if (!persistedOperation) return stalePrivilegedSessionReply();
    } catch (error) {
      if (String(error).toUpperCase().includes('UNIQUE')) {
        const raced = await env.DB.prepare('SELECT * FROM koin_admin_operations WHERE actor_user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,requestId).first();
        if (raced) return replayProvision(raced);
        return errorReply('Provisioning dengan Idempotency-Key yang sama sudah pernah diproses.',409,'PROVISION_REPLAY');
      }
      if (String(error).includes('KOIN_TARGET_USER_INVALID') || String(error).includes('KOIN_TARGET_USER_NOT_ASSIGNED')) return assignedMemberNotFound();
      throw error;
    }
    return reply({ok:true,operationId:opId,targetUserId:target.id,targetUserName:target.display_name,
      amountKoin:formatKoin(amountCents),account:await accountSummary(env,target.id)},201);
  }
  const accountMatch=path.match(/^\/api\/admin\/koin\/accounts\/([0-9a-f-]{36})$/i);
  if(accountMatch&&method==='GET'){
    const detail = await loadAssignedAdminMemberDetail(env,user.id,accountMatch[1]);
    if(!detail)return assignedMemberNotFound();
    return reply({ok:true,...detail});
  }
    if (path === '/api/admin/koin/audit' && method === 'GET') {
    const limit = Number(url.searchParams.get('limit')||100);
    if (!Number.isInteger(limit)||limit<1||limit>300) return errorReply('limit harus 1–300.',400,'INVALID_LIMIT');
    const rows = await env.DB.prepare(`SELECT * FROM koin_policy_audit WHERE scope='GLOBAL' OR (scope='PER_USER' AND target_user_id IN(
      SELECT user_id FROM admin_user_assignments WHERE admin_id=? AND status='ACTIVE'
    )) ORDER BY created_at DESC LIMIT ?`).bind(user.id,limit).all();
    return reply({ok:true,events:rows.results||[]});
  }
  if (path === '/api/admin/koin/batches' && method === 'GET') {
    return errorReply('Pengaturan pembagian batch sudah dihentikan. Gunakan Winrate Global atau Per User.',410,'LEGACY_FEATURE_DISABLED');
  }
  return null;
}

export async function handleKoinRequest(request, env, user) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();
  try {
    if (path.startsWith('/api/admin/koin/')) {
      if (user.role !== 'admin') return errorReply('Akses Admin tidak diizinkan.',403,'FORBIDDEN');
      return await adminHandler(request,env,user,path,method,url) || errorReply('Endpoint Admin Koin tidak ditemukan.',404,'NOT_FOUND');
    }
    if (path.startsWith('/api/koin/')) {
      if (user.role !== 'user') return errorReply('Endpoint Member hanya tersedia untuk akun pemain.',403,'FORBIDDEN');
      return await memberHandler(request,env,user,path,method,url) || errorReply('Endpoint Koin tidak ditemukan.',404,'NOT_FOUND');
    }
    return null;
  } catch (error) {
    if (path === '/api/koin/rounds' && method === 'POST' && (String(error).toUpperCase().includes('UNIQUE') || String(error).toUpperCase().includes('IDEMPOTENCY'))) {
      try {
        const key = validIdempotencyKey(request);
        const existing = await env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,key).first();
        if (existing) return reply({ok:true,round:publicRound(existing),account:await accountSummary(env,user.id),replayed:true});
      } catch {}
    }
    if (String(error).includes('INSUFFICIENT_KOIN')) return errorReply('Koin tersedia tidak mencukupi.',409,'INSUFFICIENT_KOIN');
    if (path.startsWith('/api/koin/') && String(error).toUpperCase().includes('UNIQUE')) return errorReply('Permintaan ini sudah pernah diproses.',409,'IDEMPOTENCY_REPLAY');
    const status = Number(error?.status)||500;
    if (status >= 500) console.error('BINER Koin backend failure',error?.stack||error);
    const message = status >= 500 ? 'Terjadi kesalahan pada layanan Koin.' : error.message || 'Permintaan Koin gagal.';
    return errorReply(message,status,error.code||'KOIN_REQUEST_FAILED');
  }
}

export { parseKoinCents, toBasisPoints, secureRandomInt, formatKoin, resolvePolicy, MIN_ROUND_STAKE_CENTS, MAX_ROUND_STAKE_CENTS, MIN_WIN_PROFIT_PERCENT, MAX_WIN_PROFIT_PERCENT, MIN_TOTAL_MULTIPLIER_BP, MAX_TOTAL_MULTIPLIER_BP, randomWinProfitPercent };