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
  const distributionMode = String(global.distribution_mode || 'PROBABILITY');
  const batchSize = distributionMode === 'BATCH_QUOTA' ? Number(global.batch_size) : null;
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
      distributionMode,
      batchSize,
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
    // ZIP final: profit is randomized from 89% to 95%; total return is 1.89x–1.95x including stake.
    const winProfitPercent = row.planned_outcome === 'MENANG' ? randomWinProfitPercent() : null;
    const totalMultiplierBp = winProfitPercent == null ? null : 10000 + winProfitPercent * 100;
    const winAmount = winProfitPercent == null ? 0 : Number((BigInt(row.stake_cents) * BigInt(winProfitPercent) + 99n) / 100n);
    const total = winProfitPercent == null ? 0 : Number(row.stake_cents) + winAmount;
    // The conditional state transition is the concurrency guard. Only one caller can settle a RUNNING round.
    const result = await env.DB.prepare(`UPDATE koin_rounds SET status='SETTLED',outcome=?,
      win_profit_percent=?,total_multiplier_bp=?,win_amount_cents=?,total_payout_cents=?,settled_at=?
      WHERE id=? AND status='RUNNING' AND ends_at<=?`)
      .bind(row.planned_outcome, winProfitPercent, totalMultiplierBp, winAmount, total, now, row.id, now).run();
    settled += Number(result.meta?.changes || 0);
  }
  return settled;
}
const MIN_WIN_PROFIT_PERCENT = 89;
const MAX_WIN_PROFIT_PERCENT = 95;
const MIN_TOTAL_MULTIPLIER_BP = 18900;
const MAX_TOTAL_MULTIPLIER_BP = 19500;

function randomWinProfitPercent() {
  return MIN_WIN_PROFIT_PERCENT + secureRandomInt(MAX_WIN_PROFIT_PERCENT - MIN_WIN_PROFIT_PERCENT + 1);
}

// ZIP final does not define a fixed stake minimum or maximum. The account balance is the upper bound.
const MIN_ROUND_STAKE_CENTS = null;
const MAX_ROUND_STAKE_CENTS = null;

