const GLOBAL_MODES = Object.freeze(['PROBABILITY', 'BATCH_QUOTA']);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function policyError(message, status, code) {
  return Object.assign(new Error(message), { status: status || 400, code: code || 'INVALID_WINRATE_POLICY' });
}
function asFlag(value) {
  return value === true || Number(value) === 1;
}
function isoDate(value, fallback, fieldName) {
  if (value === undefined || value === null || value === '') return fallback;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw policyError(fieldName + ' tidak valid.', 400, 'INVALID_EFFECTIVE_TIME');
  return date.toISOString();
}
export function stableJson(value) {
  if (Array.isArray(value)) return '[' + value.map(stableJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stableJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}
export function normalizePolicyInput(body, nowValue) {
  const value = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const now = isoDate(nowValue || new Date().toISOString(), new Date().toISOString(), 'Waktu server');
  const scope = String(value.scope || '').trim().toUpperCase();
  if (!['GLOBAL', 'PER_USER'].includes(scope)) throw policyError('Scope harus GLOBAL atau PER_USER.', 400, 'INVALID_POLICY_SCOPE');
  const targetUserId = scope === 'PER_USER' ? String(value.targetUserId || '').trim() : null;
  if (scope === 'PER_USER' && !UUID_RE.test(targetUserId || '')) throw policyError('Pilih satu akun anggota yang valid untuk override Per User.', 400, 'INVALID_POLICY_TARGET');
  if (scope === 'GLOBAL' && value.targetUserId) throw policyError('Policy Global tidak boleh memiliki target anggota.', 400, 'INVALID_POLICY_TARGET');

  const rawRate = value.targetWinrate;
  const rate = typeof rawRate === 'number' ? rawRate : Number(String(rawRate ?? '').replace(',', '.'));
  if (!Number.isFinite(rate) || rate < 0 || rate > 100 || Math.round(rate * 100) !== rate * 100) {
    throw policyError('Target winrate harus 0–100% dengan ketelitian maksimal 0,01%.', 400, 'INVALID_TARGET_WINRATE');
  }
  const targetWinrateBps = Math.round(rate * 100);
  const status = String(value.status || 'ACTIVE').trim().toUpperCase();
  const allowedStatuses = scope === 'GLOBAL' ? ['ACTIVE', 'PAUSED', 'INACTIVE'] : ['ACTIVE', 'INACTIVE'];
  if (!allowedStatuses.includes(status)) throw policyError('Status policy tidak valid untuk scope yang dipilih.', 400, 'INVALID_POLICY_STATUS');

  let distributionMode = null;
  let batchSize = null;
  if (scope === 'GLOBAL') {
    distributionMode = String(value.distributionMode || '').trim().toUpperCase();
    if (!GLOBAL_MODES.includes(distributionMode)) throw policyError('Mode Global harus PROBABILITY atau BATCH_QUOTA.', 400, 'INVALID_DISTRIBUTION_MODE');
    if (distributionMode === 'BATCH_QUOTA') {
      batchSize = Number(value.batchSize);
      if (!Number.isSafeInteger(batchSize) || batchSize < 2 || batchSize > 100000) throw policyError('Ukuran batch harus bilangan bulat 2–100.000.', 400, 'INVALID_BATCH_SIZE');
    }
  }
  const effectiveAt = scope === 'GLOBAL' ? isoDate(value.effectiveAt, now, 'Waktu efektif') : now;
  const effectiveUntil = scope === 'GLOBAL' ? isoDate(value.effectiveUntil, null, 'Waktu akhir policy') : null;
  if (effectiveUntil && effectiveUntil <= effectiveAt) throw policyError('Waktu akhir harus setelah waktu efektif.', 400, 'INVALID_EFFECTIVE_WINDOW');
  const reason = String(value.reason || '').trim().slice(0, 500);
  if (reason.length < 5) throw policyError('Alasan perubahan minimal 5 karakter.', 400, 'POLICY_REASON_REQUIRED');
  return { scope, targetUserId, targetWinrateBps, distributionMode, batchSize,
    isActive: status !== 'INACTIVE', isPaused: status === 'PAUSED',
    effectiveAt, effectiveUntil, reason, status };
}
function effectiveRow(row, at) {
  if (!row) return false;
  const start = Date.parse(row.effective_at || '');
  if (!Number.isFinite(start) || start > Date.parse(at)) return false;
  const end = row.effective_until ? Date.parse(row.effective_until) : null;
  return end === null || !Number.isFinite(end) || end > Date.parse(at);
}
export function resolvePolicyRows(globalPolicy, userPolicy, userId, atValue) {
  const at = new Date(atValue || Date.now()).toISOString();
  if (!globalPolicy || !effectiveRow(globalPolicy, at)) return {
    allowed: false, reasonCode: 'GLOBAL_POLICY_NOT_EFFECTIVE',
    message: 'Policy Global belum tersedia atau belum mencapai waktu efektif.'
  };
  if (!asFlag(globalPolicy.is_active)) return {
    allowed: false, reasonCode: 'GLOBAL_POLICY_INACTIVE',
    message: 'Policy Global sedang nonaktif. Ronde baru ditutup untuk semua anggota.'
  };
  if (asFlag(globalPolicy.is_paused)) return {
    allowed: false, reasonCode: 'GLOBAL_PAUSED',
    message: 'Pause Global menutup ronde baru untuk semua anggota, termasuk override Per User.'
  };
  if (globalPolicy.effective_until && Date.parse(globalPolicy.effective_until) <= Date.parse(at)) return {
    allowed: false, reasonCode: 'GLOBAL_POLICY_EXPIRED',
    message: 'Masa berlaku Policy Global telah berakhir. Ronde baru ditutup.'
  };
  const overrideActive = Boolean(userPolicy
    && String(userPolicy.scope) === 'PER_USER'
    && String(userPolicy.target_user_id) === String(userId)
    && asFlag(userPolicy.is_active)
    && !asFlag(userPolicy.is_paused)
    && effectiveRow(userPolicy, at));
  const chosen = overrideActive ? userPolicy : globalPolicy;
  const effectiveRate = Number(chosen.target_winrate_bps);
  const globalRate = Number(globalPolicy.target_winrate_bps);
  if (!Number.isInteger(globalRate) || globalRate < 0 || globalRate > 10000
      || !Number.isInteger(effectiveRate) || effectiveRate < 0 || effectiveRate > 10000) return {
    allowed: false, reasonCode: 'POLICY_DATA_INVALID', message: 'Data winrate policy tidak valid.'
  };
  if (globalPolicy.distribution_mode === 'BATCH_QUOTA' && (!Number.isSafeInteger(Number(globalPolicy.batch_size)) || Number(globalPolicy.batch_size) < 2 || Number(globalPolicy.batch_size) > 100000)) return {
    allowed: false, reasonCode: 'GLOBAL_BATCH_INVALID', message: 'Ukuran batch Global belum valid.'
  };
  if (!GLOBAL_MODES.includes(String(globalPolicy.distribution_mode))) return {
    allowed: false, reasonCode: 'GLOBAL_MODE_INVALID', message: 'Mode distribusi Global belum valid.'
  };
  const scope = overrideActive ? 'PER_USER' : 'GLOBAL';
  return {
    allowed: true,
    policy_scope: scope,
    effective_winrate_bps: effectiveRate,
    effective_winrate: effectiveRate / 100,
    policy_version: Number(chosen.version),
    global_policy_version: Number(globalPolicy.version),
    user_policy_version: overrideActive ? Number(userPolicy.version) : null,
    distribution_mode: String(globalPolicy.distribution_mode),
    batch_size: globalPolicy.distribution_mode === 'BATCH_QUOTA' ? Number(globalPolicy.batch_size) : null,
    batch_id: null,
    policy_effective_at: chosen.effective_at,
    effective_at: at,
    target_user_id: overrideActive ? String(userId) : null,
    global_policy_id: String(globalPolicy.id),
    user_policy_id: overrideActive ? String(userPolicy.id) : null
  };
}
export async function resolveEffectiveWinratePolicy(db, userId, atValue) {
  if (!userId || !UUID_RE.test(String(userId))) throw policyError('Akun anggota tidak valid.', 400, 'INVALID_POLICY_TARGET');
  const at = new Date(atValue || Date.now()).toISOString();
  const [globalPolicy, userPolicy] = await Promise.all([
    db.prepare("SELECT * FROM admin_winrate_policies WHERE scope='GLOBAL' AND effective_at<=? ORDER BY effective_at DESC,version DESC LIMIT 1").bind(at).first(),
    db.prepare("SELECT * FROM admin_winrate_policies WHERE scope='PER_USER' AND target_user_id=? AND effective_at<=? ORDER BY effective_at DESC,version DESC LIMIT 1").bind(userId, at).first()
  ]);
  return resolvePolicyRows(globalPolicy, userPolicy, userId, at);
}
export async function buildRoundPolicySnapshot(db, options) {
  const roundId = String(options && options.roundId || '').trim();
  const userId = String(options && options.userId || '').trim();
  if (!roundId || roundId.length > 80) throw policyError('ID ronde tidak valid.', 400, 'INVALID_ROUND_ID');
  if (!UUID_RE.test(userId)) throw policyError('Akun ronde tidak valid.', 400, 'INVALID_POLICY_TARGET');
  const existing = await db.prepare('SELECT * FROM koin_round_policy_snapshots WHERE round_id=? LIMIT 1').bind(roundId).first();
  if (existing) {
    if (String(existing.user_id) !== userId) throw policyError('Snapshot ronde sudah dimiliki akun lain.', 409, 'ROUND_SNAPSHOT_CONFLICT');
    return { snapshot: existing, statement: null, replayed: true };
  }
  const acceptedAt = new Date((options && options.acceptedAt) || Date.now()).toISOString();
  const policy = await resolveEffectiveWinratePolicy(db, userId, acceptedAt);
  if (!policy.allowed) throw policyError(policy.message, 503, policy.reasonCode);
  const batchId = policy.distribution_mode === 'BATCH_QUOTA' ? String((options && options.batchId) || '').trim() : null;
  if (policy.distribution_mode === 'BATCH_QUOTA' && (!batchId || batchId.length > 80)) {
    throw policyError('Batch ID wajib disediakan oleh batch allocator sebelum ronde diterima.', 409, 'BATCH_CONTEXT_REQUIRED');
  }
  const snapshot = {
    id: crypto.randomUUID(), round_id: roundId, user_id: userId,
    policy_scope: policy.policy_scope, effective_winrate_bps: policy.effective_winrate_bps,
    policy_version: policy.policy_version, global_policy_version: policy.global_policy_version,
    user_policy_version: policy.user_policy_version, distribution_mode: policy.distribution_mode,
    batch_size: policy.batch_size, batch_id: batchId, policy_effective_at: policy.policy_effective_at,
    effective_at: policy.effective_at, target_user_id: policy.target_user_id,
    global_policy_id: policy.global_policy_id, user_policy_id: policy.user_policy_id,
    policy_snapshot_json: stableJson(policy), created_at: acceptedAt
  };
  const sql = 'INSERT INTO koin_round_policy_snapshots ' +
    '(id,round_id,user_id,policy_scope,effective_winrate_bps,policy_version,global_policy_version,' +
    'user_policy_version,distribution_mode,batch_size,batch_id,policy_effective_at,effective_at,' +
    'target_user_id,global_policy_id,user_policy_id,policy_snapshot_json,created_at) ' +
    'VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)';
  const statement = db.prepare(sql).bind(snapshot.id, snapshot.round_id, snapshot.user_id, snapshot.policy_scope,
    snapshot.effective_winrate_bps, snapshot.policy_version, snapshot.global_policy_version,
    snapshot.user_policy_version, snapshot.distribution_mode, snapshot.batch_size, snapshot.batch_id,
    snapshot.policy_effective_at, snapshot.effective_at, snapshot.target_user_id,
    snapshot.global_policy_id, snapshot.user_policy_id, snapshot.policy_snapshot_json, snapshot.created_at);
  return { snapshot, statement, replayed: false };
}
