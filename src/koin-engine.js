const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
function errorReply(message, status = 400, code = 'BAD_REQUEST') {
  return reply({ ok: false, error: { code, message } }, status);
}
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
  return {
    id: row.id,
    symbol: row.symbol,
    direction: row.direction === 'NAIK' ? 'UP' : 'DOWN',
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
      effectiveAt: row.policy_effective_at,
      resolvedAt: row.policy_resolved_at
    },
    payoutMultiplier: row.payout_multiplier_pct == null ? null : Number(row.payout_multiplier_pct) / 100,
    profitAmount: formatKoin(row.win_amount_cents),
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
async function resolvePolicy(env, userId, now = isoNow()) {
  const control = await env.DB.prepare('SELECT is_paused,reason,updated_at FROM koin_policy_control WHERE singleton_id=1').first();
  if (Number(control?.is_paused || 0) === 1) {
    return { configured: false, paused: true, pauseReason: control.reason || '', policy: null };
  }
  const global = await currentPolicyRow(env, 'GLOBAL', null, now);
  if (!global || Number(global.is_enabled) !== 1 || (global.expires_at && global.expires_at <= now)) {
    return { configured: false, paused: false, reason: 'GLOBAL_POLICY_NOT_ACTIVE', policy: null };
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
export async function settleDueRounds(env, userId = null) {
  const now = isoNow();
  const query = userId
    ? env.DB.prepare(`SELECT id,user_id,stake_cents,planned_outcome FROM koin_rounds
        WHERE status='RUNNING' AND ends_at<=? AND user_id=? ORDER BY ends_at LIMIT 100`).bind(now, userId)
    : env.DB.prepare(`SELECT id,user_id,stake_cents,planned_outcome FROM koin_rounds
        WHERE status='RUNNING' AND ends_at<=? ORDER BY ends_at LIMIT 100`).bind(now);
  const due = await query.all();
  let settled = 0;
  for (const row of (due.results || [])) {
    // Random total-return multiplier: 185–195% inclusive, including the stake.
    const multiplierPercent = row.planned_outcome === 'MENANG' ? randomPayoutMultiplierPercent() : null;
    const profitPercent = multiplierPercent == null ? null : multiplierPercent - 100;
    const winAmount = profitPercent == null ? 0 : Number((BigInt(row.stake_cents) * BigInt(profitPercent) + 99n) / 100n);
    const total = profitPercent == null ? 0 : Number(row.stake_cents) + winAmount;
    const result = await env.DB.prepare(`UPDATE koin_rounds SET status='SETTLED',outcome=?,
      payout_multiplier_pct=?,win_amount_cents=?,total_payout_cents=?,settled_at=?
      WHERE id=? AND status='RUNNING' AND ends_at<=?`)
      .bind(row.planned_outcome, multiplierPercent, winAmount, total, now, row.id, now).run();
    settled += Number(result.meta?.changes || 0);
  }
  return settled;
}
const MIN_PAYOUT_MULTIPLIER_PERCENT = 185;
const MAX_PAYOUT_MULTIPLIER_PERCENT = 195;

function randomPayoutMultiplierPercent() {
  return MIN_PAYOUT_MULTIPLIER_PERCENT
    + secureRandomInt(MAX_PAYOUT_MULTIPLIER_PERCENT - MIN_PAYOUT_MULTIPLIER_PERCENT + 1);
}

function randomOutcomeForWinrate(winrateBp) {
  if (!Number.isInteger(winrateBp) || winrateBp < 0 || winrateBp > 10000) {
    throw new RangeError('Winrate harus berada pada rentang 0–10000 basis point.');
  }
  return secureRandomInt(10000) < winrateBp ? 'MENANG' : 'KALAH';
}

// Approved per-round stake bounds: 100.00–100,000.00 Koin (integer hundredths).
const MIN_ROUND_STAKE_CENTS = 100 * 100;
const MAX_ROUND_STAKE_CENTS = 100000 * 100;

export function validateRoundInput(body) {
  const symbol = String(body.symbol || '').trim();
  const suppliedDirection = String(body.direction || '').trim().toUpperCase();
  const direction = suppliedDirection === 'UP' ? 'NAIK' : suppliedDirection === 'DOWN' ? 'TURUN' : suppliedDirection;
  const duration = Number(body.durationSeconds ?? body.duration);
  const supported = ['XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc'];
  if (!supported.includes(symbol)) throw Object.assign(new Error('Grafik referensi tidak dikenal.'), { status: 400, code: 'INVALID_SYMBOL' });
  if (!['NAIK','TURUN'].includes(direction)) throw Object.assign(new Error('Arah ronde harus NAIK atau TURUN.'), { status: 400, code: 'INVALID_DIRECTION' });
  if (![15,30,45,60,300].includes(duration)) throw Object.assign(new Error('Durasi ronde tidak didukung.'), { status: 400, code: 'INVALID_DURATION' });
  const stakeCents = parseKoinCents(body.stake ?? body.amount ?? body.koin);
  if (stakeCents < MIN_ROUND_STAKE_CENTS || stakeCents > MAX_ROUND_STAKE_CENTS) {
    throw Object.assign(new Error('Modal ronde harus antara 100,00 dan 100.000,00 Koin.'), {
      status: 400, code: 'KOIN_STAKE_OUT_OF_RANGE'
    });
  }
  return { symbol, direction, duration, stakeCents };
}
async function startRound(env, user, request, body) {
  const idem = validIdempotencyKey(request);
  const input = validateRoundInput(body);
  const old = await env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id, idem).first();
  if (old) {
    const samePayload = old.symbol === input.symbol && old.direction === input.direction
      && Number(old.stake_cents) === input.stakeCents && Number(old.duration_seconds) === input.duration;
    if (!samePayload) return errorReply('Idempotency-Key sudah digunakan untuk parameter ronde yang berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    return reply({ ok: true, round: publicRound(old), account: await accountSummary(env, user.id), replayed: true });
  }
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
    distribution_mode: policy.distributionMode,
    batch_id: null,
    batch_size: policy.batchSize,
    batch_target_wins: null,
    batch_rounding_remainder_numerator: null,
    batch_rounding_adjustment: null,
    effective_at: policy.effectiveAt,
    global_effective_at: policy.globalEffectiveAt,
    resolved_at: now,
    target_user_id: policy.targetUserId
  };
  const outcome = randomOutcomeForWinrate(policy.effectiveWinrateBp);
  policySnapshot.distribution_mode = 'PROBABILITY';
  const result = await env.DB.prepare(`INSERT INTO koin_rounds(
    id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,
    policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
    distribution_mode,policy_effective_at,policy_resolved_at,target_user_id,policy_snapshot_json,
    idempotency_key,starts_at,ends_at,created_at
  ) VALUES(?,?,?,?,?,?,'RUNNING',?,?,?,?,?,?,? ,?,?,?,?,?,?,?,?)`)
    .bind(id,user.id,input.symbol,input.direction,input.stakeCents,input.duration,outcome,
      policy.scope,policy.effectiveWinrateBp,policy.policyVersion,policy.globalPolicyVersion,
      policy.userPolicyVersion,'PROBABILITY',policy.effectiveAt,now,policy.targetUserId,
      JSON.stringify(policySnapshot),idem,now,end,now).run();
  if (!(result.meta?.changes > 0)) throw Object.assign(new Error('Ronde tidak berhasil dibuat.'), { status: 503, code: 'ROUND_CREATE_FAILED' });
  const created = await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(id,user.id).first();
  return reply({ ok: true, round: publicRound(created), account: await accountSummary(env,user.id) }, 201);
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
    const [account, rounds] = await Promise.all([
      accountSummary(env,user.id),
      env.DB.prepare(`SELECT COUNT(*) AS total,
        SUM(CASE WHEN status='RUNNING' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status='SETTLED' THEN 1 ELSE 0 END) AS finished,
        SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,
        SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses
        FROM koin_rounds WHERE user_id=?`).bind(user.id).first()
    ]);
    return reply({ok:true,account,rounds:{total:Number(rounds?.total||0),active:Number(rounds?.active||0),finished:Number(rounds?.finished||0),wins:Number(rounds?.wins||0),losses:Number(rounds?.losses||0),winrate:Number(rounds?.finished||0)?Number((Number(rounds.wins||0)/Number(rounds.finished||0)*100).toFixed(2)):null}});
  }
  if (path === '/api/koin/rounds' && method === 'POST') return startRound(env,user,request,await request.json());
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
  const target = scope === 'PER_USER' ? String(body.userId||body.targetUserId||'').trim() : null;
  if (scope === 'PER_USER') {
    const targetUser = await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND is_verified=1 LIMIT 1").bind(target).first();
    if (!targetUser) return errorReply('Target harus merupakan akun Member aktif yang sudah terverifikasi.',404,'TARGET_USER_NOT_VERIFIED');
  }
  const forbiddenFields = ['distributionMode','mode','batchSize','payoutMultiplier','payoutMultiplierPercent','payoutFactor','payoutFactorPercent','multiplier','payout'];
  if (forbiddenFields.some(field => Object.prototype.hasOwnProperty.call(body,field))) {
    return errorReply('Admin hanya dapat mengatur persentase Winrate. Distribusi hasil dan pengali ditetapkan sistem.',400,'ADMIN_WINRATE_ONLY');
  }
  const targetBp = toBasisPoints(body.targetWinrate ?? body.winrate);
  const enabled = body.enabled === false || String(body.enabled).toLowerCase()==='false' ? 0 : 1;
  const effectiveAt = parseEffectiveAt(body.effectiveAt);
  const expiresAt = body.expiresAt == null || body.expiresAt === '' ? null : parseEffectiveAt(body.expiresAt);
  if (expiresAt && expiresAt <= effectiveAt) return errorReply('Waktu akhir harus setelah waktu efektif.',400,'INVALID_POLICY_SCHEDULE');
  const mode = scope === 'GLOBAL' ? 'PROBABILITY' : null;
  const batchSize = null;
  const existingRequest = await env.DB.prepare('SELECT * FROM koin_policy_versions WHERE actor_user_id=? AND request_id=? LIMIT 1').bind(user.id,requestId).first();
  if (existingRequest) {
    const samePayload = existingRequest.scope === scope && existingRequest.target_user_id === target
      && Number(existingRequest.target_winrate_bp) === targetBp
      && existingRequest.distribution_mode === mode
      && (existingRequest.batch_size == null ? null : Number(existingRequest.batch_size)) === batchSize
      && Number(existingRequest.is_enabled) === enabled
      && existingRequest.effective_at === effectiveAt && existingRequest.expires_at === expiresAt
      && existingRequest.reason === reason;
    if (!samePayload) return errorReply('Idempotency-Key sudah digunakan untuk perubahan policy yang berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    return reply({ok:true,replayed:true,policy:{id:existingRequest.id,scope:existingRequest.scope,targetUserId:existingRequest.target_user_id,version:Number(existingRequest.version),targetWinrate:Number(existingRequest.target_winrate_bp)/100,distributionMode:existingRequest.distribution_mode,batchSize:existingRequest.batch_size,enabled:Boolean(existingRequest.is_enabled),effectiveAt:existingRequest.effective_at,expiresAt:existingRequest.expires_at,reason:existingRequest.reason}});
  }
  const latest = scope === 'GLOBAL'
    ? await env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first()
    : await env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 1").bind(target).first();
  const version = Number(latest?.version||0)+1;
  const previousEffective = await currentPolicyRow(env,scope,target,isoNow());
  const id = uuid(), now = isoNow();
  const after = {id,scope,targetUserId:target,version,targetWinrate:targetBp/100,
    enabled:Boolean(enabled),effectiveAt,expiresAt,reason,actorUserId:user.id,actorRole:user.role,createdAt:now};
  const before = previousEffective ? {
    id:previousEffective.id,scope:previousEffective.scope,targetUserId:previousEffective.target_user_id,
    version:Number(previousEffective.version),targetWinrate:Number(previousEffective.target_winrate_bp)/100,
    distributionMode:previousEffective.distribution_mode,batchSize:previousEffective.batch_size,
    enabled:Boolean(previousEffective.is_enabled),effectiveAt:previousEffective.effective_at,expiresAt:previousEffective.expires_at
  } : null;
  const eventType = enabled ? (latest ? 'POLICY_CREATED' : 'POLICY_ENABLED') : 'POLICY_DISABLED';
  const insert = env.DB.prepare(`INSERT INTO koin_policy_versions(
    id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,is_enabled,
    effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(id,scope,target,version,targetBp,mode,batchSize,enabled,
    effectiveAt,expiresAt,reason,user.id,user.role,requestId,now);
  const audit = env.DB.prepare(`INSERT INTO koin_policy_audit(
    id,event_type,actor_user_id,actor_role,scope,target_user_id,version_before,version_after,
    before_json,after_json,reason,effective_at,request_id,created_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(uuid(),eventType,user.id,user.role,scope,target,
    latest ? Number(latest.version) : null,version,JSON.stringify(before||{}),JSON.stringify(after),reason,effectiveAt,requestId,now);
  try { await env.DB.batch([insert,audit]); }
  catch (error) {
    if (String(error).toUpperCase().includes('UNIQUE')) return errorReply('Idempotency-Key sudah pernah dipakai untuk perubahan policy.',409,'POLICY_REQUEST_REPLAY');
    throw error;
  }
  return reply({ok:true,policy:after,previous:before},201);
}
async function adminHandler(request, env, user, path, method, url) {
  if (path === '/api/admin/koin/accounts' && method === 'GET') {
    const rows = await env.DB.prepare(`SELECT u.id,u.display_name,u.status,u.is_verified,
      CASE WHEN a.user_id IS NULL THEN 0 ELSE 1 END AS provisioned,
      COALESCE(a.available_cents,0) AS available_cents,
      COALESCE(a.reserved_cents,0) AS reserved_cents,
      COALESCE(a.available_cents,0)+COALESCE(a.reserved_cents,0) AS total_cents
      FROM users u LEFT JOIN koin_accounts a ON a.user_id=u.id
      WHERE u.role='user' ORDER BY u.created_at DESC`).all();
    return reply({ok:true,accounts:(rows.results||[]).map(row=>({
      userId:row.id,displayName:row.display_name,status:row.status,verified:Number(row.is_verified)===1,
      provisioned:Boolean(row.provisioned),available:formatKoin(row.available_cents),
      reserved:formatKoin(row.reserved_cents),total:formatKoin(row.total_cents)
    }))});
  }
  if (path === '/api/admin/koin/overview' && method === 'GET') {
    await settleDueRounds(env);
    const [control, global, accounts, rounds, audit] = await Promise.all([
      env.DB.prepare('SELECT is_paused,reason,updated_by,updated_at FROM koin_policy_control WHERE singleton_id=1').first(),
      currentPolicyRow(env,'GLOBAL',null,isoNow()),
      env.DB.prepare('SELECT COUNT(*) AS accounts,COALESCE(SUM(available_cents),0) AS available,COALESCE(SUM(reserved_cents),0) AS reserved FROM koin_accounts').first(),
      env.DB.prepare(`SELECT COUNT(*) AS total,SUM(CASE WHEN status='RUNNING' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status='SETTLED' THEN 1 ELSE 0 END) AS finished,
        SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,
        SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds`).first(),
      env.DB.prepare('SELECT COUNT(*) AS count FROM koin_policy_audit').first()
    ]);
    return reply({ok:true,control:{paused:Number(control?.is_paused||0)===1,reason:control?.reason||'',updatedBy:control?.updated_by||null,updatedAt:control?.updated_at||null},
      globalPolicy:global?{version:Number(global.version),targetWinrate:Number(global.target_winrate_bp)/100,
        enabled:Boolean(global.is_enabled),effectiveAt:global.effective_at,expiresAt:global.expires_at}:null,
      accounts:{count:Number(accounts?.accounts||0),available:formatKoin(accounts?.available||0),reserved:formatKoin(accounts?.reserved||0)},
      rounds:{total:Number(rounds?.total||0),active:Number(rounds?.active||0),finished:Number(rounds?.finished||0),wins:Number(rounds?.wins||0),losses:Number(rounds?.losses||0),actualWinrate:Number(rounds?.finished||0)?Number((Number(rounds.wins||0)/Number(rounds.finished||0)*100).toFixed(2)):null},
      policyAuditCount:Number(audit?.count||0)});
  }
  if (path === '/api/admin/koin/policies' && method === 'GET') {
    const [globalRows,userRows] = await Promise.all([
      env.DB.prepare("SELECT id,scope,target_user_id,version,target_winrate_bp,is_enabled,effective_at,expires_at,reason,actor_user_id,actor_role,created_at FROM koin_policy_versions WHERE scope='GLOBAL' ORDER BY version DESC LIMIT 100").all(),
      env.DB.prepare("SELECT p.id,p.scope,p.target_user_id,p.version,p.target_winrate_bp,p.is_enabled,p.effective_at,p.expires_at,p.reason,p.actor_user_id,p.actor_role,p.created_at,u.display_name AS target_user_name FROM koin_policy_versions p LEFT JOIN users u ON u.id=p.target_user_id WHERE p.scope='PER_USER' ORDER BY p.created_at DESC LIMIT 100").all()
    ]);
    return reply({ok:true,global:(globalRows.results||[]),perUser:(userRows.results||[])});
  }
  if (path === '/api/admin/koin/policies/global' && method === 'POST') return insertPolicy(env,user,request,await request.json(),'GLOBAL');
  if (path === '/api/admin/koin/policies/per-user' && method === 'POST') return insertPolicy(env,user,request,await request.json(),'PER_USER');
  if (path === '/api/admin/koin/pause' && method === 'POST') {
    const requestId = validIdempotencyKey(request);
    const body = await request.json();
    const paused = body.paused === true || String(body.paused).toLowerCase()==='true';
    const reason = String(body.reason||'').trim().slice(0,1000);
    if (reason.length < 5) return errorReply('Alasan perubahan status pause wajib minimal 5 karakter.',400,'POLICY_REASON_REQUIRED');
    const previous = await env.DB.prepare('SELECT is_paused,reason,updated_at FROM koin_policy_control WHERE singleton_id=1').first();
    const now = isoNow();
    const after = {paused,reason:paused?reason:'',updatedBy:user.id,updatedAt:now};
    const update = env.DB.prepare('UPDATE koin_policy_control SET is_paused=?,reason=?,updated_by=?,updated_at=? WHERE singleton_id=1').bind(paused?1:0,paused?reason:'',user.id,now);
    const audit = env.DB.prepare(`INSERT INTO koin_policy_audit(
      id,event_type,actor_user_id,actor_role,scope,target_user_id,version_before,version_after,
      before_json,after_json,reason,effective_at,request_id,created_at
    ) VALUES(?,?,?,?, 'GLOBAL',NULL,NULL,NULL,?,?,?,?,?,?)`).bind(uuid(),paused?'GLOBAL_PAUSED':'GLOBAL_RESUMED',user.id,user.role,
      JSON.stringify({paused:Number(previous?.is_paused||0)===1,reason:previous?.reason||''}),JSON.stringify(after),
      reason||'Global pause control changed',now,requestId,now);
    try { await env.DB.batch([update,audit]); }
    catch (error) { if (String(error).toUpperCase().includes('UNIQUE')) return errorReply('Idempotency-Key sudah pernah digunakan.',409,'POLICY_REQUEST_REPLAY'); throw error; }
    return reply({ok:true,control:after});
  }
  const provision = path.match(/^\/api\/admin\/koin\/accounts\/([0-9a-f-]{36})\/provision$/i);
  if (provision && method === 'POST') {
    const requestId = validIdempotencyKey(request);
    const body = await request.json();
    const amountCents = parseKoinCents(body.amountKoin ?? body.amount);
    const reason = String(body.reason||'').trim().slice(0,1000);
    if (reason.length < 5) return errorReply('Alasan provisioning wajib minimal 5 karakter.',400,'PROVISION_REASON_REQUIRED');
    const target = await env.DB.prepare("SELECT id,display_name FROM users WHERE id=? AND role='user' AND status='ACTIVE' LIMIT 1").bind(provision[1]).first();
    if (!target) return errorReply('Akun Member aktif tidak ditemukan.',404,'TARGET_USER_NOT_FOUND');
    const opId = uuid(), now = isoNow();
    try {
      await env.DB.prepare(`INSERT INTO koin_admin_operations(
        id,operation_type,target_user_id,amount_cents,reason,actor_user_id,actor_role,idempotency_key,created_at
      ) VALUES(?,'PROVISION',?,?,?,?,?,?,?)`).bind(opId,target.id,amountCents,reason,user.id,user.role,requestId,now).run();
    } catch (error) {
      if (String(error).toUpperCase().includes('UNIQUE')) return errorReply('Provisioning dengan Idempotency-Key yang sama sudah pernah diproses.',409,'PROVISION_REPLAY');
      if (String(error).includes('KOIN_TARGET_USER_INVALID')) return errorReply('Target provisioning bukan Member aktif.',404,'TARGET_USER_NOT_FOUND');
      throw error;
    }
    return reply({ok:true,operationId:opId,targetUserId:target.id,targetUserName:target.display_name,
      amountKoin:formatKoin(amountCents),account:await accountSummary(env,target.id)},201);
  }
  const accountMatch = path.match(/^\/api\/admin\/koin\/accounts\/([0-9a-f-]{36})$/i);
  if (accountMatch && method === 'GET') {
    const id = accountMatch[1];
    const [target,account,ledger] = await Promise.all([
      env.DB.prepare("SELECT id,display_name,status,is_verified FROM users WHERE id=? AND role='user' LIMIT 1").bind(id).first(),
      accountSummary(env,id),
      env.DB.prepare('SELECT event_type,delta_available_cents,delta_reserved_cents,reference_id,actor_user_id,note,created_at FROM koin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 50').bind(id).all()
    ]);
    if (!target) return errorReply('Akun Member tidak ditemukan.',404,'TARGET_USER_NOT_FOUND');
    return reply({ok:true,user:target,account,ledger:ledger.results||[]});
  }
  if (path === '/api/admin/koin/audit' && method === 'GET') {
    const limit = Number(url.searchParams.get('limit')||100);
    if (!Number.isInteger(limit)||limit<1||limit>300) return errorReply('limit harus 1–300.',400,'INVALID_LIMIT');
    const rows = await env.DB.prepare('SELECT * FROM koin_policy_audit ORDER BY created_at DESC LIMIT ?').bind(limit).all();
    return reply({ok:true,events:rows.results||[]});
  }
  return null;
}

export async function handleKoinRequest(request, env, user) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();
  try {
    if (path.startsWith('/api/admin/koin/')) {
      if (!['admin','owner'].includes(user.role)) return errorReply('Akses Admin tidak diizinkan.',403,'FORBIDDEN');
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

export {
  parseKoinCents, toBasisPoints, secureRandomInt, formatKoin, resolvePolicy,
  randomOutcomeForWinrate, randomPayoutMultiplierPercent,
  MIN_ROUND_STAKE_CENTS, MAX_ROUND_STAKE_CENTS,
  MIN_PAYOUT_MULTIPLIER_PERCENT, MAX_PAYOUT_MULTIPLIER_PERCENT
};