export function validateRoundInput(body) {
  const symbol = String(body.symbol || '').trim();
  const suppliedDirection = String(body.direction || '').trim().toUpperCase();
  const direction = suppliedDirection === 'UP' ? 'NAIK' : suppliedDirection === 'DOWN' ? 'TURUN' : suppliedDirection;
  const duration = Number(body.durationSeconds ?? body.duration);
  const supported = ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD'];
  if (!supported.includes(symbol)) throw Object.assign(new Error('Grafik referensi tidak dikenal.'), { status: 400, code: 'INVALID_SYMBOL' });
  if (!['NAIK','TURUN'].includes(direction)) throw Object.assign(new Error('Arah ronde harus UP/DOWN (NAIK/TURUN).'), { status: 400, code: 'INVALID_DIRECTION' });
  if (![15,30,45,60,300].includes(duration)) throw Object.assign(new Error('Durasi ronde tidak didukung.'), { status: 400, code: 'INVALID_DURATION' });
  const stakeCents = parseKoinCents(body.stake ?? body.amount ?? body.koin);
  return { symbol, direction, duration, stakeCents };
}  return { symbol, direction, duration, stakeCents };
}
async function allocateBatchRound(env, userId, policy, now) {
  const scope = policy.scope;
  const targetUserId = scope === 'PER_USER' ? userId : null;
  const scopeKey = scope === 'PER_USER'
    ? 'PER_USER:u=' + userId + ':g=' + policy.globalPolicyVersion + ':p=' + policy.userPolicyVersion + ':w=' + policy.effectiveWinrateBp + ':b=' + policy.batchSize
    : 'GLOBAL:g=' + policy.globalPolicyVersion + ':w=' + policy.effectiveWinrateBp + ':b=' + policy.batchSize;

  // A changed policy creates a new immutable batch. Any older open batch is marked partial/closed.
  await env.DB.prepare(`UPDATE koin_policy_batches
    SET status=CASE WHEN rounds_allocated>0 THEN 'PARTIAL' ELSE 'CLOSED' END,
        closed_at=?
    WHERE policy_scope=? AND target_user_id IS ? AND status='OPEN' AND scope_key<>?`)
    .bind(now, scope, targetUserId, scopeKey).run();

  for (let attempt = 0; attempt < 8; attempt += 1) {
    let batch = await env.DB.prepare(`SELECT * FROM koin_policy_batches
      WHERE scope_key=? AND status='OPEN' LIMIT 1`).bind(scopeKey).first();

    if (!batch) {
      const exactWinsNumerator = Number(policy.batchSize) * Number(policy.effectiveWinrateBp);
      const baseWins = Math.floor(exactWinsNumerator / 10000);
      const remainder = exactWinsNumerator % 10000;
      // ZIP specifies quotas but not fractional remainder handling. Unbiased stochastic rounding preserves the expected rate.
      const adjustment = remainder > 0 && secureRandomInt(10000) < remainder ? 1 : 0;
      const batchId = uuid();
      await env.DB.prepare(`INSERT OR IGNORE INTO koin_policy_batches(
        id,scope_key,policy_scope,target_user_id,global_policy_version,user_policy_version,
        target_winrate_bp,batch_size,quota_wins,quota_remainder_numerator,quota_rounding_adjustment,
        rounds_allocated,wins_allocated,status,created_at,closed_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,0,0,'OPEN',?,NULL)`)
        .bind(batchId,scopeKey,scope,targetUserId,policy.globalPolicyVersion,policy.userPolicyVersion,
          policy.effectiveWinrateBp,policy.batchSize,baseWins+adjustment,remainder,adjustment,now).run();
      batch = await env.DB.prepare(`SELECT * FROM koin_policy_batches
        WHERE scope_key=? AND status='OPEN' LIMIT 1`).bind(scopeKey).first();
    }

    if (!batch) continue;
    const allocated = Number(batch.rounds_allocated || 0);
    const size = Number(batch.batch_size || 0);
    const winsRemaining = Number(batch.quota_wins || 0) - Number(batch.wins_allocated || 0);
    const slotsRemaining = size - allocated;
    if (slotsRemaining <= 0) {
      await env.DB.prepare(`UPDATE koin_policy_batches SET status='CLOSED',closed_at=?
        WHERE id=? AND status='OPEN'`).bind(now,batch.id).run();
      continue;
    }
    if (winsRemaining < 0 || winsRemaining > slotsRemaining) {
      throw Object.assign(new Error('Alokasi kuota batch tidak konsisten.'), { status: 503, code: 'KOIN_BATCH_STATE_INVALID' });
    }
    const outcome = winsRemaining > 0 &&
      (winsRemaining === slotsRemaining || secureRandomInt(slotsRemaining) < winsRemaining)
      ? 'MENANG' : 'KALAH';
    return {
      outcome,
      batchId: batch.id,
      batchPosition: allocated + 1,
      batchSnapshot: {
        id: batch.id, scope_key: scopeKey, scope, target_user_id: targetUserId,
        batch_size: size, quota_wins: Number(batch.quota_wins),
        quota_remainder_numerator: Number(batch.quota_remainder_numerator),
        quota_rounding_adjustment: Number(batch.quota_rounding_adjustment),
        position: allocated + 1,
        global_policy_version: Number(batch.global_policy_version),
        user_policy_version: batch.user_policy_version == null ? null : Number(batch.user_policy_version)
      }
    };
  }
  throw Object.assign(new Error('Batch ronde sedang mengalami konflik bersamaan. Silakan ulangi dengan Idempotency-Key yang sama.'), { status: 409, code: 'KOIN_BATCH_CONCURRENCY_RETRY' });
}

async function closeOpenBatchForScope(env, policy, userId, now) {
  const targetUserId = policy.scope === 'PER_USER' ? userId : null;
  await env.DB.prepare(`UPDATE koin_policy_batches
    SET status=CASE WHEN rounds_allocated>0 THEN 'PARTIAL' ELSE 'CLOSED' END, closed_at=?
    WHERE policy_scope=? AND target_user_id IS ? AND status='OPEN'`)
    .bind(now,policy.scope,targetUserId).run();
}

