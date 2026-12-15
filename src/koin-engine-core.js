export const SYMBOLS = new Set(['XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc']);
export const DURATIONS = new Set([60]);
export const MIN_STAKE_MINOR = 1; // 0.01 Koin, minimum unit from the final precision contract
export const MAX_STAKE_MINOR = Number.MAX_SAFE_INTEGER; // technical integer limit; business maximum is unspecified
export const MAX_SAFE_MINOR = Number.MAX_SAFE_INTEGER;
export const FACTOR_MIN_BP = 8900;
export const FACTOR_MAX_BP = 9500;

export function randomId() { return crypto.randomUUID(); }
export function nowIso() { return new Date().toISOString(); }
export function safeInt(value, min, max) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= min && n <= max ? n : null;
}
export function parseKoinMinor(value) {
  const raw = String(value ?? '').trim().replace(/,/g, '.');
  const match = raw.match(/^(\d+)(?:\.(\d*))?$/);
  if (!match) return null;
  const whole = BigInt(match[1]);
  const fraction = match[2] || '';
  const centsText = (fraction + '00').slice(0, 2);
  let cents = BigInt(centsText || '0');
  if (fraction.length > 2 && /[0-9]/.test(fraction.slice(2)) && BigInt(fraction.slice(2)) > 0n) cents += 1n;
  const total = whole * 100n + cents;
  if (total > BigInt(MAX_SAFE_MINOR)) return null;
  return Number(total);
}
export function parseWinrateBp(value) {
  const raw = String(value ?? '').trim().replace(/,/g, '.');
  const match = raw.match(/^(?:100(?:\.0{1,2})?|(?:\d{1,2})(?:\.\d{1,2})?)$/);
  if (!match) return null;
  const [wholeText, fractionText = ''] = raw.split('.');
  const bp = Number(wholeText) * 100 + Number((fractionText + '00').slice(0, 2));
  return Number.isInteger(bp) && bp >= 0 && bp <= 10000 ? bp : null;
}
export function formatKoinMinor(value) {
  const n = Number(value);
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return sign + Math.floor(abs / 100).toLocaleString('en-US') + '.' + String(abs % 100).padStart(2, '0');
}
export function formatPercent(bp) {
  return (Number(bp) / 100).toFixed(2).replace(/\.?0+$/, '') + '%';
}
export function calculateKoinWinMinor(amountMinor, factorBp) {
  return Number((BigInt(amountMinor) * BigInt(factorBp) + 9999n) / 10000n);
}
export function secureRandomInt(min, max) {
  const span = max - min + 1;
  const ceiling = Math.floor(0x100000000 / span) * span;
  const word = new Uint32Array(1);
  do { crypto.getRandomValues(word); } while (word[0] >= ceiling);
  return min + (word[0] % span);
}
function stableJson(value) {
  if (Array.isArray(value)) return '[' + value.map(stableJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stableJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}
async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}
export async function beginIdempotency(env, actorId, operation, request, payload, json, fail) {
  const key = String(request.headers.get('Idempotency-Key') || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
    return { error: fail('Idempotency-Key wajib 16–128 karakter.', 400, 'INVALID_IDEMPOTENCY_KEY') };
  }
  const requestHash = await sha256(stableJson(payload));
  try {
    await env.DB.prepare(`INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status)
      VALUES(?,?,?,?,'PROCESSING')`).bind(actorId, operation, key, requestHash).run();
    return { key, requestHash, operation };
  } catch (error) {
    const existing = await env.DB.prepare(`SELECT request_hash,status,response_json,created_at FROM idempotency_requests
      WHERE user_id=? AND operation=? AND idempotency_key=? LIMIT 1`).bind(actorId, operation, key).first();
    if (!existing) throw error;
    if (existing.request_hash !== requestHash) {
      return { error: fail('Idempotency-Key sudah digunakan untuk payload berbeda.', 409, 'IDEMPOTENCY_KEY_REUSED') };
    }
    if (existing.status === 'COMPLETED' && existing.response_json) {
      return { replay: JSON.parse(existing.response_json) };
    }
    const createdAt = Date.parse(existing.created_at || '');
    if (existing.status === 'PROCESSING' && Number.isFinite(createdAt) && Date.now() - createdAt > 120000) {
      await env.DB.prepare("DELETE FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? AND request_hash=? AND status='PROCESSING'")
        .bind(actorId, operation, key, requestHash).run();
      try {
        await env.DB.prepare("INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status) VALUES(?,?,?,?,'PROCESSING')")
          .bind(actorId, operation, key, requestHash).run();
        return { key, requestHash, operation };
      } catch (retryError) {
        const retried = await env.DB.prepare("SELECT request_hash,status,response_json,created_at FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? LIMIT 1")
          .bind(actorId, operation, key).first();
        if (retried?.request_hash === requestHash && retried.status === 'COMPLETED' && retried.response_json)
          return { replay: JSON.parse(retried.response_json) };
      }
    }
    return { error: fail('Permintaan sebelumnya masih diproses atau menunggu pemeriksaan.', 409, 'IDEMPOTENCY_IN_PROGRESS') };
  }
}
export async function releaseIdempotency(env, actorId, ticket) {
  if (!ticket?.key) return;
  await env.DB.prepare(`DELETE FROM idempotency_requests
    WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'`)
    .bind(actorId, ticket.operation, ticket.key).run();
}
export function completeIdempotencyStatement(env, actorId, ticket, responseValue, conditionSql, conditionValues) {
  return env.DB.prepare(`UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=?
    WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'
      AND (${conditionSql})`)
    .bind(JSON.stringify(responseValue), nowIso(), actorId, ticket.operation, ticket.key, ...conditionValues);
}
export async function getEffectivePolicy(env, userId, now) {
  // Pick the newest saved version among rows already effective at the requested server time.
  // A superseded scheduled version must never reactivate after a newer immediate version.
  const global = await env.DB.prepare(`SELECT * FROM koin_policies
    WHERE scope='GLOBAL' AND effective_at<=? ORDER BY version DESC LIMIT 1`).bind(now).first();
  if (!global || Number(global.is_active) !== 1) return { error: 'POLICY_NOT_CONFIGURED' };
  if (Number(global.is_paused) === 1) return { error: 'GLOBAL_PAUSED' };
  const perUser = await env.DB.prepare(`SELECT * FROM koin_policies
    WHERE scope='PER_USER' AND target_user_id=? AND effective_at<=?
    ORDER BY version DESC LIMIT 1`).bind(userId, now).first();
  const override = perUser && Number(perUser.is_active) === 1 ? perUser : null;
  const chosen = override || global;
  return {
    global,
    override,
    policyId: chosen.id,
    policyEffectiveAt: chosen.effective_at,
    globalPolicyEffectiveAt: global.effective_at,
    effective: chosen.target_winrate_bp,
    scope: override ? 'PER_USER' : 'GLOBAL',
    policyVersion: Number(chosen.version),
    globalPolicyVersion: Number(global.version),
    userPolicyVersion: override ? Number(override.version) : null,
    mode: global.distribution_mode,
    batchSize: Number(global.batch_size),
    policyKey: override
      ? `PER_USER:${userId}:${global.version}:${override.version}`
      : `GLOBAL:${global.version}`,
    scopeKey: override ? `PER_USER:${userId}` : 'GLOBAL'
  };
}
export function buildKoinQuotaSlots(size, winrateBp) {
  const wins = Math.max(0, Math.min(size, Math.round(size * winrateBp / 10000)));
  const slots = Array(wins).fill('MENANG').concat(Array(size - wins).fill('KALAH'));
  for (let i = slots.length - 1; i > 0; i--) {
    const j = secureRandomInt(0, i);
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return { slots, wins, roundingRemainder: size * winrateBp - wins * 10000 };
}
export async function ensureQuotaBatch(env, policy) {
  const current = await env.DB.prepare(`SELECT b.*,
      (SELECT COUNT(*) FROM koin_rounds r WHERE r.batch_id=b.id) AS allocated
    FROM koin_policy_batches b
    WHERE b.scope_key=? AND b.policy_key=?
    ORDER BY b.sequence_no DESC LIMIT 1`).bind(policy.scopeKey, policy.policyKey).first();
  if (current && Number(current.allocated) < Number(current.batch_size)) return current;
  const latest = await env.DB.prepare(`SELECT COALESCE(MAX(sequence_no),0) AS n
    FROM koin_policy_batches WHERE scope_key=? AND policy_key=?`)
    .bind(policy.scopeKey, policy.policyKey).first();
  const sequence = Number(latest?.n || 0) + 1;
  const batchId = randomId();
  const { slots, wins, roundingRemainder } = buildKoinQuotaSlots(Number(policy.batchSize), Number(policy.effective));
  try {
    await env.DB.prepare(`INSERT INTO koin_policy_batches
      (id,scope_key,policy_key,sequence_no,batch_size,target_winrate_bp,target_wins,rounding_remainder,outcome_slots_json)
      VALUES(?,?,?,?,?,?,?,?,?)`).bind(batchId, policy.scopeKey, policy.policyKey, sequence,
      Number(policy.batchSize), Number(policy.effective), wins, roundingRemainder, JSON.stringify(slots)).run();
  } catch (error) {
    const raced = await env.DB.prepare(`SELECT b.*,
        (SELECT COUNT(*) FROM koin_rounds r WHERE r.batch_id=b.id) AS allocated
      FROM koin_policy_batches b WHERE b.scope_key=? AND b.policy_key=?
      ORDER BY b.sequence_no DESC LIMIT 1`).bind(policy.scopeKey, policy.policyKey).first();
    if (raced && Number(raced.allocated) < Number(raced.batch_size)) return raced;
    throw error;
  }
  return { id: batchId, scope_key: policy.scopeKey, policy_key: policy.policyKey,
    sequence_no: sequence, batch_size: Number(policy.batchSize), target_winrate_bp: Number(policy.effective),
    target_wins: wins, rounding_remainder: roundingRemainder, outcome_slots_json: JSON.stringify(slots), allocated: 0 };
}
export function publicRound(row) {
  if (!row) return null;
  return {
    id: row.id, symbol: row.symbol, direction: row.direction,
    stake: formatKoinMinor(row.stake_minor), stakeMinor: Number(row.stake_minor),
    durationSeconds: Number(row.duration_seconds), status: row.status,
    startsAt: row.starts_at, endsAt: row.ends_at, settledAt: row.settled_at || null,
    outcome: row.status === 'SETTLED' ? row.final_outcome : null,
    factor: row.status === 'SETTLED' && row.final_outcome === 'MENANG'
      ? (Number(row.planned_factor_bp) / 10000).toFixed(2) : null,
    win: row.status === 'SETTLED' && row.final_outcome === 'MENANG'
      ? formatKoinMinor(row.planned_win_minor) : null,
    totalAward: row.status === 'SETTLED' && row.final_outcome === 'MENANG'
      ? formatKoinMinor(Number(row.stake_minor) + Number(row.planned_win_minor))
      : row.status === 'SETTLED' ? '0.00' : null,
    policy: {
      scope: row.policy_scope, effectiveWinrate: formatPercent(row.effective_winrate_bp),
      version: Number(row.policy_version), globalVersion: Number(row.global_policy_version),
      userVersion: row.user_policy_version == null ? null : Number(row.user_policy_version),
      effectiveAt: row.policy_effective_at || null,
      globalEffectiveAt: row.global_policy_effective_at || null,
      globalPolicyId: row.global_policy_id || null,
      userPolicyId: row.user_policy_id || null,
      distributionMode: row.distribution_mode
    }
  };
}
export async function memberAccount(env, userId) {
  const account = await env.DB.prepare(`SELECT a.available_minor,a.reserved_minor,a.version,a.updated_at,
      (a.available_minor+a.reserved_minor) AS total_minor,
      (SELECT COUNT(*) FROM koin_rounds r WHERE r.user_id=a.user_id AND r.status IN ('ACTIVE','SETTLING','RECONCILIATION_REQUIRED')) AS active_rounds
    FROM koin_accounts a WHERE a.user_id=? LIMIT 1`).bind(userId).first();
  if (!account) return null;
  return {
    total: formatKoinMinor(account.total_minor), available: formatKoinMinor(account.available_minor),
    reserved: formatKoinMinor(account.reserved_minor), totalMinor: Number(account.total_minor),
    availableMinor: Number(account.available_minor), reservedMinor: Number(account.reserved_minor),
    version: Number(account.version), activeRounds: Number(account.active_rounds), updatedAt: account.updated_at
  };
}