async function startRound(env, user, request, body) {
  const idem = validIdempotencyKey(request);
  const input = validateRoundInput(body);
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
  if (policy.distributionMode === 'BATCH_QUOTA' &&
      (!Number.isInteger(policy.batchSize) || policy.batchSize < 2 || policy.batchSize > 10000)) {
    return errorReply('Ukuran batch Global tidak valid.', 503, 'KOIN_BATCH_POLICY_INVALID');
  }

  const account = await accountSummary(env, user.id);
  if (!account.provisioned) return errorReply('Akun Koin belum menerima provisioning Admin.', 409, 'KOIN_ACCOUNT_NOT_PROVISIONED');
  if (input.stakeCents > account.availableCents) return errorReply('Koin tersedia tidak mencukupi.', 409, 'INSUFFICIENT_KOIN');

  const control = await env.DB.prepare('SELECT is_paused FROM koin_policy_control WHERE singleton_id=1').first();
  if (!control) return errorReply('Kontrol kebijakan global tidak tersedia. Pembukaan ronde ditolak.',503,'KOIN_POLICY_CONTROL_UNAVAILABLE');
  if (Number(control.is_paused || 0) === 1) return errorReply('Pembukaan ronde sedang dijeda oleh Admin.',503,'KOIN_POLICY_PAUSED');

  const now = isoNow();
  const end = new Date(Date.now() + input.duration * 1000).toISOString();
  let allocation = null;
  if (policy.distributionMode === 'BATCH_QUOTA') {
    allocation = await allocateBatchRound(env,user.id,policy,now);
  } else {
    await closeOpenBatchForScope(env,policy,user.id,now);
    allocation = { outcome: secureRandomInt(10000) < policy.effectiveWinrateBp ? 'MENANG' : 'KALAH',
      batchId: null, batchPosition: null, batchSnapshot: null };
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const id = uuid();
    const policySnapshot = {
      policy_scope: policy.scope,
      effective_winrate: policy.effectiveWinrateBp / 100,
      effective_winrate_bp: policy.effectiveWinrateBp,
      policy_version: policy.policyVersion,
      global_policy_version: policy.globalPolicyVersion,
      user_policy_version: policy.userPolicyVersion,
      distribution_mode: policy.distributionMode,
      batch: allocation.batchSnapshot,
      payout_rule: {
        mode: 'RANDOM_PER_WIN',
        includes_stake: true,
        min_profit_percent: MIN_WIN_PROFIT_PERCENT,
        max_profit_percent: MAX_WIN_PROFIT_PERCENT,
        min_total_multiplier_bp: MIN_TOTAL_MULTIPLIER_BP,
        max_total_multiplier_bp: MAX_TOTAL_MULTIPLIER_BP
      },
      effective_at: policy.effectiveAt,
      global_effective_at: policy.globalEffectiveAt,
      resolved_at: now,
      target_user_id: policy.targetUserId
    };
    try {
      const result = await env.DB.prepare(`INSERT INTO koin_rounds(
        id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,
        policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
        distribution_mode,batch_id,batch_position,policy_effective_at,policy_resolved_at,target_user_id,
        policy_snapshot_json,idempotency_key,starts_at,ends_at,created_at
      ) SELECT ?,?,?,?,?,?,'RUNNING',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?
      WHERE EXISTS (SELECT 1 FROM koin_policy_control WHERE singleton_id=1 AND is_paused=0)`)
        .bind(id,user.id,input.symbol,input.direction,input.stakeCents,input.duration,allocation.outcome,
          policy.scope,policy.effectiveWinrateBp,policy.policyVersion,policy.globalPolicyVersion,
          policy.userPolicyVersion,policy.distributionMode,allocation.batchId,allocation.batchPosition,
          policy.effectiveAt,now,policy.targetUserId,JSON.stringify(policySnapshot),idem,now,end,now).run();
      if (!(result.meta?.changes > 0)) {
        const current = await env.DB.prepare('SELECT is_paused FROM koin_policy_control WHERE singleton_id=1').first();
        if (!current) return errorReply('Kontrol kebijakan global tidak tersedia. Pembukaan ronde ditolak.',503,'KOIN_POLICY_CONTROL_UNAVAILABLE');
        if (Number(current.is_paused||0)===1) return errorReply('Pembukaan ronde sedang dijeda oleh Admin.',503,'KOIN_POLICY_PAUSED');
        throw Object.assign(new Error('Ronde tidak berhasil dibuat.'), { status: 503, code: 'ROUND_CREATE_FAILED' });
      }
      const created = await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(id,user.id).first();
      return reply({ ok: true, round: publicRound(created), account: await accountSummary(env,user.id) }, 201);
    } catch (error) {
      const raced = await findExisting();
      if (raced) return existingReply(raced);
      const message = String(error?.message || error).toUpperCase();
      if (policy.distributionMode === 'BATCH_QUOTA' && attempt < 7 &&
          (message.includes('KOIN_BATCH_POSITION_CONFLICT') || message.includes('UNIQUE') || message.includes('KOIN_BATCH_NOT_OPEN') || message.includes('KOIN_BATCH_QUOTA_EXHAUSTED'))) {
        allocation = await allocateBatchRound(env,user.id,policy,isoNow());
        continue;
      }
      throw error;
    }
  }
  throw Object.assign(new Error('Ronde tidak berhasil dibuat setelah retry alokasi batch.'),{status:409,code:'KOIN_BATCH_CONCURRENCY_RETRY'});
}
async function memberHandler(request, env, user, path, method, url) {
  if (path === '/api/koin/policy' && method === 'GET') {
    const result = await resolvePolicy(env,user.id);
    if (!result.configured) return reply({ ok:true, configured:false, paused:Boolean(result.paused), reason:result.reason||null, pauseReason:result.pauseReason||null, policy:null });
    const p = result.policy;
    return reply({ ok:true, configured:true, paused:false, policy:{ scope:p.scope, source:p.scope,
      effectiveWinrate:p.effectiveWinrateBp/100, effectiveWinrateBp:p.effectiveWinrateBp,
      policyVersion:p.policyVersion, globalPolicyVersion:p.globalPolicyVersion,
      userPolicyVersion:p.userPolicyVersion, distributionMode:p.distributionMode, batchSize:p.batchSize, effectiveAt:p.effectiveAt } });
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
  const forbidden = ['payout','payoutMultiplier','payoutFactor','payoutFactorBp'];
  if (forbidden.some(key => Object.prototype.hasOwnProperty.call(body,key))) {
    return errorReply('Payout tidak dapat diatur Admin; profit kemenangan diacak sistem sesuai kontrak.',400,'UNSUPPORTED_POLICY_FIELD');
  }
  if (scope === 'PER_USER' && ['distributionMode','mode','batchSize'].some(key => Object.prototype.hasOwnProperty.call(body,key))) {
    return errorReply('Per User hanya mengatur target Winrate. Mode distribusi dan ukuran batch mengikuti Global.',400,'PER_USER_DISTRIBUTION_INHERITS_GLOBAL');
  }
  const target = scope === 'PER_USER' ? String(body.userId||body.targetUserId||'').trim() : null;
  const targetBp = toBasisPoints(body.targetWinrate ?? body.winrate);
  const enabled = body.enabled === false || String(body.enabled).toLowerCase()==='false' ? 0 : 1;
  const existingRequest = await env.DB.prepare('SELECT * FROM koin_policy_versions WHERE actor_user_id=? AND request_id=? LIMIT 1').bind(user.id,requestId).first();
  const latest = scope === 'GLOBAL'
    ? await env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first()
    : await env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 1").bind(target).first();
  const requestedMode = scope === 'GLOBAL' ? String(body.distributionMode ?? body.mode ?? latest?.distribution_mode ?? 'PROBABILITY').toUpperCase() : null;
  if (scope === 'GLOBAL' && !['PROBABILITY','BATCH_QUOTA'].includes(requestedMode)) {
    return errorReply('Mode distribusi harus PROBABILITY atau BATCH_QUOTA.',400,'INVALID_DISTRIBUTION_MODE');
  }
  let batchSize = null;
  if (scope === 'GLOBAL' && requestedMode === 'BATCH_QUOTA') {
    const requestedSize = body.batchSize ?? latest?.batch_size;
    batchSize = Number(requestedSize);
    if (!Number.isInteger(batchSize) || batchSize < 2 || batchSize > 10000) {
      return errorReply('Ukuran batch wajib bilangan bulat 2–10.000 saat mode BATCH_QUOTA.',400,'INVALID_BATCH_SIZE');
    }
  }
  const mode = requestedMode;
  const effectiveAt = Object.prototype.hasOwnProperty.call(body,'effectiveAt')
    ? parseEffectiveAt(body.effectiveAt)
    : existingRequest?.effective_at || isoNow();
  const expiresAt = Object.prototype.hasOwnProperty.call(body,'expiresAt')
    ? (body.expiresAt == null || body.expiresAt === '' ? null : parseEffectiveAt(body.expiresAt))
    : (existingRequest?.expires_at || null);
  if (expiresAt && expiresAt <= effectiveAt) return errorReply('Waktu akhir harus setelah waktu efektif.',400,'INVALID_POLICY_SCHEDULE');

  if (existingRequest) {
    const samePayload = existingRequest.scope === scope && existingRequest.target_user_id === target
      && Number(existingRequest.target_winrate_bp) === targetBp
      && existingRequest.distribution_mode === mode
      && (existingRequest.batch_size == null ? null : Number(existingRequest.batch_size)) === batchSize
      && Number(existingRequest.is_enabled) === enabled
      && existingRequest.effective_at === effectiveAt && existingRequest.expires_at === expiresAt
      && existingRequest.reason === reason;
    if (!samePayload) return errorReply('Idempotency-Key sudah digunakan untuk perubahan policy yang berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    return reply({ok:true,replayed:true,policy:{id:existingRequest.id,scope:existingRequest.scope,targetUserId:existingRequest.target_user_id,version:Number(existingRequest.version),targetWinrate:Number(existingRequest.target_winrate_bp)/100,distributionMode:existingRequest.distribution_mode,batchSize:existingRequest.batch_size==null?null:Number(existingRequest.batch_size),enabled:Boolean(existingRequest.is_enabled),effectiveAt:existingRequest.effective_at,expiresAt:existingRequest.expires_at,reason:existingRequest.reason}});
  }
  if (scope === 'PER_USER') {
    const targetUser = await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND is_verified=1 LIMIT 1").bind(target).first();
    if (!targetUser) return errorReply('Target harus merupakan akun Member aktif yang sudah terverifikasi.',404,'TARGET_USER_NOT_VERIFIED');
  }
  const version = Number(latest?.version||0)+1;
  const previousEffective = await currentPolicyRow(env,scope,target,isoNow());
  const id = uuid(), now = isoNow();
  const after = {id,scope,targetUserId:target,version,targetWinrate:targetBp/100,
    distributionMode:mode,batchSize,enabled:Boolean(enabled),effectiveAt,expiresAt,reason,actorUserId:user.id,actorRole:user.role,createdAt:now};
  const before = previousEffective ? {
    id:previousEffective.id,scope:previousEffective.scope,targetUserId:previousEffective.target_user_id,
    version:Number(previousEffective.version),targetWinrate:Number(previousEffective.target_winrate_bp)/100,
    distributionMode:previousEffective.distribution_mode,batchSize:previousEffective.batch_size==null?null:Number(previousEffective.batch_size),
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
        distributionMode:String(global.distribution_mode||'PROBABILITY'),batchSize:global.batch_size==null?null:Number(global.batch_size),
        enabled:Boolean(global.is_enabled),active:Boolean(Number(global.is_enabled)===1&&(!global.expires_at||global.expires_at>isoNow())),
        effectiveAt:global.effective_at,expiresAt:global.expires_at}:null,
      accounts:{count:Number(accounts?.accounts||0),available:formatKoin(accounts?.available||0),reserved:formatKoin(accounts?.reserved||0)},
      rounds:{total:Number(rounds?.total||0),active:Number(rounds?.active||0),finished:Number(rounds?.finished||0),wins:Number(rounds?.wins||0),losses:Number(rounds?.losses||0),actualWinrate:Number(rounds?.finished||0)?Number((Number(rounds.wins||0)/Number(rounds.finished||0)*100).toFixed(2)):null},
      policyAuditCount:Number(audit?.count||0)});
  }
  if (path === '/api/admin/koin/policies' && method === 'GET') {
    const [globalRows,userRows] = await Promise.all([
      env.DB.prepare("SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' ORDER BY version DESC LIMIT 100").all(),
      env.DB.prepare("SELECT p.*,u.display_name AS target_user_name FROM koin_policy_versions p LEFT JOIN users u ON u.id=p.target_user_id WHERE p.scope='PER_USER' ORDER BY p.created_at DESC LIMIT 100").all()
    ]);
    const publicPolicy = row => ({id:row.id,scope:row.scope,target_user_id:row.target_user_id,target_user_name:row.target_user_name||null,
      version:Number(row.version),target_winrate_bp:Number(row.target_winrate_bp),distribution_mode:row.distribution_mode,batch_size:row.batch_size==null?null:Number(row.batch_size),is_enabled:Boolean(row.is_enabled),
      effective_at:row.effective_at,expires_at:row.expires_at,reason:row.reason,actor_user_id:row.actor_user_id,created_at:row.created_at});
    return reply({ok:true,global:(globalRows.results||[]).map(publicPolicy),perUser:(userRows.results||[]).map(publicPolicy)});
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
  const provision = path.match(new RegExp('^/api/admin/koin/accounts/([0-9a-f-]{36})/provision$', 'i'));
  if (provision && method === 'POST') {
    const requestId = validIdempotencyKey(request);
    const body = await request.json();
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
      const target = await env.DB.prepare("SELECT id,display_name FROM users WHERE id=? AND role='user' LIMIT 1").bind(targetId).first();
      if (!target) return errorReply('Akun Member tidak ditemukan.',404,'TARGET_USER_NOT_FOUND');
      return reply({ok:true,replayed:true,operationId:operation.id,targetUserId:target.id,targetUserName:target.display_name,
        amountKoin:formatKoin(amountCents),account:await accountSummary(env,target.id)});
    };
    if (existing) return replayProvision(existing);
    const target = await env.DB.prepare("SELECT id,display_name FROM users WHERE id=? AND role='user' AND status='ACTIVE' LIMIT 1").bind(targetId).first();
    if (!target) return errorReply('Akun Member aktif tidak ditemukan.',404,'TARGET_USER_NOT_FOUND');
    const opId = uuid(), now = isoNow();
    try {
      await env.DB.prepare(`INSERT INTO koin_admin_operations(
        id,operation_type,target_user_id,amount_cents,reason,actor_user_id,actor_role,idempotency_key,created_at
      ) VALUES(?,'PROVISION',?,?,?,?,?,?,?)`).bind(opId,target.id,amountCents,reason,user.id,user.role,requestId,now).run();
    } catch (error) {
      if (String(error).toUpperCase().includes('UNIQUE')) {
        const raced = await env.DB.prepare('SELECT * FROM koin_admin_operations WHERE actor_user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,requestId).first();
        if (raced) return replayProvision(raced);
        return errorReply('Provisioning dengan Idempotency-Key yang sama sudah pernah diproses.',409,'PROVISION_REPLAY');
      }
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
  if (path === '/api/admin/koin/batches' && method === 'GET') {
    const rows = await env.DB.prepare('SELECT id,scope_key,policy_scope,target_user_id,global_policy_version,user_policy_version,target_winrate_bp,batch_size,quota_wins,quota_remainder_numerator,quota_rounding_adjustment,rounds_allocated,wins_allocated,status,created_at,closed_at FROM koin_policy_batches ORDER BY created_at DESC LIMIT 100').all();
    return reply({ok:true,batches:rows.results||[]});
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

export { parseKoinCents, toBasisPoints, secureRandomInt, formatKoin, resolvePolicy, MIN_ROUND_STAKE_CENTS, MAX_ROUND_STAKE_CENTS, MIN_WIN_PROFIT_PERCENT, MAX_WIN_PROFIT_PERCENT, MIN_TOTAL_MULTIPLIER_BP, MAX_TOTAL_MULTIPLIER_BP, randomWinProfitPercent };